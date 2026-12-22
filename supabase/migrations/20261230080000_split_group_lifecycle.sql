-- Every active member has the same rights, as in Splitwise. creator_id and role
-- remain as a record and no longer grant anything.
alter table public.split_activity
  add column subject_id uuid references auth.users on delete set null,
  add column subject_alias text,
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined',
    'expense_added','expense_edited','expense_deleted','expense_restored','refund_added',
    'default_changed','simplified','restored','payment_recorded','payment_reversed',
    'comment_added','member_left','member_removed','group_deleted','group_restored'));
create index split_activity_subject on public.split_activity(subject_id) where subject_id is not null;
grant select (subject_id,subject_alias) on public.split_activity to authenticated;

create table public.split_comments (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.split_expenses on delete cascade,
  author_id uuid references auth.users on delete set null,
  author_alias text,
  body text not null check (body=btrim(body) and char_length(body) between 1 and 500 and body ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);
create index split_comment_thread on public.split_comments(expense_id,created_at desc,id desc);
create index split_comment_author on public.split_comments(author_id);
alter table public.split_comments enable row level security;
revoke all on public.split_comments from public,anon,authenticated;
grant select on public.split_comments to authenticated;
create policy member_comments on public.split_comments for select to authenticated
  using (exists (select 1 from public.split_expenses e where e.id=expense_id));

-- Adding a comment writes activity, which already refreshes members. A deletion does not.
create function split_private.notify_comment_deleted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'split:' || m.user_id, true)
    from public.split_expenses e join public.split_members m on m.ledger_id=e.ledger_id
    where e.id=old.expense_id and m.status='active';
  return old;
end;
$$;
create trigger split_comment_deleted after delete on public.split_comments
  for each row execute function split_private.notify_comment_deleted();

create or replace function split_private.remove_account() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.split_ledgers g where exists
    (select 1 from public.split_members m where m.ledger_id=g.id and m.user_id=old.id)
    and not exists (select 1 from public.split_members m where m.ledger_id=g.id and m.user_id<>old.id and m.status='active');
  update public.split_activity set actor_alias=null where actor_id=old.id;
  update public.split_activity set subject_alias=null where subject_id=old.id;
  update public.split_comments set author_alias=null where author_id=old.id;
  delete from public.split_invitations where recipient_digest=sha256(convert_to(lower(btrim(old.email)),'UTF8'));
  return old;
end;
$$;

-- People who left are settled, so their old entries still count. Changing one
-- would leave them with a debt they cannot see. They can be invited back first.
create function split_private.has_left_member(target uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from (
      select expense_id,member_id from public.split_expense_payers
      union all select expense_id,member_id from public.split_expense_shares
    ) p join public.split_expenses e on e.id=p.expense_id
    join public.split_members m on m.ledger_id=e.ledger_id and m.user_id=p.member_id
    where e.id=target and m.status='left'
  );
$$;

