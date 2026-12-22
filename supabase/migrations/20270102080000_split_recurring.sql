-- A repeating bill has no separate template. The latest expense of a series is
-- copied on its next date, so editing it changes later bills and never old ones.
alter table public.split_expenses add column series_id uuid;

create table public.split_recurring (
  -- One schedule per series, held by its latest expense.
  series_id uuid primary key,
  expense_id uuid not null unique references public.split_expenses(id) on delete cascade,
  ledger_id uuid not null references public.split_ledgers(id) on delete cascade,
  frequency text not null check (frequency in ('weekly','biweekly','monthly','yearly')),
  -- Dates count from here, so a bill on the 31st returns to it after a short month.
  anchor_on date not null,
  -- The expense date this schedule was made for. A different date moves the schedule.
  dated_on date not null,
  next_on date not null
);
create index split_recurring_due on public.split_recurring(next_on);
create index split_recurring_ledger on public.split_recurring(ledger_id);
alter table public.split_recurring enable row level security;
revoke all on public.split_recurring from public,anon,authenticated;
grant select on public.split_recurring to authenticated;
create policy member_recurring on public.split_recurring for select to authenticated
  using (exists (select 1 from public.split_ledgers l where l.id=ledger_id));

alter table public.split_activity
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined',
    'expense_added','expense_edited','expense_deleted','expense_restored','refund_added',
    'default_changed','simplified','restored','payment_recorded','payment_reversed',
    'comment_added','member_left','member_removed','group_deleted','group_restored',
    'repeat_set','repeat_stopped','bill_added'));

-- Same as before, except that automatic events have no actor to name.
create or replace function split_private.stamp_alias() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name='split_members' then
    new.display_alias := split_private.alias_for(new.user_id);
  elsif new.event_type<>'declined' and new.actor_id is not null then
    new.actor_alias := split_private.alias_for(new.actor_id);
  end if;
  return new;
end;
$$;

-- The first date after after_date. Expects after_date to be on or after the anchor.
create function split_private.next_bill_date(anchor date,frequency text,after_date date) returns date
language plpgsql immutable set search_path = '' as $$
declare
  step_days integer := case frequency when 'weekly' then 7 when 'biweekly' then 14 end;
  step_months integer := case frequency when 'monthly' then 1 when 'yearly' then 12 end;
  steps integer;
  candidate date;
begin
  if step_days is not null then
    return anchor+((after_date-anchor)/step_days+1)*step_days;
  end if;
  steps := ((extract(year from after_date)-extract(year from anchor))*12
    +extract(month from after_date)-extract(month from anchor))::integer/step_months;
  candidate := anchor+make_interval(months=>steps*step_months);
  if candidate>after_date then return candidate; end if;
  return anchor+make_interval(months=>(steps+1)*step_months);
end;
$$;

-- Amounts are INR only, so due dates follow the Indian calendar.
create function split_private.bill_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kolkata')::date; $$;

-- Callers hold the ledger lock. A null actor means the scheduler.
create function split_private.stop_repeat(target uuid,actor uuid) returns void
language plpgsql set search_path = '' as $$
declare
  entry public.split_expenses;
begin
  delete from public.split_recurring where expense_id=target;
  if not found then return; end if;
  select * into entry from public.split_expenses where id=target;
  perform split_private.record_expense_event(entry,actor,'repeat_stopped',gen_random_uuid(),sha256(uuid_send(target)));
end;
$$;

