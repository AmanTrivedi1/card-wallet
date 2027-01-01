-- What each person wants to hear about in Split. Without a row, everything is on.
create table public.push_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  expenses boolean not null default true,
  comments boolean not null default true,
  payments boolean not null default true
);

create table public.split_muted_groups (
  user_id uuid not null references auth.users(id) on delete cascade,
  ledger_id uuid not null references public.split_ledgers(id) on delete cascade,
  primary key (user_id,ledger_id)
);
create index split_muted_groups_ledger on public.split_muted_groups(ledger_id);

alter table public.push_settings enable row level security;
alter table public.split_muted_groups enable row level security;
revoke all on public.push_settings,public.split_muted_groups from public,anon,authenticated;
grant select,insert,update on public.push_settings to authenticated;
grant select,insert,delete on public.split_muted_groups to authenticated;

create policy read_own_push_settings on public.push_settings for select to authenticated
  using ((select auth.uid())=user_id);
create policy add_own_push_settings on public.push_settings for insert to authenticated
  with check ((select auth.uid())=user_id);
create policy change_own_push_settings on public.push_settings for update to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

create policy read_own_muted_groups on public.split_muted_groups for select to authenticated
  using ((select auth.uid())=user_id);
create policy mute_own_groups on public.split_muted_groups for insert to authenticated
  with check ((select auth.uid())=user_id and exists (select 1 from public.split_members m
    where m.ledger_id=split_muted_groups.ledger_id and m.user_id=(select auth.uid()) and m.status='active'));
create policy unmute_own_groups on public.split_muted_groups for delete to authenticated
  using ((select auth.uid())=user_id);

create or replace function split_private.push_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into split_private.push_checks(request_id,token)
    select net.http_post(
        url := 'https://exp.host/--/api/v2/push/send',
        body := jsonb_build_object(
          'to',d.token,
          'title',case when l.kind='group' then l.name else 'Split' end,
          'body',split_private.push_text(new,m.user_id),
          'channelId','split-activity',
          'priority','high',
          'data',jsonb_strip_nulls(jsonb_build_object('expenseId',new.expense_id,'paymentId',new.settlement_id))),
        timeout_milliseconds := 10000),
      d.token
    from public.split_members m
      join public.split_ledgers l on l.id=m.ledger_id
      join public.push_devices d on d.user_id=m.user_id
      left join public.push_settings s on s.user_id=m.user_id
    where m.ledger_id=new.ledger_id and m.status='active' and m.user_id<>new.actor_id
      and coalesce(case
        when new.event_type='comment_added' then s.comments
        when new.event_type in ('payment_recorded','payment_reversed') then s.payments
        else s.expenses
      end,true)
      and not exists (select 1 from public.split_muted_groups g
        where g.ledger_id=m.ledger_id and g.user_id=m.user_id)
      and not exists (select 1 from public.split_blocks b
        where (b.user_id,b.blocked_id) in ((m.user_id,new.actor_id),(new.actor_id,m.user_id)));
  return new;
exception when others then
  -- Saving the change matters more than announcing it.
  raise warning 'Split push not sent: %',sqlstate;
  return new;
end;
$$;
