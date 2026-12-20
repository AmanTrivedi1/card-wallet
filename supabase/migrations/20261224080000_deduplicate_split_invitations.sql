-- Keep the most recent active link for each sender, recipient and purpose.
-- A null ledger identifies friend requests. Preserve older rows for history.
with ranked as (
  select id, row_number() over (
    partition by inviter_id, recipient_digest, ledger_id
    order by created_at desc, id desc
  ) as position
  from public.split_invitations
  where status='pending' and expires_at>now()
)
update public.split_invitations as invite
set status='revoked'
from ranked
where invite.id=ranked.id and ranked.position>1 and invite.status='pending';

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
      where g.id=p_group and g.creator_id=actor and g.kind='group' and g.archived_at is null
        and m.user_id=actor and m.role='owner' and m.status='active' for update of g;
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
