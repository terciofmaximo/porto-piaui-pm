-- ============================================================
-- Porto Piauí — Project Management App
-- Migration 001: Schema inicial
-- ============================================================

-- Extensões
create extension if not exists "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================
create type task_status as enum (
  'nao_iniciado',
  'em_andamento',
  'concluido',
  'atrasado',
  'bloqueado'
);

create type task_type as enum (
  'task',
  'marco'
);

create type frente_code as enum (
  'JUR',
  'ENG',
  'OPS',
  'LOG',
  'REG',
  'FIN',
  'GOV'
);

create type user_role as enum (
  'admin',
  'editor',
  'viewer'
);

-- ============================================================
-- PROFILES (extensão do auth.users do Supabase)
-- ============================================================
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null,
  email         text not null,
  role          user_role not null default 'viewer',
  avatar_url    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================
-- PROJECTS
-- ============================================================
create table projects (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  description   text,
  client        text,
  start_week    int not null default 1,
  total_weeks   int not null default 13,
  start_date    date not null,
  created_by    uuid references profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================
-- FRENTES DE TRABALHO
-- ============================================================
create table frentes (
  id            uuid primary key default uuid_generate_v4(),
  project_id    uuid not null references projects(id) on delete cascade,
  code          frente_code not null,
  name          text not null,
  color_hex     text not null,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- TASKS (tarefas + marcos)
-- ============================================================
create table tasks (
  id            uuid primary key default uuid_generate_v4(),
  project_id    uuid not null references projects(id) on delete cascade,
  frente_id     uuid not null references frentes(id) on delete cascade,
  task_type     task_type not null default 'task',
  title         text not null,
  description   text,
  responsible   text,
  assigned_to   uuid references profiles(id),
  week_start    int not null,
  week_end      int not null,
  status        task_status not null default 'nao_iniciado',
  progress_pct  int not null default 0 check (progress_pct between 0 and 100),
  is_critical   boolean not null default false,
  depends_on    uuid[] default '{}',        -- array de task ids
  notes         text,
  sort_order    int not null default 0,
  created_by    uuid references profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint week_order check (week_end >= week_start)
);

-- ============================================================
-- AUDIT LOG (histórico de alterações)
-- ============================================================
create table task_audit_log (
  id            uuid primary key default uuid_generate_v4(),
  task_id       uuid not null references tasks(id) on delete cascade,
  project_id    uuid not null references projects(id) on delete cascade,
  changed_by    uuid references profiles(id),
  changed_at    timestamptz not null default now(),
  field_name    text not null,
  old_value     text,
  new_value     text
);

-- ============================================================
-- COMMENTS
-- ============================================================
create table task_comments (
  id            uuid primary key default uuid_generate_v4(),
  task_id       uuid not null references tasks(id) on delete cascade,
  author_id     uuid not null references profiles(id),
  body          text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================
-- PROJECT MEMBERS (controle de acesso por projeto)
-- ============================================================
create table project_members (
  project_id    uuid not null references projects(id) on delete cascade,
  user_id       uuid not null references profiles(id) on delete cascade,
  role          user_role not null default 'viewer',
  joined_at     timestamptz not null default now(),
  primary key (project_id, user_id)
);

-- ============================================================
-- INDEXES
-- ============================================================
create index idx_tasks_project     on tasks(project_id);
create index idx_tasks_frente      on tasks(frente_id);
create index idx_tasks_status      on tasks(status);
create index idx_tasks_assigned    on tasks(assigned_to);
create index idx_audit_task        on task_audit_log(task_id);
create index idx_audit_project     on task_audit_log(project_id);
create index idx_comments_task     on task_comments(task_id);
create index idx_members_user      on project_members(user_id);

-- ============================================================
-- UPDATED_AT trigger
-- ============================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated   before update on profiles   for each row execute function set_updated_at();
create trigger trg_projects_updated   before update on projects   for each row execute function set_updated_at();
create trigger trg_tasks_updated      before update on tasks      for each row execute function set_updated_at();
create trigger trg_comments_updated   before update on task_comments for each row execute function set_updated_at();

-- ============================================================
-- AUTO-CREATE PROFILE on signup
-- ============================================================
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'viewer'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table profiles         enable row level security;
alter table projects         enable row level security;
alter table frentes          enable row level security;
alter table tasks            enable row level security;
alter table task_audit_log   enable row level security;
alter table task_comments    enable row level security;
alter table project_members  enable row level security;

-- Profiles: usuário vê o próprio perfil; admins veem todos
create policy "profiles_select_own"   on profiles for select using (auth.uid() = id);
create policy "profiles_update_own"   on profiles for update using (auth.uid() = id);

-- Projects: membro do projeto pode ver; admin pode criar
create policy "projects_select_member" on projects for select
  using (
    exists (
      select 1 from project_members
      where project_id = projects.id and user_id = auth.uid()
    )
  );

create policy "projects_insert_admin" on projects for insert
  with check (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "projects_update_admin" on projects for update
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Frentes: mesmo acesso que projects
create policy "frentes_select" on frentes for select
  using (
    exists (
      select 1 from project_members
      where project_id = frentes.project_id and user_id = auth.uid()
    )
  );

create policy "frentes_write_editor" on frentes for all
  using (
    exists (
      select 1 from project_members
      where project_id = frentes.project_id
        and user_id = auth.uid()
        and role in ('admin', 'editor')
    )
  );

-- Tasks: membros veem; editors e admins editam
create policy "tasks_select" on tasks for select
  using (
    exists (
      select 1 from project_members
      where project_id = tasks.project_id and user_id = auth.uid()
    )
  );

create policy "tasks_write_editor" on tasks for insert
  with check (
    exists (
      select 1 from project_members
      where project_id = tasks.project_id
        and user_id = auth.uid()
        and role in ('admin', 'editor')
    )
  );

create policy "tasks_update_editor" on tasks for update
  using (
    exists (
      select 1 from project_members
      where project_id = tasks.project_id
        and user_id = auth.uid()
        and role in ('admin', 'editor')
    )
  );

-- Audit log: apenas leitura para membros
create policy "audit_select" on task_audit_log for select
  using (
    exists (
      select 1 from project_members
      where project_id = task_audit_log.project_id and user_id = auth.uid()
    )
  );

-- Comments
create policy "comments_select" on task_comments for select
  using (
    exists (
      select 1 from tasks t
      join project_members pm on pm.project_id = t.project_id
      where t.id = task_comments.task_id and pm.user_id = auth.uid()
    )
  );

create policy "comments_insert" on task_comments for insert
  with check (author_id = auth.uid());

create policy "comments_update_own" on task_comments for update
  using (author_id = auth.uid());

-- Project members
create policy "members_select" on project_members for select
  using (
    user_id = auth.uid() or
    exists (
      select 1 from project_members pm2
      where pm2.project_id = project_members.project_id
        and pm2.user_id = auth.uid()
        and pm2.role = 'admin'
    )
  );
