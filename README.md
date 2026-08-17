# Portfólio Técnico Fernando Pessoa

Site institucional inspirado no projeto do professor Jonatas:

https://profjonatas.github.io/index.html

## Recursos

- Visual escuro com destaque em azul.
- Header fixo igual ao modelo de referência.
- Hero centralizado com destaque para Fernando Pessoa.
- Cards dos cursos técnicos de Administração e Desenvolvimento de Sistemas.
- Página de Desenvolvimento de Sistemas com áreas para 3-B DS, 2-A DS e 2-D DS.
- Página de Administração com áreas para 3-A ADM, 2-B ADM e 2-C ADM.
- Blocos descritivos por turma, inspirados nas páginas `ds.html` e `adm.html` do professor.
- Carrosséis de registros e visitas técnicas.
- Carrosséis preparados para receber imagens dos registros.
- Flashcards de visitas, experiências e culminâncias.
- Seção própria de Culminâncias em DS e ADM.
- Área preparada para portfólios, projetos, fotos, vídeos e links das turmas.
- Página própria de portfólio com cards separados por sala.
- Acesso ADM escondido com senha para liberar ferramentas de mídia.
- Integração preparada com Supabase Free em `supabase/schema.sql` e `supabase-integration.js`.
- Pronto para GitHub Pages.
- Live Server local com `npm run dev`.

Para banco online, use o guia `SUPABASE_SETUP.md`.

## Páginas

- `index.html`: página inicial.
- `ds.html`: página do curso de Desenvolvimento de Sistemas.
- `adm.html`: página do curso de Administração.
- `portfolio.html`: página própria do portfólio por sala.

## Rodar localmente

```bash
npm run dev
```

Depois acesse:

```text
http://127.0.0.1:5500/index.html
```

Se a porta `5500` estiver ocupada, o servidor usa a próxima porta livre e mostra o link no terminal.

## Publicar no GitHub Pages

1. Suba os arquivos para um repositório no GitHub.
2. Entre em `Settings` > `Pages`.
3. Em `Build and deployment`, escolha `Deploy from a branch`.
4. Selecione a branch `main` e a pasta `/root`.
5. Salve e aguarde o link ficar disponível.

O site deve abrir em um endereço parecido com:

```text
https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/
```
