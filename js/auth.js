(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  document.querySelectorAll('.toggle').forEach(b=>b.onclick=()=>{const i=document.getElementById(b.dataset.target);i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'Show':'Hide';});
  const form=$('#loginForm')||$('#signupForm');
  if(!form) return;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const msg=$('#msg');
    if(form.id==='loginForm'){
      const email=$('#email').value.trim(), pw=$('#password').value;
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg.textContent='Enter a valid email.';msg.style.color='#e8b4a8';return;}
      if(pw.length<6){msg.textContent='Password must be at least 6 characters.';msg.style.color='#e8b4a8';return;}
      msg.textContent='Login interface only. Backend integration required.';msg.style.color='#b9d7b0';
    } else {
      const name=$('#name').value.trim(), email=$('#email').value.trim(), phone=$('#phone').value.trim(), pw=$('#password').value, cf=$('#confirm').value;
      if(!name){msg.textContent='Full name is required.';msg.style.color='#e8b4a8';return;}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg.textContent='Enter a valid email.';msg.style.color='#e8b4a8';return;}
      if(phone.length<7){msg.textContent='Enter a valid phone number.';msg.style.color='#e8b4a8';return;}
      if(pw.length<6){msg.textContent='Password must be at least 6 characters.';msg.style.color='#e8b4a8';return;}
      if(pw!==cf){msg.textContent='Passwords do not match.';msg.style.color='#e8b4a8';return;}
      msg.textContent='Registration interface only. Backend integration required.';msg.style.color='#b9d7b0';
    }
  });
})();