# Supabase — Contrabaixo Studio

1. Crie um projeto em https://supabase.com
2. Abra **SQL Editor → New query**, cole o conteúdo de **`schema.sql`** e clique em **Run**.
3. Nova query, cole **`seed.sql`** e **Run** (carrega as 3 aulas e as 6 questões de exemplo).
4. **Authentication → Users → Add user**: crie o usuário do professor (e-mail + senha).
5. Promova-o a administrador:

   ```sql
   update public.profiles set role = 'admin' where email = 'seu-email@exemplo.com';
   ```

6. **Project Settings → API**: copie *Project URL* e *anon public key*.
   Coloque no `.env.local` do projeto e nas *Environment Variables* da Vercel
   (modelo em `.env.example`).

Os dois scripts podem ser rodados novamente sem erro e sem duplicar dados.
Todo usuário novo do Auth recebe um perfil `student` automaticamente (trigger `handle_new_user`).

> Segurança: a `service_role key` é secreta. Use só no servidor, nunca no navegador e nunca com prefixo `NEXT_PUBLIC_`.
