/* NONAME — Wear Your Own Identity
   Public config is loaded from /api/config (Vercel env vars).
   SUPABASE_SERVICE_ROLE_KEY is NEVER sent to the browser. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const isAdminPath=/(^|\/)admin(\/|$)/.test(location.pathname);
const basePath=isAdminPath?'../':'';
const adminUrl=page=>location.protocol.startsWith('http')?('/admin'+(page?'/'+page:'')):(page?page+'.html':'index.html');
const money=n=>'NPR '+Number(n||0).toLocaleString('en-IN');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugify=s=>String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const TONES=[['#CDBFA9','#B9A98F'],['#D8CBB9','#BFAE96'],['#A89B88','#8A7D6A'],['#B8AD9C','#9D917F'],['#2b2a28','#171717'],['#C9BCA8','#AE9F89']];
const SHAPES=['M130 120l70-30 70 30 70 35-35 55-30-15v200H125V195l-30 15-35-55z','M135 110l65-22 65 22 75 40 15 190-42 8-18-130v210H105V218l-18 130-42-8 15-190z','M120 100l80-14 80 14 50 60-30 50-25-20v210H125V190l-25 20-30-50z'];
function placeholderImg(id){id=String(id||'noname');let n=0;for(const ch of id)n=(n*31+ch.charCodeAt(0))>>>0;
 const[a,b]=TONES[n%6],sh=SHAPES[(n>>3)%3],g=n%6===4?'#4a4741':'#F8F7F4';
 const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='400' height='500' fill='url(#g)'/><path d='${sh}' fill='${g}' opacity='.88'/></svg>`;
 return 'data:image/svg+xml,'+encodeURIComponent(svg);}
const resolveImg=(u,w=900)=>!u?placeholderImg('noname'):String(u).startsWith('photo-')?`https://images.unsplash.com/${u}?auto=format&fit=crop&w=${w}&q=80`:u;
// if a remote picture fails, fall back to the beige placeholder instead of a broken image
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&!t.dataset.fbk){t.dataset.fbk=1;t.src=placeholderImg(t.alt||'noname');}},true);

const DEMO_CATEGORIES=[
 {id:'demo-cat-1',name:'New Arrivals',slug:'new-arrivals',description:'Latest additions',image_url:'photo-1503342217505-b0a15ec3261c'},
 {id:'demo-cat-2',name:'Best Sellers',slug:'best-sellers',description:'Everyone keeps coming back',image_url:'photo-1523381210434-271e8be1f52b'},
 {id:'demo-cat-3',name:'Limited Edition',slug:'limited-edition',description:'Not here forever',image_url:'photo-1551028719-00167b16eac5'}];
const DEMO_PRODUCTS=[
 {id:'demo-1',name:'Classic Oversized Tee',slug:'classic-oversized-tee',category_id:'demo-cat-1',price:1890,compare_at_price:null,stock:25,is_featured:true,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1503342217505-b0a15ec3261c'},
 {id:'demo-2',name:'Essential Long Sleeve Henley',slug:'essential-long-sleeve-henley',category_id:'demo-cat-1',price:2450,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1562157873-818bc0726f68'},
 {id:'demo-3',name:'Relaxed Fit Winter Tee',slug:'relaxed-fit-winter-tee',category_id:'demo-cat-1',price:2190,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1576566588028-4147f3842f27'},
 {id:'demo-4',name:'Everyday Basic Tee',slug:'everyday-basic-tee',category_id:'demo-cat-1',price:1490,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1521572163474-6864f9cf17ab'},
 {id:'demo-5',name:'Minimalist Henley Shirt',slug:'minimalist-henley-shirt',category_id:'demo-cat-1',price:2290,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1489987707025-afc232f7ea0f'},
 {id:'demo-6',name:'Premium Casual Shirt',slug:'premium-casual-shirt',category_id:'demo-cat-1',price:2790,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1594938298603-c8148c4dae35'},
 {id:'demo-7',name:'Winter Layering Essential',slug:'winter-layering-essential',category_id:'demo-cat-1',price:3190,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1551028719-00167b16eac5'},
 {id:'demo-8',name:'Essential Oversized Sweatshirt',slug:'essential-oversized-sweatshirt',category_id:'demo-cat-1',price:3490,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1556905055-8f358a7a47b2'},
 {id:'demo-9',name:'Signature Oversized Tee',slug:'signature-oversized-tee',category_id:'demo-cat-2',price:1990,compare_at_price:null,stock:25,is_featured:true,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1523381210434-271e8be1f52b'},
 {id:'demo-10',name:'Soft Cotton Henley',slug:'soft-cotton-henley',category_id:'demo-cat-2',price:2350,compare_at_price:null,stock:25,is_featured:true,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1434389677669-e08b4cac3105'},
 {id:'demo-11',name:'Relaxed Everyday Shirt',slug:'relaxed-everyday-shirt',category_id:'demo-cat-2',price:2590,compare_at_price:null,stock:25,is_featured:true,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1515886657613-9f3515b0c78f'},
 {id:'demo-12',name:'Weekend Layer Tee',slug:'weekend-layer-tee',category_id:'demo-cat-2',price:1790,compare_at_price:null,stock:25,is_featured:true,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1445205170230-053b83016050'},
 {id:'demo-13',name:'Cloud Oversized Tee',slug:'cloud-oversized-tee',category_id:'demo-cat-2',price:1950,compare_at_price:null,stock:25,is_featured:true,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1503342217505-b0a15ec3261c'},
 {id:'demo-14',name:'Daily Long Sleeve',slug:'daily-long-sleeve',category_id:'demo-cat-2',price:2250,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1562157873-818bc0726f68'},
 {id:'demo-15',name:'Easy Overshirt',slug:'easy-overshirt',category_id:'demo-cat-2',price:2990,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1594938298603-c8148c4dae35'},
 {id:'demo-16',name:'Studio Edition Tee',slug:'studio-edition-tee',category_id:'demo-cat-3',price:3290,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1576566588028-4147f3842f27'},
 {id:'demo-17',name:'Midnight Layer Shirt',slug:'midnight-layer-shirt',category_id:'demo-cat-3',price:3990,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1489987707025-afc232f7ea0f'},
 {id:'demo-18',name:'Noir Oversized Henley',slug:'noir-oversized-henley',category_id:'demo-cat-3',price:3590,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1556905055-8f358a7a47b2'},
 {id:'demo-19',name:'Ash Winter Overlayer',slug:'ash-winter-overlayer',category_id:'demo-cat-3',price:4590,compare_at_price:null,stock:25,is_featured:false,is_active:true,sizes:['Free Size'],description:'Relaxed, versatile free-size fit made for everyday layering.',image_url:'photo-1551028719-00167b16eac5'}];

let CONFIG={SUPABASE_URL:'',SUPABASE_ANON_KEY:'',WHATSAPP_NUMBER:''};
let sb=null;

/* Minimal Supabase client (Auth + PostgREST + Storage) over fetch.
   No CDN dependency: a slow/blocked CDN script previously prevented the
   signup/login handlers from ever attaching, so forms submitted natively. */
