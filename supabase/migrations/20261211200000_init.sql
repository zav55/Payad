-- Payad: first schema.
-- Every table has org_id and Row Level Security. Members read their own org's rows;
-- only owners write (the accountant seat is view-only). The audit log is add-only.
-- IBANs are encrypted with a key kept in Supabase Vault; it never leaves the database.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron;

-- Helpers live in a schema the API does not expose.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- ---------------------------------------------------------------- orgs and members

create table public.orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  kind text not null default 'business' check (kind in ('business', 'personal')),
  agent_mode text not null default 'active' check (agent_mode in ('active', 'quiet', 'paused')),
  frozen_at timestamptz,
  -- Agent settings
  heads_up_time time not null default '18:00',
  call_if_no_reply boolean not null default true,
  call_wait_min smallint not null default 30 check (call_wait_min in (15, 30, 60)),
  call_tries smallint not null default 2 check (call_tries in (1, 2)),
  quiet_from time not null default '22:00',
  quiet_to time not null default '08:00',
  voice_lang text not null default 'ur' check (voice_lang in ('ur', 'en')),
  -- High-value review. Never above Rs 100,000 (non-negotiable 4). Lowering applies at once;
  -- raising waits 24 hours (pending_threshold_from).
  review_threshold integer not null default 100000 check (review_threshold between 1000 and 100000),
  pending_threshold integer check (pending_threshold between 1000 and 100000),
  pending_threshold_from timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'accountant')),
  name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, user_id)
);
create index members_user_idx on public.members (user_id);

-- Membership checks. SECURITY DEFINER so policies on members do not recurse.
create function private.is_member(p_org uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.members m where m.org_id = p_org and m.user_id = (select auth.uid()));
$$;

create function private.is_owner(p_org uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.members m where m.org_id = p_org and m.user_id = (select auth.uid()) and m.role = 'owner');
$$;

revoke all on function private.is_member(uuid), private.is_owner(uuid) from public, anon;
grant execute on function private.is_member(uuid), private.is_owner(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------- accounts and recipients

create table public.source_accounts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  bank_code text not null check (bank_code ~ '^[A-Z]{4}$'),
  title text not null check (length(trim(title)) between 1 and 120),
  last4 text not null check (last4 ~ '^[0-9]{4}$'),
  type text not null check (type in ('business', 'personal')),
  tags text[] not null default '{}',
  alerts text not null default 'not_set' check (alerts in ('connected', 'not_set', 'none')),
  last_alert_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, id)
);

create table public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  category text not null check (category in ('own', 'vendor', 'bill', 'subscription', 'family', 'friend')),
  kind text not null check (kind in ('bank', 'bill', 'card')),
  bank_code text check (bank_code ~ '^[A-Z]{4}$'),
  -- Write the plain IBAN here; a trigger checks it, encrypts it into iban_encrypted and clears it.
  -- It is never stored. Read it back with public.beneficiary_iban(id).
  set_iban text,
  iban_encrypted bytea,
  iban_last4 text check (iban_last4 ~ '^[0-9]{4}$'),
  account_title text,
  biller text,
  consumer_no text,
  charge_day smallint check (charge_day between 1 and 31),
  -- New recipients, and recipients whose IBAN changes, are locked for 24 hours.
  unlocked_at timestamptz not null default now() + interval '24 hours',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, id),
  check (set_iban is null),
  check (kind <> 'bank' or (iban_encrypted is not null and bank_code is not null)),
  check (kind <> 'bill' or (biller is not null and consumer_no is not null))
);

-- Pakistani IBAN: PK + 2 check digits + 4-letter bank code + 16 digits, with the ISO 13616 mod-97 check.
-- Same rules as lib/iban.ts.
create function private.valid_pk_iban(p text) returns boolean
language plpgsql immutable set search_path = ''
as $$
declare
  s text;
  n text := '';
  ch text;
  rem integer := 0;
  i integer;
