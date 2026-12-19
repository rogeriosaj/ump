-- Rode DEPOIS de criar o usuário em Authentication → Users → Add user.
-- Troque o e-mail e o nome abaixo.
insert into public.admins (user_id, nome)
select id, 'Administrador'
from auth.users
where email = 'EMAIL-DO-ADMIN@exemplo.com'
on conflict (user_id) do nothing;

-- Conferência: RLS ligado e políticas existentes.
select c.relname as tabela, c.relrowsecurity as rls_ligado
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('inscricoes', 'admins');

select tablename, policyname, cmd, roles from pg_policies where schemaname = 'public' order by tablename;
