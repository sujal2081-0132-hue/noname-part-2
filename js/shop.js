(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const npr = n => 'NPR ' + n.toLocaleString('en-IN');
  const WHATSAPP_NUMBER = (typeof window.WHATSAPP_NUMBER !== 'undefined') ? window.WHATSAPP_NUMBER : '977XXXXXXXXXX';
  const rs = n => 'Rs. ' + n.toLocaleString('en-IN');
  const waLink = msg => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  const openWhatsApp = msg => { window.open(waLink(msg), '_blank', 'noopener'); };
  const productMessage = p => ['Hello NONAME!','I am interested in ordering:','Product: '+p.name,'Price: '+npr(p.price),'Size: Free Size','Image: '+p.img,'','Please confirm availability and payment.'].join('\n');
  function renderBag(){const n=bag.reduce((t,b)=>t+b.qty,0);const c=$('#bagCount');if(c){c.hidden=!n;c.textContent=n;}const l=$('#bagList');if(l){l.innerHTML=bag.length?bag.map((b,i)=>`<li><img src="${b.img}" alt="${b.name}" style="width:72px;height:90px;object-fit:cover"><div><strong>${b.name}</strong><p class="price">${npr(b.price)}</p><div class="qty"><button data-act="dec" data-i="${i}">−</button><span>${b.qty}</span><button data-act="inc" data-i="${i}">+</button></div></div><button class="rm" data-act="rm" data-i="${i}">Remove</button></li>`).join(''):'<li class="empty">Your bag is empty.</li>';}$('#subtotal').textContent=npr(bag.reduce((t,b)=>t+b.price*b.qty,0));$('#bagOrder').disabled=$('#bagClear').disabled=!bag.length;}
  function addToBag(p){window.addToBag(p);}
  $('#bagBtn').onclick=()=>{$('#drawer').classList.add('open');$('#scrim').classList.add('open');};
  $('#drawerX').onclick=()=>{$('#drawer').classList.remove('open');$('#scrim').classList.remove('open');};
  $('#scrim').onclick=()=>{$('#drawer').classList.remove('open');$('#scrim').classList.remove('open');};
  $('#bagClear').onclick=()=>{bag.length=0;renderBag();};
  $('#bagOrder').onclick=()=>bag.length&&openWhatsApp(bag.map((b,i)=>`${i+1}. ${b.name} x${b.qty} = ${npr(b.price*b.qty)}`).join('\n'));
  const grid=$('#productGrid');
  function card(p){return `<article class="card" data-id="${p.id}"><div class="pic"><img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.opacity=.3"><div class="badges"><span class="badge">${p.badge}</span><span class="badge free">FREE SIZE</span></div><button class="qv" aria-label="Quick view">View</button></div><div class="info"><h3>${p.name}</h3><p class="price">${npr(p.price)}</p><button class="add wa-btn" data-id="${p.id}">ORDER ON WHATSAPP</button><button class="add addbtn" data-id="${p.id}">ADD TO BAG</button></div></article>`;}
  function apply(){
    let list=[...PRODUCTS];
    const q=$('#search').value.trim().toLowerCase();
    const cat=$('#category').value;
    const col=$('#collection').value;
    const sort=$('#sort').value;
    if(q) list=list.filter(p=>p.name.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q));
    if(cat!=='all') list=list.filter(p=>p.category===cat);
    if(col!=='all') list=list.filter(p=>p.collection===col);
    if(sort==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(sort==='price-desc') list.sort((a,b)=>b.price-a.price);
    if(sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name));
    grid.innerHTML=list.map(card).join('');
  }
  ['search','category','collection','sort'].forEach(id=>$('#'+id).addEventListener('input',apply));
  grid.addEventListener('click',e=>{
    const id=e.target.closest('[data-id]')?.dataset.id;
    const p=PRODUCTS.find(x=>x.id===id);
    if(!p) return;
    if(e.target.closest('.wa-btn')) return openWhatsApp(productMessage(p));
    if(e.target.closest('.addbtn')) return addToBag(p);
    if(e.target.closest('.qv')||e.target.closest('.pic')){const qv=$('#qv');$('#qvImg').src=p.img;$('#qvImg').alt=p.name;$('#qvName').textContent=p.name;$('#qvPrice').textContent=npr(p.price);$('#qvDesc').textContent=p.desc;$('#qvWa').onclick=()=>openWhatsApp(productMessage(p));$('#qvAdd').onclick=()=>{addToBag(p);qv.hidden=true;};qv.hidden=false;}
  });
  $('.modal-x').onclick=()=>$('#qv').hidden=true;
  $('#qv').addEventListener('click',e=>{if(e.target===$('#qv'))$('#qv').hidden=true;});
  apply();
  renderBag();
})();
const wf=document.getElementById('waFloat'); if(wf){ wf.href=waLink(enquiryMessage()); wf.target='_blank'; wf.rel='noopener'; }
