-- Remember which private card purchase an expense came from. The source is a
-- keyed hash made on the device, so the server never learns the card or purchase.
create table public.split_purchase_links (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source text not null check (source ~ '^[0-9a-f]{64}$'),
  expense_id uuid not null references public.split_expenses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner_id,source)
);
create index split_purchase_links_expense on public.split_purchase_links(expense_id);
alter table public.split_purchase_links enable row level security;
-- No policies or grants. Only the functions below read and write links.
revoke all on public.split_purchase_links from public,anon,authenticated;

-- Save the expense and its link together. A purchase can be shared again only
-- after its expense or group was deleted.
create function public.save_split_purchase(
  p_user uuid,p_request uuid,p_ledger uuid,p_revision integer,p_data jsonb,p_source text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  expense uuid;
begin
  if p_source is null or p_data->>'expenseId' is not null
    or p_data->>'type' is null or p_data->>'type' not in ('purchase','iou')
    then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text || p_source,0));
  -- A repeated request returns the earlier expense, which must not count as a duplicate.
  expense := public.save_split_expense(p_user,p_request,p_ledger,p_revision,p_data);
  if exists (
    select 1 from public.split_purchase_links k
      join public.split_expenses e on e.id=k.expense_id
      join public.split_ledgers l on l.id=e.ledger_id
      where k.owner_id=actor and k.source=p_source and k.expense_id<>expense
        and e.deleted_at is null and l.archived_at is null
  ) then raise exception 'Already shared' using errcode='PT422'; end if;
  insert into public.split_purchase_links(owner_id,source,expense_id) values(actor,p_source,expense)
    on conflict (owner_id,source) do update set expense_id=excluded.expense_id;
  return expense;
end;
$$;

-- The caller's shared purchases, with their share after refunds. can_open is
-- false when they have since left the group.
create function public.split_shared_purchases(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'source',k.source,'expense_id',e.id,'title',e.title,
      'group_name',case when l.kind='group' then l.name end,
      'share_minor',coalesce((
        select sum(case when s.expense_id=e.id then s.amount_minor else -s.amount_minor end)
        from public.split_expense_shares s join public.split_expenses entry on entry.id=s.expense_id
        where s.member_id=actor and entry.deleted_at is null
          and (entry.id=e.id or entry.original_expense_id=e.id)
      ),0),
      'can_open',exists (select 1 from public.split_members m
        where m.ledger_id=l.id and m.user_id=actor and m.status='active')
    ))
    from public.split_purchase_links k
    join public.split_expenses e on e.id=k.expense_id
    join public.split_ledgers l on l.id=e.ledger_id
    where k.owner_id=actor and e.deleted_at is null and l.archived_at is null
  ),'[]');
end;
$$;

revoke all on function public.save_split_purchase(uuid,uuid,uuid,integer,jsonb,text) from public,anon,authenticated;
revoke all on function public.split_shared_purchases(uuid) from public,anon,authenticated;
grant execute on function public.save_split_purchase(uuid,uuid,uuid,integer,jsonb,text) to authenticated;
grant execute on function public.split_shared_purchases(uuid) to authenticated;
