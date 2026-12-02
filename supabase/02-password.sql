create extension if not exists pgcrypto with schema extensions;
create or replace function public.set_student_password(sid uuid, pw text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_coach_of(sid) then return false; end if;
  if length(pw) < 6 then raise exception 'La contraseña debe tener al menos 6 caracteres'; end if;
  update auth.users set encrypted_password = extensions.crypt(pw, extensions.gen_salt('bf')), updated_at = now() where id = sid;
  return true;
end $$;
revoke execute on function public.set_student_password(uuid, text) from anon, public;
grant execute on function public.set_student_password(uuid, text) to authenticated;
