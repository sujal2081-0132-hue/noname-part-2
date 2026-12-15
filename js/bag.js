(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  window.bag = JSON.parse(localStorage.getItem('noname_bag') || '[]');
  const npr = n => 'NPR ' + n.toLocaleString('en-IN');
  function save(){ localStorage.setItem('noname_bag', JSON.stringify(window.bag)); }
  window.renderBag = function(){
    const bag=window.bag;
    const n=bag.reduce((t,b)=>t+b.qty,0);
    const c=$('#bagCount'); if(c){c.hidden=!n;c.textContent=n;}
    const l=$('#bagList'); if(l){l.innerHTML=bag.length?bag.map((b,i)=>`<li><img src="${b.img}" alt="${b.name}" style="width:72px;height:90px;object-fit:cover"><div><strong>${b.name}</strong><p class="price">${npr(b.price)}</p><div class="qty"><button data-act="dec" data-i="${i}">−</button><span>${b.qty}</span><button data-act="inc" data-i="${i}">+</button></div></div><button class="rm" data-act="rm" data-i="${i}">Remove</button></li>`).join(''):'<li class="empty">Your bag is empty.</li>';}
    const sub=$('#subtotal'); if(sub) sub.textContent=npr(bag.reduce((t,b)=>t+b.price*b.qty,0));
    const bo=$('#bagOrder'),bc=$('#bagClear'); if(bo) bo.disabled=!bag.length; if(bc) bc.disabled=!bag.length;
  };
  window.addToBag = function(d){const bag=window.bag;const f=bag.find(b=>b.name===d.name); f?f.qty++:bag.push({name:d.name,price:+d.price,img:d.img,qty:1}); save(); window.renderBag();};
  document.addEventListener('click', e=>{
    const b=e.target.closest('[data-act]'); if(!b) return;
    const i=+b.dataset.i, a=b.dataset.act, bag=window.bag;
    if(a==='inc') bag[i].qty++; else if(a==='dec'){if(--bag[i].qty<1) bag.splice(i,1);} else bag.splice(i,1);
    save(); window.renderBag();
  });
  const open=()=>{$('#drawer')?.classList.add('open');$('#scrim')?.classList.add('open');};
  const close=()=>{$('#drawer')?.classList.remove('open');$('#scrim')?.classList.remove('open');};
  $('#bagBtn') && ($('#bagBtn').onclick=open);
  $('#drawerX') && ($('#drawerX').onclick=close);
  $('#scrim') && ($('#scrim').onclick=close);
  $('#bagClear') && ($('#bagClear').onclick=()=>{window.bag.length=0;save();window.renderBag();});
  const WHATSAPP_NUMBER='977XXXXXXXXXX';
  $('#bagOrder') && ($('#bagOrder').onclick=()=>{const bag=window.bag; if(!bag.length) return; const msg=['Hello NONAME!','I would like to order:',''].concat(bag.map((b,i)=>`${i+1}. ${b.name} x${b.qty} = NPR ${b.price*b.qty}`)).concat(['','Subtotal: NPR '+bag.reduce((t,b)=>t+b.price*b.qty,0),'','Please confirm availability and payment.']).join('\n'); window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,'_blank','noopener');});
  window.renderBag();
})();