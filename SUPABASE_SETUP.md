# Configuração Supabase Free

Este projeto não usa Firebase. A integração foi preparada para funcionar com o plano Free do Supabase, usando PostgreSQL, Storage e APIs públicas protegidas por RLS.

## Arquivos entregues

- `.env.example`: nomes das variáveis `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
- `supabase/schema.sql`: tabelas, bucket, RLS e políticas.
- `supabase-config.example.js`: exemplo de configuração para GitHub Pages.
- `supabase-integration.js`: funções prontas do front-end.

## 1. Criar projeto

1. Acesse `https://supabase.com`.
2. Crie uma conta ou entre na sua conta.
3. Crie um projeto novo no plano Free.
4. Não selecione plano pago.
5. Não use Firebase.

## 2. Rodar o SQL

1. Abra o projeto no Supabase.
2. Vá em `SQL Editor`.
3. Copie todo o conteúdo de `supabase/schema.sql`.
4. Cole no editor e execute.

O script cria:

- tabela `cursos`;
- tabela `projetos`;
- tabela `midias`;
- bucket `projetos`;
- políticas RLS de leitura pública;
- políticas RLS de escrita somente para administradores.

## 3. Configurar as chaves

No Supabase, vá em `Project Settings` > `API` e copie:

- `Project URL`;
- `anon public key`.

Para desenvolvimento local, crie um `.env` baseado em `.env.example`:

```text
SUPABASE_URL=https://SEU_PROJETO.supabase.co
SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLIC
```

Para GitHub Pages, copie `supabase-config.example.js` para `supabase-config.js` e preencha:

```js
window.FP_SUPABASE_CONFIG = {
  url: "https://SEU_PROJETO.supabase.co",
  anonKey: "SUA_CHAVE_ANON_PUBLIC"
};
```

Depois carregue esses scripts na página que for usar o banco:

```html
<script src="supabase-config.js"></script>
<script type="module" src="supabase-integration.js"></script>
```

## 4. Marcar usuário administrador

Crie um usuário em `Authentication` > `Users`. Depois defina o `app_metadata` dele como administrador:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'EMAIL_DO_ADMIN@exemplo.com';
```

A senha local `fp2026` abre o painel visual do site, mas a proteção real para escrever no banco é o RLS do Supabase com usuário autenticado como admin.

## 5. Funções prontas no front-end

O arquivo `supabase-integration.js` exporta e também coloca no `window`:

- `criarProjeto({ titulo, descricao, curso_id, autor })`
- `loginAdministrador(email, password)`
- `sairAdministrador()`
- `listarProjetos()`
- `editarProjeto(id, campos)`
- `excluirProjeto(id)`
- `enviarImagem(projetoId, file)`
- `enviarVideo(projetoId, file)`
- `listarMidias(projetoId)`
- `excluirMidia(midiaId)`
- `atualizarArquivo(midiaId, novoArquivo)`

## 6. Bucket

Bucket: `projetos`

Estrutura usada pelos uploads:

```text
projetos/
  {projeto_id}/
    {uuid}-nome-do-arquivo.jpg
    {uuid}-nome-do-video.mp4
```

Arquivos permitidos:

- `jpg`
- `jpeg`
- `png`
- `webp`
- `mp4`

Limite configurado no SQL: `50 MB` por arquivo.
