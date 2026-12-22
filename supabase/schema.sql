-- Gym App: banco na nuvem (Supabase) para contas e a parte social.
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo inteiro e clique em "Run".
-- Os treinos continuam no celular (offline-first, ADR 2). Aqui fica só o resumo que os amigos podem ver.

create extension if not exists pgcrypto;

-- Perfil público de cada usuário (resumo que os amigos veem).
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 30),
  sexo text check (sexo in ('masculino', 'feminino')),
  codigo text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 6)),
  ofensiva int not null default 0,
  recorde int not null default 0,
  semana_meta int not null default 0,
  semana_concluidos int not null default 0,
  atualizado_em timestamptz not null default now()
);

-- Resultado de cada semana (calendário de semanas concluídas).
create table if not exists public.semanas (
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  chave date not null,
  meta int not null,
  concluidos int not null,
  primary key (usuario_id, chave)
);

-- Treinos finalizados (pequenas informações para os amigos).
create table if not exists public.atividades (
  id uuid primary key,
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  treino_nome text not null,
  inicio timestamptz not null,
  fim timestamptz,
  series int not null default 0,
  efetivas numeric not null default 0,
  tonelagem numeric not null default 0,
  completa boolean not null default false,
  musculos text[] not null default '{}'
);
create index if not exists atividades_usuario_inicio on public.atividades (usuario_id, inicio desc);

-- Amizade nos dois sentidos (A→B e B→A).
create table if not exists public.amizades (
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  amigo_id uuid not null references public.perfis (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (usuario_id, amigo_id),
  check (usuario_id <> amigo_id)
);

create or replace function public.sao_amigos(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from amizades where usuario_id = a and amigo_id = b);
$$;

-- Adicionar amigo pelo código (o código é a única forma de encontrar alguém).
create or replace function public.adicionar_amigo(p_codigo text) returns public.perfis
language plpgsql security definer set search_path = public as $$
declare
  alvo perfis;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro.'; end if;
  select * into alvo from perfis where codigo = upper(trim(p_codigo));
  if alvo.id is null then raise exception 'Código não encontrado.'; end if;
  if alvo.id = auth.uid() then raise exception 'Esse é o seu próprio código.'; end if;
  insert into amizades (usuario_id, amigo_id) values (auth.uid(), alvo.id) on conflict do nothing;
  insert into amizades (usuario_id, amigo_id) values (alvo.id, auth.uid()) on conflict do nothing;
  return alvo;
end;
$$;

create or replace function public.remover_amigo(p_amigo uuid) returns void
language sql security definer set search_path = public as $$
  delete from amizades where (usuario_id = auth.uid() and amigo_id = p_amigo) or (usuario_id = p_amigo and amigo_id = auth.uid());
$$;

-- Segurança por linha: cada um escreve só o seu; lê o seu e o dos amigos.
alter table public.perfis enable row level security;
alter table public.semanas enable row level security;
alter table public.atividades enable row level security;
alter table public.amizades enable row level security;

drop policy if exists perfis_ler on public.perfis;
create policy perfis_ler on public.perfis for select using (id = auth.uid() or public.sao_amigos(auth.uid(), id));
drop policy if exists perfis_criar on public.perfis;
create policy perfis_criar on public.perfis for insert with check (id = auth.uid());
drop policy if exists perfis_editar on public.perfis;
create policy perfis_editar on public.perfis for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists semanas_ler on public.semanas;
create policy semanas_ler on public.semanas for select using (usuario_id = auth.uid() or public.sao_amigos(auth.uid(), usuario_id));
drop policy if exists semanas_escrever on public.semanas;
create policy semanas_escrever on public.semanas for all using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

drop policy if exists atividades_ler on public.atividades;
create policy atividades_ler on public.atividades for select using (usuario_id = auth.uid() or public.sao_amigos(auth.uid(), usuario_id));
drop policy if exists atividades_escrever on public.atividades;
create policy atividades_escrever on public.atividades for all using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

drop policy if exists amizades_ler on public.amizades;
create policy amizades_ler on public.amizades for select using (usuario_id = auth.uid());

grant execute on function public.adicionar_amigo(text) to authenticated;
grant execute on function public.remover_amigo(uuid) to authenticated;
