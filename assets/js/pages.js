document.addEventListener('noname:ready',async()=>{
 const page=document.body.dataset.page;
 if(isDemo()&&$('#demo-note'))$('#demo-note').innerHTML='<div class="notice"><b>Demo mode:</b> Supabase env vars are not set yet, so sample products and local demo data are shown. Add the env vars in Vercel and run <code>supabase/schema.sql</code> to go live.</div>';
 try{
  if(page==='home'){
    document.documentElement.classList.add('js');
    const products=await fetchProducts();
    const byCat=slug=>products.filter(x=>(x.categories?.slug||'')===slug);
    let newArrivals=byCat('new-arrivals'); if(!newArrivals.length)newArrivals=products.slice(0,8);
    let best=products.filter(x=>x.is_featured); if(!best.length)best=products.slice(8,12);
    let limited=byCat('limited-edition'); if(!limited.length)limited=products.slice(-4);
    const fan=best.slice(0,3).length?best.slice(0,3):products.slice(0,3);
    const set=(k,html)=>{const el=document.querySelector(`[data-list="${k}"]`);if(el)el.innerHTML=html;};
    set('new',newArrivals.slice(0,8).map(x=>productCard(x,[],'NEW ARRIVAL')).join(''));
    set('best',best.slice(0,4).map(x=>productCard(x,[],'BEST SELLER')).join(''));
    set('lim',limited.slice(0,4).map(x=>productCard(x,[],'LIMITED')).join(''));
    set('fan',fan.map(x=>`<div class="fan-item"><div class="t"><a href="product.html?id=${encodeURIComponent(x.slug||x.id)}"><img src="${esc(resolveImg(x.image_url))}" alt="${esc(x.name)}" loading="lazy"></a></div>
      <div><h3><a href="product.html?id=${encodeURIComponent(x.slug||x.id)}">${esc(x.name)}</a></h3><p class="price">${money(x.price)}</p></div>
      <div class="fan-btns"><button class="btn dark" onclick="orderNow('${esc(x.id)}')">ORDER ON WHATSAPP</button><button class="btn ghost" onclick="addToCart('${esc(x.id)}')">ADD TO BAG</button></div></div>`).join(''));
    // hero slider (reference behaviour)
    const slides=$$('.slide'),dotsBox=$('.dots'),hero=$('#hero');let idx=0,timer;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    slides.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',`Go to slide ${i+1}`);b.onclick=()=>{go(i);play();};dotsBox.append(b);});
    const dots=$$('button',dotsBox);
    function go(n){idx=(n+slides.length)%slides.length;slides.forEach((sl,i)=>{sl.classList.toggle('active',i===idx);sl.setAttribute('aria-hidden',i!==idx);});dots.forEach((d,i)=>d.classList.toggle('on',i===idx));}
    const play=()=>{clearInterval(timer);if(!reduce)timer=setInterval(()=>go(idx+1),5000);};
    $('.prev').onclick=()=>{go(idx-1);play();};$('.next').onclick=()=>{go(idx+1);play();};
    hero.addEventListener('mouseenter',()=>clearInterval(timer));hero.addEventListener('mouseleave',play);
    let sx=0;hero.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
    hero.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50){go(idx+(dx<0?1:-1));play();}});
    go(0);play();
    // mobile menu
    const burger=$('#burger'),menu=$('#menu'),nav=$('.nav');
    const closeMenu=()=>{menu.classList.remove('open');burger.setAttribute('aria-expanded','false');document.body.classList.remove('lock');};
    burger.onclick=()=>{const open=!menu.classList.contains('open');menu.style.top=nav.getBoundingClientRect().bottom+'px';
      menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);document.body.classList.toggle('lock',open);};
    $$('a',menu).forEach(a=>a.onclick=closeMenu);
    addEventListener('resize',()=>innerWidth>860&&closeMenu());
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeQuickView();closeCart();closeMenu();}});
    // reveal on scroll + parallax
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
    $$('.reveal').forEach(el=>io.observe(el));
    const par=$('[data-par]');let tick=false;
    addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{
      if(par&&!reduce){const r=par.parentElement.getBoundingClientRect();par.style.transform=`translateY(${(-r.top*.06).toFixed(1)}px)`;}
      tick=false;});},{passive:true});
    const yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
  }
  if(page==='shop'){
    const[cats,products]=await Promise.all([fetchCategories(),fetchProducts()]); const q=new URLSearchParams(location.search);
    $('#category-filter').innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join('');
    if(q.get('category'))$('#category-filter').value=q.get('category');
    $('#chips').innerHTML=['',...cats.map(c=>c.slug)].map(s=>`<button class="chip ${($('#category-filter').value===s)?'active':''}" data-cat="${esc(s)}">${s?esc(cats.find(c=>c.slug===s).name):'All'}</button>`).join('');
    const render=()=>{let list=[...products];const term=$('#search').value.toLowerCase(),cat=$('#category-filter').value,sort=$('#sort').value;
      if(q.get('featured'))list=list.filter(p=>p.is_featured);
      if(cat)list=list.filter(p=>(p.categories?.slug||cats.find(c=>String(c.id)===String(p.category_id))?.slug)===cat);
      if(term)list=list.filter(p=>(p.name+' '+(p.description||'')).toLowerCase().includes(term));
      if(sort==='low')list.sort((a,b)=>a.price-b.price); if(sort==='high')list.sort((a,b)=>b.price-a.price); if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
      $('#products').innerHTML=list.length?list.map(p=>productCard(p,cats)).join(''):'<p class="muted">No products match that search yet.</p>';
      $$('#chips .chip').forEach(ch=>ch.classList.toggle('active',ch.dataset.cat===cat));};
    ['search','category-filter','sort'].forEach(id=>$('#'+id).addEventListener('input',render));
    $$('#chips .chip').forEach(ch=>ch.onclick=()=>{$('#category-filter').value=ch.dataset.cat;render();}); render();
  }
  if(page==='product'){
    const id=new URLSearchParams(location.search).get('id'); const[cats,p]=await Promise.all([fetchCategories(),fetchProduct(id)]);
    if(!p){$('#detail').innerHTML='<p class="muted">Product not found. <a href="shop.html"><b>Back to shop</b></a></p>';return;}
    document.title=p.name+' — NONAME'; let size=(p.sizes||['One size'])[0],qty=1;
    $('#detail').innerHTML=`<div><p class="muted" style="margin:0 0 1rem"><a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <b>${esc(p.name)}</b></p><img class="main" src="${esc(resolveImg(p.image_url,1200))}" alt="${esc(p.name)}"></div><div>
      <span class="tag">${esc(categoryName(p,cats))}</span><h1 style="font-size:clamp(40px,6vw,68px);letter-spacing:-.05em;line-height:.95;margin:14px 0">${esc(p.name)}</h1>
      <p><span class="price" style="font-size:26px">${money(p.price)}</span>${p.compare_at_price?`<span class="old">${money(p.compare_at_price)}</span>`:''}</p>
      <p class="muted" style="font-size:17px">${esc(p.description||'')}</p><p>${p.stock>0?`<b>${esc(p.stock)} in stock</b>`:'<b>Sold out</b>'}</p>
      <div class="field"><label>Size</label><div class="sizes">${(p.sizes||['One size']).map((s,i)=>`<button class="size ${i===0?'active':''}" data-size="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
      <div class="field"><label>Quantity</label><span class="qty"><button id="q-minus">−</button><b id="q-val">1</b><button id="q-plus">+</button></span></div>
      <div class="row"><button class="btn" id="add" ${p.stock<=0?'disabled':''}>Add to cart</button><button class="btn light" id="buy" ${p.stock<=0?'disabled':''}>Buy on WhatsApp</button></div>
      <div class="notice">Checkout opens WhatsApp with your order pre-filled. Pay and delivery are confirmed there — no payment gateway.</div></div>`;
    $$('.size').forEach(b=>b.onclick=()=>{size=b.dataset.size;$$('.size').forEach(x=>x.classList.toggle('active',x===b));});
    $('#q-plus').onclick=()=>{$('#q-val').textContent=++qty;}; $('#q-minus').onclick=()=>{qty=Math.max(1,qty-1);$('#q-val').textContent=qty;};
    $('#add').onclick=()=>addToCart(p.id,size,qty); $('#buy').onclick=async()=>{await addToCart(p.id,size,qty);};
    const related=(await fetchProducts()).filter(x=>String(x.id)!==String(p.id)).slice(0,4);
    $('#related').innerHTML=related.map(x=>productCard(x,cats)).join('');
  }
  if(page==='login'||page==='signup'){
    const status=$('#auth-status'),submit=$('#auth-submit');
    const show=(msg,ok)=>{status.textContent=msg;status.style.display='block';
      status.style.background=ok?'#e4efd9':'#f6e3dc';toast(msg);};
    $('#auth-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.target);
      const email=String(fd.get('email')||'').trim().toLowerCase(),password=String(fd.get('password')||'');
      if(!sb)return show('Could not connect to Supabase. Check your internet and refresh the page.');
      submit.disabled=true;submit.textContent=page==='signup'?'Creating account...':'Logging in...';
      try{
        if(page==='signup'){
          const{data,error}=await sb.auth.signUp({email,password,options:{
            emailRedirectTo:location.origin+'/login',
            data:{full_name:fd.get('full_name'),phone:fd.get('phone')}}});
          if(error)throw error;
          if(data.user&&Array.isArray(data.user.identities)&&data.user.identities.length===0)
            show('This email is already registered. Go to Login, or use "Resend confirmation" there if you never confirmed.',false);
          else if(data.session){show('Account created and logged in. Redirecting...',true);setTimeout(()=>location.href='shop.html',700);}
          else show('Account created in Supabase. Now open your email inbox (check spam too), click the confirmation link, then log in. The user appears under Supabase Authentication > Users.',true);
        }else{
          const{error}=await sb.auth.signInWithPassword({email,password});
          if(error){
            if(/confirm/i.test(error.message)){
              show('Your email is not confirmed yet. Click the confirmation link in your inbox, or tap Resend confirmation below.',false);
              let btn=$('#resend-confirm');
              if(!btn){btn=document.createElement('button');btn.id='resend-confirm';btn.type='button';btn.className='btn ghost full';btn.textContent='Resend confirmation email';status.after(btn);}
              btn.onclick=async()=>{const{error:re}=await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:location.origin+'/login'}});
                show(re?re.message:'Confirmation email resent. Check inbox and spam.',!re);};
            }else show(error.message+' — if you have not signed up yet, create an account first.',false);
          }else{show('Logged in. Redirecting...',true);setTimeout(()=>location.href='shop.html',500);}
        }
      }catch(err){show(err.message||'Something went wrong. Please try again.',false);}
      submit.disabled=false;submit.textContent=page==='signup'?'Sign up':'Login';});
  }
 }catch(err){console.error(err);toast(err.message||'Something went wrong loading data.');}
});
