-- Permit trusted Supabase SQL editor/database-owner provisioning while
-- continuing to block role escalation through normal authenticated clients.
create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') <> 'service_role'
     and session_user not in ('postgres', 'supabase_admin') then
    raise exception 'Account role changes require trusted administration';
  end if;
  return new;
end;
$$;