begin
  if p is null or p !~ '^PK[0-9]{2}[A-Z]{4}[0-9]{16}$' then
    return false;
  end if;
  s := substr(p, 5) || substr(p, 1, 4);
  for i in 1 .. length(s) loop
    ch := substr(s, i, 1);
    if ch ~ '[A-Z]' then
      n := n || (ascii(ch) - 55)::text;
    else
      n := n || ch;
    end if;
  end loop;
  for i in 1 .. length(n) loop
    rem := (rem * 10 + substr(n, i, 1)::integer) % 97;
  end loop;
  return rem = 1;
end;
$$;

-- The IBAN key is made here, inside the database, and kept in Vault. It is not in this file.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'base64'), 'payad_iban_key', 'Encrypts beneficiary IBANs');

create function private.iban_key() returns text
language sql stable security definer set search_path = ''
as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'payad_iban_key';
$$;
revoke all on function private.iban_key() from public, anon, authenticated;

create function private.beneficiary_encrypt_iban() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  clean text;
begin
  if new.set_iban is not null then
    clean := upper(regexp_replace(new.set_iban, '[\s-]', '', 'g'));
    if not private.valid_pk_iban(clean) then
      raise exception 'This IBAN is not valid. A Pakistani IBAN is PK, 2 digits, 4 letters, then 16 digits.'
        using errcode = '22023';
    end if;
    new.iban_encrypted := extensions.pgp_sym_encrypt(clean, private.iban_key());
    new.iban_last4 := right(clean, 4);
    new.bank_code := substr(clean, 5, 4);
    new.set_iban := null;
    if tg_op = 'UPDATE' then
      new.unlocked_at := now() + interval '24 hours';
    end if;
  end if;
  if tg_op = 'UPDATE' then
    -- The lock can never be shortened: keep the later of old and new.
    new.unlocked_at := greatest(new.unlocked_at, old.unlocked_at);
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

create trigger beneficiaries_iban
before insert or update on public.beneficiaries
for each row execute function private.beneficiary_encrypt_iban();

-- Members can read an IBAN to copy it into their bank app.
create function public.beneficiary_iban(p_id uuid) returns text
language plpgsql stable security definer set search_path = ''
as $$
declare
  b public.beneficiaries;
begin
  select * into b from public.beneficiaries where id = p_id;
  if b.id is null or not private.is_member(b.org_id) then
    raise exception 'Recipient not found' using errcode = 'P0002';
  end if;
  if b.iban_encrypted is null then
    return null;
  end if;
  return extensions.pgp_sym_decrypt(b.iban_encrypted, private.iban_key());
end;
$$;
revoke all on function public.beneficiary_iban(uuid) from public, anon;
grant execute on function public.beneficiary_iban(uuid) to authenticated;

-- ---------------------------------------------------------------- rules and tasks

create function private.valid_schedule(s jsonb) returns boolean
language sql immutable set search_path = ''
as $$
  select case s ->> 'type'
    when 'once' then (s ->> 'date') ~ '^\d{4}-\d{2}-\d{2}$'
    when 'weekly' then (s ->> 'weekday') ~ '^[0-6]$'
    when 'monthly' then case
      when (s ->> 'day') = 'last' then true
      when (s ->> 'day') ~ '^\d{1,2}$' then (s ->> 'day')::int between 1 and 31
      else false
    end
    when 'custom' then jsonb_typeof(s -> 'dates') = 'array' and jsonb_array_length(s -> 'dates') > 0
    else false
  end;
$$;

