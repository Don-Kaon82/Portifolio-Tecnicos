create extension if not exists pgcrypto;

create table if not exists public.cursos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique
);

create table if not exists public.projetos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  curso_id uuid references public.cursos(id) on delete set null,
  autor text,
  data_criacao timestamptz not null default now()
);

create table if not exists public.midias (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references public.projetos(id) on delete cascade,
  tipo text not null check (tipo in ('imagem', 'video')),
  arquivo_url text not null,
  nome_arquivo text not null,
  data_upload timestamptz not null default now()
);

alter table public.cursos enable row level security;
alter table public.projetos enable row level security;
alter table public.midias enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

drop policy if exists "Leitura publica cursos" on public.cursos;
drop policy if exists "Leitura publica projetos" on public.projetos;
drop policy if exists "Leitura publica midias" on public.midias;
drop policy if exists "Admin insere cursos" on public.cursos;
drop policy if exists "Admin atualiza cursos" on public.cursos;
drop policy if exists "Admin exclui cursos" on public.cursos;
drop policy if exists "Admin insere projetos" on public.projetos;
drop policy if exists "Admin atualiza projetos" on public.projetos;
drop policy if exists "Admin exclui projetos" on public.projetos;
drop policy if exists "Admin insere midias" on public.midias;
drop policy if exists "Admin atualiza midias" on public.midias;
drop policy if exists "Admin exclui midias" on public.midias;

create policy "Leitura publica cursos"
on public.cursos for select
using (true);

create policy "Leitura publica projetos"
on public.projetos for select
using (true);

create policy "Leitura publica midias"
on public.midias for select
using (true);

create policy "Admin insere cursos"
on public.cursos for insert
with check (public.is_admin());

create policy "Admin atualiza cursos"
on public.cursos for update
using (public.is_admin())
with check (public.is_admin());

create policy "Admin exclui cursos"
on public.cursos for delete
using (public.is_admin());

create policy "Admin insere projetos"
on public.projetos for insert
with check (public.is_admin());

create policy "Admin atualiza projetos"
on public.projetos for update
using (public.is_admin())
with check (public.is_admin());

create policy "Admin exclui projetos"
on public.projetos for delete
using (public.is_admin());

create policy "Admin insere midias"
on public.midias for insert
with check (public.is_admin());

create policy "Admin atualiza midias"
on public.midias for update
using (public.is_admin())
with check (public.is_admin());

create policy "Admin exclui midias"
on public.midias for delete
using (public.is_admin());

insert into public.cursos (nome)
values
  ('Administração'),
  ('Desenvolvimento de Sistemas')
on conflict (nome) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'projetos',
  'projetos',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Leitura publica storage projetos" on storage.objects;
drop policy if exists "Admin envia storage projetos" on storage.objects;
drop policy if exists "Admin atualiza storage projetos" on storage.objects;
drop policy if exists "Admin exclui storage projetos" on storage.objects;

create policy "Leitura publica storage projetos"
on storage.objects for select
using (bucket_id = 'projetos');

create policy "Admin envia storage projetos"
on storage.objects for insert
with check (bucket_id = 'projetos' and public.is_admin());

create policy "Admin atualiza storage projetos"
on storage.objects for update
using (bucket_id = 'projetos' and public.is_admin())
with check (bucket_id = 'projetos' and public.is_admin());

create policy "Admin exclui storage projetos"
on storage.objects for delete
using (bucket_id = 'projetos' and public.is_admin());
