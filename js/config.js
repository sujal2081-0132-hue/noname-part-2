const WHATSAPP_NUMBER = '977XXXXXXXXXX';
const rs = n => 'Rs. ' + Number(n).toLocaleString('en-IN');
const npr = n => 'NPR ' + Number(n).toLocaleString('en-IN');
const waLink = msg => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
const isPlaceholder = () => /X/i.test(WHATSAPP_NUMBER);
const openWhatsApp = msg => {
  if (isPlaceholder()) { alert('Demo mode: set WHATSAPP_NUMBER in js/config.js'); return; }
  window.open(waLink(msg), '_blank', 'noopener');
};
const productMessage = (p, qty=1) => ['Hello NONAME!','I am interested in ordering:','Product: '+p.name,'Price: '+npr(p.price),'Quantity: '+qty,'Size: Free Size','Product URL: '+location.href,'','Please confirm availability, delivery details and payment instructions.'].join('\n');
const bagMessage = items => ['Hello NONAME!','I would like to order the following items:',''].concat(items.map((b,i)=>`${i+1}. ${b.name} (Free Size) x${b.qty} = ${npr(b.price*b.qty)}`)).concat(['','Subtotal: '+npr(items.reduce((t,b)=>t+b.price*b.qty,0)),'','Please confirm availability and delivery details, and share payment instructions.']).join('\n');
const enquiryMessage = () => 'Hello NONAME! I would like to know more about your clothing collection.';
window.WHATSAPP_NUMBER=WHATSAPP_NUMBER; window.rs=rs; window.npr=npr; window.waLink=waLink; window.openWhatsApp=openWhatsApp; window.productMessage=productMessage; window.bagMessage=bagMessage; window.enquiryMessage=enquiryMessage; window.isPlaceholder=isPlaceholder;
function img(id) {
  const photos = [
    'photo-1529139574466-a303027c1d8b',
    'photo-1523398002811-999ca8dec234',
    'photo-1544441893-675973e31985',
    'photo-1527719327859-c6ce80353573',
    'photo-1551488831-00ddcb6c6bd3',
    'photo-1503342217505-b0a15ec3261c',
    'photo-1521572163474-6864f9cf17ab',
    'photo-1551028719-00167b16eac5',
    'photo-1515886657613-9f3515b0c78f',
    'photo-1576566588028-4147f3842f27',
    'photo-1445205170230-053b83016050',
    'photo-1489987707025-afc232f7ea0f'
  ];
  let n = 0;
  for (const ch of String(id)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return `https://images.unsplash.com/${photos[n % photos.length]}?auto=format&fit=crop&w=900&q=88`;
}
