alter table public.adventures
  add column if not exists route_segments jsonb;
