-- People can change their name. The app updates it in Supabase Auth, and the profile and Split follow.

create function split_private.rename_person(person uuid,new_name text) returns void
language plpgsql set search_path = '' as $$
begin
  update public.profiles set full_name=new_name where id=person;
  update public.split_members set display_alias=new_name where user_id=person;
  -- A declined invitation has no name on purpose.
  update public.split_activity set actor_alias=new_name where actor_id=person and actor_alias is not null;
  update public.split_activity set subject_alias=new_name where subject_id=person;
  update public.split_comments set author_alias=new_name where author_id=person;
end;
$$;

-- Anyone can send any text to Supabase Auth, so the limit is applied here too.
create function split_private.follow_new_name() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform split_private.rename_person(new.id,left(btrim(new.raw_user_meta_data->>'full_name'),60));
  return new;
end;
$$;
create trigger on_auth_user_renamed after update of raw_user_meta_data on auth.users
  for each row when (new.raw_user_meta_data->>'full_name' is distinct from old.raw_user_meta_data->>'full_name'
    and btrim(coalesce(new.raw_user_meta_data->>'full_name',''))<>'')
  execute function split_private.follow_new_name();

-- The same as before, with the names changed by rename_person.
create or replace function split_private.erase_person(person uuid) returns void
language plpgsql set search_path = '' as $$
declare
  target record;
begin
  delete from public.split_ledgers g
    where exists (select 1 from public.split_members m where m.ledger_id=g.id and m.user_id=person)
      and (not exists (select 1 from public.split_members m
          where m.ledger_id=g.id and m.user_id<>person and m.status='active')
        or g.kind<>'group' and not exists (select 1 from public.split_expenses e where e.ledger_id=g.id)
          and not exists (select 1 from public.split_settlements s where s.ledger_id=g.id));
  if not exists (select 1 from public.split_members where user_id=person) then
    delete from auth.users where id=person;
    return;
  end if;

  perform split_private.rename_person(person,'Deleted user');
  for target in select r.expense_id from public.split_recurring r
    where exists (select 1 from public.split_expense_payers p where p.expense_id=r.expense_id and p.member_id=person)
      or exists (select 1 from public.split_expense_shares s where s.expense_id=r.expense_id and s.member_id=person)
    order by r.series_id
  loop perform split_private.stop_repeat(target.expense_id,person); end loop;
  delete from public.split_invitations where recipient_digest=split_private.email_key(person);

  -- Every table that belongs to a person, including ones added later.
  for target in select c.conrelid::regclass as owned,a.attname as owner
    from pg_catalog.pg_constraint c
      join pg_catalog.pg_class t on t.oid=c.conrelid
      join pg_catalog.pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1]
    where c.contype='f' and c.confrelid='auth.users'::regclass and c.confdeltype='c'
      and t.relnamespace in ('public'::regnamespace,'split_private'::regnamespace)
      and c.conrelid not in ('public.profiles'::regclass,'public.split_members'::regclass,
        'public.split_friendships'::regclass)
  loop execute format('delete from %s where %I=$1',target.owned,target.owner) using person; end loop;

  delete from auth.sessions where user_id=person;
  delete from auth.identities where user_id=person;
  delete from auth.one_time_tokens where user_id=person;
  update auth.users set email=null,phone=null,encrypted_password=null,
    email_change='',phone_change='',confirmation_token='',recovery_token='',
    email_change_token_new='',email_change_token_current='',phone_change_token='',reauthentication_token='',
    raw_user_meta_data='{}',raw_app_meta_data='{}',deleted_at=now()
    where id=person;
end;
$$;

-- One way to change a name. The app never used this one.
revoke update (full_name) on public.profiles from authenticated;
revoke all on function split_private.rename_person(uuid,text),split_private.follow_new_name()
  from public,anon,authenticated;
