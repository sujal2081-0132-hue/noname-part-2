// admin/dashboard.js
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  let client;
  function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',2500);}
  async function init(){await window.initSupabase();client=window.supabaseClient;if(!client){location.href='login.html';return;}const{data:{user}}=await client.auth.getUser();if(!user){location.href='login.html';return;}const{data:prof}=await client.from('profiles').select('role').eq('id',user.id).single();if(!prof||prof.role!=='admin'){await client.auth.signOut();location.href='login.html';return;}$('#profileInfo').textContent=user.email;loadOverview();loadProducts();loadCategories();loadOrders();loadNewsletter();}
  function show(sec){$$('.section').forEach(s=>s.classList.remove('active'));$('#'+sec).classList.add('active');}
  $$('[data-nav]').forEach(a=>a.addEventListener('click',()=>show(a.dataset.nav)));
  $('#logoutBtn').addEventListener('click',async()=>{await client.auth.signOut();location.href='login.html';});

  async function loadOverview(){
    const [p,c,o]=await Promise.all([
      client.from('products').select('id',{count:'exact',head:true}),
      client.from('categories').select('id',{count:'exact',head:true}),
      client.from('orders').select('*')
    ]);
    const orders=o.data||[];
    const pending=orders.filter(x=>x.order_status==='pending').length;
    const completed=orders.filter(x=>x.order_status==='delivered').length;
    const paidSales=orders.filter(x=>x.payment_status==='paid').reduce((t,x)=>t+Number(x.total_amount),0);
    $('#cards').innerHTML=`
      <div class="cardx">Products<br><b>${p.count||0}</b></div>
      <div class="cardx">Categories<br><b>${c.count||0}</b></div>
      <div class="cardx">Orders<br><b>${orders.length}</b></div>
      <div class="cardx">Pending<br><b>${pending}</b></div>
      <div class="cardx">Completed<br><b>${completed}</b></div>
      <div class="cardx">Paid Sales<br><b>Rs. ${paidSales.toLocaleString()}</b></div>`;
    const recent=orders.slice(0,5);
    $('#recentOrders').innerHTML='<table><tr><th>Order#</th><th>Name</th><th>Total</th><th>Status</th></tr>'+recent.map(x=>`<tr><td>${x.order_number}</td><td>${x.customer_name}</td><td>${x.total_amount}</td><td>${x.order_status}</td></tr>`).join('')+'</table>';
  }

  async function loadProducts(){
    const{data}=await client.from('products').select('*').order('created_at',{ascending:false});
    const render=(list)=>{
      $('#productsTable').innerHTML='<table><tr><th>Name</th><th>Price</th><th>Stock</th><th>Actions</th></tr>'+list.map(p=>`<tr><td>${p.name}</td><td>${p.price}</td><td>${p.stock_quantity}</td><td><button data-del="${p.id}">Delete</button></td></tr>`).join('')+'</table>';
    };
    render(data||[]);
    $('#productSearch').addEventListener('input',e=>{
      const q=e.target.value.toLowerCase();
      render((data||[]).filter(p=>p.name.toLowerCase().includes(q)));
    });
    $('#productsTable').addEventListener('click',async e=>{
      const id=e.target.dataset.del;
      if(!id) return;
      if(!confirm('Delete product?')) return;
      const{error}=await client.from('products').delete().eq('id',id);
      if(error) toast(error.message); else {toast('Deleted');loadProducts();loadOverview();}
    });
  }
  $('#productForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const f=new FormData(e.target);
    const payload={name:f.get('name'),slug:f.get('slug'),price:Number(f.get('price')),is_active:true};
    const{error}=await client.from('products').insert(payload);
    if(error) toast(error.message); else {toast('Added');e.target.reset();loadProducts();loadOverview();}
  });

  async function loadCategories(){
    const{data}=await client.from('categories').select('*').order('created_at',{ascending:false});
    $('#categoriesTable').innerHTML='<table><tr><th>Name</th><th>Slug</th></tr>'+ (data||[]).map(c=>`<tr><td>${c.name}</td><td>${c.slug}</td></tr>`).join('')+'</table>';
  }
  $('#categoryForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const f=new FormData(e.target);
    const payload={name:f.get('name'),slug:f.get('slug'),is_active:true};
    const{error}=await client.from('categories').insert(payload);
    if(error) toast(error.message); else {toast('Added');e.target.reset();loadCategories();loadOverview();}
  });

  async function loadOrders(){
    const f=$('#orderFilter').value;
    const q=$('#orderSearch').value.trim().toLowerCase();
    const d=$('#orderDate').value;
    let query=client.from('orders').select('*').order('created_at',{ascending:false});
    if(f) query=query.eq('order_status',f);
    const{data}=await query;
    let list=data||[];
    if(q) list=list.filter(o=>(o.order_number||'').toLowerCase().includes(q)||(o.customer_name||'').toLowerCase().includes(q)||(o.customer_phone||'').includes(q));
    if(d) list=list.filter(o=> (o.created_at||'').slice(0,10)===d);
    $('#ordersTable').innerHTML='<table><tr><th>Order#</th><th>Name</th><th>Total</th><th>Status</th><th>Payment</th><th>View</th></tr>'+ list.map(o=>`<tr><td>${o.order_number}</td><td>${o.customer_name}</td><td>${o.total_amount}</td><td>${o.order_status}</td><td>${o.payment_status}</td><td><button data-view="${o.id}">View</button></td></tr>`).join('')+'</table>';
  }
  $('#orderFilter').addEventListener('change',loadOrders);
  $('#orderSearch').addEventListener('input',loadOrders);
  $('#orderDate').addEventListener('change',loadOrders);
  $('#ordersTable').addEventListener('click',async e=>{
    const id=e.target.dataset.view;
    if(!id) return;
    const{data:order}=await client.from('orders').select('*').eq('id',id).single();
    const{data:items}=await client.from('order_items').select('*').eq('order_id',id);
    const modal=$('#orderModal');
    modal.style.display='block';
    modal.innerHTML=`
      <h3>Order ${order.order_number}</h3>
      <p>${order.customer_name} | ${order.customer_phone} | ${order.customer_email||''}</p>
      <p>${order.delivery_address}, ${order.city||''}</p>
      <table><tr><th>Product</th><th>Qty</th><th>Size</th><th>Color</th><th>Subtotal</th></tr>
      ${(items||[]).map(i=>`<tr><td>${i.product_name}</td><td>${i.quantity}</td><td>${i.selected_size||''}</td><td>${i.selected_color||''}</td><td>${i.subtotal}</td></tr>`).join('')}
      </table>
      <p>Total: ${order.total_amount}</p>
      <label>Status <select id="mStatus"><option>pending</option><option>confirmed</option><option>processing</option><option>shipped</option><option>delivered</option><option>cancelled</option></select></label>
      <label>Payment <select id="mPay"><option>unpaid</option><option>paid</option><option>refunded</option></select></label>
      <button id="saveOrder" class="btn dark">Save</button>
      <button id="waCust" class="btn ghost">WhatsApp Customer</button>
      <button id="printOrder" class="btn ghost">Print</button>
    `;
    $('#mStatus').value=order.order_status;
    $('#mPay').value=order.payment_status;
    $('#saveOrder').onclick=async()=>{
      const{error}=await client.from('orders').update({order_status:$('#mStatus').value,payment_status:$('#mPay').value}).eq('id',id);
      if(error) toast(error.message); else {toast('Saved');loadOrders();}
    };
    $('#waCust').onclick=()=>window.open('https://wa.me/'+order.customer_phone.replace(/\D/g,'')+'?text='+encodeURIComponent('Hello '+order.customer_name+', regarding order '+order.order_number),'_blank','noopener');
    $('#printOrder').onclick=()=>window.print();
  });

  async function loadNewsletter(){
    const{data}=await client.from('newsletter_subscribers').select('*').order('subscribed_at',{ascending:false});
    $('#newsletterTable').innerHTML='<table><tr><th>Email</th><th>Date</th></tr>'+ (data||[]).map(s=>`<tr><td>${s.email}</td><td>${new Date(s.subscribed_at).toLocaleString()}</td></tr>`).join('')+'</table>';
    window.__subs=data||[];
  }
  $('#exportCsv').addEventListener('click',()=>{
    const rows=['email,subscribed_at'].concat((window.__subs||[]).map(s=>`${s.email},${s.subscribed_at}`));
    const blob=new Blob([rows.join('\n')],{type:'text/csv'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='subscribers.csv';a.click();
  });

  $('#changePw').addEventListener('click',async()=>{
    const pw=$('#newPassword').value;
    if(pw.length<6){toast('Min 6 chars');return;}
    const{error}=await client.auth.updateUser({password:pw});
    toast(error?error.message:'Password updated');
  });

  init();
})();
EOF