create table public.rules (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  source_account_id uuid not null,
  beneficiary_id uuid not null,
  amount numeric(14, 2) not null check (amount > 0 and amount <= 100000000),
  schedule jsonb not null check (private.valid_schedule(schedule)),
  reminder_time time not null default '10:00',
  heads_up boolean not null default true,
  call_if_no_reply boolean not null default true,
  notes text,
  status text not null default 'active' check (status in ('active', 'paused', 'ended')),
  -- The owner's Save tap (non-negotiable 3).
  saved_by uuid not null default auth.uid() references auth.users (id),
  saved_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, id),
  foreign key (org_id, source_account_id) references public.source_accounts (org_id, id),
  foreign key (org_id, beneficiary_id) references public.beneficiaries (org_id, id)
);
create index rules_source_idx on public.rules (source_account_id);
create index rules_beneficiary_idx on public.rules (beneficiary_id);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  rule_id uuid not null,
  due_date date not null,
  -- Copied from the saved rule by a trigger, never from the client or from AI.
  amount numeric(14, 2) not null,
  source_account_id uuid not null,
  beneficiary_id uuid not null,
  status text not null default 'due'
    check (status in ('due', 'confirmed', 'review', 'draft_ready', 'sent', 'done', 'skipped', 'missed', 'failed')),
  reference text not null default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  sent_at timestamptz,
  done_at timestamptz,
  skip_reason text,
  fail_reason text,
  snoozed_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, id),
  unique (rule_id, due_date),
  foreign key (org_id, rule_id) references public.rules (org_id, id),
  foreign key (org_id, source_account_id) references public.source_accounts (org_id, id),
  foreign key (org_id, beneficiary_id) references public.beneficiaries (org_id, id)
);
create index tasks_org_status_idx on public.tasks (org_id, status, due_date);

-- Tasks take amount, account and recipient from the saved rule. On update these never change.
-- Over the org's review threshold (at most Rs 100,000), a task cannot reach draft_ready, sent or done
-- until a signed-in owner has done the in-app review. A WhatsApp or call webhook runs without a user,
-- so it can never set reviewed_at (non-negotiable 4).
create function private.task_guard() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  r public.rules;
  limit_rs integer;
begin
  if tg_op = 'INSERT' then
    select * into r from public.rules where id = new.rule_id and org_id = new.org_id;
    if r.id is null then
      raise exception 'Payment rule not found' using errcode = 'P0002';
    end if;
    new.amount := r.amount;
    new.source_account_id := r.source_account_id;
    new.beneficiary_id := r.beneficiary_id;
    new.reviewed_by := null;
    new.reviewed_at := null;
  else
    new.amount := old.amount;
    new.source_account_id := old.source_account_id;
    new.beneficiary_id := old.beneficiary_id;
    new.rule_id := old.rule_id;
    new.org_id := old.org_id;
    new.due_date := old.due_date;
    new.reference := old.reference;
    if new.reviewed_at is distinct from old.reviewed_at or new.reviewed_by is distinct from old.reviewed_by then
      if old.reviewed_at is not null then
        raise exception 'A review cannot be changed once done' using errcode = '42501';
      end if;
      if (select auth.uid()) is null or not private.is_owner(new.org_id) then
        raise exception 'Only the owner can do the high-value review, in the app' using errcode = '42501';
      end if;
      new.reviewed_by := (select auth.uid());
      new.reviewed_at := now();
    end if;
  end if;

  select review_threshold into limit_rs from public.orgs where id = new.org_id;
  if new.amount > least(coalesce(limit_rs, 100000), 100000)
     and new.status in ('draft_ready', 'sent', 'done')
     and new.reviewed_at is null then
    raise exception 'Over the high-value limit: do the in-app review first' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger tasks_guard
before insert or update on public.tasks
for each row execute function private.task_guard();

-- ---------------------------------------------------------------- confirmations, bank events, receipts

create table public.confirmations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  task_id uuid not null,
  channel text not null check (channel in ('whatsapp', 'call', 'app')),
  answer text not null check (answer in ('yes', 'change', 'skip', 'no_answer')),
  transcript text,
  recording_path text,
  at timestamptz not null default now(),
  foreign key (org_id, task_id) references public.tasks (org_id, id)
);
create index confirmations_task_idx on public.confirmations (org_id, task_id);

