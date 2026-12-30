-- Same-day expenses show the newest first. The arguments stay the same for installed apps.
create or replace function public.split_friend_history(p_user uuid,p_friend uuid,p_date date,p_id uuid)
returns table(id uuid,title text,occurred_on date,total_minor bigint,currency text,group_name text,type text,
  category text,payer_count integer,payer_id uuid,payer_name text,debt_minor bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  if not exists (select 1 from public.split_friendships
    where first_id=least(p_user,p_friend) and second_id=greatest(p_user,p_friend))
    then raise insufficient_privilege; end if;
  return query
    select e.id,e.title,e.occurred_on,e.total_minor,e.currency,
      case when l.kind='group' then l.name end,e.type,e.category,
      (select count(*)::integer from public.split_expense_payers p where p.expense_id=e.id),
      payer.member_id,payer.display_alias,split_private.expense_debt(e.id,p_user,p_friend)
    from public.split_members a join public.split_members b on b.ledger_id=a.ledger_id
    join public.split_ledgers l on l.id=a.ledger_id
    join public.split_expenses e on e.ledger_id=l.id
    left join lateral (
      select p.member_id,m.display_alias from public.split_expense_payers p
      left join public.split_members m on m.ledger_id=e.ledger_id and m.user_id=p.member_id
      where p.expense_id=e.id order by p.member_id limit 1
    ) payer on true
    where a.user_id=p_user and b.user_id=p_friend and a.status='active' and b.status='active'
      and l.archived_at is null and e.deleted_at is null and (p_date is null or (e.occurred_on,e.created_at,e.id)<(p_date,
        (select last_row.created_at from public.split_expenses last_row where last_row.id=p_id),p_id))
      and not exists (
        select 1 from unnest(array[p_user,p_friend]) person
        where not exists (select 1 from public.split_expense_payers p where p.expense_id=e.id and p.member_id=person)
          and not exists (select 1 from public.split_expense_shares s where s.expense_id=e.id and s.member_id=person and s.amount_minor>0)
      )
    order by e.occurred_on desc,e.created_at desc,e.id desc limit 30;
end;
$$;
