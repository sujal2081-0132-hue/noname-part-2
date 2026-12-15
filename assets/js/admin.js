function adminChrome(active){
 const el=$('#admin-sidebar'); if(!el)return;
 el.innerHTML=`<a class="logo" href="../index.html" style="color:#fff">NONAME<span>.</span></a><p style="color:#999">Admin · Wear Your Own Identity</p><nav>
 ${[['dashboard','','Dashboard'],['products','products','Products'],['categories','categories','Categories'],['orders','orders','Orders']].map(([k,href,label])=>`<a class="${active===k?'active':''}" href="${adminUrl(href)}">${label}</a>`).join('')}
 <a href="/shop">View store</a><a href="#" id="admin-logout">Logout</a></nav>`;
 $('#admin-logout').onclick=async e=>{e.preventDefault();sessionStorage.removeItem('noname_demo_admin');if(sb)await sb.auth.signOut();location.href=adminUrl('login');};
}
const demoOrders=()=>JSON.parse(localStorage.getItem('noname_demo_orders')||'[]');
async function allProductsAdmin(){if(!sb)return localProducts();const{data,error}=await sb.from('products').select('*, categories(name)').order('created_at',{ascending:false});
  if(error){supabaseFallback=true;return localProducts();}return data;}
async function allOrders(){if(!sb)return demoOrders();const{data,error}=await sb.from('orders').select('*, order_items(*)').order('created_at',{ascending:false});
  if(error){supabaseFallback=true;return demoOrders();}return data;}