-- Same snapshot as before, with entries of people who left.
create or replace function split_private.balance_snapshot(p_user uuid,p_ledger uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  return (
    with mine as (
      select l.* from public.split_ledgers l
      join public.split_members m on m.ledger_id=l.id
      where m.user_id=p_user and m.status='active' and l.archived_at is null
        and (p_ledger is null or l.id=p_ledger)
    ), members as (
      select m.* from public.split_members m join mine l on l.id=m.ledger_id
    ), expenses as (
      select e.id,e.ledger_id,e.currency,e.total_minor,e.type from public.split_expenses e
      join mine l on l.id=e.ledger_id where e.deleted_at is null
    ), entries as (
      select p.expense_id,p.member_id,p.amount_minor paid,0 owed
      from public.split_expense_payers p join expenses e on e.id=p.expense_id
      union all
      select s.expense_id,s.member_id,0,s.amount_minor
      from public.split_expense_shares s join expenses e on e.id=s.expense_id
    ), positions as (
      -- A refund reverses a purchase. Its receiver holds money that belongs to everyone.
      select t.expense_id,t.member_id,
        sum(case when e.type='refund' then t.owed-t.paid else t.paid-t.owed end) net
      from entries t join expenses e on e.id=t.expense_id group by t.expense_id,t.member_id
    ), checked as (
      select e.ledger_id,e.currency,e.id,
        coalesce(sum(t.paid)=e.total_minor and sum(t.owed)=e.total_minor
          and bool_and(m.user_id is not null),false) valid
      from expenses e left join entries t on t.expense_id=e.id
      left join members m on m.ledger_id=e.ledger_id and m.user_id=t.member_id
      group by e.ledger_id,e.currency,e.id,e.total_minor
    ), payments as (
      select s.* from public.split_settlements s join mine l on l.id=s.ledger_id
      where s.status='confirmed'
    ), movements as (
      select e.ledger_id,e.currency,p.member_id,p.net
      from positions p join expenses e on e.id=p.expense_id
      union all select ledger_id,currency,sender_id,amount_minor from payments
      union all select ledger_id,currency,recipient_id,-amount_minor from payments
    ), totals as (
      select ledger_id,currency,member_id,sum(net) net from movements
      group by ledger_id,currency,member_id
    ), ranges as (
      -- Match each expense independently. Overlapping debtor and creditor
      -- intervals assign every paise once, even with multiple payers.
      select *,sum(abs(net)) over (partition by expense_id,sign(net) order by member_id) finish
      from positions where net<>0
    ), transfers as (
      select e.ledger_id,e.currency,d.member_id debtor,c.member_id creditor,
        least(d.finish,c.finish)-greatest(d.finish+d.net,c.finish-c.net) amount
      from ranges d join ranges c on c.expense_id=d.expense_id
      join checked e on e.id=d.expense_id and e.valid
      where d.net<0 and c.net>0 and d.finish>c.finish-c.net and c.finish>d.finish+d.net
      -- A payment offsets the sender's debt, including a simplified payment.
      union all select ledger_id,currency,recipient_id,sender_id,amount_minor from payments
    ), pairs as (
      select ledger_id,currency,least(debtor,creditor) a,greatest(debtor,creditor) b,
        sum(case when debtor<creditor then amount else -amount end) amount
      from transfers group by ledger_id,currency,least(debtor,creditor),greatest(debtor,creditor)
    ), ledgers as (
      select l.id,l.name,l.kind,l.revision,l.simplify_debts,
        coalesce(e.currency,l.default_currency) currency,
        -- A payment still affects the balance after its expense is deleted.
        count(e.id)+(select count(*) from payments s where s.ledger_id=l.id) expense_count,
        coalesce(bool_and(e.valid),true) and not exists (
          select 1 from payments s where s.ledger_id=l.id and
            (not exists (select 1 from members m where m.ledger_id=l.id and m.user_id=s.sender_id)
             or not exists (select 1 from members m where m.ledger_id=l.id and m.user_id=s.recipient_id))
        ) available
      from mine l left join checked e on e.ledger_id=l.id
      group by l.id,l.name,l.kind,l.revision,l.simplify_debts,l.default_currency,e.currency
    )
    select coalesce(jsonb_agg(to_jsonb(l) || jsonb_build_object(
      'members',(select jsonb_agg(jsonb_build_object(
          'id',m.user_id,'name',m.display_alias,'net',coalesce(t.net,0)) order by m.user_id)
        from members m left join totals t on t.ledger_id=m.ledger_id
          and t.currency=l.currency and t.member_id=m.user_id where m.ledger_id=l.id and (m.status='active' or exists (
            -- With simplified payments, a settled person can still link two others.
            select 1 from pairs p where p.ledger_id=l.id and p.currency=l.currency
              and p.amount<>0 and m.user_id in (p.a,p.b)))),
      'debts',coalesce((select jsonb_agg(jsonb_build_object(
          'from',case when amount>0 then a else b end,
          'to',case when amount>0 then b else a end,'amount',abs(amount)) order by a,b)
        from pairs where ledger_id=l.id and currency=l.currency and amount<>0),'[]')
    ) order by l.kind,l.name,l.id,l.currency),'[]') from ledgers l
  );
end;
$$;

-- With simplified payments the group balance must be zero, otherwise every debt.
create function split_private.is_settled(p_user uuid,p_ledger uuid,p_member uuid) returns boolean
language sql stable set search_path = '' as $$
  select not exists (
    select 1 from jsonb_array_elements(split_private.balance_snapshot(p_user,p_ledger)) ledger
    where exists (select 1 from jsonb_to_recordset(ledger->'members') m(id uuid,net numeric)
        where m.id=p_member and m.net<>0)
      or ((ledger->>'available')::boolean and not (ledger->>'simplify_debts')::boolean
        and exists (select 1 from jsonb_to_recordset(ledger->'debts') d("from" uuid,"to" uuid)
          where p_member in (d."from",d."to")))
  );
$$;

create or replace function public.save_split_group(
  p_expected_user uuid, p_request_id uuid, p_group_id uuid, p_revision integer,
  p_name text, p_type text, p_start date, p_end date
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  target uuid := p_group_id;
  current_revision integer;
  prior public.split_activity%rowtype;
  digest bytea;
begin
  if actor is null or actor is distinct from p_expected_user then
    raise insufficient_privilege;
  end if;
  if p_request_id is null or (target is null) <> (p_revision is null) then
    raise invalid_parameter_value;
  end if;

  digest := sha256(convert_to(jsonb_build_array(target,p_revision,p_name,p_type,p_start,p_end)::text,'UTF8'));
  perform pg_advisory_xact_lock(hashtextextended(actor::text || p_request_id::text, 0));

  if target is not null then
    select g.revision into current_revision from public.split_ledgers g
    join public.split_members m on m.ledger_id = g.id
    where g.id = target and g.kind = 'group' and g.archived_at is null
      and m.user_id = actor and m.status = 'active'
    for update of g, m;
    if not found then raise insufficient_privilege; end if;
  end if;

  select * into prior from public.split_activity where actor_id = actor and request_id = p_request_id;
  if found then
    if prior.fingerprint <> digest then raise unique_violation; end if;
    if not exists (select 1 from public.split_members where ledger_id = prior.ledger_id
      and user_id = actor and status = 'active') then
      raise insufficient_privilege;
    end if;
    return prior.ledger_id;
  end if;

  if target is null then
    insert into public.split_ledgers (creator_id, name, group_type, start_date, end_date)
    values (actor, p_name, p_type, p_start, p_end) returning id, revision into target, current_revision;
    insert into public.split_members (ledger_id, user_id) values (target, actor);
  else
    if current_revision <> p_revision then
      raise exception 'Revision conflict' using errcode = 'PT409';
    end if;
    update public.split_ledgers set name = p_name, group_type = p_type,
      start_date = p_start, end_date = p_end, revision = revision + 1
    where id = target returning revision into current_revision;
  end if;

  insert into public.split_activity (ledger_id, actor_id, request_id, fingerprint, event_type, revision)
  values (target, actor, p_request_id, digest, case when p_group_id is null then 'created' else 'edited' end, current_revision);
  return target;
end;
$$;

-- The status column changes the result, so replace the function. People who
-- left are included to keep their names on earlier entries.
drop function public.split_members_for(uuid,uuid);
create function public.split_members_for(p_user uuid,p_group uuid)
returns table(user_id uuid,display_alias text,role text,joined_at timestamptz,status text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  if not exists (select 1 from public.split_members m where m.ledger_id=p_group and m.user_id=p_user and m.status='active')
    then raise insufficient_privilege; end if;
  return query select m.user_id,m.display_alias,m.role,m.joined_at,m.status from public.split_members m
    where m.ledger_id=p_group order by m.joined_at,m.user_id;
end;
$$;

-- Never look up a supplied address. The same response is returned for unregistered recipients.
create or replace function public.issue_split_invite(p_user uuid,p_group uuid,p_label text,p_email text,p_token text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  recipient bytea := sha256(convert_to(lower(btrim(p_email)),'UTF8'));
  digest bytea := sha256(convert_to(p_token,'UTF8'));
  prior public.split_invitations%rowtype;
  result uuid;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' or p_email is null or length(p_email)>254
    or btrim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    or recipient=split_private.email_key(actor) or btrim(p_label)='' or p_label is null
    then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text,1));
  if p_group is not null then
    perform 1 from public.split_ledgers g join public.split_members m on g.id=m.ledger_id
      where g.id=p_group and g.kind='group' and g.archived_at is null
        and m.user_id=actor and m.status='active' for update of g;
    if not found then raise insufficient_privilege; end if;
  end if;
  select * into prior from public.split_invitations where token_digest=digest;
  if found then
    if prior.inviter_id=actor and prior.ledger_id is not distinct from p_group and prior.recipient_digest=recipient
       and prior.label=btrim(p_label) and prior.status='pending' and prior.expires_at>now() then return prior.id; end if;
    raise unique_violation;
  end if;
  -- The sender lock above serializes sends from separate devices. A new token
  -- cannot open the existing invite, so tell the client not to share it.
  if exists (
    select 1 from public.split_invitations
    where inviter_id=actor and recipient_digest=recipient
      and ledger_id is not distinct from p_group
      and status='pending' and expires_at>now()
  ) then
    return null;
  end if;

  if (select count(*) from public.split_invitations where inviter_id=actor and created_at>now()-interval '1 hour')>=50
    then raise exception 'Invite limit' using errcode='PT429'; end if;
  insert into public.split_invitations(inviter_id,ledger_id,token_digest,recipient_digest,label)
    values(actor,p_group,digest,recipient,btrim(p_label)) returning id into result;
  if p_group is not null then perform split_private.record_event(p_group,actor,'invited'); end if;
  return result;
end;
$$;

-- Any member's invitation is valid while they are in the group. Someone who left can return.
create or replace function public.respond_split_invite(p_user uuid,p_id uuid,p_token text,p_action text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  item public.split_invitations%rowtype;
  target public.split_ledgers%rowtype;
  a uuid;
  b uuid;
  direct_id uuid;
begin
  if p_action is null or p_action not in ('review','accept','decline','block') or (p_id is null) = (p_token is null)
    then raise invalid_parameter_value; end if;
  -- Lock before checking the state so simultaneous accept/revoke requests cannot both win.
  select * into item from public.split_invitations
    where id=p_id or token_digest=sha256(convert_to(p_token,'UTF8')) for update;
  if not found then return jsonb_build_object('status','invalid'); end if;
  if item.recipient_digest is distinct from split_private.email_key(actor) or item.inviter_id=actor
    then return jsonb_build_object('status','wrong_recipient'); end if;
  if item.status<>'pending' then return jsonb_build_object('status',item.status); end if;
  if item.expires_at<=clock_timestamp() then return jsonb_build_object('status','expired'); end if;
  a := least(actor,item.inviter_id);
  b := greatest(actor,item.inviter_id);
  perform pg_advisory_xact_lock(hashtextextended(a::text||b::text,2));
  if exists(select 1 from public.split_blocks where user_id=actor and blocked_id=item.inviter_id)
    then return jsonb_build_object('status','blocked'); end if;

  if item.ledger_id is not null then
    select * into target from public.split_ledgers where id=item.ledger_id
      and kind='group' and archived_at is null for update;
    if not found or not exists(select 1 from public.split_members where ledger_id=item.ledger_id
        and user_id=item.inviter_id and status='active')
      then return jsonb_build_object('status','invalid'); end if;
    if exists(select 1 from public.split_members where ledger_id=item.ledger_id and user_id=actor and status='active')
      then return jsonb_build_object('status','already_joined'); end if;
  end if;

  if p_action='block' then
    insert into public.split_blocks values(actor,item.inviter_id) on conflict do nothing;
  end if;
  if p_action in ('decline','block') then
    update public.split_invitations set status='declined' where id=item.id;
    if target.id is not null then perform split_private.record_event(target.id,null,'declined'); end if;
    return jsonb_build_object('status',case when p_action='block' then 'blocked' else 'declined' end);
  end if;
  if target.id is null and exists(select 1 from public.split_friendships where first_id=a and second_id=b)
    then return jsonb_build_object('status','already_joined'); end if;
  if p_action='review' then
    return jsonb_build_object('status','pending','inviter',split_private.alias_for(item.inviter_id),
      'identity',split_private.alias_for(actor),'group_name',target.name,'group_type',target.group_type);
  end if;

  if target.id is not null then
    insert into public.split_members(ledger_id,user_id,role) values(target.id,actor,'member')
      on conflict (ledger_id,user_id) do update set status='active',left_at=null,joined_at=now(),
        display_alias=excluded.display_alias;
    perform split_private.record_event(target.id,actor,'joined');
  else
    insert into public.split_ledgers(kind,name,group_type) values('direct','Direct','other') returning id into direct_id;
    insert into public.split_members(ledger_id,user_id,role) values(direct_id,a,'member'),(direct_id,b,'member');
    insert into public.split_friendships(first_id,second_id,ledger_id) values(a,b,direct_id);
  end if;
  update public.split_invitations set status='accepted',accepted_by=actor where id=item.id;
  return jsonb_build_object('status','accepted','group_id',target.id);
end;
$$;

create or replace function public.split_connections(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  recipient bytea := split_private.email_key(actor);
begin
  return jsonb_build_object(
    'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'name',split_private.alias_for(i.inviter_id),
      'group_name',g.name,'expires_at',i.expires_at) order by i.created_at desc)
      from public.split_invitations i left join public.split_ledgers g on g.id=i.ledger_id
      where i.recipient_digest=recipient and i.status='pending' and i.expires_at>now()
        and not exists(select 1 from public.split_blocks where user_id=actor and blocked_id=i.inviter_id)
        and g.archived_at is null
        and not exists(select 1 from public.split_members where ledger_id=i.ledger_id and user_id=actor and status='active')
        and (i.ledger_id is not null or not exists(select 1 from public.split_friendships
          where first_id=least(actor,i.inviter_id) and second_id=greatest(actor,i.inviter_id)))),'[]'),
    'outgoing',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'name',i.label,'group_name',g.name,
      'expires_at',i.expires_at) order by i.created_at desc)
      from public.split_invitations i left join public.split_ledgers g on g.id=i.ledger_id
      where i.inviter_id=actor and i.status='pending' and i.expires_at>now()),'[]'),
    'friends',coalesce((select jsonb_agg(jsonb_build_object('id',m.user_id,'name',m.display_alias,'ledger_id',f.ledger_id)
      order by m.display_alias) from public.split_friendships f join public.split_members m
      on f.ledger_id=m.ledger_id and m.user_id<>actor where actor in (f.first_id,f.second_id)),'[]'),
    'blocked',coalesce((select jsonb_agg(jsonb_build_object('id',blocked_id,'name',split_private.alias_for(blocked_id)))
      from public.split_blocks where user_id=actor),'[]')
  );