create table public.bank_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  source_account_id uuid,
  source text not null check (source in ('alert', 'statement')),
  direction text not null check (direction in ('out', 'in')),
  amount numeric(14, 2) not null check (amount > 0),
  counterparty text,
  reference text,
  occurred_at timestamptz not null,
  raw text not null,
  task_id uuid,
  created_at timestamptz not null default now(),
  foreign key (org_id, source_account_id) references public.source_accounts (org_id, id),
  foreign key (org_id, task_id) references public.tasks (org_id, id)
);
create index bank_events_org_time_idx on public.bank_events (org_id, occurred_at desc);
create index bank_events_task_idx on public.bank_events (org_id, task_id);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  task_id uuid,
  storage_path text not null,
  extracted jsonb,
  created_at timestamptz not null default now(),
  foreign key (org_id, task_id) references public.tasks (org_id, id)
);
create index receipts_task_idx on public.receipts (org_id, task_id);

-- ---------------------------------------------------------------- audit log (add-only)

create table public.audit_log (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.orgs (id) on delete cascade,
  actor_id uuid default auth.uid(),
  type text not null check (type in ('create', 'edit', 'delete', 'confirm', 'review', 'safety', 'sign_in')),
  entity text not null,
  entity_id uuid,
  action text not null,
  old jsonb,
  new jsonb,
  at timestamptz not null default now()
);
create index audit_log_org_time_idx on public.audit_log (org_id, at desc);

-- The only rows that can go are those of an org that has been deleted (account deletion cascades).
create function private.audit_log_is_add_only() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'DELETE' and not exists (select 1 from public.orgs where id = old.org_id) then
    return old;
  end if;
  raise exception 'The audit log is add-only' using errcode = '42501';
end;
$$;

create trigger audit_log_no_update before update or delete on public.audit_log
for each row execute function private.audit_log_is_add_only();
create trigger audit_log_no_truncate before truncate on public.audit_log
for each statement execute function private.audit_log_is_add_only();

-- Every create, edit and delete on the tables below writes an audit row, whoever makes it.
-- Encrypted IBANs are left out of old/new.
create function private.audit_row() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) - 'iban_encrypted' - 'set_iban' end;
  n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) - 'iban_encrypted' - 'set_iban' end;
  org uuid := coalesce(n ->> 'org_id', o ->> 'org_id', n ->> 'id', o ->> 'id')::uuid;
  kind text := case tg_op when 'INSERT' then 'create' when 'UPDATE' then 'edit' else 'delete' end;
begin
  if tg_table_name = 'orgs' then
    org := coalesce(n ->> 'id', o ->> 'id')::uuid;
  end if;
  if tg_table_name = 'confirmations' then
    kind := 'confirm';
  elsif tg_table_name = 'tasks' and tg_op = 'UPDATE' and (o ->> 'reviewed_at') is null and (n ->> 'reviewed_at') is not null then
    kind := 'review';
  end if;
  if tg_op = 'UPDATE' and (o - 'updated_at') = (n - 'updated_at') then
    return null;
  end if;
  -- A deleted org takes its rows and its log with it (cascade); nothing to write.
  if tg_op = 'DELETE' and not exists (select 1 from public.orgs where id = org) then
    return null;
  end if;
  insert into public.audit_log (org_id, type, entity, entity_id, action, old, new)
  values (org, kind, tg_table_name, coalesce(n ->> 'id', o ->> 'id')::uuid, lower(tg_op) || ' ' || tg_table_name, o, n);
  return null;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['orgs', 'members', 'source_accounts', 'beneficiaries', 'rules', 'tasks', 'confirmations', 'bank_events', 'receipts'] loop
    execute format('create trigger %I_audit after insert or update or delete on public.%I for each row execute function private.audit_row()', t, t);
  end loop;
end;
$$;

