// api/create-order.js
const { createClient } = require('@supabase/supabase-js');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { customer_name, customer_phone, customer_email, delivery_address, city, items } = req.body || {};
  if (!customer_name || !customer_phone || !delivery_address) return res.status(400).json({ error: 'Missing customer fields' });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Empty cart' });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'Server misconfigured' });
  const sb = createClient(url, key);
  // fetch products
  const ids = items.map(i => i.product_id);
  const { data: products, error: pe } = await sb.from('products').select('id,name,price,sale_price,stock_quantity,is_active').in('id', ids);
  if (pe) return res.status(500).json({ error: pe.message });
  const pmap = new Map(products.map(p => [p.id, p]));
  let total = 0;
  const orderItems = [];
  for (const it of items) {
    const p = pmap.get(it.product_id);
    if (!p || !p.is_active) return res.status(400).json({ error: 'Invalid product' });
    const qty = Number(it.quantity);
    if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ error: 'Invalid quantity' });
    if (qty > p.stock_quantity) return res.status(400).json({ error: 'Insufficient stock' });
    const unit = p.sale_price != null ? Number(p.sale_price) : Number(p.price);
    const subtotal = unit * qty;
    total += subtotal;
    orderItems.push({ product_id: p.id, product_name: p.name, selected_size: it.size || null, selected_color: it.color || null, quantity: qty, unit_price: unit, subtotal });
  }
  const orderNumber = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  const { data: order, error: oe } = await sb.from('orders').insert({
    order_number: orderNumber,
    customer_name,
    customer_phone,
    customer_email: customer_email || null,
    delivery_address,
    city: city || null,
    total_amount: total,
    order_status: 'pending',
    payment_status: 'unpaid',
    payment_method: 'whatsapp'
  }).select().single();
  if (oe) return res.status(500).json({ error: oe.message });
  const itemsWithOrder = orderItems.map(i => ({ ...i, order_id: order.id }));
  const { error: ie } = await sb.from('order_items').insert(itemsWithOrder);
  if (ie) {
    await sb.from('orders').delete().eq('id', order.id);
    return res.status(500).json({ error: ie.message });
  }
  res.status(200).json({ orderNumber, total, orderId: order.id });
};
EOF