-- Save an expense and its repeat choice together. A null choice stops it.
create function public.save_split_bill(
  p_user uuid,p_request uuid,p_ledger uuid,p_revision integer,p_data jsonb,p_repeat text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  target uuid;
  entry public.split_expenses;
  schedule public.split_recurring;
begin
  if p_data->>'type' is null or p_data->>'type' not in ('purchase','iou')
    then raise invalid_parameter_value; end if;
  target := public.save_split_expense(p_user,p_request,p_ledger,p_revision,p_data);
  select * into entry from public.split_expenses where id=target for update;
  select * into schedule from public.split_recurring where series_id=entry.series_id for update;
  -- A newer bill already carries the schedule. Changing it here would start a second one.
  if schedule.expense_id<>target then
    raise exception 'Edit the latest bill' using errcode='PT425'; end if;
  if p_repeat is null then
    perform split_private.stop_repeat(target,actor);
    return target;
  end if;
  if schedule.frequency=p_repeat and schedule.dated_on=entry.occurred_on then return target; end if;

  if entry.series_id is null then
    update public.split_expenses set series_id=target where id=target returning * into entry;
  end if;
  -- An old expense starts from today. Missed dates before that were never promised.
  insert into public.split_recurring(series_id,expense_id,ledger_id,frequency,anchor_on,dated_on,next_on)
    values(entry.series_id,target,entry.ledger_id,p_repeat,entry.occurred_on,entry.occurred_on,
      split_private.next_bill_date(entry.occurred_on,p_repeat,greatest(entry.occurred_on,split_private.bill_today())))
    on conflict (series_id) do update set frequency=excluded.frequency,anchor_on=excluded.anchor_on,
      dated_on=excluded.dated_on,next_on=excluded.next_on;
  perform split_private.record_expense_event(entry,actor,'repeat_set',gen_random_uuid(),sha256(uuid_send(target)));
  return target;
end;
$$;

-- Copy the latest bill once and hand the schedule to the copy.
create function split_private.add_next_bill(schedule public.split_recurring) returns public.split_recurring
language plpgsql set search_path = '' as $$
declare
  entry public.split_expenses;
begin
  insert into public.split_expenses(ledger_id,creator_id,type,title,category,note,occurred_on,currency,
      total_minor,method,series_id)
    select ledger_id,creator_id,type,title,category,note,schedule.next_on,currency,total_minor,method,series_id
    from public.split_expenses where id=schedule.expense_id returning * into entry;
  insert into public.split_expense_payers(expense_id,member_id,amount_minor)
    select entry.id,member_id,amount_minor from public.split_expense_payers where expense_id=schedule.expense_id;
  insert into public.split_expense_shares(expense_id,member_id,amount_minor,allocation_input)
    select entry.id,member_id,amount_minor,allocation_input
    from public.split_expense_shares where expense_id=schedule.expense_id;
  update public.split_recurring set expense_id=entry.id,dated_on=entry.occurred_on,
      next_on=split_private.next_bill_date(anchor_on,frequency,next_on)
    where series_id=schedule.series_id returning * into schedule;
  perform split_private.record_expense_event(entry,null,'bill_added',gen_random_uuid(),sha256(uuid_send(entry.id)));
  return schedule;
end;
$$;

-- Runs every hour. The ledger lock and the moved next date make overlapping or
-- late runs safe: each missed date is added once.
create function split_private.add_due_bills(today date default split_private.bill_today()) returns void
language plpgsql security definer set search_path = '' as $$
declare
  due record;
  ledger public.split_ledgers;
  schedule public.split_recurring;
begin
  for due in select series_id,ledger_id from public.split_recurring where next_on<=today order by ledger_id,series_id loop
    begin
      select * into ledger from public.split_ledgers where id=due.ledger_id for update;
      select * into schedule from public.split_recurring where series_id=due.series_id and next_on<=today for update;
      if not found then continue; end if;
      if ledger.archived_at is not null then
        -- Restoring a deleted group must not bring back the bills it missed.
        update public.split_recurring set next_on=split_private.next_bill_date(anchor_on,frequency,today)
          where series_id=schedule.series_id;
      elsif not split_private.has_active_people(schedule.expense_id) or (ledger.kind='direct'
        and (select count(*) from public.split_members where ledger_id=ledger.id and status='active')<>2) then
        perform split_private.stop_repeat(schedule.expense_id,null);
      else
        while schedule.next_on<=today loop
          schedule := split_private.add_next_bill(schedule);
        end loop;
      end if;
    exception when others then
      -- One broken series must not block the rest. It is tried again next hour.
      raise warning 'Repeating bill % failed: %',due.series_id,sqlstate;
    end;
  end loop;
end;
$$;

-- Deleting the latest bill ends the series. Its own event already explains it.
create function split_private.end_deleted_series() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.split_recurring where expense_id=new.id;
  return new;
end;
$$;
create trigger split_expense_ends_series after update of deleted_at on public.split_expenses
  for each row when (old.deleted_at is null and new.deleted_at is not null)
  execute function split_private.end_deleted_series();

-- A bill cannot be split with someone who left.
create function split_private.stop_member_repeats() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
begin
  for target in select r.expense_id from public.split_recurring r where r.ledger_id=new.ledger_id
    and (exists (select 1 from public.split_expense_payers p where p.expense_id=r.expense_id and p.member_id=new.user_id)
      or exists (select 1 from public.split_expense_shares s where s.expense_id=r.expense_id and s.member_id=new.user_id))
    order by r.series_id
  loop perform split_private.stop_repeat(target,auth.uid()); end loop;
  return new;
end;
$$;
create trigger split_member_left_repeats after update of status on public.split_members
  for each row when (old.status='active' and new.status='left')
  execute function split_private.stop_member_repeats();

revoke all on function split_private.next_bill_date(date,text,date),split_private.bill_today(),
  split_private.stop_repeat(uuid,uuid),split_private.add_next_bill(public.split_recurring),
  split_private.add_due_bills(date),split_private.end_deleted_series(),split_private.stop_member_repeats(),
  public.save_split_bill(uuid,uuid,uuid,integer,jsonb,text) from public,anon,authenticated;
grant execute on function public.save_split_bill(uuid,uuid,uuid,integer,jsonb,text) to authenticated;

-- 35 minutes past the hour is just after midnight in India (18:30 UTC).
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('add-due-split-bills','35 * * * *','select split_private.add_due_bills()');