function createSupabaseClient(url,anonKey){
  const base=url.replace(/\/$/,'');
  const store={get(){try{return JSON.parse(localStorage.getItem('noname_sb_session'));}catch(e){return null;}},
    set(v){v?localStorage.setItem('noname_sb_session',JSON.stringify(v)):localStorage.removeItem('noname_sb_session');}};
  async function req(path,opts={},useAuth=true){
    const session=store.get();
    const headers={'apikey':anonKey,'Content-Type':'application/json',...(opts.headers||{})};
    headers.Authorization='Bearer '+((useAuth&&session?.access_token)||anonKey);
    let res;try{res=await fetch(base+path,{...opts,headers});}
    catch(e){return{data:null,error:{message:'Network error reaching Supabase. Check your internet and try again.'}};}
    const text=await res.text();let body=null;try{body=text?JSON.parse(text):null;}catch(e){body=text;}
    if(!res.ok)return{data:null,error:{message:body?.msg||body?.message||body?.error_description||('Request failed ('+res.status+')'),code:body?.code||res.status}};
    return{data:body,error:null};
  }
  function saveSession(data){if(data?.access_token)store.set({access_token:data.access_token,refresh_token:data.refresh_token,user:data.user,expires_at:Date.now()+(data.expires_in||3600)*1000});}
  const auth={
    async signUp({email,password,options={}}){
      const q=options.emailRedirectTo?'?redirect_to='+encodeURIComponent(options.emailRedirectTo):'';
      const r=await req('/auth/v1/signup'+q,{method:'POST',body:JSON.stringify({email,password,data:options.data||{}})});
      if(!r.error)saveSession(r.data);
      return{data:{user:r.data?.user||r.data||null,session:r.data?.access_token?r.data:null},error:r.error};},
    async signInWithPassword({email,password}){
      const r=await req('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});
      if(!r.error)saveSession(r.data);
      return{data:{user:r.data?.user||null,session:r.data||null},error:r.error};},
    async resend({type,email,options={}}){
      const q=options.emailRedirectTo?'?redirect_to='+encodeURIComponent(options.emailRedirectTo):'';
      const r=await req('/auth/v1/resend'+q,{method:'POST',body:JSON.stringify({type,email})});
      return{data:r.data,error:r.error};},
    async getUser(){
      let session=store.get();if(!session?.access_token)return{data:{user:null},error:null};
      if(session.expires_at&&Date.now()>session.expires_at&&session.refresh_token){
        const r=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})},false);
        if(r.error){store.set(null);return{data:{user:null},error:null};}
        saveSession(r.data);session=store.get();}
      const r=await req('/auth/v1/user',{method:'GET'});
      if(r.error){store.set(null);return{data:{user:null},error:r.error};}
      return{data:{user:r.data},error:null};},
    async signOut(){await req('/auth/v1/logout',{method:'POST',body:'{}'});store.set(null);return{error:null};}
  };
  function from(table){
    const q={table,method:'GET',cols:'*',filters:[],order:null,payload:null,single:false};
    const builder={
      select(cols='*'){q.cols=cols;if(q.method==='GET')q.method='GET';return builder;},
      insert(payload){q.method='POST';q.payload=payload;return builder;},
      update(payload){q.method='PATCH';q.payload=payload;return builder;},
      delete(){q.method='DELETE';return builder;},
      eq(col,val){q.filters.push([col,'eq.'+val]);return builder;},
      order(col,{ascending=true}={}){q.order=col+'.'+(ascending?'asc':'desc');return builder;},
      single(){q.single=true;return builder;},
      async execute(){
        const params=new URLSearchParams();
        if(q.method==='GET')params.set('select',q.cols);
        if(q.method==='POST'&&q.single)params.set('select','*');
        q.filters.forEach(([c,v])=>params.append(c,v));
        if(q.order)params.set('order',q.order);
        const headers={};
        if(q.method!=='GET')headers.Prefer='return=representation';
        if(q.single)headers.Accept='application/vnd.pgrst.object+json';
        const r=await req('/rest/v1/'+q.table+'?'+params.toString(),
          {method:q.method,headers,body:q.payload?JSON.stringify(q.payload):undefined});
        if(r.error)return{data:null,error:r.error};
        let data=r.data;
        if(q.single&&Array.isArray(data))data=data[0]||null;
        return{data,error:null};},
      then(resolve,reject){return builder.execute().then(resolve,reject);}
    };
    return builder;
  }
  const storage={from(bucket){return{
    async upload(path,file){
      const session=store.get();
      let res;try{res=await fetch(base+'/storage/v1/object/'+bucket+'/'+path,{method:'POST',
        headers:{'apikey':anonKey,'Authorization':'Bearer '+((session?.access_token)||anonKey),
          'Content-Type':file.type||'application/octet-stream','x-upsert':'true'},body:file});}
      catch(e){return{data:null,error:{message:'Network error during upload.'}};}
      if(!res.ok){const t=await res.text();return{data:null,error:{message:t||('Upload failed ('+res.status+')')}};}
      return{data:{path},error:null};},
    getPublicUrl(path){return{data:{publicUrl:base+'/storage/v1/object/public/'+bucket+'/'+path}};}
  };}};
  return{auth,from,storage};
}

