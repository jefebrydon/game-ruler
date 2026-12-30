create table public.rulebook_contexts (
  rulebook_id uuid primary key references public.rulebooks(id) on delete cascade,
  pages jsonb not null check (jsonb_typeof(pages) = 'array' and jsonb_array_length(pages) > 0)
);
alter table public.rulebook_contexts enable row level security;
revoke all on public.rulebook_contexts from public, anon, authenticated;
grant select, insert, update, delete on public.rulebook_contexts to service_role;

create table public.question_limits (
  client_hash text primary key, bucket timestamptz not null, requests integer not null
);
alter table public.question_limits enable row level security;
revoke all on public.question_limits from public, anon, authenticated;
grant select, insert, update, delete on public.question_limits to service_role;
create function public.allow_question(client_key text) returns boolean
language plpgsql set search_path = '' as $$
declare
  current_minute timestamptz := date_trunc('minute', now());
  hits integer;
begin
  delete from public.question_limits where bucket < current_minute - interval '5 minutes';
  insert into public.question_limits as q values(client_key,current_minute,1)
    on conflict(client_hash) do update set bucket=current_minute,
      requests=case when q.bucket=current_minute then q.requests+1 else 1 end
    returning requests into hits;
  return hits <= 12;
end;
$$;
revoke all on function public.allow_question(text) from public, anon, authenticated;
grant execute on function public.allow_question(text) to service_role;
