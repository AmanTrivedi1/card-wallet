insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-pictures', 'card-pictures', false, 1048576, array['image/webp']);

-- Signed-in people can only view. Pictures are added in the Supabase dashboard.
create policy "Signed-in users can view card pictures" on storage.objects
  for select to authenticated using (bucket_id = 'card-pictures');

-- The chosen picture, such as axis/rewards. Empty means the plain card.
alter table public.payment_cards
  add column design text check (design ~ '^[a-z0-9-]+/[a-z0-9-]+$');