end;
$$;

-- The group preference only changes suggestions. A retry cannot toggle it twice.
create or replace function public.set_split_simplification(p_user uuid,p_group uuid,p_revision integer,p_enabled boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  target public.split_ledgers;
begin
  perform split_private.check_actor(p_user);
  select l.* into target from public.split_ledgers l join public.split_members m on m.ledger_id=l.id
    where l.id=p_group and l.kind='group' and l.archived_at is null
      and m.user_id=p_user and m.status='active' for update of l,m;
  if not found then raise insufficient_privilege; end if;
  if p_enabled is null then raise invalid_parameter_value; end if;
  if target.simplify_debts=p_enabled then return; end if;
  if target.revision is distinct from p_revision then
    raise exception 'Review ledger' using errcode='PT409';
  end if;
  -- Original debts could name someone who left with a zero group balance.
  if not p_enabled and exists (
    select 1 from jsonb_array_elements(split_private.balance_snapshot(p_user,p_group)) ledger,
      jsonb_to_recordset(ledger->'debts') d("from" uuid,"to" uuid)
      join public.split_members m on m.ledger_id=p_group and m.user_id in (d."from",d."to")
    where m.status='left'
  ) then raise exception 'Member left' using errcode='PT424'; end if;
  update public.split_ledgers set simplify_debts=p_enabled where id=p_group;
  perform split_private.record_event(p_group,p_user,case when p_enabled then 'simplified' else 'restored' end);
end;
$$;

-- Optional expenseId and expenseRevision turn a new entry into an edit.
create or replace function public.save_split_expense(
  p_user uuid,p_request uuid,p_ledger uuid,p_revision integer,p_data jsonb
) returns uuid language plpgsql security definer set search_path='' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  ledger public.split_ledgers%rowtype;
  prior public.split_activity%rowtype;
  fingerprint_value bytea := sha256(convert_to(jsonb_build_array(p_ledger,p_revision,p_data)::text,'UTF8'));
  kind text := p_data->>'type';
  method text := p_data->>'method';
  total bigint := (p_data->>'totalPaise')::bigint;
  payments jsonb := p_data->'payments';
  shares jsonb := p_data->'shares';
  active_ids uuid[];
  expense uuid := (p_data->>'expenseId')::uuid;
  previous public.split_expenses;
  editing boolean := expense is not null;
  payers_changed boolean;
  shares_changed boolean;
  change_summary jsonb;
  rule_values jsonb;
begin
  if p_request is null or kind is null or kind not in ('purchase','iou','default') or (kind='default' and editing)
    or p_data->>'currency' is distinct from 'INR' then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text || p_request::text,0));
  select l.* into ledger from public.split_ledgers l
    join public.split_members m on m.ledger_id=l.id
    where l.id=p_ledger and l.archived_at is null and m.user_id=actor and m.status='active'
    for update of l;
  if not found then raise insufficient_privilege; end if;
  select * into prior from public.split_activity where actor_id=actor and request_id=p_request;
  if found then
    if prior.fingerprint<>fingerprint_value then raise unique_violation; end if;
    return coalesce(prior.expense_id,prior.ledger_id);
  end if;
  if editing then
    select * into previous from public.split_expenses where id=expense and ledger_id=p_ledger for update;
    if not found then raise insufficient_privilege; end if;
    if previous.type<>kind then raise invalid_parameter_value; end if;
    -- Another member's edit or deletion must be reviewed, never overwritten.
    if previous.deleted_at is not null
      or previous.revision is distinct from (p_data->>'expenseRevision')::integer then
      raise exception 'Review expense' using errcode='PT412';
    end if;
    if split_private.has_left_member(expense) then
      raise exception 'Member left' using errcode='PT424'; end if;
  end if;
  if ledger.revision is distinct from p_revision then
    raise exception 'Review ledger' using errcode='PT409';
  end if;
  select array_agg(user_id) into active_ids from (
    select user_id from public.split_members where ledger_id=p_ledger and status='active'
    order by user_id for update
  ) members;
  if ledger.kind='direct' and cardinality(active_ids)<>2
    then raise insufficient_privilege; end if;
  perform split_private.check_allocation(total,method,shares,active_ids);

  if kind='default' then
    if ledger.kind<>'group' then raise insufficient_privilege; end if;
    if method not in ('equal','percent','shares') or jsonb_array_length(shares)<>cardinality(active_ids)
      then raise invalid_parameter_value; end if;
    select jsonb_object_agg(id,case when method='percent' then (input/100.0)::numeric(6,2)::text else input::text end)
      into rule_values from jsonb_to_recordset(shares) s(id uuid,input bigint);
    update public.split_ledgers set default_split=jsonb_build_object('method',method,'values',rule_values)
      where id=p_ledger;
  else
    if payments is null or jsonb_array_length(payments) not between 1 and cardinality(active_ids)
      or not exists (
        select 1 from jsonb_to_recordset(payments) p(id uuid,paise bigint)
        having count(distinct id)=jsonb_array_length(payments) and sum(paise)=total
          and bool_and(id=any(active_ids) and paise is not null and paise>0)
      ) then raise invalid_parameter_value; end if;
    if kind='iou' and (ledger.kind<>'direct' or method<>'equal'
      or jsonb_array_length(payments)<>1 or jsonb_array_length(shares)<>1
      or (payments->0->>'id')::uuid=(shares->0->>'id')::uuid)
      then raise invalid_parameter_value; end if;
    if (p_data->>'date') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
       or jsonb_typeof(p_data->'title') is distinct from 'string'
       or jsonb_typeof(p_data->'note') is distinct from 'string' then raise invalid_parameter_value; end if;
    if editing then
      payers_changed := (select jsonb_object_agg(coalesce(member_id,id),amount_minor)
          from public.split_expense_payers where expense_id=expense)
        is distinct from (select jsonb_object_agg(id,paise) from jsonb_to_recordset(payments) p(id uuid,paise bigint));
      shares_changed := (select jsonb_object_agg(coalesce(member_id,id),jsonb_build_array(amount_minor,allocation_input))
          from public.split_expense_shares where expense_id=expense)
        is distinct from (select jsonb_object_agg(id,jsonb_build_array(paise,input))
          from jsonb_to_recordset(shares) s(id uuid,paise bigint,input bigint));
      -- Refunds were divided using the original amounts.
      if (previous.total_minor<>total or payers_changed or shares_changed) and exists (
        select 1 from public.split_expenses where original_expense_id=expense and deleted_at is null
      ) then raise exception 'Refund exists' using errcode='PT423'; end if;
      change_summary := jsonb_strip_nulls(jsonb_build_object(
        'title',case when previous.title<>btrim(p_data->>'title') then jsonb_build_array(previous.title,btrim(p_data->>'title')) end,
        'total',case when previous.total_minor<>total then jsonb_build_array(previous.total_minor,total) end,
        'date',case when previous.occurred_on<>(p_data->>'date')::date then jsonb_build_array(previous.occurred_on,p_data->>'date') end,
        'category',case when previous.category<>p_data->>'category' then jsonb_build_array(previous.category,p_data->>'category') end,
        'method',case when previous.method<>p_data->>'method' then jsonb_build_array(previous.method,p_data->>'method') end,
        'note',case when previous.note<>p_data->>'note' then true end,
        'payers',case when payers_changed then true end,
        'shares',case when shares_changed then true end));
      if change_summary='{}' then return expense; end if;
      update public.split_expenses set title=btrim(p_data->>'title'),category=p_data->>'category',
        note=p_data->>'note',occurred_on=(p_data->>'date')::date,total_minor=total,
        method=p_data->>'method',revision=revision+1 where id=expense;
      update public.split_expenses set title=btrim(p_data->>'title'),category=p_data->>'category'
        where original_expense_id=expense;
      delete from public.split_expense_payers where expense_id=expense;
      delete from public.split_expense_shares where expense_id=expense;
    else
      insert into public.split_expenses(ledger_id,creator_id,type,title,category,note,occurred_on,currency,total_minor,method)
        values(p_ledger,actor,kind,btrim(p_data->>'title'),p_data->>'category',p_data->>'note',
          (p_data->>'date')::date,'INR',total,method) returning id into expense;
    end if;
    insert into public.split_expense_payers(expense_id,member_id,amount_minor)
      select expense,id,paise from jsonb_to_recordset(payments) p(id uuid,paise bigint);
    insert into public.split_expense_shares(expense_id,member_id,amount_minor,allocation_input)
      select expense,id,paise,input from jsonb_to_recordset(shares) s(id uuid,paise bigint,input bigint);
  end if;
  update public.split_ledgers set revision=revision+1 where id=p_ledger;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,expense_id,changes)
    values(p_ledger,actor,p_request,fingerprint_value,
      case when kind='default' then 'default_changed' when editing then 'expense_edited' else 'expense_added' end,
      ledger.revision+1,expense,change_summary);
  return coalesce(expense,p_ledger);
