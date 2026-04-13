create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  status text not null default 'pending',
  created_at timestamp with time zone default now()
);

create index tasks_user_id_idx on tasks(user_id);

alter table tasks enable row level security;

create policy "Users can access own tasks"
on tasks
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);