-- Only the database sends refresh hints. Clients still read data through RLS and RPCs.
create policy receive_own_split_changes on realtime.messages
  for select to authenticated
  using (extension = 'broadcast' and topic = 'split:' || (select auth.uid())::text);

create function split_private.notify_ledger_members() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'split:' || m.user_id, true)
    from public.split_members m
    where m.ledger_id = new.ledger_id and m.status = 'active';
  return new;
end;
$$;

-- Group edits, membership changes, expenses and default splits all write activity.
create trigger split_activity_changed after insert on public.split_activity
  for each row execute function split_private.notify_ledger_members();

create function split_private.notify_invitation_users() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'split:' || new.inviter_id, true);

  -- Invitations may predate signup. Match the same verified address as the inbox.
  perform realtime.send('{}'::jsonb, 'changed', 'split:' || u.id, true)
    from auth.users u
    where u.email_confirmed_at is not null and u.email <> ''
      and sha256(convert_to(lower(btrim(u.email)), 'UTF8')) = new.recipient_digest
      and not exists (select 1 from public.split_blocks b
        where b.user_id = u.id and b.blocked_id = new.inviter_id);
  return new;
end;
$$;

create trigger split_invitation_changed after insert or update of status on public.split_invitations
  for each row execute function split_private.notify_invitation_users();

create function split_private.notify_block_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'split:' || coalesce(new.user_id, old.user_id), true);
  return null;
end;
$$;

create trigger split_block_changed after insert or delete on public.split_blocks
  for each row execute function split_private.notify_block_owner();

revoke all on function split_private.notify_ledger_members(),
  split_private.notify_invitation_users(), split_private.notify_block_owner()
  from public, anon, authenticated;
