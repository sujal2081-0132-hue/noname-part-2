// js/products-data.js
(async function () {
  await window.initSupabase();
  const client = window.supabaseClient;
  if (!client) return;
  const { data, error } = await client.from('products').select('*, categories(name,slug)').eq('is_active', true);
  if (error || !data) { console.error(error); return; }
  const map = p => ({
    id: p.id,
    name: p.name,
    price: p.sale_price || p.price,
    category: p.categories?.name || '',
    collection: p.is_new_arrival ? 'New Arrivals' : p.is_best_seller ? 'Best Sellers' : p.is_limited_edition ? 'Limited Edition' : 'Fan Favorites',
    badge: p.is_new_arrival ? 'NEW ARRIVAL' : p.is_best_seller ? 'BEST SELLER' : p.is_limited_edition ? 'LIMITED' : 'FAN FAVORITE',
    available: p.is_active,
    img: p.main_image,
    desc: p.description || ''
  });
  const products = data.map(map);
  window.PRODUCTS = products;
  // build P sections
  const by = key => products.filter(p => p.collection === key).map(p => [p.name, p.price, p.img]);
  window.P = { new: by('New Arrivals'), best: by('Best Sellers'), fan: by('Fan Favorites'), lim: by('Limited Edition') };
  document.dispatchEvent(new Event('products:loaded'));
})();
EOF