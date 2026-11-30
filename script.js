
const phone='593963049204',goods=[
 ['Bebidas','Coca-Cola','1 botella'],['Bebidas','Sprite','1 botella'],['Bebidas','Fanta','1 lata'],
 ['Snacks','Papas Lay’s','1 funda'],['Snacks','Cheetos','1 funda'],['Snacks','Doritos','1 funda'],
 ['Abarrotes','Huevos','6 unidades'],['Abarrotes','Azúcar morena','1 paquete'],['Abarrotes','Pasta','1 paquete'],
 ['Limpieza','Detergente Ariel','1 paquete'],['Limpieza','Detergente Ace','1 paquete'],
 ['Combos','Combo de película','1 Coca-Cola + 1 funda de Doritos + 1 funda de Cheetos'],
 ['Combos','Combo para dos','2 botellas de Sprite + 2 fundas de papas Lay’s'],
 ['Combos','Combo de despensa','1 paquete de pasta + 6 huevos + 1 paquete de azúcar morena']
];
const $=id=>document.getElementById(id),cats=[...new Set(goods.map(p=>p[0]))],key='nazly-pedido-1',qty=goods.map(()=>0);
try{const old=JSON.parse(localStorage.getItem(key));if(old){goods.forEach((p,i)=>{const n=old.units?.[p[1]];if(Number.isInteger(n)&&n>=0&&n<=99)qty[i]=n});$('notes').value=typeof old.note==='string'?old.note.slice(0,500):''}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({units:Object.fromEntries(goods.map((p,i)=>[p[1],qty[i]])),note:$('notes').value}))}catch{}}
function step(i){const box=document.createElement('div');box.className='step';for(const delta of [-1,1]){const b=document.createElement('button');b.type='button';b.textContent=delta<0?'−':'+';b.setAttribute('aria-label',(delta<0?'Quitar ':'Agregar ')+goods[i][1]);b.dataset.delta=delta;b.dataset.i=i;b.onclick=()=>{qty[i]=Math.max(0,Math.min(99,qty[i]+delta));save();update()};box.append(b);if(delta<0){const out=document.createElement('output');out.dataset.i=i;box.append(out)}}return box}
function row(i,editable){const p=goods[i],el=document.createElement('div');el.className='line';const desc=document.createElement('div'),title=document.createElement('strong'),unit=document.createElement('small');title.textContent=(editable?'':qty[i]+' × ')+p[1];unit.textContent=p[2];desc.append(title,unit);el.append(desc);if(editable)el.append(step(i));return el}
for(const cat of cats){const g=document.createElement('section');g.className='group';g.dataset.group=cat;const head=document.createElement('div');head.className='combohead';if(cat==='Combos')head.append($('bundlePhoto').content.cloneNode(true));const h=document.createElement('h3');h.textContent=cat;head.append(h);g.append(head);goods.forEach((p,i)=>{if(p[0]===cat)g.append(row(i,true))});$('groups').append(g)}
let category='Todos';
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function filterCatalog(){
 const query=normalize($('query').value);
 let shown=0;
 for(const group of document.querySelectorAll('[data-group]')){
  let matches=0;
  for(const item of group.querySelectorAll('.line')){
   const match=normalize(item.firstChild.textContent+' '+group.dataset.group).includes(query);
   item.hidden=!match;
   if(match)matches++;
  }
  group.hidden=!matches||(category!=='Todos'&&group.dataset.group!==category);
  if(!group.hidden)shown+=matches;
 }
 $('emptySearch').hidden=shown>0;
}
$('query').oninput=filterCatalog;
for(const cat of ['Todos',...cats]){
 const b=document.createElement('button');b.textContent=cat;b.setAttribute('aria-pressed',cat==='Todos');
 b.onclick=()=>{category=cat;filterCatalog();document.querySelectorAll('.tabs button').forEach(t=>t.setAttribute('aria-pressed',t===b))};
 document.querySelector('.tabs').append(b);
}
function update(){const n=qty.reduce((a,b)=>a+b,0);$('total').textContent=n;$('items').replaceChildren();if(!n)$('items').textContent='Tu lista está vacía. Agrega un producto o un combo.';qty.forEach((q,i)=>{if(q)$('items').append(row(i,true))});document.querySelectorAll('output[data-i]').forEach(o=>o.value=qty[o.dataset.i]);document.querySelectorAll('button[data-i]').forEach(b=>b.disabled=b.dataset.delta==='1'?qty[b.dataset.i]>=99:qty[b.dataset.i]===0);$('send').disabled=$('copy').disabled=!n;$('status').textContent='';$('manual').hidden=true}
function message(){return ['Hola, Víveres Nazly. Quisiera pedir:',...goods.flatMap((p,i)=>qty[i]?[qty[i]+' × '+p[1]+' ('+p[2]+')']:[]),$('notes').value.trim()?'Indicaciones: '+$('notes').value.trim():'','¿Me confirman el total y la disponibilidad?'].filter(Boolean).join('\n')}
$('dest').textContent=phone?'WhatsApp de Víveres Nazly: +593 96 304 9204. Revisa tu pedido y pulsa Enviar.':'Al abrir WhatsApp, selecciona el chat de Víveres Nazly y envía tu lista.';
$('notes').oninput=()=>{save();$('manual').hidden=true;$('status').textContent=''};
$('send').onclick=()=>window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message()),'_blank','noopener');
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(message());$('status').textContent='Pedido copiado.'}catch{$('manual').hidden=false;$('manual').value=message();$('manual').select();$('status').textContent='Selecciona Copiar para guardar el texto.'}};
update();
