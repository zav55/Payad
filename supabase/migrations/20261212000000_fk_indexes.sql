-- Indexes covering the org-scoped foreign keys (Supabase performance advisor).
-- The two-column indexes replace the single-column ones on rules.
drop index if exists public.rules_source_idx;
drop index if exists public.rules_beneficiary_idx;
create index rules_org_source_idx on public.rules (org_id, source_account_id);
create index rules_org_beneficiary_idx on public.rules (org_id, beneficiary_id);
create index rules_saved_by_idx on public.rules (saved_by);
create index tasks_org_rule_idx on public.tasks (org_id, rule_id);
create index tasks_org_source_idx on public.tasks (org_id, source_account_id);
create index tasks_org_beneficiary_idx on public.tasks (org_id, beneficiary_id);
create index tasks_reviewed_by_idx on public.tasks (reviewed_by);
create index bank_events_org_source_idx on public.bank_events (org_id, source_account_id);