end;
$$;

-- Serialize with saves, payments and membership changes in the same ledger.
create or replace function split_private.lock_expense(actor uuid,target uuid) returns public.split_expenses
language plpgsql set search_path = '' as $$
declare
  ledger public.split_ledgers;
  entry public.split_expenses;
  member_count integer;
begin
  select l.* into ledger from public.split_ledgers l
    join public.split_expenses e on e.ledger_id=l.id
    join public.split_members m on m.ledger_id=l.id
    where e.id=target and l.archived_at is null and m.user_id=actor and m.status='active'
    for update of l;
  if not found then raise insufficient_privilege; end if;
  perform 1 from public.split_members where ledger_id=ledger.id and status='active'
    order by user_id for update;
  get diagnostics member_count = row_count;
  if ledger.kind='direct' and member_count<>2
    then raise insufficient_privilege; end if;
  select * into entry from public.split_expenses where id=target for update;
  return entry;
end;
$$;

-- Naming the wanted state makes a retry safe. It can never undo its own change.
create or replace function public.set_split_expense_deleted(p_user uuid,p_expense uuid,p_revision integer,p_deleted boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  entry public.split_expenses;
begin
  if p_deleted is null then raise invalid_parameter_value; end if;
  entry := split_private.lock_expense(actor,p_expense);
  if (entry.deleted_at is not null)=p_deleted then return; end if;
  if entry.revision is distinct from p_revision then
    raise exception 'Review expense' using errcode='PT412';
  end if;
  if p_deleted then
    if exists (select 1 from public.split_expenses where original_expense_id=p_expense and deleted_at is null)
      then raise exception 'Refund exists' using errcode='PT423'; end if;
    if split_private.has_left_member(p_expense) then
      raise exception 'Member left' using errcode='PT424'; end if;
  else
    -- The people must still be members, and a refund must still fit its original.
    if not split_private.has_active_people(p_expense) or (entry.type='refund' and (
      not exists (select 1 from public.split_expenses where id=entry.original_expense_id and deleted_at is null)
      or exists (select 1 from public.split_expense_shares s
        left join split_private.refundable_shares(entry.original_expense_id) r on r.member_id=s.member_id
        where s.expense_id=p_expense and s.amount_minor>coalesce(r.remaining,0))
    )) then raise exception 'Related entries changed' using errcode='PT423'; end if;
  end if;
  update public.split_expenses set deleted_at=case when p_deleted then now() end,revision=revision+1
    where id=p_expense;
  perform split_private.record_expense_event(entry,actor,
    case when p_deleted then 'expense_deleted' else 'expense_restored' end,
    gen_random_uuid(),sha256(uuid_send(p_expense)));
end;
$$;

-- Reversing is idempotent. Retain the receipt and both events.
create or replace function public.reverse_settlement(p_user uuid,p_payment uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  next_revision integer;
begin
  perform split_private.check_actor(p_user);
  select l.id into target from public.split_ledgers l
    join public.split_settlements s on s.ledger_id=l.id
    join public.split_members m on m.ledger_id=l.id
    where s.id=p_payment and p_user in (s.sender_id,s.recipient_id)
      and m.user_id=p_user and m.status='active' and l.archived_at is null for update of l,m;
  if not found then raise insufficient_privilege; end if;
  if exists (
    select 1 from public.split_settlements s join public.split_members m
      on m.ledger_id=s.ledger_id and m.user_id in (s.sender_id,s.recipient_id)
    where s.id=p_payment and s.status='confirmed' and m.status='left'
  ) then raise exception 'Member left' using errcode='PT424'; end if;
  update public.split_settlements set status='reversed',revision=revision+1
    where id=p_payment and status='confirmed';
  if not found then return; end if;
  update public.split_ledgers set revision=revision+1 where id=target returning revision into next_revision;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,settlement_id)
    values(target,p_user,gen_random_uuid(),sha256(uuid_send(p_payment)),'payment_reversed',next_revision,p_payment);
end;
$$;

create function public.add_split_comment(p_user uuid,p_request uuid,p_expense uuid,p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  entry public.split_expenses;
  prior public.split_activity;
  signature bytea := sha256(convert_to(jsonb_build_array('comment',p_expense,p_body)::text,'UTF8'));
begin
  if p_request is null or p_body is null then raise invalid_parameter_value; end if;
  entry := split_private.lock_expense(actor,p_expense);
  select * into prior from public.split_activity where actor_id=actor and request_id=p_request;
  if found then
    if prior.fingerprint<>signature then raise unique_violation; end if;
    return;
  end if;
  if entry.deleted_at is not null then raise exception 'Review expense' using errcode='PT412'; end if;
  insert into public.split_comments(expense_id,author_id,author_alias,body)
    values(p_expense,actor,split_private.alias_for(actor),btrim(p_body));
  perform split_private.record_expense_event(entry,actor,'comment_added',p_request,signature);
end;
$$;

-- The text is erased. A repeated request finds nothing and succeeds.
create function public.delete_split_comment(p_user uuid,p_comment uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
begin
  delete from public.split_comments where id=p_comment and author_id=actor;
  if not found and exists (select 1 from public.split_comments where id=p_comment)
    then raise insufficient_privilege; end if;
end;
$$;

-- Leave a group, or remove someone else from it. The settled check runs under the
-- ledger lock, so no expense or payment can change the balance in between.
create function public.remove_split_member(p_user uuid,p_group uuid,p_member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  recipient bytea := split_private.email_key(p_member);
  member_status text;
  next_revision integer;
begin
  if p_member is null then raise invalid_parameter_value; end if;
  -- Accepting locks the invitation before the ledger, so use the same order.
  perform 1 from public.split_invitations where ledger_id=p_group and status='pending'
    and (inviter_id=p_member or recipient_digest=recipient) order by id for update;
  perform 1 from public.split_ledgers where id=p_group and kind='group' and archived_at is null for update;
  if not found then raise insufficient_privilege; end if;
  select status into member_status from public.split_members where ledger_id=p_group and user_id=p_member for update;
  -- A retry after leaving succeeds even though the caller lost access.
  if p_member=actor and member_status='left' then return; end if;
  if not exists (select 1 from public.split_members where ledger_id=p_group and user_id=actor and status='active')
    then raise insufficient_privilege; end if;
  if member_status is null then raise invalid_parameter_value; end if;
  if member_status='left' then return; end if;
  if not exists (select 1 from public.split_members where ledger_id=p_group and user_id<>p_member and status='active')
    then raise invalid_parameter_value; end if;
  if not split_private.is_settled(actor,p_group,p_member)
    then raise exception 'Settle first' using errcode='PT423'; end if;

  -- Record first, so the person leaving also receives the refresh signal.
  update public.split_ledgers set revision=revision+1 where id=p_group returning revision into next_revision;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,subject_id,subject_alias)
    values(p_group,actor,gen_random_uuid(),sha256(uuid_send(p_member)),
      case when p_member=actor then 'member_left' else 'member_removed' end,
      next_revision,p_member,split_private.alias_for(p_member));
  update public.split_members set status='left',left_at=now() where ledger_id=p_group and user_id=p_member;
  update public.split_invitations set status='revoked' where ledger_id=p_group and status='pending'
    and (inviter_id=p_member or recipient_digest=recipient);
end;
$$;

-- Hides the group for everyone and keeps its history. archived_at marks the deletion.
create function public.set_split_group_deleted(p_user uuid,p_group uuid,p_revision integer,p_deleted boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  target public.split_ledgers;
begin
  if p_deleted is null then raise invalid_parameter_value; end if;
  select l.* into target from public.split_ledgers l join public.split_members m on m.ledger_id=l.id
    where l.id=p_group and l.kind='group' and m.user_id=actor and m.status='active' for update of l,m;
  if not found then raise insufficient_privilege; end if;
  if (target.archived_at is not null)=p_deleted then return; end if;
  -- The balances shown before confirming must still be current.
  if target.revision is distinct from p_revision then
    raise exception 'Review ledger' using errcode='PT409';
  end if;
  update public.split_ledgers set archived_at=case when p_deleted then now() end where id=p_group;
  perform split_private.record_event(p_group,actor,case when p_deleted then 'group_deleted' else 'group_restored' end);
end;
$$;

revoke all on function split_private.notify_comment_deleted(),split_private.has_left_member(uuid),
  split_private.is_settled(uuid,uuid,uuid) from public,anon,authenticated;
revoke all on function public.split_members_for(uuid,uuid),public.add_split_comment(uuid,uuid,uuid,text),
  public.delete_split_comment(uuid,uuid),public.remove_split_member(uuid,uuid,uuid),
  public.set_split_group_deleted(uuid,uuid,integer,boolean) from public,anon,authenticated;
grant execute on function public.split_members_for(uuid,uuid),public.add_split_comment(uuid,uuid,uuid,text),
  public.delete_split_comment(uuid,uuid),public.remove_split_member(uuid,uuid,uuid),
  public.set_split_group_deleted(uuid,uuid,integer,boolean) to authenticated;
