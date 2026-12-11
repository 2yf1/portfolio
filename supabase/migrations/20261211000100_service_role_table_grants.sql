-- Additive, idempotent privilege repair for existing installations.
-- No rows, tables, policies, or existing keys are deleted or changed.
-- Apply only after confirming the two tables exist in the target project.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.user_permissions,
  public.portfolio_content
  to service_role;
