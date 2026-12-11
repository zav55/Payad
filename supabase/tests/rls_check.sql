-- RLS and safety checks. Run against a database with the migrations applied.
-- Everything happens inside one DO block that ends by raising an exception, so all
-- test rows roll back. The exception text is the report: every line should say PASS.

do $$
declare
  ua uuid := gen_random_uuid();  -- owner of business A
  ub uuid := gen_random_uuid();  -- owner of business B
  uc uuid := gen_random_uuid();  -- accountant in business A
  org_a uuid; org_b uuid; acc_a uuid; ben_a uuid; rule_a uuid; task_a uuid;
  n integer; t text;
  report text := '';
begin
  insert into auth.users (id, aud, role, email) values
    (ua, 'authenticated', 'authenticated', ua || '@test.invalid'),
    (ub, 'authenticated', 'authenticated', ub || '@test.invalid'),
    (uc, 'authenticated', 'authenticated', uc || '@test.invalid');

  -- ---------- as owner A
  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role', 'authenticated')::text, true);
  set local role authenticated;
  org_a := public.create_org('Business A');
  insert into public.source_accounts (org_id, bank_code, title, last4, type, tags)
    values (org_a, 'MEZN', 'A current', '1234', 'business', '{business}') returning id into acc_a;
  insert into public.beneficiaries (org_id, name, category, kind, set_iban)
    values (org_a, 'Ali Raza', 'vendor', 'bank', 'pk80 mezn 0101 2345 6789 0123') returning id into ben_a;
  insert into public.rules (org_id, source_account_id, beneficiary_id, amount, schedule)
    values (org_a, acc_a, ben_a, 200000, '{"type":"monthly","day":1}') returning id into rule_a;

  report := report || case when public.beneficiary_iban(ben_a) = 'PK80MEZN0101234567890123'
    then 'PASS owner reads own IBAN' else 'FAIL owner reads own IBAN' end || E'\n';
  select count(*) into n from public.beneficiaries where id = ben_a and set_iban is null and iban_last4 = '0123';
  report := report || case when n = 1 then 'PASS IBAN stored encrypted, plain text cleared' else 'FAIL IBAN storage' end || E'\n';

  begin
    insert into public.beneficiaries (org_id, name, category, kind, set_iban)
      values (org_a, 'Typo', 'vendor', 'bank', 'PK81MEZN0101234567890123');
    report := report || 'FAIL bad IBAN accepted' || E'\n';
  exception when others then report := report || 'PASS bad IBAN refused' || E'\n';
  end;

  -- Task amount comes from the rule, not the client.
  insert into public.tasks (org_id, rule_id, due_date, amount, source_account_id, beneficiary_id, status)
    values (org_a, rule_a, current_date, 5, acc_a, ben_a, 'review') returning id into task_a;
  select count(*) into n from public.tasks where id = task_a and amount = 200000;
  report := report || case when n = 1 then 'PASS task amount copied from saved rule' else 'FAIL task amount' end || E'\n';

  begin
    update public.tasks set status = 'draft_ready' where id = task_a;
    report := report || 'FAIL over Rs 100,000 went to draft without review' || E'\n';
  exception when others then report := report || 'PASS over Rs 100,000 blocked without review' || E'\n';
  end;

  begin
    update public.orgs set review_threshold = 50000 where id = org_a;
    update public.orgs set review_threshold = 100000 where id = org_a;
    report := report || 'FAIL review limit raised at once' || E'\n';
  exception when others then report := report || 'PASS raising the review limit waits 24 hours' || E'\n';
  end;

  begin
    update public.audit_log set action = 'x' where org_id = org_a;
    report := report || 'FAIL audit log edited' || E'\n';
  exception when others then report := report || 'PASS audit log cannot be edited' || E'\n';
  end;
  begin
    delete from public.audit_log where org_id = org_a;
    report := report || 'FAIL audit log deleted' || E'\n';
  exception when others then report := report || 'PASS audit log cannot be deleted' || E'\n';
  end;

  insert into public.members (org_id, user_id, role, name) values (org_a, uc, 'accountant', 'Accountant');

  -- ---------- no user (a WhatsApp or call webhook)
  reset role;
  perform set_config('request.jwt.claims', '', true);
  begin
    update public.tasks set reviewed_at = now(), status = 'draft_ready' where id = task_a;
    report := report || 'FAIL webhook completed a high-value review' || E'\n';
  exception when others then report := report || 'PASS webhook cannot do the high-value review' || E'\n';
  end;

  -- ---------- as owner B
  perform set_config('request.jwt.claims', json_build_object('sub', ub, 'role', 'authenticated')::text, true);
  set local role authenticated;
  org_b := public.create_org('Business B');
  foreach t in array array['source_accounts', 'beneficiaries', 'rules', 'tasks', 'audit_log', 'members'] loop
    execute format('select count(*) from public.%I where org_id = $1', t) into n using org_a;
    report := report || case when n = 0 then 'PASS B cannot read A ' else 'FAIL B reads A ' end || t || E'\n';
  end loop;
  select count(*) into n from public.orgs where id = org_a;
  report := report || case when n = 0 then 'PASS B cannot read A orgs' else 'FAIL B reads A orgs' end || E'\n';
  begin
    insert into public.source_accounts (org_id, bank_code, title, last4, type) values (org_a, 'HABB', 'x', '0000', 'business');
    report := report || 'FAIL B wrote into A' || E'\n';
  exception when others then report := report || 'PASS B cannot write into A' || E'\n';
  end;
  update public.tasks set status = 'skipped' where org_id = org_a;
  get diagnostics n = row_count;
  report := report || case when n = 0 then 'PASS B cannot change A tasks' else 'FAIL B changed A tasks' end || E'\n';
  begin
    perform public.beneficiary_iban(ben_a);
    report := report || 'FAIL B read A IBAN' || E'\n';
  exception when others then report := report || 'PASS B cannot read A IBAN' || E'\n';
  end;
  begin
    -- B's rule pointing at A's account and recipient
    insert into public.rules (org_id, source_account_id, beneficiary_id, amount, schedule)
      values (org_b, acc_a, ben_a, 100, '{"type":"once","date":"2026-12-31"}');
    report := report || 'FAIL B rule used A account' || E'\n';
  exception when others then report := report || 'PASS B cannot use A accounts or recipients' || E'\n';
  end;

  -- ---------- as accountant C in A (view-only)
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.tasks where org_id = org_a;
  report := report || case when n = 1 then 'PASS accountant reads A' else 'FAIL accountant cannot read A' end || E'\n';
  begin
    insert into public.source_accounts (org_id, bank_code, title, last4, type) values (org_a, 'HABB', 'x', '0000', 'business');
    report := report || 'FAIL accountant wrote' || E'\n';
  exception when others then report := report || 'PASS accountant cannot add' || E'\n';
  end;
  update public.rules set amount = 1 where id = rule_a;
  get diagnostics n = row_count;
  report := report || case when n = 0 then 'PASS accountant cannot edit' else 'FAIL accountant edited' end || E'\n';

  -- ---------- signed out (anon key, no login)
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
  begin
    select count(*) into n from public.tasks;
    report := report || case when n = 0 then 'PASS signed-out visitor sees nothing' else 'FAIL anon reads tasks' end || E'\n';
  exception when others then report := report || 'PASS signed-out visitor has no access to tables' || E'\n';
  end;
  begin
    perform public.beneficiary_iban(ben_a);
    report := report || 'FAIL anon read an IBAN' || E'\n';
  exception when others then report := report || 'PASS signed-out visitor cannot read IBANs' || E'\n';
  end;
  begin
    perform public.create_org('Anon org');
    report := report || 'FAIL anon created an org' || E'\n';
  exception when others then report := report || 'PASS signed-out visitor cannot create an org' || E'\n';
  end;

  -- ---------- back to A: review, then draft
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role', 'authenticated')::text, true);
  set local role authenticated;
  update public.tasks set reviewed_at = now(), status = 'draft_ready' where id = task_a;
  select count(*) into n from public.tasks where id = task_a and status = 'draft_ready' and reviewed_by = ua;
  report := report || case when n = 1 then 'PASS owner review opens the draft' else 'FAIL owner review' end || E'\n';
  select count(*) into n from public.audit_log where org_id = org_a;
  report := report || case when n >= 6 then 'PASS audit rows written (' || n || ')' else 'FAIL audit rows: ' || n end || E'\n';
  select count(*) into n from public.audit_log where org_id = org_a and type = 'review';
  report := report || case when n = 1 then 'PASS review logged' else 'FAIL review not logged' end || E'\n';
  select count(*) into n from public.audit_log where org_id = org_a and new::text like '%PK80%';
  report := report || case when n = 0 then 'PASS no IBAN in audit log' else 'FAIL IBAN in audit log' end || E'\n';

  reset role;
  raise exception E'REPORT (rolled back)\n%', report;
end;
$$;
