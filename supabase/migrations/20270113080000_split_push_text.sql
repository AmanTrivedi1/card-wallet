-- Says who changed what, with the amount and what it means for the person reading it.
-- The decimals must match src/features/split/shared/currencies.ts.
create function split_private.money_text(amount bigint,currency text) returns text
language sql immutable set search_path = '' as $$
  with unit as (
    select case
      when currency in ('JPY','KRW','VND') then 1
      when currency in ('BHD','KWD','OMR') then 1000
      else 100
    end as size
  )
  select case when currency='INR'
      then '₹' || to_char(amount/size,'FM99,99,99,99,99,99,99,990')
      else currency || ' ' || to_char(amount/size,'FM999,999,999,999,990')
    end
    || case when amount%size=0 then ''
      else '.' || lpad((amount%size)::text,length(size::text)-1,'0') end
  from unit
$$;

create function split_private.push_text(event public.split_activity,reader uuid) returns text
language plpgsql stable set search_path = '' as $$
declare
  actor text := coalesce(event.actor_alias,'Member');
  entry public.split_expenses;
  payment public.split_settlements;
  money text;
  net bigint;
begin
  if event.settlement_id is not null then
    select * into payment from public.split_settlements where id=event.settlement_id;
    money := split_private.money_text(payment.amount_minor,payment.currency);
    return case
      when event.event_type='payment_reversed' then actor || ' reversed a payment of ' || money || '.'
      when reader=payment.sender_id then actor || ' recorded your payment of ' || money || '.'
      else split_private.alias_for(payment.sender_id) || ' paid '
        || case when reader=payment.recipient_id then 'you' else split_private.alias_for(payment.recipient_id) end
        || ' ' || money || '.'
    end;
  end if;

  select * into entry from public.split_expenses where id=event.expense_id;
  if event.event_type='comment_added' then
    return actor || ' commented on “' || entry.title || '”.';
  end if;

  money := split_private.money_text(entry.total_minor,entry.currency);
  if event.event_type='refund_added' then
    return actor || ' recorded a refund of ' || money || ' for “' || entry.title || '”.';
  elsif event.event_type='expense_deleted' then
    return actor || ' deleted “' || entry.title || '”, ' || money || '.';
  end if;

  select coalesce((select amount_minor from public.split_expense_payers where expense_id=entry.id and member_id=reader),0)
      -coalesce((select amount_minor from public.split_expense_shares where expense_id=entry.id and member_id=reader),0)
    into net;
  return actor
    || case event.event_type
      when 'expense_edited' then ' edited “'
      when 'expense_restored' then ' restored “'
      else ' added “'
    end || entry.title || '”, ' || money || '.'
    || case
      when entry.type='refund' or net=0 then ''
      when net<0 then ' You owe ' || split_private.money_text(-net,entry.currency) || '.'
      else ' You get back ' || split_private.money_text(net,entry.currency) || '.'
    end;
end;
$$;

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

revoke all on function split_private.money_text(bigint,text),
  split_private.push_text(public.split_activity,uuid) from public,anon,authenticated;