-- Raising the review threshold waits 24 hours: set pending_threshold, and after
-- pending_threshold_from the raise can be applied. Lowering applies at once.
create function private.org_threshold_guard() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.pending_threshold is distinct from old.pending_threshold then
    new.pending_threshold_from := case when new.pending_threshold is null then null else now() + interval '24 hours' end;
  elsif new.pending_threshold_from is distinct from old.pending_threshold_from then
    new.pending_threshold_from := old.pending_threshold_from;
  end if;
  if new.review_threshold > old.review_threshold then
    if old.pending_threshold is distinct from new.review_threshold or old.pending_threshold_from > now() then
      raise exception 'A higher review limit applies 24 hours after you ask for it' using errcode = '42501';
    end if;
    new.pending_threshold := null;
    new.pending_threshold_from := null;
  end if;
  return new;
end;
$$;

create trigger orgs_threshold before update on public.orgs
for each row execute function private.org_threshold_guard();

-- updated_at
create function private.touch() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['orgs', 'members', 'source_accounts', 'beneficiaries', 'rules', 'tasks'] loop
    execute format('create trigger %I_touch before update on public.%I for each row execute function private.touch()', t, t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- Row Level Security

alter table public.orgs enable row level security;
alter table public.members enable row level security;
alter table public.source_accounts enable row level security;
alter table public.beneficiaries enable row level security;
alter table public.rules enable row level security;
alter table public.tasks enable row level security;
alter table public.confirmations enable row level security;
alter table public.bank_events enable row level security;
alter table public.receipts enable row level security;
alter table public.audit_log enable row level security;

-- orgs: members read; owners edit. New orgs come from public.create_org().
create policy orgs_read on public.orgs for select to authenticated using (private.is_member(id));
create policy orgs_edit on public.orgs for update to authenticated using (private.is_owner(id)) with check (private.is_owner(id));

-- members: members see each other; owners add, change and remove.
create policy members_read on public.members for select to authenticated using (private.is_member(org_id));
create policy members_add on public.members for insert to authenticated with check (private.is_owner(org_id));
create policy members_edit on public.members for update to authenticated using (private.is_owner(org_id)) with check (private.is_owner(org_id));
create policy members_remove on public.members for delete to authenticated using (private.is_owner(org_id) and user_id <> (select auth.uid()));

-- Data tables: members read, owners add and edit. Nothing is hard-deleted from the app;
-- accounts and recipients are archived, rules ended, tasks skipped.
do $$
declare
  t text;
begin
  foreach t in array array['source_accounts', 'beneficiaries', 'rules', 'tasks', 'bank_events', 'receipts'] loop
    execute format('create policy %I_read on public.%I for select to authenticated using (private.is_member(org_id))', t, t);
    execute format('create policy %I_add on public.%I for insert to authenticated with check (private.is_owner(org_id))', t, t);
    execute format('create policy %I_edit on public.%I for update to authenticated using (private.is_owner(org_id)) with check (private.is_owner(org_id))', t, t);
  end loop;
end;
$$;

-- Confirmations are a record of what was said: add and read only.
create policy confirmations_read on public.confirmations for select to authenticated using (private.is_member(org_id));
create policy confirmations_add on public.confirmations for insert to authenticated
  with check (private.is_owner(org_id) and channel = 'app');

-- Audit log: members read; members may add sign-in and safety events as themselves. No update or delete.
create policy audit_read on public.audit_log for select to authenticated using (private.is_member(org_id));
create policy audit_add on public.audit_log for insert to authenticated
  with check (private.is_member(org_id) and actor_id = (select auth.uid()) and type in ('sign_in', 'safety'));

revoke update, delete, truncate on public.audit_log from anon, authenticated, service_role;
revoke update, delete, truncate on public.confirmations from anon, authenticated;
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------- creating an org

-- A signed-in user creates a business (or their personal space) and becomes its owner.
create function public.create_org(p_name text, p_kind text default 'business') returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  new_id uuid;
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  insert into public.orgs (name, kind) values (p_name, p_kind) returning id into new_id;
  insert into public.members (org_id, user_id, role) values (new_id, uid, 'owner');
  return new_id;
end;
$$;
revoke all on function public.create_org(text, text) from public, anon;
grant execute on function public.create_org(text, text) to authenticated;
