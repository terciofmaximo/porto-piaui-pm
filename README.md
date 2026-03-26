# Porto Piauí — Project Management App
**Stack:** React 18 + TypeScript + Supabase + Vite · Deploy: Vercel

---

## Estrutura de arquivos

```
porto-piaui-pm/
├── supabase/migrations/
│   ├── 001_initial_schema.sql   ← schema completo com RLS
│   └── 002_seed_czarnikow.sql   ← 62 tarefas + 7 marcos
├── src/
│   ├── types/database.ts        ← todos os tipos TypeScript
│   ├── lib/
│   │   ├── supabase.ts          ← client + queries tipadas
│   │   └── constants.ts         ← cores Porto Piauí, labels, semanas
│   ├── hooks/
│   │   └── useProject.ts        ← useAuth, useTasks, useTaskStats, useCurrentWeek
│   ├── components/
│   │   ├── gantt/GanttChart.tsx ← Gantt interativo com barras coloridas
│   │   ├── tasks/TaskDrawer.tsx ← painel lateral: editar status, progresso, comentários
│   │   └── dashboard/Dashboard.tsx ← KPIs, barras de progresso por frente
│   └── App.tsx                  ← roteamento views, login, topbar, filtros
├── .env.example
├── package.json
└── README.md
```

---

## Setup em 5 passos

### 1. Criar projeto no Supabase
- Acesse https://supabase.com → New Project
- Anote: `Project URL` e `anon public key`

### 2. Rodar as migrations
No SQL Editor do Supabase, execute em ordem:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_seed_czarnikow.sql`

### 3. Criar o primeiro usuário admin
No SQL Editor:
```sql
-- Após fazer o primeiro signup no app:
UPDATE profiles SET role = 'admin' WHERE email = 'seu@email.com';

-- Adicionar ao projeto:
INSERT INTO project_members (project_id, user_id, role)
SELECT 'aaaaaaaa-0000-0000-0000-000000000001', id, 'admin'
FROM profiles WHERE email = 'seu@email.com';
```

### 4. Instalar e rodar localmente
```bash
cd porto-piaui-pm
cp .env.example .env.local
# Preencher VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

npm install
npm run dev
```

### 5. Deploy no Vercel
```bash
npm install -g vercel
vercel

# Adicionar variáveis de ambiente no Vercel Dashboard:
# VITE_SUPABASE_URL
# VITE_SUPABASE_ANON_KEY
```

---

## Permissões de usuário

| Role    | Ver | Editar tarefas | Gerenciar membros |
|---------|-----|----------------|-------------------|
| admin   | ✓   | ✓              | ✓                 |
| editor  | ✓   | ✓              | ✗                 |
| viewer  | ✓   | ✗              | ✗                 |

---

## Próximas features (Claude Code)

Itens para construir incrementalmente nas próximas sessões:

- [ ] **Audit log automático** — trigger Supabase que registra cada UPDATE em tasks
- [ ] **Notificações por email** — Supabase Edge Function (sendgrid) para tarefas atrasadas
- [ ] **Convidar membros** — tela de admin para adicionar usuários ao projeto
- [ ] **Exportar PDF** — snapshot do Gantt atual em PDF para apresentação
- [ ] **Drag-and-drop** — arrastar barras no Gantt para reprogramar semanas
- [ ] **Múltiplos projetos** — tela de seleção de projeto na entrada
- [ ] **Modo apresentação** — Gantt full-screen sem controles de edição

---

## Pontos de atenção

**RLS ativo por padrão** — nenhuma tabela é acessível sem autenticação.
Todo acesso passa pela política de `project_members`.

**Realtime habilitado** — alterações feitas por qualquer membro
aparecem em tempo real para todos via `subscribeToTasks()`.

**Semanas vs. datas** — o app trabalha com semanas relativas (S1–S13)
e converte para datas a partir de `START_DATE = '2026-03-23'`
definido em `App.tsx`. Para reusar em outros projetos, basta
alterar essa constante ou criar um campo `start_date` no projeto.
