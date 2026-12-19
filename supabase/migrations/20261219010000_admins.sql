-- Quem pode entrar na área da organização.
-- As contas (e-mail e senha) ficam em auth.users, gerenciadas pelo Supabase Auth;
-- esta tabela só marca quais delas são admins.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  nome       text,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Cada admin consegue ver só a própria linha (usado para checar o acesso no login).
-- Ninguém insere, altera ou apaga pelo site: isso é feito pelo painel do Supabase.
drop policy if exists "admin vê a própria linha" on public.admins;
create policy "admin vê a própria linha"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Checagem usada nas políticas das outras tabelas.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Inscrições: RLS ligado, visitantes só inserem, admins leem.
alter table public.inscricoes enable row level security;

drop policy if exists "admins leem inscrições" on public.inscricoes;
create policy "admins leem inscrições"
  on public.inscricoes for select
  to authenticated
  using ((select public.is_admin()));
