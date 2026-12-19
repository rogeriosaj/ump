create table public.inscricoes (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  tipo             text not null check (tipo in ('individual', 'grupo')),
  modalidade       text not null check (modalidade in ('Dança','Canto','Teatro','Instrumental','Poesia','Outra')),
  modalidade_outra text,
  apresentacao     text not null check (char_length(apresentacao) between 1 and 200),
  participantes    jsonb not null check (
    jsonb_typeof(participantes) = 'array'
    and jsonb_array_length(participantes) between 1 and 50
  ),
  constraint individual_um_participante
    check (tipo = 'grupo' or jsonb_array_length(participantes) = 1),
  constraint outra_preenchida
    check (modalidade <> 'Outra' or coalesce(trim(modalidade_outra), '') <> '')
);

alter table public.inscricoes enable row level security;

-- Visitantes só podem inserir; ninguém lê pelo site.
create policy "qualquer um pode se inscrever"
  on public.inscricoes for insert
  to anon
  with check (true);