document.addEventListener('noname:ready',async()=>{
 const page=document.body.dataset.page;
 if(page==='admin-login'){
   const status=$('#admin-status'),submit=$('#admin-submit');
   const show=(msg,ok)=>{if(status){status.textContent=msg;status.style.display='block';status.style.background=ok?'#e4efd9':'#f6e3dc';}toast(msg);};
   if(sb){(async()=>{const{data:{user}}=await sb.auth.getUser();if(!user)return;
     const{data:profile}=await sb.from('profiles').select('*').eq('id',user.id).single();
     if(profile?.role==='admin'){show('Already logged in as admin — opening dashboard…',true);location.href=adminUrl('');}})();}
   const saved=sessionStorage.getItem('noname_admin_msg');if(saved){sessionStorage.removeItem('noname_admin_msg');show(saved,false);}
   if(isDemo()&&$('#demo-note'))$('#demo-note').innerHTML='<div class="notice"><b>Demo mode:</b> Supabase is not configured yet. Use any email/password to preview the admin.</div>';
   $('#admin-login-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.target);
     const email=String(fd.get('email')||'').trim().toLowerCase(),password=String(fd.get('password')||'');
     if(!sb){sessionStorage.setItem('noname_demo_admin','1');location.href=adminUrl('');return;}
     submit.disabled=true;submit.textContent='Checking…';
     try{
       const{error}=await sb.auth.signInWithPassword({email,password});
       if(error)return show('Login failed: '+error.message+'. Use the email/password from Supabase Authentication → Users (no new account needed).',false);
       const{data:{user}}=await sb.auth.getUser();
       const{data:profile,error:perr}=await sb.from('profiles').select('*').eq('id',user.id).single();
       if(profile?.role!=='admin'){await sb.auth.signOut();
         return show(perr?('Logged in, but profile check failed: '+perr.message):'Logged in, but this account is not an admin yet. In Supabase SQL Editor run: update public.profiles set role=\'admin\' where email=\''+email+'\'; then log in again.',false);}
       show('Welcome back — opening dashboard…',true);location.href=adminUrl('');
     }finally{submit.disabled=false;submit.textContent='Enter dashboard';}});
   return;
 }
 adminChrome(page.replace('admin-',''));
 const gate=document.createElement('div');gate.id='admin-gate';gate.style.cssText='position:fixed;inset:0;background:#F8F7F4;z-index:99;display:flex;align-items:center;justify-content:center;font-weight:700;letter-spacing:.08em';gate.textContent='CHECKING ADMIN SESSION…';document.body.appendChild(gate);
 const session=await requireAdmin(); if(!session)return; gate.remove();
 if(isDemo()&&$('#demo-note'))$('#demo-note').innerHTML='<div class="notice"><b>Demo mode:</b> changes are saved in this browser only. Connect Supabase to make them live.</div>';
 try{
  if(page==='admin-dashboard'){
    const[products,cats,orders]=await Promise.all([allProductsAdmin(),fetchCategories(),allOrders()]);
    let subs=0; if(sb){const{data}=await sb.from('newsletter_subscribers').select('id');subs=(data||[]).length;}
    const who=$('#admin-who'); if(who)who.textContent=session?.user?.email?('Logged in as '+session.user.email+' · role: admin'):'Demo admin session';
    const revenue=orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+Number(o.total_amount||0),0);
    $('#stats').innerHTML=[['Products',products.length],['Active in shop',products.filter(p=>p.is_active!==false).length],['Hidden',products.filter(p=>p.is_active===false).length],['Categories',cats.length],['Orders',orders.length],['Pending orders',orders.filter(o=>o.status==='pending').length],['Revenue (excl. cancelled)',money(revenue)],['Newsletter subscribers',subs]].map(([l,v])=>`<div class="card" style="padding:22px"><div class="muted">${l}</div><b style="font-size:34px">${v}</b></div>`).join('');
    const low=products.filter(p=>Number(p.stock)<=5);
    const ls=$('#low-stock'); if(ls)ls.innerHTML=low.length?low.map(p=>`<p><b>${esc(p.name)}</b> — ${esc(p.stock)} left · <a href="/admin/products"><b>Manage</b></a></p>`).join(''):'<p class="muted">All products have healthy stock.</p>';
    $('#recent-orders').innerHTML=orders.slice(0,5).map(o=>`<tr><td>${esc(String(o.id).slice(0,8))}</td><td>${esc(o.customer_name)}</td><td>${money(o.total_amount)}</td><td><span class="status">${esc(o.status)}</span></td></tr>`).join('')||'<tr><td colspan="4" class="muted">No orders yet.</td></tr>';
  }
  if(page==='admin-products'){
    let cats=await fetchCategories(); let editing=null;
    const fillCats=()=>{$('#p-category').innerHTML=cats.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');};
    let allCache=[];
    const preview=()=>{const im=$('#p-preview');if(im)im.src=resolveImg($('#p-image').value.trim()||'noname',400);};
    $('#p-image').addEventListener('input',preview);preview();
    $('#p-file').addEventListener('change',e=>{const f=e.target.files[0];if(f&&$('#p-preview'))$('#p-preview').src=URL.createObjectURL(f);});
    const render=async()=>{const productsAll=await allProductsAdmin();allCache=productsAll;fillCats();
      const term=($('#product-search')?.value||'').toLowerCase();
      const products=term?productsAll.filter(p=>(p.name+' '+(p.slug||'')).toLowerCase().includes(term)):productsAll;
      const pc=$('#product-count');if(pc)pc.textContent=products.length+' of '+productsAll.length+' products';
      $('#product-rows').innerHTML=products.map(p=>`<tr><td><img src="${esc(resolveImg(p.image_url))}" alt=""></td><td><b>${esc(p.name)}</b><br><span class="muted">${esc(p.slug||'')}</span></td><td>${esc(categoryName(p,cats))}</td><td>${money(p.price)}</td><td>${esc(p.stock)}</td><td>${p.is_active?'Active':'Hidden'}${p.is_featured?' · Featured':''}</td>
      <td><button class="chip" data-edit="${esc(p.id)}">Edit</button> <button class="chip" data-toggle="${esc(p.id)}">${p.is_active===false?'Show':'Hide'}</button> <button class="chip" data-del="${esc(p.id)}">Delete</button></td></tr>`).join('')||'<tr><td colspan="7">No products yet.</td></tr>';
      $$('[data-edit]').forEach(b=>b.onclick=()=>{const p=products.find(x=>String(x.id)===b.dataset.edit);editing=p.id;
        $('#p-name').value=p.name;$('#p-category').value=p.category_id;$('#p-price').value=p.price;$('#p-compare').value=p.compare_at_price||'';$('#p-stock').value=p.stock;
        $('#p-sizes').value=(p.sizes||[]).join(', ');$('#p-image').value=p.image_url||'';$('#p-desc').value=p.description||'';$('#p-featured').checked=!!p.is_featured;$('#p-active').checked=p.is_active!==false;preview();
        $('#product-form-title').textContent='Edit product';window.scrollTo({top:0,behavior:'smooth'});});
      $$('[data-toggle]').forEach(b=>b.onclick=async()=>{const p=allCache.find(x=>String(x.id)===b.dataset.toggle);const next=p.is_active===false;
        if(sb){const{error}=await sb.from('products').update({is_active:next}).eq('id',b.dataset.toggle);if(error)return toast(error.message);}
        else{const list=localProducts();const t=list.find(x=>String(x.id)===b.dataset.toggle);if(t)t.is_active=next;saveLocalProducts(list);}
        toast(next?'Product is now visible in the shop.':'Product hidden from the shop.');render();});
      $$('[data-del]').forEach(b=>b.onclick=async()=>{const p=allCache.find(x=>String(x.id)===b.dataset.del);if(!confirm('Delete this product permanently?'))return;
        if(sb){const{error}=await sb.from('products').delete().eq('id',b.dataset.del);if(error)return toast(error.message);}
        else saveLocalProducts(localProducts().filter(p=>String(p.id)!==b.dataset.del));
        toast('Product deleted.');render();});};
    $('#product-form').addEventListener('submit',async e=>{e.preventDefault();
      let image_url=$('#p-image').value.trim(); const file=$('#p-file').files[0];
      if(file&&sb){const path=`products/${Date.now()}-${slugify(file.name)}`;const{error}=await sb.storage.from('product-images').upload(path,file,{upsert:true});
        if(error)return toast('Image upload failed: '+error.message); image_url=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl;}
      if(file&&!sb)image_url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file);});
      const payload={name:$('#p-name').value.trim(),slug:slugify($('#p-name').value),category_id:$('#p-category').value,price:Number($('#p-price').value),
        compare_at_price:$('#p-compare').value?Number($('#p-compare').value):null,stock:Number($('#p-stock').value||0),
        sizes:$('#p-sizes').value.split(',').map(s=>s.trim()).filter(Boolean),image_url,description:$('#p-desc').value.trim(),
        is_featured:$('#p-featured').checked,is_active:$('#p-active').checked};
      if(sb){const q=editing?sb.from('products').update(payload).eq('id',editing):sb.from('products').insert(payload);const{error}=await q;if(error)return toast(error.message);}
      else{const list=localProducts();if(editing)Object.assign(list.find(p=>String(p.id)===String(editing)),payload);else list.unshift({id:'demo-'+Date.now(),...payload});saveLocalProducts(list);}
      editing=null;e.target.reset();$('#p-active').checked=true;$('#product-form-title').textContent='Add product';toast('Product saved.');render();});
    $('#reset-product').onclick=()=>{editing=null;$('#product-form').reset();$('#p-active').checked=true;$('#product-form-title').textContent='Add product';};
    $('#product-search')?.addEventListener('input',render);
    render();
  }
  if(page==='admin-categories'){
    let editing=null;
    const render=async()=>{const cats=await fetchCategories();
      $('#category-rows').innerHTML=cats.map(c=>`<tr><td><img src="${esc(resolveImg(c.image_url))}" alt=""></td><td><b>${esc(c.name)}</b></td><td>${esc(c.slug)}</td><td>${esc(c.description||'')}</td>
      <td><button class="chip" data-edit="${esc(c.id)}">Edit</button> <button class="chip" data-del="${esc(c.id)}">Delete</button></td></tr>`).join('')||'<tr><td colspan="5">No categories yet.</td></tr>';
      $$('[data-edit]').forEach(b=>b.onclick=()=>{const c=cats.find(x=>String(x.id)===b.dataset.edit);editing=c.id;$('#c-name').value=c.name;$('#c-desc').value=c.description||'';$('#c-image').value=c.image_url||'';});
      $$('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this category? Products in it may block deletion.'))return;
        if(sb){const{error}=await sb.from('categories').delete().eq('id',b.dataset.del);if(error)return toast(error.message);}
        else saveLocalCategories(localCategories().filter(c=>String(c.id)!==b.dataset.del)); toast('Category deleted.');render();});};
    $('#category-form').addEventListener('submit',async e=>{e.preventDefault();
      const payload={name:$('#c-name').value.trim(),slug:slugify($('#c-name').value),description:$('#c-desc').value.trim(),image_url:$('#c-image').value.trim()};
      if(sb){const q=editing?sb.from('categories').update(payload).eq('id',editing):sb.from('categories').insert(payload);const{error}=await q;if(error)return toast(error.message);}
      else{const list=localCategories();if(editing)Object.assign(list.find(c=>String(c.id)===String(editing)),payload);else list.push({id:'demo-cat-'+Date.now(),...payload});saveLocalCategories(list);}
      editing=null;e.target.reset();toast('Category saved.');render();});
    render();
  }
  if(page==='admin-orders'){
    const render=async()=>{const orders=await allOrders();
      $('#order-rows').innerHTML=orders.map(o=>{const items=o.order_items||o.items||[];
        return `<tr><td><b>${esc(String(o.id).slice(0,8))}</b><br><span class="muted">${new Date(o.created_at).toLocaleString()}</span></td>
        <td><b>${esc(o.customer_name)}</b><br>${esc(o.customer_phone)}<br><span class="muted">${esc(o.delivery_address||'')}</span></td>
        <td>${items.map(i=>`${esc(i.product_name||i.name)} (${esc(i.size||'-')}) × ${esc(i.quantity)}`).join('<br>')||'<span class="muted">—</span>'}</td>
        <td>${money(o.total_amount)}</td>
        <td><select data-status="${esc(o.id)}">${['pending','confirmed','shipped','delivered','cancelled'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`;}).join('')
        ||'<tr><td colspan="5" class="muted">No orders yet. WhatsApp checkouts will appear here.</td></tr>';
      $$('[data-status]').forEach(sel=>sel.onchange=async()=>{
        if(sb){const{error}=await sb.from('orders').update({status:sel.value}).eq('id',sel.dataset.status);if(error)return toast(error.message);}
        else{const list=demoOrders();const o=list.find(x=>String(x.id)===sel.dataset.status);if(o)o.status=sel.value;localStorage.setItem('noname_demo_orders',JSON.stringify(list));}
        toast('Order status updated.');});};
    render();
  }
 }catch(err){console.error(err);toast(err.message||'Admin data failed to load.');}
});
