-- Tells the other members' phones about a change. pg_net sends after the change is committed.
create extension if not exists pg_net with schema extensions;

-- Requests to Expo that still need an answer, so phones that are gone can be removed.
create table split_private.push_checks (
  request_id bigint primary key,
  token text not null references public.push_devices(token) on delete cascade,
  created_at timestamptz not null default now()
);
alter table split_private.push_checks enable row level security;
create index push_checks_token on split_private.push_checks(token);
revoke all on split_private.push_checks from public,anon,authenticated;

create function split_private.push_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into split_private.push_checks(request_id,token)
    select net.http_post(
        url := 'https://exp.host/--/api/v2/push/send',
        body := jsonb_build_object(
          'to',d.token,
          'title','New activity in Split',
          'body','Open the app to see what changed.',
          'channelId','split-activity',
          'priority','high',
          'data',jsonb_strip_nulls(jsonb_build_object('expenseId',new.expense_id,'paymentId',new.settlement_id))),
        timeout_milliseconds := 10000),
      d.token
    from public.split_members m join public.push_devices d on d.user_id=m.user_id
    where m.ledger_id=new.ledger_id and m.status='active' and m.user_id<>new.actor_id
      and not exists (select 1 from public.split_blocks b
        where (b.user_id,b.blocked_id) in ((m.user_id,new.actor_id),(new.actor_id,m.user_id)));
  return new;
exception when others then
  -- Saving the change matters more than announcing it.
  raise warning 'Split push not sent: %',sqlstate;
  return new;
end;
$$;

-- Repeating bills are left out. The server adds them at night, and the app already reminds about them.
create trigger split_activity_push after insert on public.split_activity
  for each row when (new.event_type in ('expense_added','expense_edited','expense_deleted',
    'expense_restored','refund_added','comment_added','payment_recorded','payment_reversed'))
  execute function split_private.push_activity();

-- Expo answers twice: at once with a ticket, and about 15 minutes later with a receipt.
create function split_private.check_pushes() returns void
language plpgsql set search_path = '' as $$
begin
  delete from public.push_devices d
    using split_private.push_checks c, net._http_response r
    where d.token=c.token and r.id=c.request_id and r.status_code=200
      and jsonb_path_exists(r.content::jsonb,'$.data.**.error ? (@ == "DeviceNotRegistered")');

  with answered as (
    delete from split_private.push_checks c using net._http_response r
      where r.id=c.request_id and r.created<now()-interval '15 minutes'
      returning c.token,case when r.status_code=200 then r.content::jsonb#>>'{data,id}' end as ticket
  )
  insert into split_private.push_checks(request_id,token)
    select net.http_post(
        url := 'https://exp.host/--/api/v2/push/getReceipts',
        body := jsonb_build_object('ids',jsonb_build_array(ticket)),
        timeout_milliseconds := 10000),
      token
    from answered where ticket is not null;

  -- pg_net keeps an answer for 6 hours.
  delete from split_private.push_checks where created_at<now()-interval '6 hours';
end;
$$;

revoke all on function split_private.push_activity(),split_private.check_pushes()
  from public,anon,authenticated;

select cron.schedule('check-split-pushes','50 * * * *','select split_private.check_pushes()');
