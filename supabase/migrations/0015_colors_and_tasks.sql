-- Add missed status to tasks and custom color support to events & weekly_blocks
alter table public.tasks add column if not exists missed boolean not null default false;
alter table public.events add column if not exists color text default 'default';
alter table public.weekly_blocks add column if not exists color text default 'default';
