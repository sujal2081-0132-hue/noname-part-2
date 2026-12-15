-- supabase/storage/products_bucket.sql
insert into storage.buckets (id, name, public) values ('products','products',true)
on conflict (id) do nothing;

-- public read
create policy "products storage public read" on storage.objects
for select using (bucket_id='products');

-- admin write
create policy "products storage admin insert" on storage.objects
for insert with check (bucket_id='products' and public.is_admin());
create policy "products storage admin update" on storage.objects
for update using (bucket_id='products' and public.is_admin());
create policy "products storage admin delete" on storage.objects
for delete using (bucket_id='products' and public.is_admin());
EOF