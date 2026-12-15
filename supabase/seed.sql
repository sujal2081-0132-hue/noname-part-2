-- NONAME catalogue matching the reference frontend. Run after schema.sql. Safe to re-run.
-- image_url holds a placeholder id (photo-...) that the frontend renders as the
-- reference beige garment artwork; replace with real Supabase Storage URLs in admin.
insert into public.categories (name, slug, description, image_url) values
('New Arrivals','new-arrivals','Latest additions to your wardrobe','photo-1503342217505-b0a15ec3261c'),
('Best Sellers','best-sellers','The pieces everyone keeps coming back for','photo-1523381210434-271e8be1f52b'),
('Limited Edition','limited-edition','Not here forever','photo-1551028719-00167b16eac5')
on conflict (slug) do update set name=excluded.name, description=excluded.description, image_url=excluded.image_url;

insert into public.products (category_id,name,slug,description,price,compare_at_price,stock,sizes,image_url,is_featured)
select c.id,v.name::text,v.slug::text,v.description::text,v.price::numeric,v.compare_at_price::numeric,v.stock::integer,v.sizes::text[],v.image_url::text,v.is_featured::boolean
from (values
('new-arrivals','Classic Oversized Tee','classic-oversized-tee','Relaxed, versatile free-size fit made for everyday layering.',1890,null,25,array['Free Size'],'photo-1503342217505-b0a15ec3261c',true),
('new-arrivals','Essential Long Sleeve Henley','essential-long-sleeve-henley','Relaxed, versatile free-size fit made for everyday layering.',2450,null,25,array['Free Size'],'photo-1562157873-818bc0726f68',false),
('new-arrivals','Relaxed Fit Winter Tee','relaxed-fit-winter-tee','Relaxed, versatile free-size fit made for everyday layering.',2190,null,25,array['Free Size'],'photo-1576566588028-4147f3842f27',false),
('new-arrivals','Everyday Basic Tee','everyday-basic-tee','Relaxed, versatile free-size fit made for everyday layering.',1490,null,25,array['Free Size'],'photo-1521572163474-6864f9cf17ab',false),
('new-arrivals','Minimalist Henley Shirt','minimalist-henley-shirt','Relaxed, versatile free-size fit made for everyday layering.',2290,null,25,array['Free Size'],'photo-1489987707025-afc232f7ea0f',false),
('new-arrivals','Premium Casual Shirt','premium-casual-shirt','Relaxed, versatile free-size fit made for everyday layering.',2790,null,25,array['Free Size'],'photo-1594938298603-c8148c4dae35',false),
('new-arrivals','Winter Layering Essential','winter-layering-essential','Relaxed, versatile free-size fit made for everyday layering.',3190,null,25,array['Free Size'],'photo-1551028719-00167b16eac5',false),
('new-arrivals','Essential Oversized Sweatshirt','essential-oversized-sweatshirt','Relaxed, versatile free-size fit made for everyday layering.',3490,null,25,array['Free Size'],'photo-1556905055-8f358a7a47b2',false),
('best-sellers','Signature Oversized Tee','signature-oversized-tee','Relaxed, versatile free-size fit made for everyday layering.',1990,null,25,array['Free Size'],'photo-1523381210434-271e8be1f52b',true),
('best-sellers','Soft Cotton Henley','soft-cotton-henley','Relaxed, versatile free-size fit made for everyday layering.',2350,null,25,array['Free Size'],'photo-1434389677669-e08b4cac3105',true),
('best-sellers','Relaxed Everyday Shirt','relaxed-everyday-shirt','Relaxed, versatile free-size fit made for everyday layering.',2590,null,25,array['Free Size'],'photo-1515886657613-9f3515b0c78f',true),
('best-sellers','Weekend Layer Tee','weekend-layer-tee','Relaxed, versatile free-size fit made for everyday layering.',1790,null,25,array['Free Size'],'photo-1445205170230-053b83016050',true),
('best-sellers','Cloud Oversized Tee','cloud-oversized-tee','Relaxed, versatile free-size fit made for everyday layering.',1950,null,25,array['Free Size'],'photo-1503342217505-b0a15ec3261c',true),
('best-sellers','Daily Long Sleeve','daily-long-sleeve','Relaxed, versatile free-size fit made for everyday layering.',2250,null,25,array['Free Size'],'photo-1562157873-818bc0726f68',false),
('best-sellers','Easy Overshirt','easy-overshirt','Relaxed, versatile free-size fit made for everyday layering.',2990,null,25,array['Free Size'],'photo-1594938298603-c8148c4dae35',false),
('limited-edition','Studio Edition Tee','studio-edition-tee','Relaxed, versatile free-size fit made for everyday layering.',3290,null,25,array['Free Size'],'photo-1576566588028-4147f3842f27',false),
('limited-edition','Midnight Layer Shirt','midnight-layer-shirt','Relaxed, versatile free-size fit made for everyday layering.',3990,null,25,array['Free Size'],'photo-1489987707025-afc232f7ea0f',false),
('limited-edition','Noir Oversized Henley','noir-oversized-henley','Relaxed, versatile free-size fit made for everyday layering.',3590,null,25,array['Free Size'],'photo-1556905055-8f358a7a47b2',false),
('limited-edition','Ash Winter Overlayer','ash-winter-overlayer','Relaxed, versatile free-size fit made for everyday layering.',4590,null,25,array['Free Size'],'photo-1551028719-00167b16eac5',false)
) as v(cat_slug,name,slug,description,price,compare_at_price,stock,sizes,image_url,is_featured)
join public.categories c on c.slug=v.cat_slug
on conflict (slug) do update set category_id=excluded.category_id, description=excluded.description,
  price=excluded.price, stock=excluded.stock, sizes=excluded.sizes,
  image_url=excluded.image_url, is_featured=excluded.is_featured, is_active=true;