async function initSupabase(){
  try{const r=await fetch(location.protocol.startsWith('http')?'/api/config':basePath+'api/config'); if(r.ok) CONFIG={...CONFIG,...await r.json()};}catch(e){}
  // Local fallback: copy assets/js/config.example.js to config.js and fill values for local dev.
  if(window.NONAME_CONFIG) CONFIG={...CONFIG,...window.NONAME_CONFIG};
  if(CONFIG.SUPABASE_URL&&CONFIG.SUPABASE_ANON_KEY){
    sb=createSupabaseClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_ANON_KEY);
  }
  return sb;
}
const isDemo=()=>!sb||supabaseFallback;
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);}t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3400);}

/* ---------- layout ---------- */
function renderChrome(){
  if(!$('#noname-symbols')){const sv=document.createElement('div');sv.id='noname-symbols';sv.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></symbol>
  <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6z"/><path d="M9 8a3 3 0 0 1 6 0"/></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol></svg>`;document.body.prepend(sv);}
  const h=$('#site-header'); if(h) h.innerHTML=`<div class="topbar"><div class="topbar-in"><span>Order via WhatsApp</span><span>Payment instructions shared in chat</span><span>Free-size comfort</span><a href="#" data-wa>Chat with us</a></div></div>
  <div class="announce">NEW WINTER COLLECTION IS HERE | FREE-SIZE COMFORT</div>
  <div class="nav-in"><a href="${basePath}index.html" class="logo" aria-label="NONAME home">NONAME</a>
  <nav class="menu"><a href="${basePath}index.html">Home</a><a href="${basePath}index.html#new">New Arrivals</a><a href="${basePath}index.html#fan">Collections</a><a href="${basePath}index.html#best">Best Sellers</a><a href="${basePath}shop.html">Shop All</a></nav>
  <div class="icons"><a class="ic" href="${basePath}shop.html" aria-label="Search the shop"><svg><use href="#i-search"/></svg></a>
  <a class="ic" id="account-link" href="${basePath}login.html" aria-label="Account"><svg><use href="#i-user"/></svg></a>
  <button class="ic" onclick="openCart()" aria-label="Open shopping bag"><svg><use href="#i-bag"/></svg><span id="cart-count" class="count">0</span></button></div></div>`;
  if(h)h.classList.add('nav');
  const f=$('#site-footer'); if(f){f.className='foot';f.innerHTML=`<div class="wrap"><div class="foot-grid">
    <div><p class="logo">NONAME</p><p class="muted">WEAR YOUR OWN IDENTITY.</p>
    <form class="news" onsubmit="subscribeNewsletter(event)"><label>Join the newsletter</label><div><input name="email" type="email" required placeholder="Your email address"><button class="btn light" type="submit">SUBSCRIBE</button></div></form></div>
    <div><h3>SHOP</h3><a href="${basePath}index.html#new">New Arrivals</a><a href="${basePath}index.html#best">Best Sellers</a><a href="${basePath}index.html#fan">Fan Favorites</a><a href="${basePath}shop.html">Shop All</a></div>
    <div><h3>INFORMATION</h3><a href="${basePath}index.html#about">About Us</a><a href="${basePath}login.html">Login</a><a href="${basePath}signup.html">Sign up</a><a href="${basePath}admin/login.html">Admin</a></div>
    <div><h3>CONTACT</h3><a href="#" data-wa>Contact Us</a><a href="${basePath}index.html#social">Instagram</a></div></div>
    <div class="foot-bot"><p>© ${new Date().getFullYear()} NONAME. All rights reserved.</p><p class="muted">Payment and delivery details are shared on WhatsApp after you place your order.</p></div></div>`;}
  if(!$('#cart-drawer')){const d=document.createElement('div');d.id='cart-drawer';d.className='drawer-app';d.innerHTML=`<div class="scrim2" onclick="closeCart()"></div><aside class="drawer-panel">
    <div class="row" style="justify-content:space-between"><h2 style="letter-spacing:.16em;font-size:1rem">YOUR BAG</h2><button class="ic" onclick="closeCart()" aria-label="Close bag"><svg><use href="#i-x"/></svg></button></div>
    <div id="cart-items"></div>
    <div class="field"><label>Your name</label><input id="co-name" placeholder="Full name"></div>
    <div class="field"><label>Phone</label><input id="co-phone" placeholder="98XXXXXXXX"></div>
    <div class="field"><label>Delivery address</label><textarea id="co-address" rows="2" placeholder="City, area, landmark"></textarea></div>
    <div class="field"><label>Note (optional)</label><input id="co-note" placeholder="Anything we should know?"></div>
    <p class="sub-row"><span>Subtotal</span><span id="cart-total">NPR 0</span></p>
    <p class="d-note"><strong>How payment works:</strong> send your order on WhatsApp. We confirm availability and delivery, then share payment instructions in the chat. There is no online checkout.</p>
    <button class="btn dark full" onclick="checkoutWhatsApp()">ORDER VIA WHATSAPP</button></aside>`;document.body.appendChild(d);}
  // reference home page: wire WhatsApp links, placeholder images, quick-view close
  const waNum=(CONFIG.WHATSAPP_NUMBER||'').replace(/\D/g,'');
  $$('[data-wa]').forEach(a=>{a.href=waNum?`https://wa.me/${waNum}?text=${encodeURIComponent('Hello NONAME! I would like to know more about your clothing collection.')}`:'#';
    a.onclick=e=>{if(!waNum){e.preventDefault();toast('WhatsApp number coming soon.');}};});
  const wf=$('#waFloat'); if(wf){wf.href=waNum?`https://wa.me/${waNum}?text=${encodeURIComponent('Hello NONAME! I would like to know more about your clothing collection.')}`:'#';
    wf.onclick=e=>{if(!waNum){e.preventDefault();toast('WhatsApp number coming soon.');}};}
  $$('img[data-img]').forEach(i=>i.src=resolveImg(i.dataset.img,1200));
  $$('.slide[data-bg]').forEach(sl=>sl.style.backgroundImage=`url("${resolveImg(sl.dataset.bg,1800)}")`);
  const qx=$('.modal-x'); if(qx)qx.onclick=closeQuickView;
  const qv=$('#qv'); if(qv)qv.addEventListener('click',e=>{if(e.target===qv)closeQuickView();});
  updateCartUI();
}
function whatsappHelp(e){e.preventDefault();const n=(CONFIG.WHATSAPP_NUMBER||'').replace(/\D/g,'');if(!n)return toast('Set WHATSAPP_NUMBER in Vercel env vars first.');window.open(`https://wa.me/${n}?text=${encodeURIComponent('Hi NONAME, I need help with an order.')}`,'_blank');}

/* ---------- data ---------- */
function localProducts(){try{return JSON.parse(localStorage.getItem('noname_demo_products_v2'))||structuredClone(DEMO_PRODUCTS);}catch(e){return structuredClone(DEMO_PRODUCTS);}}
function saveLocalProducts(p){localStorage.setItem('noname_demo_products_v2',JSON.stringify(p));}
function localCategories(){try{return JSON.parse(localStorage.getItem('noname_demo_categories_v2'))||structuredClone(DEMO_CATEGORIES);}catch(e){return structuredClone(DEMO_CATEGORIES);}}
function saveLocalCategories(c){localStorage.setItem('noname_demo_categories_v2',JSON.stringify(c));}
let supabaseFallback=false;
async function fetchCategories(){if(!sb)return localCategories();const{data,error}=await sb.from('categories').select('*').order('name');
  if(error){supabaseFallback=true;console.warn('Supabase categories unavailable, using demo data:',error.message);return localCategories();}return data;}
async function fetchProducts(){if(!sb)return localProducts().filter(p=>p.is_active!==false);const{data,error}=await sb.from('products').select('*, categories(name,slug)').eq('is_active',true).order('created_at',{ascending:false});
  if(error){supabaseFallback=true;console.warn('Supabase products unavailable, using demo data:',error.message);return localProducts().filter(p=>p.is_active!==false);}return data;}
async function fetchProduct(idOrSlug){const all=await fetchProducts();return all.find(p=>String(p.id)===String(idOrSlug)||p.slug===idOrSlug);}
function categoryName(p,cats=[]){return p.categories?.name||cats.find(c=>String(c.id)===String(p.category_id))?.name||'NONAME';}
function productCard(p,cats=[],badge){
 const b=badge||(p.is_featured?'BEST SELLER':'NEW ARRIVAL');
 return `<article class="card" data-name="${esc(p.name)}" data-price="${esc(p.price)}" data-img="${esc(p.image_url||'')}" data-id="${esc(p.id)}">
  <div class="pic"><a href="${basePath}product.html?id=${encodeURIComponent(p.slug||p.id)}"><img src="${esc(resolveImg(p.image_url))}" alt="${esc(p.name)}" loading="lazy"></a>
  <div class="badges"><span class="badge">${esc(b)}</span><span class="badge free">FREE SIZE</span></div>
  <button class="qv" aria-label="Quick view ${esc(p.name)}" onclick="quickView('${esc(p.id)}')"><svg><use href="#i-eye"/></svg></button></div>
  <div class="info"><h3><a href="${basePath}product.html?id=${encodeURIComponent(p.slug||p.id)}">${esc(p.name)}</a></h3><p class="price">${money(p.price)}${p.compare_at_price?`<span class="old">${money(p.compare_at_price)}</span>`:''}</p>
  <a class="add view-btn" href="${basePath}product.html?id=${encodeURIComponent(p.slug||p.id)}">VIEW PRODUCT</a>
  <button class="add wa-btn" onclick="orderNow('${esc(p.id)}')">ORDER ON WHATSAPP</button>
  <button class="add" ${p.stock<=0?'disabled':''} onclick="addToCart('${esc(p.id)}')">${p.stock<=0?'SOLD OUT':'ADD TO BAG'}</button></div></article>`;}
async function orderNow(id){await addToCart(id);checkoutWhatsApp();}
async function quickView(id){const p=await fetchProduct(id);if(!p)return;const qv=$('#qv');
 if(!qv){location.href=basePath+'product.html?id='+encodeURIComponent(p.slug||p.id);return;}
 $('#qvImg').src=resolveImg(p.image_url,1000);const ql=$('#qvLink');if(ql)ql.href=basePath+'product.html?id='+encodeURIComponent(p.slug||p.id);$('#qvImg').alt=p.name;$('#qvName').textContent=p.name;$('#qvPrice').textContent=money(p.price);
 $('#qvWa').onclick=()=>orderNow(p.id);$('#qvAdd').onclick=()=>{addToCart(p.id);closeQuickView();};
 qv.hidden=false;requestAnimationFrame(()=>qv.classList.add('open'));}
function closeQuickView(){const qv=$('#qv');if(!qv)return;qv.classList.remove('open');setTimeout(()=>qv.hidden=true,300);}
const getCart=()=>{try{return JSON.parse(localStorage.getItem('noname_cart'))||[];}catch(e){return[];}};
const setCart=c=>{localStorage.setItem('noname_cart',JSON.stringify(c));updateCartUI();};
async function addToCart(id,size,qty=1){
  const p=await fetchProduct(id); if(!p)return toast('Product not found.');
  const cart=getCart(); const chosen=size||(Array.isArray(p.sizes)&&p.sizes[0])||'Free Size';
  const found=cart.find(i=>String(i.product_id)===String(p.id)&&i.size===chosen);
  if(found)found.quantity+=qty; else cart.push({product_id:p.id,name:p.name,price:Number(p.price),image_url:p.image_url,size:chosen,quantity:qty});
  setCart(cart); toast(p.name+' added to bag'); openCart();
}
function changeQty(idx,delta){const c=getCart();c[idx].quantity+=delta;if(c[idx].quantity<1)c.splice(idx,1);setCart(c);}
function removeItem(idx){const c=getCart();c.splice(idx,1);setCart(c);}
function cartTotal(){return getCart().reduce((s,i)=>s+i.price*i.quantity,0);}
function updateCartUI(){const c=getCart();const cc=$('#cart-count');if(cc)cc.textContent=c.reduce((s,i)=>s+i.quantity,0);
 const box=$('#cart-items');if(!box)return;
 box.innerHTML=c.length?c.map((i,idx)=>`<div class="cart-item"><img src="${esc(resolveImg(i.image_url))}" alt=""><div><b>${esc(i.name)}</b><div class="muted">Size ${esc(i.size)} · ${money(i.price)}</div>
 <span class="qty"><button onclick="changeQty(${idx},-1)">−</button>${i.quantity}<button onclick="changeQty(${idx},1)">+</button></span></div>
 <div><b>${money(i.price*i.quantity)}</b><br><button class="chip" onclick="removeItem(${idx})">Remove</button></div></div>`).join(''):'<p class="muted">Your bag is empty. Add pieces, then send your order on WhatsApp.</p>';
 const t=$('#cart-total');if(t)t.textContent=money(cartTotal());}
function openCart(){$('#cart-drawer')?.classList.add('open');updateCartUI();}
function closeCart(){$('#cart-drawer')?.classList.remove('open');}
async function checkoutWhatsApp(){
  const cart=getCart(); if(!cart.length)return toast('Your cart is empty.');
  const name=$('#co-name').value.trim(),phone=$('#co-phone').value.trim(),address=$('#co-address').value.trim(),note=$('#co-note').value.trim();
  if(!name||!phone||!address)return toast('Add your name, phone and delivery address first.');
  const total=cartTotal(); let orderId='DEMO-'+Date.now();
  if(sb){
    const{data:{user}}=await sb.auth.getUser();
    const{data:order,error}=await sb.from('orders').insert({user_id:user?.id||null,customer_name:name,customer_phone:phone,delivery_address:address,note:note||null,total_amount:total,status:'pending',channel:'whatsapp'}).select().single();
    if(error)return toast('Could not save order: '+error.message);
    orderId=order.id;
    const items=cart.map(i=>({order_id:order.id,product_id:isNaN(i.product_id)?i.product_id:i.product_id,product_name:i.name,size:i.size,quantity:i.quantity,unit_price:i.price}));
    const{error:itemError}=await sb.from('order_items').insert(items);
    if(itemError)return toast('Order saved, but items failed: '+itemError.message);
  }else{
    const orders=JSON.parse(localStorage.getItem('noname_demo_orders')||'[]');
    orders.unshift({id:orderId,customer_name:name,customer_phone:phone,delivery_address:address,note,total_amount:total,status:'pending',created_at:new Date().toISOString(),items:cart});
    localStorage.setItem('noname_demo_orders',JSON.stringify(orders));
  }
  const lines=[`Hi NONAME! I want to order (Order: ${orderId})`,'',...cart.map(i=>`• ${i.name} — Size ${i.size} × ${i.quantity} = ${money(i.price*i.quantity)}`),'',`Total: ${money(total)}`,`Name: ${name}`,`Phone: ${phone}`,`Address: ${address}`,note?`Note: ${note}`:''].filter(Boolean);
  const number=(CONFIG.WHATSAPP_NUMBER||'').replace(/\D/g,'');
  setCart([]); closeCart();
  if(!number)return toast('Order saved. Set WHATSAPP_NUMBER in Vercel to open WhatsApp automatically.');
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`,'_blank');
}

/* ---------- newsletter + auth ---------- */
async function subscribeNewsletter(e){e.preventDefault();const email=e.target.email.value.trim().toLowerCase();if(!email)return;
 if(sb){const{error}=await sb.from('newsletter_subscribers').insert({email});if(error&&error.code!=='23505')return toast(error.message);}
 else{const list=JSON.parse(localStorage.getItem('noname_newsletter')||'[]');if(!list.includes(email))list.push(email);localStorage.setItem('noname_newsletter',JSON.stringify(list));}
 e.target.reset();toast('You are in. Welcome to NONAME.');}
async function refreshAccountLink(){const a=$('#account-link');if(!a||!sb)return;const{data:{user}}=await sb.auth.getUser();if(user){a.textContent='Logout';a.href='#';a.onclick=async e=>{e.preventDefault();await sb.auth.signOut();location.href=basePath+'index.html';};}}
async function requireAdmin(){
  if(!sb){if(sessionStorage.getItem('noname_demo_admin')==='1')return{demo:true};location.href=adminUrl('login');return null;}
  const{data:{user},error:uerr}=await sb.auth.getUser(); if(!user){sessionStorage.setItem('noname_admin_msg',uerr?('Your admin session expired or was invalid ('+uerr.message+'). Please log in again.'):'Please log in with your Supabase Authentication admin email and password.');location.href=adminUrl('login');return null;}
  const{data:profile,error:perr}=await sb.from('profiles').select('*').eq('id',user.id).single();
  if(profile?.role!=='admin'){sessionStorage.setItem('noname_admin_msg',perr?('Could not read your profile: '+perr.message):'This account is not an admin yet. In Supabase SQL Editor run: update public.profiles set role=\'admin\' where email=\''+(user.email||'your@email.com')+'\'; then log in again.');await sb.auth.signOut();location.href=adminUrl('login');return null;}
  return{user,profile};
}
document.addEventListener('DOMContentLoaded',async()=>{await initSupabase();renderChrome();refreshAccountLink();document.dispatchEvent(new CustomEvent('noname:ready'));});
