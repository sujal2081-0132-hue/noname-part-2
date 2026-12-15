(() => {
  'use strict';
  if (!window.PRODUCTS || !window.PRODUCTS.length) {
    document.addEventListener('products:loaded', () => location.reload());
    return;
  }
  const $ = s => document.querySelector(s);
  const npr = n => 'NPR ' + n.toLocaleString('en-IN');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
document.addEventListener('products:loaded', () => {
  const p = (window.PRODUCTS||[]).find(x=>x.id===id) || (window.PRODUCTS||[])[0];
  // re-run original init by reloading page? simpler: reload
  location.reload();
});
  const imgs = [p.img, p.img, p.img];
  const detail = $('#pdetail');
  detail.innerHTML = `
    <div><img class="main" id="mainImg" src="${imgs[0]}" alt="${p.name}"><div class="thumbs">${imgs.map((im,i)=>`<img src="${im}" class="${i===0?'on':''}" data-i="${i}">`).join('')}</div></div>
    <div class="pinfo">
      <span class="badge free">FREE SIZE</span>
      <h1>${p.name}</h1>
      <p class="price">${npr(p.price)}</p>
      <p>${p.desc}</p>
      <div class="row"><strong>Fabric:</strong> 100% Cotton</div>
      <div class="row"><strong>Fit:</strong> Relaxed free-size</div>
      <div class="row"><strong>Colors:</strong> Black, Beige, Cream</div>
      <div class="row"><strong>Measurements:</strong> Chest 44", Length 29"</div>
      <div class="row"><div class="qty"><button id="dec">−</button><span id="q">1</span><button id="inc">+</button></div></div>
      <button class="btn dark" id="addBag">ADD TO BAG</button>
      <button class="btn ghost" id="waOrder">ORDER ON WHATSAPP</button>
    </div>`;
  let q=1;
  $('#inc').onclick=()=>{q++;$('#q').textContent=q;};
  $('#dec').onclick=()=>{if(q>1){q--;$('#q').textContent=q;}};
  $('#thumbs')?.querySelectorAll('img').forEach(t=>t.onclick=()=>{$('#mainImg').src=t.src;document.querySelectorAll('.thumbs img').forEach(x=>x.classList.remove('on'));t.classList.add('on');});
  $('#addBag').onclick=()=>{for(let i=0;i<q;i++) addToBag(p);};
  $('#waOrder').onclick=()=>openWhatsApp('Hello NONAME! I want to order '+p.name+' (Free Size) x'+q);
  const related=$('#related');
  related.innerHTML=PRODUCTS.filter(x=>x.id!==p.id).slice(0,4).map(x=>`<article class="card"><div class="pic"><img src="${x.img}" alt="${x.name}"><div class="badges"><span class="badge">${x.badge}</span></div></div><div class="info"><h3>${x.name}</h3><p class="price">${npr(x.price)}</p><a class="btn dark" href="product.html?id=${x.id}">VIEW</a></div></article>`).join('');
})();
const wf=document.getElementById('waFloat'); if(wf){ wf.href=waLink(enquiryMessage()); wf.target='_blank'; wf.rel='noopener'; }
