(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IG_URL = '#'; // TODO: replace with the real Instagram URL

  /* ---------- WhatsApp configuration & helpers ---------- */
  const WHATSAPP_NUMBER = '977XXXXXXXXXX'; // TODO: replace with the real business number (country code + number, digits only)
  const rs = n => 'Rs. ' + n.toLocaleString('en-IN');
  const waLink = msg => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  const openWhatsApp = msg => {
    if (/X/i.test(WHATSAPP_NUMBER)) say('Demo mode: set WHATSAPP_NUMBER in js/script.js');
    window.open(waLink(msg), '_blank', 'noopener');
  };
  const productMessage = p => [
    'Hello NONAME!', 'I am interested in ordering the following product:',
    `Product: ${p.name}`, `Price: ${rs(+p.price)}`, 'Size: Free Size', `Image: ${img(p.img, 800)}`, '',
    'Please confirm availability, delivery details and how to pay.'].join('\n');
  const bagMessage = items => [
    'Hello NONAME!', 'I would like to order the following items:', '',
    ...items.map((b, i) => `${i + 1}. ${b.name} (Free Size) x ${b.qty} = ${rs(b.price * b.qty)}`), '',
    `Subtotal: ${rs(items.reduce((t, b) => t + b.price * b.qty, 0))}`, '',
    'Please confirm availability and delivery details, and share the payment instructions.'].join('\n');
  const enquiryMessage = () => 'Hello NONAME! I would like to know more about your clothing collection.';
  const PHOTO = {
    'photo-1551028719-00167b16eac5': 'photo-1551028719-00167b16eac5',
    'photo-1521572163474-6864f9cf17ab': 'photo-1521572163474-6864f9cf17ab',
    'photo-1529374255404-311a2a4f1fd9': 'photo-1529374255404-311a2a4f1fd9',
    'photo-1483985988355-763728e1935b': 'photo-1483985988355-763728e1935b',
    'photo-1490481651871-ab68de25d43d': 'photo-1490481651871-ab68de25d43d',
    'photo-1515886657613-9f3515b0c78f': 'photo-1515886657613-9f3515b0c78f',
    'photo-1576566588028-4147f3842f27': 'photo-1576566588028-4147f3842f27',
    'photo-1445205170230-053b83016050': 'photo-1445205170230-053b83016050',
    'photo-1556905055-8f358a7a47b2': 'photo-1556905055-8f358a7a47b2',
    'photo-1489987707025-afc232f7ea0f': 'photo-1489987707025-afc232f7ea0f',
    'photo-1434389677669-e08b4cac3105': 'photo-1434389677669-e08b4cac3105',
    'photo-1503342217505-b0a15ec3261c': 'photo-1503342217505-b0a15ec3261c',
    'photo-1562157873-818bc0726f68': 'photo-1562157873-818bc0726f68',
    'photo-1594938298603-c8148c4dae35': 'photo-1594938298603-c8148c4dae35',
    'photo-1523381210434-271e8be1f52b': 'photo-1523381210434-271e8be1f52b'
  };
  const FALLBACKS = [
    'photo-1529139574466-a303027c1d8b',
    'photo-1523398002811-999ca8dec234',
    'photo-1544441893-675973e31985',
    'photo-1527719327859-c6ce80353573',
    'photo-1551488831-00ddcb6c6bd3',
    'photo-1542291026-7eec264c27ff'
  ];
  const img = (id, width = 900) => {
    let n = 0;
    for (const ch of String(id)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
    const photo = PHOTO[id] || FALLBACKS[n % FALLBACKS.length];
    return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&q=88`;
  };

  /* ---------- Sample data (demo prices, NPR) ---------- */
  const P = {
    new: [
      ['Classic Oversized Tee', 1890, 'photo-1503342217505-b0a15ec3261c'],
      ['Essential Long Sleeve Henley', 2450, 'photo-1562157873-818bc0726f68'],
      ['Relaxed Fit Winter Tee', 2190, 'photo-1576566588028-4147f3842f27'],
      ['Everyday Basic Tee', 1490, 'photo-1521572163474-6864f9cf17ab'],
      ['Minimalist Henley Shirt', 2290, 'photo-1489987707025-afc232f7ea0f'],
      ['Premium Casual Shirt', 2790, 'photo-1594938298603-c8148c4dae35'],
      ['Winter Layering Essential', 3190, 'photo-1551028719-00167b16eac5'],
      ['Essential Oversized Sweatshirt', 3490, 'photo-1556905055-8f358a7a47b2']
    ],
    best: [
      ['Signature Oversized Tee', 1990, 'photo-1523381210434-271e8be1f52b'],
      ['Soft Cotton Henley', 2350, 'photo-1434389677669-e08b4cac3105'],
      ['Relaxed Everyday Shirt', 2590, 'photo-1515886657613-9f3515b0c78f'],
      ['Weekend Layer Tee', 1790, 'photo-1445205170230-053b83016050']
    ],
    fan: [
      ['Cloud Oversized Tee', 1950, 'photo-1503342217505-b0a15ec3261c'],
      ['Daily Long Sleeve', 2250, 'photo-1562157873-818bc0726f68'],
      ['Easy Overshirt', 2990, 'photo-1594938298603-c8148c4dae35']
    ],
    lim: [
      ['Studio Edition Tee', 3290, 'photo-1576566588028-4147f3842f27'],
      ['Midnight Layer Shirt', 3990, 'photo-1489987707025-afc232f7ea0f'],
      ['Noir Oversized Henley', 3590, 'photo-1556905055-8f358a7a47b2'],
      ['Ash Winter Overlayer', 4590, 'photo-1551028719-00167b16eac5']
    ]
  };
  const npr = n => 'NPR ' + n.toLocaleString('en-IN');

  const card = ([name, price, id], badge) => `
    <article class="card reveal" data-name="${name}" data-price="${price}" data-img="${id}">
      <div class="pic"><img src="${img(id, 700)}" alt="${name}" loading="lazy">
        <div class="badges"><span class="badge">${badge}</span><span class="badge free">FREE SIZE</span></div>
        <button class="qv" aria-label="Quick view ${name}"><svg><use href="#i-eye"/></svg></button></div>
      <div class="info"><h3>${name}</h3><p class="price">${npr(price)}</p><button class="add wa-btn">ORDER ON WHATSAPP</button><button class="add">ADD TO BAG</button></div>
    </article>`;
  const fanItem = p => `
    <div class="fan-item reveal" data-name="${p[0]}" data-price="${p[1]}" data-img="${p[2]}">
      <div class="t"><img src="${img(p[2], 300)}" alt="${p[0]}" loading="lazy"></div>
      <div><h3>${p[0]}</h3><p class="price">${npr(p[1])}</p></div>
      <div class="fan-btns"><button class="btn dark wa-btn">ORDER ON WHATSAPP</button><button class="btn ghost add-btn">ADD TO BAG</button></div></div>`;
document.addEventListener('products:loaded', () => {
  $$('[data-list]').forEach(el => {
    const k = el.dataset.list;
    el.innerHTML = k === 'new' ? P.new.map(p => card(p, 'NEW ARRIVAL')).join('')
      : k === 'best' ? P.best.map(p => card(p, 'BEST SELLER')).join('')
      : k === 'lim' ? P.lim.map(p => card(p, 'LIMITED')).join('')
      : P.fan.map(fanItem).join('');
  });
});
  $$('img[data-img]').forEach(i => i.src = img(i.dataset.img, 1000));
  $$('.slide').forEach(s => s.style.backgroundImage = `url("${img(s.dataset.bg, 1800)}")`);
  // Fallback: if a remote photo fails, keep a neutral beige tile (swap in your own files in assets/images)
  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.style.opacity = .35; }, true);

  /* ---------- Toast ---------- */
  const toast = $('#toast'); let tt;
  const say = m => { toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2600); };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toast]'); if (t) { e.preventDefault(); say(t.dataset.toast); }
  });
  $('#igLink').href = IG_URL;
  $$('.insta a, .soc a, a[href="#"]:not([data-toast])').forEach(a => a.addEventListener('click', e => { if (a.getAttribute('href') === '#') { e.preventDefault(); say('Social link coming soon'); } }));

  /* ---------- Bag (frontend only) + quick view ---------- */
  const bag = [], cnt = $('#bagCount'), drawer = $('#drawer'), scrim = $('#scrim'), list = $('#bagList');
  function openDrawer() { drawer.classList.add('open'); scrim.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }
  function closeDrawer() { drawer.classList.remove('open'); scrim.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
  window.renderBag = function () {
    const n = bag.reduce((t, b) => t + b.qty, 0);
    cnt.hidden = !n; cnt.textContent = n;
    list.innerHTML = bag.length ? bag.map((b, i) => `<li><img src="${img(b.img, 200)}" alt="${b.name}"><div><strong>${b.name}</strong><p class="price">${npr(b.price)} · Free Size</p><div class="qty"><button data-act="dec" data-i="${i}" aria-label="Decrease quantity of ${b.name}">−</button><span>${b.qty}</span><button data-act="inc" data-i="${i}" aria-label="Increase quantity of ${b.name}">+</button></div></div><button class="rm" data-act="rm" data-i="${i}">Remove</button></li>`).join('')
      : '<li class="empty">Your bag is empty. Add pieces, then send your order on WhatsApp.</li>';
    $('#subtotal').textContent = npr(bag.reduce((t, b) => t + b.price * b.qty, 0));
    $('#bagOrder').disabled = $('#bagClear').disabled = !bag.length;
  }
  function addToBag(d) {
    const f = bag.find(b => b.name === d.name);
    f ? f.qty++ : bag.push({ name: d.name, price: +d.price, img: d.img, qty: 1 });
    window.renderBag(); say(`${d.name} added to bag`);
  }
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const i = +b.dataset.i, a = b.dataset.act;
    if (a === 'inc') bag[i].qty++; else if (a === 'dec') { if (--bag[i].qty < 1) bag.splice(i, 1); } else bag.splice(i, 1);
    window.renderBag();
  });
  $('#bagBtn').onclick = openDrawer; $('#drawerX').onclick = closeDrawer; scrim.onclick = closeDrawer;
  $('#bagClear').onclick = () => { bag.length = 0; window.renderBag(); };
  $('#bagOrder').onclick = () => bag.length && openWhatsApp(bagMessage(bag));
  $('#waFloat').href = waLink(enquiryMessage());
  $$('[data-wa]').forEach(a => { a.href = waLink(enquiryMessage()); a.target = '_blank'; a.rel = 'noopener'; });
  window.renderBag();

  const qv = $('#qv'); let current = null, lastFocus;
  const closeQV = () => { qv.classList.remove('open'); setTimeout(() => qv.hidden = true, 300); lastFocus && lastFocus.focus(); };
  document.addEventListener('click', e => {
    const host = e.target.closest('.card, .fan-item'); if (!host) return;
    const d = host.dataset;
    if (e.target.closest('.wa-btn')) return openWhatsApp(productMessage(d));
    if (e.target.closest('.add, .add-btn')) return addToBag(d);
    if (e.target.closest('.qv') || e.target.closest('.pic')) {
      current = { ...d }; lastFocus = document.activeElement;
      $('#qvImg').src = img(d.img, 800); $('#qvImg').alt = d.name;
      $('#qvName').textContent = d.name; $('#qvPrice').textContent = npr(+d.price);
      qv.hidden = false; requestAnimationFrame(() => qv.classList.add('open')); $('.modal-x').focus();
    }
  });
  $('#qvWa').onclick = () => openWhatsApp(productMessage(current));
  $('#qvAdd').onclick = () => { addToBag(current); closeQV(); };
  $('.modal-x').onclick = closeQV;
  qv.addEventListener('click', e => { if (e.target === qv) closeQV(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!qv.hidden) closeQV(); closeDrawer(); closeMenu(); } });

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger'), menu = $('#menu'), nav = $('.nav');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('lock'); }
  burger.onclick = () => {
    const open = !menu.classList.contains('open');
    menu.style.top = nav.getBoundingClientRect().bottom + 'px';
    menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.classList.toggle('lock', open);
  };
  $$('a', menu).forEach(a => a.onclick = closeMenu);
  addEventListener('resize', () => innerWidth > 860 && closeMenu());

  /* ---------- Hero slider ---------- */
  const slides = $$('.slide'), dotsBox = $('.dots'), hero = $('#hero'); let idx = 0, timer;
  slides.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Go to slide ${i + 1}`); b.onclick = () => { go(i); play(); }; dotsBox.append(b); });
  const dots = $$('button', dotsBox);
  function go(n) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle('active', i === idx); s.setAttribute('aria-hidden', i !== idx); });
    dots.forEach((d, i) => d.classList.toggle('on', i === idx));
  }
  const play = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(idx + 1), 5000); };
  $('.prev').onclick = () => { go(idx - 1); play(); };
  $('.next').onclick = () => { go(idx + 1); play(); };
  hero.addEventListener('mouseenter', () => clearInterval(timer));
  hero.addEventListener('mouseleave', play);
  let sx = 0;
  hero.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) { go(idx + (dx < 0 ? 1 : -1)); play(); } });
  go(0); play();

  /* ---------- Scroll reveal, active link, parallax ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));
  const links = $$('.menu a'), secs = ['top', 'new', 'fan', 'best', 'limited'].map(id => $('#' + id));
  const par = $('[data-par]'); let tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY + 140; let k = 0;
      secs.forEach((s, i) => { if (s.offsetTop <= y) k = i; });
      links.forEach((a, i) => a.classList.toggle('on', i === k));
      if (par && !reduce) { const r = par.parentElement.getBoundingClientRect(); par.style.transform = `translateY(${(-r.top * .06).toFixed(1)}px)`; }
      tick = false;
    });
  }, { passive: true });

  /* ---------- Newsletter ---------- */
  $('#news').addEventListener('submit', async e => {
    e.preventDefault();
    const v = $('#email').value.trim(), m = $('#newsMsg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (!ok) { m.textContent = 'Enter a valid email address, like name@example.com.'; m.style.color = '#e8b4a8'; return; }
    try {
      const client = window.supabaseClient || await window.initSupabase();
      const { error } = await client.from('newsletter_subscribers').insert({ email: v });
      if (error) {
        if (error.code === '23505') { m.textContent = 'You are already subscribed.'; m.style.color = '#b9d7b0'; }
        else { m.textContent = error.message; m.style.color = '#e8b4a8'; }
      } else {
        m.textContent = 'Thanks for subscribing. You’re on the list.'; m.style.color = '#b9d7b0'; e.target.reset();
      }
    } catch (err) { m.textContent = 'Subscription failed.'; m.style.color = '#e8b4a8'; }
  });
  $('#yr').textContent = new Date().getFullYear();
})();
