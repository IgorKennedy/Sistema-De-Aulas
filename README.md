# Contrabaixo Studio — Plataforma de Ensino e Gestão

Aplicação web em **Next.js 15 (App Router)**, **TypeScript** e **Tailwind CSS**, com visual inspirado no iOS/macOS
(vidro translúcido, ícones em "squircle", modo claro/escuro automático, tab bar no celular) e preparada para
**Supabase** (PostgreSQL + Auth) e deploy na **Vercel**.

> **Estado atual:** os dados (alunos, aulas, agenda, financeiro) rodam **em memória** a partir de `src/lib/seed-data.ts`.
> O banco do Supabase já está modelado (`supabase/`), mas o app ainda **não lê/grava** nele — ao recarregar a página
> os dados voltam ao inicial. A integração (login + queries) é o próximo passo.

## Rodar localmente

```bash
npm install
npm run dev        # http://localhost:3000
```

## 1) GitHub

```bash
git init
git add .
git commit -m "Contrabaixo Studio — layout Apple"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/contrabaixo-studio.git
git push -u origin main
```

## 2) Vercel

1. Em **vercel.com → Add New → Project**, importe o repositório do GitHub.
2. A Vercel detecta o Next.js sozinha (já existe um `vercel.json`). Clique em **Deploy**.
3. Ao conectar o Supabase, adicione em **Settings → Environment Variables** as chaves do `.env.example`.

Sem Git: descompacte e rode `npx vercel` dentro da pasta (CLI da Vercel).

## 3) Supabase

1. Crie um projeto em **supabase.com**.
2. **SQL Editor → New query**: cole `supabase/schema.sql` e rode. Depois `supabase/seed.sql`.
3. **Authentication → Users → Add user**: crie o usuário do professor.
4. Promova-o a administrador (SQL Editor):
   ```sql
   update public.profiles set role = 'admin' where email = 'seu-email@exemplo.com';
   ```
5. **Project Settings → API**: copie *Project URL* e *anon key* para `.env.local` / Vercel.

> `SUPABASE_SERVICE_ROLE_KEY` é secreta: use **apenas no servidor** e nunca com o prefixo `NEXT_PUBLIC_`.

## Regras de negócio

- **Dois perfis:** Painel do Professor (Admin) e Portal do Aluno.
- **LGPD para menores de 18 anos:** responsável legal obrigatório, com registro de aceite.
- **Cursos e avaliações de múltipla escolha:** liberação sequencial ou manual, correção automática com nota e opção de refazer.
- **Aulas, desmarcar e reagendar:** aulas concluídas por padrão; ao desmarcar, reagenda na hora ou mantém alerta pendente.
- **Financeiro com tolerância de 7 dias:** até 7 dias após o vencimento o acesso segue liberado; a partir do 8º dia é
  bloqueado até liberação manual do professor.

## Estrutura

```
src/
  app/                 layout, página, estilos globais (tokens Apple + vidro) e ícone
  components/
    BassPlatformApp.tsx  telas do Professor e do Aluno + toda a lógica
    ui/kit.tsx           componentes visuais (vidro, ícones, botões, sheet, toast...)
  lib/                 regras de domínio (LGPD, tolerância de 7 dias) e dados de exemplo
  types/               tipos TypeScript
supabase/              schema.sql (tabelas + RLS) e seed.sql (aulas e avaliações)
```
