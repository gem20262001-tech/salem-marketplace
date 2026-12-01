-- Account roles must only be changed by trusted server-side administration.
create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Account role changes require trusted administration';
  end if;
  return new;
end;
$$;

create trigger protect_profile_role
before update of role on public.profiles
for each row execute procedure public.prevent_self_role_change();
