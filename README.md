# BurguerBom

Aplicação web com frontend servido pelo Node.js, autenticação do Supabase e dados persistidos no Supabase Postgres.

## Requisitos

- Node.js 22 ou superior
- Projeto Supabase

## Configuração

1. No Supabase, abre o **SQL Editor** e executa [`supabase/schema.sql`](./supabase/schema.sql).
2. Copia `.env.example` para `.env` e preenche `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` em **Project Settings > API**. A chave `service_role` é secreta: nunca a coloques no frontend nem a publiques.
3. Na raiz do projeto, executa:

   ```powershell
   npm install
   npm start
   ```

4. Abre `http://localhost:3000`. Não abras o `index.html` diretamente nem uses Live Server: a aplicação precisa do servidor Node.

## Deploy no Vercel

1. Executa `supabase/schema.sql` no Supabase antes de publicar.
2. Envia o projeto para o GitHub e importa o repositório no Vercel. A configuração [`vercel.json`](./vercel.json) encaminha pedidos para o Express em `server.js`; os ficheiros públicos estão em `public/`.
3. Em **Project Settings > Environment Variables**, configura `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` para os ambientes Production e Preview que vais utilizar. Usa a chave secreta apenas como variável de ambiente do servidor; nunca a publiques no GitHub nem a coloques no frontend.
4. Publica primeiro um Preview e testa `/api/health`, criação/início de sessão, encomendas e bloqueio de clientes antes de promover para Production.

## Preparar o repositório GitHub

Na raiz do projeto:

```powershell
git init
git add .
git commit -m "Preparar plataforma BurguerBom"
git branch -M main
git remote add origin https://github.com/UTILIZADOR/REPOSITORIO.git
git push -u origin main
```

Substitui `UTILIZADOR/REPOSITORIO` pelo endereço do teu repositório. Antes do primeiro `git add`, confirma que `.env` está ignorado pelo Git. A chave `SUPABASE_SERVICE_ROLE_KEY` deve existir apenas no ficheiro `.env` local ou nas variáveis de ambiente do Vercel.

## Primeiro superadministrador

1. Cria uma conta pela opção **Entrar > Criar conta**.
2. No SQL Editor do Supabase, promove o utilizador criado. Substitui o email pelo email dessa conta:

   ```sql
   update public.profiles
   set role = 'superadmin'
   where email = 'o-teu-email@exemplo.com';
   ```

3. Termina a sessão e inicia novamente para carregar as permissões administrativas.

O superadministrador pode criar outros administradores na plataforma. Não existem contas de demonstração nem palavras-passe guardadas no código.

## API

- `GET /api/health` — estado do servidor.
- `POST /api/auth/register` e `POST /api/auth/login` — criação de conta e início de sessão.
- `GET /api/auth/me` — validação da sessão atual.
- `GET /api/state` — catálogo público ou dados filtrados para a conta autenticada.
- `GET /api/state/version` — versão do estado para sincronização entre sessões.
- `PUT /api/state` — gravação de alterações, com permissões verificadas no servidor.
- `POST /api/admin/staff` — criação de contas administrativas, exclusiva do superadministrador.

O backend valida a sessão com Supabase Auth; a chave de serviço só é usada no servidor. As tabelas bloqueiam acesso direto de clientes e a API filtra os dados pessoais por utilizador. O estado atual da aplicação é guardado como JSONB em `platform_state`; os perfis e funções ficam em `profiles`.

## Nota de migração

Os dados e contas guardados anteriormente no `localStorage` não são importados. Por segurança, as antigas palavras-passe de demonstração não são reutilizadas; cada utilizador deve criar uma conta no Supabase.
