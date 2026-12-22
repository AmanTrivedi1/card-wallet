-- Spending of the caller's groups and friendships by month, category and currency.
-- Refunds lower every amount in the month they were recorded. Payments between people are
-- not spending. No new tables.
create function public.split_spending(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
begin
  return coalesce((
    with entries as (
      select e.ledger_id,to_char(e.occurred_on,'YYYY-MM') as month,e.category,e.currency,
        case when e.type='refund' then -1 else 1 end as sign,e.total_minor,
        coalesce((select p.amount_minor from public.split_expense_payers p
          where p.expense_id=e.id and p.member_id=actor),0) as paid,
        coalesce((select s.amount_minor from public.split_expense_shares s
          where s.expense_id=e.id and s.member_id=actor),0) as share
      from public.split_expenses e
      join public.split_ledgers l on l.id=e.ledger_id
      join public.split_members m on m.ledger_id=l.id
      where m.user_id=actor and m.status='active' and l.archived_at is null and e.deleted_at is null
    ), spending as (
      select ledger_id,month,category,currency,sum(sign*total_minor)::bigint as total_minor,
        sum(sign*paid)::bigint as paid_minor,sum(sign*share)::bigint as share_minor
      from entries group by ledger_id,month,category,currency
    )
    select jsonb_agg(to_jsonb(s) order by s.month,s.ledger_id,s.category,s.currency) from spending s
  ),'[]');
end;
$$;

revoke all on function public.split_spending(uuid) from public,anon,authenticated;
grant execute on function public.split_spending(uuid) to authenticated;
