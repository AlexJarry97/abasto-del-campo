'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const paths={
 menu:'M3 6h18M3 12h18M3 18h18',store:'M4 10v11h16V10M3 4h18l1 5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0zM9 21v-7h6v7',
 play:'M5 4Q5 2 7 3L20 11Q21 12 20 13L7 21Q5 22 5 20Z',right:'M3 12h17m-7-7 7 7-7 7',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 down:'M5 10l7 7 7-7M12 3v14M3 21h18',shield:'M12 2l8 3v7q0 6-8 10-8-4-8-10V5zM8 12l3 3 5-6',
 cup:'M3 10h14v5q0 5-5 5H8q-5 0-5-5zM17 11h2a3 3 0 1 1 0 6h-2M5 3l1 4m4-4 1 4m4-4 1 4',
 grain:'M3 21L19 5M8 16Q0 13 5 7q5 2 3 9M13 11Q7 8 11 3q4 1 2 8M8 16q2 8 9 3-3-5-9-3M13 11q3 6 9 2-2-4-9-2M16 8q-1-6 6-6 0 7-6 6',
 close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 18h2',
 check:'M21 12a9 9 0 1 1-9-9q4 0 6 2M8 11l4 4 10-10',nfc:'M5 8q3 4 0 8m4-10q4 6 0 12m4-14q6 8 0 16m4-18q8 10 0 20',
 truck:'M2 5h12v12H8M4 17H2V5M14 9h5l3 5v3h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5'
};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const ic=k=>`<i>${ico(k)}</i>`;
const btn=(act,label,cls='primary wide',props='')=>`<button type="button" data-act="${act}" class="${cls}" ${props}>${label}</button>`;
const pick=(act,v,s,t,cls='',disabled=false)=>btn(act,t,cls,`data-v="${v}" aria-pressed="${v===s}" ${disabled?'disabled':''}`);
const text=(a,b)=>`<div class="pair"><span>${a}</span><b>${b}</b></div>`;
const tag=(t,i='check')=>`<div class="tag">${ic(i)}${t}</div>`;
const info=t=>`<p class="muted">${t}</p>`,note=t=>`<div class="warn">${t}</div>`;
const money=v=>'$'+(v/100).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const qty=(i,v)=>v>=1000?`${+(v/1000).toFixed(3)} ${catalog[i].base}`:`${v} ${catalog[i].unit}`;
const row=(a,b)=>`<div class="summary"><div>${a}</div><div class="price">${b}</div></div>`;
let catalog,products,rate,initial;
function rebuild(){
 catalog=[...Surtido.base,...s.extra.map(Surtido.added)];
 products=catalog.map(p=>p.name);rate=catalog.map(p=>p.rate);initial=catalog.map(p=>p.stock)
}
function bowl(id){
 const art=catalog[id].art;
 const col=[['#433039','#221b26','#775143'],['#fcf5d9','#efe2b4','#fff9e1'],['#eb9521','#fec040','#ecb130']][art]||Maquina.palette[art];
 let g='';for(let j=0;j<34;j++){
 const r=Math.floor(j/9),x=9+(j%9)*6+(r%2)*2,y=24-r*4-(1-Math.abs((j%9)-4)/4)*6;
 if(r===3&&(x<20||x>51))continue;
 g+=`<ellipse cx="${x}" cy="${y}" rx="4.1" ry="${art===1?1.8:3.1}" transform="rotate(${j*53} ${x} ${y})" fill="${col[j%3]}" stroke="#54301a" stroke-opacity=".32" stroke-width=".6"/>`}
 return `<svg viewBox="0 0 70 46" aria-hidden="true"><ellipse cx="35" cy="40" rx="23" ry="3" fill="#ded3b9"/>${g}<path d="M5 23q7 21 30 18 23 2 30-18Z" fill="#f8ecce" stroke="#154885" stroke-width="2"/><path d="M8 26h54M25 41h20" stroke="#154885" stroke-width="3"/><path fill="#c05029" d="M31 33l4-5 4 5-4 5z"/><path fill="#174582" d="M17 29l9 2-1 6zM53 29l-9 2 1 6z"/></svg>`
}
$$('i[data-i]').forEach(e=>e.innerHTML=ico(e.dataset.i));
const SESSION_SLOT='adc.golondrina.folio.v4';
const sample={id:0,mode:0,value:250,cap:500};
const blank=()=>({...sample,channel:0,size:1,phase:'select',order:null,log:[],role:0,extra:[],lots:Surtido.lots(),fare:120,lot:0,kg:12,shared:true,deal:null,delivery:null,msg:0});
let s=blank();
try{const saved=JSON.parse(sessionStorage.getItem(SESSION_SLOT));if(saved?.log&&saved?.lots&&saved.extra?.every(Surtido.valid))s=saved}catch{}
rebuild();
const families=()=>Surtido.groups.map((label,i)=>({i,label,items:catalog.filter(p=>p.group===i)})).filter(g=>g.items.length);
function groupButtons(){
 const target=$('#groups'),active=!['select','done'].includes(s.phase);
 target.hidden=catalog[s.id].cup;
 target.innerHTML=families().map(g=>pick('group',g.i,catalog[s.id].group,g.label,'family',active)).join('')+btn('create',ic('plus')+' Otro producto','family create',active?'disabled':'');
}
function chooseProduct(id){
 const item=catalog[id];
 if(!item||!['select','done'].includes(s.phase))return;
 Object.assign(s,{id,phase:'select',order:null,cap:item.cap});
 editAmount(item.quantity,0);
}
function newProduct(){
 if(!['select','done'].includes(s.phase))return;
 show('Añade otro producto',info('Usa productos y precios ficticios. Quedan en esta pestaña y en el CSV que descargues. Evita datos personales.')+`<form id="createProduct">
 <label class="block">Producto<input id="localName" class="typed" autocomplete="off" maxlength="26" required placeholder="Por ejemplo, avena"></label>
 <div class="row"><label>Vender por<select id="localUnit"><option value="g">Peso · kg</option><option value="ml">Volumen · L</option></select></label>
 <label>MXN / kg o L<input id="localPrice" type="number" class="typed" value="40" min="1" max="999" required></label></div>
 <label class="block">Cantidad inicial en <span id="localU">gramos</span><input id="localStock" type="number" class="typed" value="5000" min="1" max="1000000" required></label>
 <p role="status" id="reason"></p>
 <button type="submit" class="primary wide">Probar en mi tienda</button></form>`,'','Alta de ejemplo · Mostrador')
}
function createItem(){
 const x={name:$('#localName').value.trim().replace(/ +/g,' '),unit:$('#localUnit').value,price:Number($('#localPrice').value),stock:Number($('#localStock').value)};
 if(!Surtido.valid(x)||catalog.some(p=>p.name.localeCompare(x.name,'es',{sensitivity:'base'})===0)){
 $('#reason').textContent='Usa un nombre nuevo que empiece con letra o número. Se permiten espacios, puntos y guiones.';return}
 s.extra.push(x);rebuild();chooseProduct(catalog.length-1);modal.close();refresh()
}
function present(p){
 if(p.cup)return 'Café servido · por taza';
 if(p.liquid)return 'Medida en mililitros · sin conversión a gramos';
 if(p.assisted)return 'Báscula atendida · '+p.title;
 return 'Jarra de la tienda · peso descontado';
}
function filterLots(){
 const group=catalog[lot().id].group;
 const options=families().filter(g=>g.items.some(p=>p.source));
 return `<label class="familyfilter">Surtido<select id="lotFamily">${options.map(g=>`<option value="${g.i}" ${group===g.i?'selected':''}>${g.label}</option>`).join('')}</select></label>`
}

const save=()=>{try{sessionStorage.setItem(SESSION_SLOT,JSON.stringify(s))}catch{}};
const modal=$('#modal'),inner=$('#inside');
let timer=0,raf=0;
function notify(t){clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',3200)}
function show(title,html,cls='',tip='Simulación · Sin dinero real'){
 inner.innerHTML=btn('close',ic('close'),'x','aria-label="Cerrar"')+`<div class="tag">${tip}</div><h3 class="mtitle" id="mtitle">${title}</h3>`+html;
 modal.className=cls;if(!modal.open)modal.showModal();modal.scrollTop=0;
}
modal.addEventListener('click',e=>{if(e.target===modal)closePrompt()});
function balance(i){
 let entered=0,sold=0;for(const r of s.log)if(r.id===i){if(r.type==='in')entered+=r.amount;else sold+=r.amount}
 return {entered,sold,stock:initial[i]+entered-sold}
}
const folio=k=>k+'-'+String(1+s.log.filter(x=>x.type=== (k==='V'?'out':'in')).length).padStart(3,'0');
const byNotice=()=>catalog[s.id].cup&&s.channel===1;
const paymentMethod=()=>byNotice()?'CoDi por notificación':'CoDi por NFC';
function editAmount(value,mode=s.mode){
 s.value=value;s.mode=mode;delete s.original
}
// El valor convertido solo sirve para mostrar la otra unidad. Volver a convertirlo
// perdería el presupuesto o cambiaría la porción cuando hay fracciones de centavo.
function switchMode(mode){
 if(s.original){editAmount(s.original.value,s.original.mode);return}
 const q=quote();
 s.original={value:s.value,mode:s.mode};
 s.mode=mode;s.value=mode?q.total/100:q.amount
}
function quote(){
 const id=s.id,coffee=catalog[id].cup;
 const {mode,value}=s.original||s;
 const amount=coffee?[240,300,360][s.size]:mode?Math.floor(value*100000/rate[id]):value;
 const total=coffee?[2200,2600,3000][s.size]:Math.round(amount*rate[id]/1000);
 const available=balance(id).stock;
 let error='';
 if(!coffee&&(!Number.isSafeInteger(value)||value<=0||value>100000))error='Escribe una cantidad entera entre 1 y 100 000.';
 else if(amount>available)error='Quedan '+qty(id,available)+'. '+(catalog[id].source?'Puedes recibir más producto en la red de abasto.':'Elige otra cantidad o reinicia la demo.');
 else if(amount<1||total<1)error='Aumenta la cantidad hasta alcanzar al menos un centavo.';
 else if(!coffee&&amount>catalog[id].max)error='El límite de este turno es '+qty(id,catalog[id].max)+'.';
 else if(!coffee&&amount>s.cap)error=`Tu envase solo admite ${qty(id,s.cap)}. ${btn('fit','Ajustar a '+qty(id,s.cap),'','')} o elige uno más grande.`;
 return {id,coffee,amount,total,error}
}
const phases={setup:'Preparación',waiting:'Pago pendiente',select:'Listo para servir',paid:'Sirviendo',ready:'Falta entregar',transfer:'Llenando tu envase',done:'Entregado'};
function draw(p=0,move=1){
 const id=s.id,phase=s.phase,q=s.order||quote();
 const entered=s.phase==='ready'&&isGrain(id)&&Number.isSafeInteger(q.net)&&q.net>=0&&q.net<=catalog[id].max||s.phase==='transfer';
 const shown=entered?q.net:q.amount;
 Maquina.paint({id:catalog[id].art,profile:catalog[id],amount:q.error?0:shown,phase,p,cap:s.cap,stock:balance(id).stock,placed:q.placed||byNotice(),move});
 $('#stageStatus').textContent=phase==='ready'&&catalog[id].cup?'Listo para recoger':phases[phase];
 $('.stage').dataset.phase=phase;
 $('#measure').textContent=phase==='setup'?(q.placed?paymentMethod()+' · '+money(q.total):catalog[id].cup?'Tu taza va en la bandeja':'Jarra de la tienda · Tara 0 g'):phase==='waiting'?'Entrega bloqueada · '+q.folio:phase==='select'?selectionLabel(q):phase==='done'?products[id]+' · '+qty(id,q.amount):phase==='transfer'?'De la jarra a tu frasco':phase==='paid'?'Pago confirmado · '+qty(id,q.amount):'Pedido '+q.folio+' · '+qty(id,q.amount);
}
const startLabel=$('a[data-act="startBean"] span')||$('a[data-act="startBean"]');
const sampleLabel=startLabel?.textContent;
function canStartSample(){
 return s.phase==='select'&&!s.original&&Object.keys(sample).every(key=>s[key]===sample[key])
  &&!s.log.some(r=>r.type==='out')&&balance(sample.id).stock>=sample.value
}
function updateStart(){
 if(!startLabel)return;
 const labels={setup:'Volver a la máquina',waiting:'Verificar mi pedido',select:'Continuar mi pedido',paid:'Ver la preparación',ready:'Recoger mi pedido',transfer:'Ver la entrega',done:'Ver mi comprobante'};
 startLabel.textContent=canStartSample()?sampleLabel:labels[s.phase]
}
function selectionLabel(q){
 if(q.error)return 'Revisa la cantidad y el envase';
 if(!withStation()&&!byNotice())return present(catalog[q.id]);
 return products[q.id]+' · '+qty(q.id,q.amount)+' · '+money(q.total)
}
function updateQuote(){
 updateStart();
 const q=quote(),valid=Number.isSafeInteger(q.amount)&&q.amount>0&&q.amount<=100000;
 const {mode,value}=s.original||s;
 const units=catalog[q.id].liquid?'mililitros':'gramos';
 const budget=mode&&!q.coffee&&valid&&Number.isSafeInteger(value)&&q.total!==value*100
  ?info('Medimos en '+units+' enteros para respetar tu presupuesto de '+money(value*100)+'.')
  :s.mode&&s.original&&!Number.isInteger(s.value)?info('Este es el importe de tu pedido. Para cambiarlo, escribe tu presupuesto en pesos enteros.'):'';
 $('#cost').innerHTML=(q.error?note(q.error):'')+row(products[q.id]+' · <b>'+(valid?qty(q.id,q.amount):'—')+'</b>',valid?money(q.total):'—')+budget+btn('pay',ic(byNotice()?'phone':'nfc')+(withStation()?' Preparar pedido · ':' Simular pago ')+paymentMethod(),'primary wide',q.error?'disabled':'')+'<a class="edit-order" href="#dispensadores">Volver a la máquina ↑</a>';
 $('#measure').textContent=selectionLabel(q);
 marker();
 $$('.choice[data-act=amount]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===s.value));
}
const isGrain=id=>catalog[id].kind==='grano';
const delta=(id,n)=>(n>0?'+':'')+qty(id,n);
function ticketHead(o){
 const n=s.phase==='waiting'?0:s.phase==='done'?3:s.phase==='transfer'?2:1;
 return '<div class="ticket-top"><span>'+(s.phase==='waiting'||s.phase==='done'?'Tendero':'Cliente')+' · Folio '+o.folio+'</span><span>Simulación</span></div>'+
 '<ol class="pay-steps" aria-label="Estado del pedido">'+['Pedido','Pago','Entrega'].map((label,i)=>{
  const ok=i<=n&&!(i===2&&n===2);
  return '<li class="'+(ok?'checked':'')+'" '+(i===Math.min(n+1,2)&&n<3?'aria-current="step"':'')+'><b>'+(ok?'✓':i+1)+'</b>'+label+'</li>'
 }).join('')+'</ol>'
}
function awaiting(o){
 const other=o.rejection==='foreign';
 const warn=o.rejection?'<div class="check-alert" role="alert">'+ic('shield')+'<div><b>Aviso descartado</b><p>'+
  (other?'El aviso es de otro folio. Esperamos '+o.folio+'.':'Llegó '+money(o.total+100)+' en lugar de '+money(o.total)+'. El importe debe coincidir.')+
  ' El pedido sigue bloqueado.</p></div></div>':'';
 return ticketHead(o)+'<h3 tabindex="-1">Pago pendiente</h3>'+
   '<p class="flow-copy">El cliente ya autorizó. Para servir, la tienda necesita confirmar el folio y el importe.</p>'+
   '<div class="stub">'+row(products[o.id]+' · '+qty(o.id,o.ordered),money(o.total))+text(o.method,'Por verificar')+text('Existencia intacta',qty(o.id,balance(o.id).stock))+'</div>'+
   '<div id="notice-result" aria-live="polite">'+warn+'</div>'+
   btn('verify','Simular confirmación '+ic('right'))+
   '<div class="challenge" role="group" aria-label="Probar un aviso que no corresponde">'+
   btn('foreign','Probar otro folio','')+btn('invalid','Probar otro importe','')+'</div>'+
   '<div class="end">'+btn('abortOrder','Cancelar la simulación','quiet')+'</div>'
}
function weighing(o){
 return '<div class="weigh"><div class="scale-title">'+ic('store')+' Tendero · Revisión de la báscula</div><div class="pair"><label for="net">Peso neto simulado</label><div class="net-box">'+
  '<input id="net" type="number" inputmode="numeric" min="'+o.ordered+'" max="'+Math.min(s.cap,catalog[o.id].max,balance(o.id).stock)+'" step="1" value="'+(o.net??'')+'" aria-describedby="net-result"><b>g</b></div></div>'+
  '<div id="net-result" role="status"></div></div>'
}
function checkNet(){
 const o=s.order,id=s.id,place=$('#net-result');if(!place||s.phase!=='ready')return;
 const available=balance(id).stock,status=Folios.verdict(s,catalog[id],available),ok=status==='ok';
 const errors={
  short:'Faltan '+(o.ordered-o.net)+' g. Completa la porción antes de entregar.',
  cap:'Tu frasco admite '+qty(id,s.cap)+'. Ajusta la porción.',
  stock:'Solo quedan '+qty(id,available)+'. Ajusta la porción.',
  max:'La jarra admite hasta '+qty(id,catalog[id].max)+'.',
  integer:'Indica los gramos netos con un número entero positivo.',
  blocked:'Revisa el folio antes de continuar.'
 };
 const over=o.net-o.ordered;
 place.className=ok?(over?'extra':''):'stop';
 place.textContent=ok?(over?delta(id,over)+' de cortesía. El cobro se mantiene en '+money(o.total)+'.':'Tara descontada. Peso correcto.')+' Quedarán '+qty(id,available-o.net)+'.':errors[status];
 $('#net').setAttribute('aria-invalid',String(!ok));
 $('#order [data-act="deliver"]').disabled=!ok;
}
function receipt(o){
 const id=o.id;
 const title=catalog[id].cup?'Bebida entregada':isGrain(id)?'Peso neto entregado':'Cantidad entregada';
 return ticketHead(o)+'<h3 tabindex="-1">¡Pedido entregado!</h3>'+
  '<div class="stub proof">'+row(products[id],money(o.total))+
  text('Cobro confirmado',o.method)+text('Pedido',qty(id,o.ordered))+text(title,qty(id,o.amount))+
  (o.diff?text('Diferencia sin recobro',delta(id,o.diff)):'')+
  '<div class="equation"><span>Antes<b>'+qty(id,o.before)+'</b></span><i>−</i><span>Salió<b>'+qty(id,o.amount)+'</b></span><i>=</i><span>Queda<b>'+qty(id,o.after)+'</b></span></div></div>'+
  '<div class="once" role="status">'+ic('check')+'<span>Un cobro y una salida para '+o.folio+'.</span></div>'+
  btn('store',ic('store')+' Ver el corte de mi tienda')+
  '<div class="end folio-end">'+(o.method==='Efectivo'?'':btn('replay','Repetir aviso','quiet'))+btn('again','Hacer otro pedido','quiet')+'</div>'
}
function activeTicket(o){
 const id=s.id,coffee=catalog[id].cup,ready=s.phase==='ready',pour=s.phase==='transfer',grain=isGrain(id);
 const h=ready?coffee?'Tu café está listo':grain?'Falta pasar el grano a tu frasco':'Falta confirmar la entrega':pour?'Llenando tu frasco…':coffee?'Preparando tu café…':catalog[id].liquid?'Midiendo tu pedido…':'Pesando tu pedido…';
 const hint=coffee?s.channel?'Muestra tu folio en la ventanilla para recoger tu bebida.':'Retira la taza para completar tu compra.':grain?'Toca tu frasco o pulsa el botón para verter. Solo se cobra lo acordado.':'Revisa la cantidad simulada con quien te atiende.';
 return ticketHead(o)+'<h3 tabindex="-1">'+h+'</h3>'+
  '<div class="stub">'+row(products[id]+' · '+qty(id,o.ordered),money(o.total))+
  text(o.method,'Cobrado')+text('Existencia actual',qty(id,balance(id).stock))+'</div>'+
  (ready?'<p class="flow-copy">'+hint+'</p>'+(grain?weighing(o):'')+btn('deliver',(coffee?'Recoger mi café':grain?'Pasar a mi frasco':'Confirmar entrega')+' '+ic('right')):
    '<progress id="pouring" max="1" value="0" aria-label="Avance de la preparación"></progress><p class="flow-copy">Pago confirmado. El inventario cambia al entregar.</p>')
}
function confirmNotice(kind){
 const o=s.order;if(!o||!['waiting','done'].includes(s.phase))return;
 const evt=Folios.event(o);
 if(kind==='foreign')evt.folio='OTRO';
 if(kind==='invalid')evt.total+=100;
 const result=Folios.accept(s,evt);
 if(result==='duplicate'){
  const area=$('.once span');
  if(area)area.textContent='Aviso repetido de '+o.folio+' ignorado. Se conserva un cobro y una salida.';
  return
 }
 if(result!=='ok'){
  o.rejection=result;renderShop();
  const alert=$('#notice-result');alert?.scrollIntoView({block:'nearest',behavior:'instant'});
  $('#order [data-act="'+kind+'"]')?.focus({preventScroll:true});return
 }
 renderShop();showScene();say('Pago confirmado. Preparando el pedido '+o.folio);play()
}
function reconcile(){
 const st=balance(s.id).stock;
 return Folios.verdict(s,catalog[s.id],st)==='ok'
}

// La marca interactiva comparte pedido, capacidad y estado con los controles del panel.
function withStation(){return isGrain(s.id)||(catalog[s.id].cup&&!byNotice())}
function placeTitle(){return catalog[s.id].cup?'Colocar mi taza':'Colocar mi frasco'}
function stationPanel(o){
 const isCup=catalog[o.id].cup,placed=o.placed;
 const steps=isCup?['Pon la taza bajo la salida','Acerca el teléfono al lector','Recoge el café al terminar']:['Pon tu frasco a la derecha','Acerca el teléfono al lector','Pasa el grano de la jarra al frasco'];
 return '<div class="ticket-top"><span>Autoservicio</span><span>Simulación</span></div>'+
  '<h3 tabindex="-1">'+(placed?'Acerca tu celular':isCup?'Coloca tu taza':'Coloca tu frasco')+'</h3>'+
  '<p class="flow-copy">'+(placed?'Toca la señal NFC en la base para revisar el pago en tu celular virtual.':isCup?'Toca el círculo de la bandeja. La taza debe estar bajo la salida antes de servir.':'La jarra graduada ya está en la báscula. Toca la marca junto a ella para dejar tu frasco vacío.')+'</p>'+
  '<div class="stub">'+row(products[o.id]+' · '+qty(o.id,o.amount),money(o.total))+(isCup?text('Modalidad','En la estación'):text('Tu frasco admite',qty(o.id,s.cap)))+'</div>'+
  '<ol class="station-list">'+steps.map((t,i)=>'<li '+(i===+placed?'aria-current="step"':'')+'><span>'+(i===0&&placed?'✓':i+1)+'</span>'+t+'</li>').join('')+'</ol>'+
  btn(placed?'tapPhone':'place',placed?ic('nfc')+' Acercar celular':placeTitle()+' '+ic('right'))+
  '<div class="end">'+btn('editSetup','Volver al pedido','quiet')+'</div>'
}
function marker(){
 const el=$('#mark'),cup=catalog[s.id].cup,ready=s.phase==='ready',start=s.phase==='select';
 el.hidden=true;el.disabled=false;delete el.dataset.command;el.removeAttribute('aria-label');
 if(!withStation()&&!byNotice())return;
 const set=(action,where,label,icon='right')=>{
  el.dataset.act='onMachine';el.dataset.command=action;el.className='mark '+where;
  el.innerHTML='<span>'+label+'</span><b>'+ic(icon)+'</b>';el.hidden=false
 };
 if(start){
  if(byNotice())set('pay','call','Pedir desde el auto','phone');
  else set('pay',cup?'under':'side',cup?'Empezar aquí':'Preparar aquí',cup?'cup':'grain');
  el.disabled=!!quote().error
 }else if(s.phase==='setup'){
  if(!s.order.placed)set('place',cup?'under':'side',cup?'Pon tu taza':'Pon tu frasco',cup?'cup':'grain');
  else set('tapPhone','reader','Acerca tu celular','nfc')
 }else if(ready){
  set('deliver',cup?'under':'pour',cup?'Tu café':(innerWidth<=740?'Toca para verter':'Tu frasco'),cup?'cup':'right');
  el.setAttribute('aria-label',cup?'Recoger mi café':'Pasar a mi frasco');
  el.disabled=!reconcile()
 }else if(s.phase==='done')set('store','cashbook','Ver el corte','store')
}
function begin(){
 const q=quote();if(s.phase!=='select'||q.error)return;
 if(!withStation())return payment();
 s.order={...q,placed:false};s.phase='setup';renderShop();showScene();
 $('#mark').focus({preventScroll:true});say(placeTitle())
}
function undoSetup(){
 if(s.phase!=='setup')return;
 s.order=null;s.phase='select';renderShop();$('#cost button[data-act=pay]')?.focus({preventScroll:true})
}
function place(){
 if(s.phase!=='setup'||s.order.placed)return;
 s.order.placed=true;renderShop();
 const o=s.order,start=performance.now();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const slide=t=>{
   if(o!==s.order||s.phase!=='setup')return;
   const progress=Math.min(1,Math.max(0,(t-start)/440));draw(0,progress);if(progress<1)requestAnimationFrame(slide)
  };requestAnimationFrame(slide)
 }
 $('#mark').focus({preventScroll:true});say('Listo. Toca el lector para revisar el importe.')
}
let touchTimer=0;
function tapPhone(){
 if(s.phase!=='setup'||!s.order.placed||touchTimer)return;
 const o=s.order;
 const finish=()=>{
  touchTimer=0;$('#virtualPhone').hidden=true;
  if(!modal.open&&s.phase==='setup'&&s.order===o)payment()
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return finish();
 $('#virtualPhone').hidden=false;touchTimer=setTimeout(finish,620)
}
function closePrompt(){
 const stop=modal.matches('.payment-demo')&&s.phase==='setup';modal.close();
 if(stop)undoSetup()
}
modal.addEventListener('cancel',()=>{if(modal.matches('.payment-demo'))undoSetup()});

function renderShop(){
 const id=s.id,coffee=catalog[id].cup,o=s.order,active=!['select','done'].includes(s.phase),q=$('#order');
 groupButtons();
 $('#machineTabs').innerHTML=pick('machine',0,+coffee,ic('grain')+'A granel','',active)+pick('machine',1,+coffee,ic('cup')+'Café preparado','',active);
 $('.stage').classList.toggle('cafe',coffee);
 if(s.phase==='select'){
  q.innerHTML=coffee?`<h3>Café de olla</h3>${info('Pide desde el auto o sirve tu taza en la estación.')}<div class="options block">${pick('channel',0,s.channel,'Autoservicio')+pick('channel',1,s.channel,'Desde el auto')}</div>
  <div class="journey">${s.channel?'Con el auto detenido, recibe un aviso de cobro en tu celular y recoge el café por folio en la ventanilla.':'Acerca tu teléfono virtual al lector de la estación, confirma y recoge aquí mismo.'}</div>
  <div class="block label">Tamaño de la taza</div><div class="options block">${[240,300,360].map((v,i)=>pick('size',i,s.size,ic('cup')+v+' ml<small>'+money([2200,2600,3000][i])+'</small>')).join('')}</div>`:
  `<div class="pair"><h3>Arma tu pedido</h3>${id===0?'<span class="sample">Frijol · primera prueba</span>':'<span class="sample">Ejemplo virtual</span>'}</div>
  <div class="options block assortment" role="group" aria-label="Producto">${catalog.map((it,i)=>it.group===catalog[id].group?pick('product',i,id,bowl(i)+products[i]+'<small>$'+it.rate/100+' / '+it.base+'</small>'):'').join('')}</div>
  <div class="hardware"><b>${catalog[id].assisted?'Atención en mostrador':'Tolva virtual'} · ${catalog[id].title}.</b> ${catalog[id].tip}</div>
  <div class="pair block"><label for="amount">¿Cuánto llevas?</label><div class="mini">${pick('mode',0,s.mode,catalog[id].liquid?'Mililitros':'Gramos')+pick('mode',1,s.mode,'Pesos')}</div></div>
  <div class="field">${btn('less',ic('minus'),'','aria-label="Restar"')}<input type="number" inputmode="numeric" min="${s.mode&&s.original?0.01:1}" step="${s.mode&&s.original?0.01:1}" max="100000" id="amount" aria-describedby="unit" value="${s.value}"><span id="unit">${s.mode?'MXN':catalog[id].unit}</span>${btn('more',ic('plus'),'','aria-label="Sumar"')}</div>
  <div class="choices">${(s.mode?[5,10,15,20]:catalog[id].sizes).map(n=>pick('amount',n,s.value,s.mode?'$'+n:qty(id,n),'choice')).join('')}</div>
  <div class="pair capacity"><label for="cap">Capacidad estimada</label><select id="cap">${catalog[id].caps.map((v,j)=>`<option value="${v}" ${s.cap===v?'selected':''}>${catalog[id].small?'Especiero':catalog[id].liquid?'Botella':catalog[id].assisted?'Envase':'Mi frasco'} · ${qty(id,v)}</option>`).join('')}</select></div>`;
  q.insertAdjacentHTML('beforeend','<div id="cost" aria-live="polite"></div>');updateQuote()
 }else{
  updateStart();
  q.innerHTML=s.phase==='setup'?stationPanel(o):s.phase==='waiting'?awaiting(o):s.phase==='done'?receipt(o):activeTicket(o);
  if(s.phase==='ready'&&isGrain(id))checkNet()
 }
 marker();draw();save();
}
function payment(){
 const q=quote();if(!['select','setup'].includes(s.phase)||q.error||withStation()&&!s.order?.placed)return;
 const push=byNotice();
 show('Revisa tu compra',`<div class="phone ${push?'pushed':'tapped'}">${tag(paymentMethod(),push?'phone':'nfc')}<small>${push?'Aviso al celular':'Acercamiento al lector'} · Ejemplo</small><h4>Abasto del Campo</h4><small>Pedido ${Folios.next(s)} · MXN</small><div>${products[q.id]} · ${qty(q.id,q.amount)}</div><div class="price">${money(q.total)}</div>${btn('authorize','Autorizar en la demo')}${btn('close','Cancelar','outline wide')}</div>${info(push?'El aviso llegó al celular virtual. Revisa el comercio, el pedido y el importe con el auto detenido.':'Acercaste el celular virtual al lector. Revisa el comercio y el importe para autorizar el pago.')}${q.coffee?'':'<div class="end">'+btn('cash','Probar pago en efectivo','quiet')+'</div>'}`,'payment-demo')
}
function play(){
 const phase=s.phase;if(!['paid','transfer'].includes(phase))return;
 const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?220:phase==='transfer'?1850:2700;
 cancelAnimationFrame(raf);
 function step(t){
  if(phase!==s.phase)return;
  const p=Math.max(0,Math.min(1,(t-start)/duration));draw(p);$('#pouring').value=p;
  if(p<1){raf=requestAnimationFrame(step);return}
  if(phase==='transfer'){complete()}else{s.phase='ready';renderShop();say('Pedido listo para entregar')}
 }
 raf=requestAnimationFrame(step)
}
function say(t){$('#sr').textContent=t}
function showScene(){
 if(s.phase==='waiting'&&innerWidth<=740){
  // En un teléfono pequeño el paso siguiente debe quedar a la vista aun con la cabecera fija.
  const next=$('#order [data-act="verify"]');
  next.focus({preventScroll:true});
  const margin=$('#head').offsetHeight+6,box=$('#order').getBoundingClientRect();
  const target=Math.max(box.top-margin,next.getBoundingClientRect().bottom-innerHeight+20);
  window.scrollBy({top:target,behavior:'instant'});return
 }
 const rect=$('.stage').getBoundingClientRect();
 if(rect.top<82||rect.bottom>innerHeight||innerHeight<830)$('.desk').scrollIntoView({behavior:'instant'})
}
function complete(){
 if(!Folios.deliver(s,catalog[s.id],balance(s.id).stock))return;
 refresh();if(modal.open&&modal.matches('.inventory'))inventory();say('Entrega registrada en Mi tienda')
}
function choose(field,v){
 if(!['select','done'].includes(s.phase))return;
 const item=catalog[s.id],selected={machine:+item.cup,group:item.group,product:s.id,mode:s.mode,size:s.size,channel:s.channel};
 if(selected[field]===v){
  if(s.phase==='done'){s.phase='select';s.order=null;renderShop()}
  return
 }
 if(field==='machine')chooseProduct(v?catalog.findIndex(p=>p.cup):0);
 else if(field==='group')chooseProduct(catalog.findIndex(p=>p.group===v));
 else if(field==='mode')switchMode(v);
 else if(field==='fit')editAmount(s.cap,0);
 else if(field==='product')chooseProduct(v);
 else if(field==='amount')editAmount(v);
 else if(['less','more'].includes(field)){
  const more=field==='more',step=s.mode?1:item.step;
  const current=Number.isFinite(s.value)?s.value:1;
  editAmount(Math.max(1,Math.min(100000,more?Math.floor(current)+step:Math.ceil(current)-step)))
 }
 else if(['size','channel'].includes(field))s[field]=v;
 renderShop()
}
// La red funciona por separado. Solo la recepción voluntaria registra una entrada.
const lot=()=>s.lots[s.lot];
const offer=()=>{const kg=s.kg,cost=kg*lot().cost,full=s.fare*100,freight=s.shared?Math.round(full*kg/(kg+13)):full;return {kg,cost,freight,total:cost+freight,full,ref:lot().ref,shared:s.shared,id:lot().id,alias:lot().alias,stage:1}};
function totals(d){
 return `<div class="receipt">${text('Al productor · '+d.kg+' kg',money(d.cost))+text(d.shared?'Tu parte del flete':'Flete completo',money(d.freight))+text(d.received?'Pagado por kg recibido':'Costo estimado por kg',money(Math.round(d.total/(d.received?d.received/1000:d.kg))))}</div>`+row('<b>Total de tu tienda</b>',money(d.total))
}
function updateOffer(){
 const valid=Number.isSafeInteger(s.fare)&&s.fare>0&&s.fare<=9999&&Number.isSafeInteger(s.kg)&&s.kg>0&&s.kg<=lot().kg;
 $('#proposal').innerHTML=valid?totals(offer())+btn('request','Solicitar viaje '+ic('truck')):note(!lot().kg?'Lote agotado. Elige otra cosecha.':'Pide de 1 a '+lot().kg+' kg enteros. Cotiza el viaje de 1 a 9999 pesos enteros.')
}
function renderDeal(){
 const d=s.deal,el=$('#deal'),busy=d&&d.stage<4;
 $('#roles').innerHTML=['Comprar','Vender','Flete'].map((r,i)=>pick('role',i,s.role,r+(busy&&i===(d.stage===1?2:0)?' <span></span>':''))).join('');
 if(s.role===1){
  el.innerHTML=tag('Perfil verificado de ejemplo')+'<h3>Ofrece tu cosecha</h3>'+info('Elige un sello. Tu dirección y teléfono quedan fuera de la ficha pública.')+`<form id="publish"><div class="row"><label>Producto<select id="prod">${products.map((n,i)=>catalog[i].source?`<option value="${i}">${n}</option>`:'').join('')}</select></label><label>Tu sello<select id="alias"><option>El Colibrí</option><option>La Milpa</option><option>La Biznaga</option></select></label></div><div class="row"><label>Kilos disponibles<input class="typed" id="lotkg" type="number" required min="1" max="1000" value="25"></label><label>Precio MXN / kg<input class="typed" id="lotprice" type="number" required min="1" max="500" value="22"></label></div><label class="block">Uso sugerido<select id="quality"><option>Según muestra</option><option>Para la olla</option><option>Para guarnición</option><option>Para molienda</option></select></label>${info('Pago de ejemplo al confirmar el pedido. La tienda cubre el flete por separado.')}${busy?note('Termina o cancela el viaje activo antes de agregar un lote.'):'<button class="primary wide" type="submit">Publicar en la demo</button>'}</form>`
 }else if(s.role===2){
  el.innerHTML=tag('Ahora eres Rosa, transportista','truck')+'<h3>Tu viaje a León</h3>';
  if(!busy)el.innerHTML+=info('Cuando una tienda solicite un flete, aquí podrás decidir si te conviene llevarlo.')+btn('buyer','Elegir un lote');
  else el.innerHTML+=`<div class="journey">${text('Origen',lot().area)+text('Carga total',(d.kg+(d.shared?13:0))+' kg')+text('Paradas',d.shared?'3 comercios':'1 comercio')+text('Flete completo',money(d.full))+text('Parte de la tienda · '+d.kg+' kg',money(d.freight))}</div>`+info('Tarifa de ejemplo con carga, descarga y 15 minutos por parada. Una demora requiere otro acuerdo. Rosa cobra al entregar.')+(d.stage===1?btn('accept','Aceptar como transportista')+btn('decline','Rechazar y volver','outline wide'):btn('buyer','Ver pedido aceptado'))
 }else if(!d){
  el.innerHTML=tag('Lotes verificados en la demo')+'<h3>Surte tu tienda</h3>'+filterLots()+s.lots.map((l,i)=>catalog[l.id].group!==catalog[lot().id].group?'':pick('lot',i,s.lot,bowl(l.id)+`<span><b>${products[l.id]}</b><small>${l.alias} · ${l.kg} kg</small></span><strong>$${l.cost/100}/kg</strong>`,'lot')).join('')+info(lot().area+' · '+lot().tip+' · Lote '+lot().ref)+`<div class="field"><label for="kg">Tu parte</label><input id="kg" type="number" min="1" max="${lot().kg}" step="1" value="${s.kg}"><span>kg</span></div>
  <div class="field"><label for="fare">Flete cotizado</label><input id="fare" type="number" min="1" max="9999" step="1" value="${s.fare}"><span>MXN</span></div>
  <label class="check"><input id="shared" type="checkbox" ${s.shared?'checked':''}>Compartir con otros pedidos de la ruta (8 y 5 kg). El flete se reparte por kilo.</label><div id="proposal"></div>`;
  updateOffer()
 }else if(d.stage===4){
  el.innerHTML=tag('Recepción registrada')+'<h3>¡Llegó la cosecha!</h3>'+info(`${d.alias} · ${products[d.id]} · ${qty(d.id,d.received)} recibidos · ${d.ref}`)+totals(d)+(d.diff?note('Faltan '+d.diff+' g por aclarar. No se asignó merma ni reembolso.'):info('El productor y Rosa recibieron sus pagos simulados.'))+btn('store','Ver entrada en mi tienda')+btn('newdeal','Iniciar otra compra','outline wide')
 }else{
  el.innerHTML=tag(d.stage===1?'Viaje solicitado':d.stage===2?'Vuelves a la tienda · Rosa aceptó':'Pago simulado confirmado',d.stage===1?'truck':'check')+`<h3>${products[d.id]} · ${d.kg} kg</h3>`+info(d.alias+' · '+lot().area+' · '+lot().tip)+totals(d);
  if(d.stage===1)el.innerHTML+=btn('driver','Tomar el rol de Rosa '+ic('truck'));
  if(d.stage===2)el.innerHTML+=info('El pago de la cosecha se confirma ahora. Tu parte del flete se registra al recibir.')+btn('webpay','Simular pago con pey');
  if(d.stage<3)el.innerHTML+='<div class="end">'+btn('canceldeal','Cancelar pedido','quiet')+'</div>';
  if(d.stage===3)el.innerHTML+=info('La tienda suma solo lo recibido. Escribe lo que marcó la báscula, hasta la cantidad acordada.')+`<label class="block">Peso neto recibido (kg)<input class="typed" type="number" id="received" min="0.001" step="0.001" max="${d.kg}" value="${d.kg}"></label><div id="difference" role="status"></div>`+btn('receive','Confirmar entrada y flete');
 }
 save()
}
function receivedWeight(){
 const field=$('#received');if(!field||s.deal?.stage!==3)return null;
 const grams=field.valueAsNumber*1000;
 const valid=field.validity.valid&&Number.isFinite(grams)&&Math.abs(grams-Math.round(grams))<1e-7&&grams>=1&&grams<=s.deal.kg*1000;
 const diff=s.deal.kg*1000-Math.round(grams);
 $('#difference').innerHTML=valid?(diff?note(diff+' g quedarán por aclarar. El simulador mantiene el importe pagado.'):''):note('Revisa los kilos recibidos. Admite hasta tres decimales y no debe exceder el pedido.');
 $('[data-act=receive]').disabled=!valid;return valid?Math.round(grams):null;
}
function actDeal(a,v){
 const d=s.deal;
 if(a==='role')s.role=v;
 if(a==='buyer')s.role=0;
 if(a==='driver')s.role=2;
 if(a==='lot'&&!d){s.lot=v;s.kg=Math.max(1,Math.min(lot().kg,s.kg))}
 if(a==='request'&&!d&&Number.isSafeInteger(s.fare)&&s.fare>0&&s.fare<=9999&&Number.isSafeInteger(s.kg)&&s.kg>=1&&s.kg<=lot().kg){s.deal=offer();s.role=2}
 if(a==='accept'&&d?.stage===1){d.stage=2;s.role=0}
 if((a==='canceldeal'||a==='decline')&&d?.stage<3){s.deal=null;s.role=0;if(a==='decline')notify('Rosa rechazó el viaje. No se generaron cargos.')}
 if(a==='webpay'&&d?.stage===2){
 show('Pago al productor',info('Simulación con pey. El productor recibiría el pago de la cosecha directamente en su cuenta. El flete se pagaría aparte al recibir el pedido.')+totals(d)+btn('confirmdeal','Simular pago de '+money(d.cost))+btn('close','Volver al pedido','outline wide'));return}
 if(a==='confirmdeal'&&d?.stage===2){d.stage=3;modal.close()}
 if(a==='receive'&&d?.stage===3){
  const weight=receivedWeight();if(weight===null)return;
  lot().kg-=d.kg;d.stage=4;d.received=weight;d.diff=d.kg*1000-weight;
  s.log.unshift({id:d.id,ref:d.ref,amount:weight,ordered:d.kg*1000,diff:d.diff,freight:d.freight,cost:d.cost,total:d.total,type:'in',folio:folio('C'),supplier:d.alias});$('#count').hidden=false;$('#count').textContent=s.log.length;
  if(['select','done'].includes(s.phase))renderShop()
 }
 if(a==='newdeal'&&d?.stage===4){s.deal=null;s.lot=s.lots.findIndex(l=>l.kg>0);if(s.lot<0)s.lot=0;s.kg=Math.min(12,lot().kg)||1}
 renderDeal();focusMarket()
}
function focusMarket(){const m=$('.market');if(m.getBoundingClientRect().top<88)m.scrollIntoView({block:'start',behavior:'instant'})}
document.addEventListener('submit',e=>{
 if(e.target.id==='createProduct'){e.preventDefault();createItem();return}
 if(e.target.id!=='publish')return;e.preventDefault();
 if(s.deal&&s.deal.stage<4)return;
 s.lots.unshift({ref:'L-'+String(s.lots.length+1).padStart(3,'0'),id:+$('#prod').value,alias:$('#alias').value,kg:+$('#lotkg').value,cost:+$('#lotprice').value*100,tip:$('#quality').value,area:'Bajío'});
 s.deal=null;s.role=0;s.lot=0;s.kg=Math.min(12,lot().kg);renderDeal();focusMarket();notify('Tu lote ya está en el catálogo de esta demo.')
});
function inventory(){
 const pending=Folios.collected(s),waiting=s.phase==='waiting';
 const sales=s.log.filter(l=>l.type==='out'),purchases=s.log.filter(l=>l.type==='in');
 const sum=sales.reduce((a,b)=>a+b.total,0)+(pending?s.order.total:0);
 show('Mi tienda',info('Corte de la sesión · MXN de ejemplo')+
 `<div class="metrics"><div><small>Cobrado</small><b>${money(sum)}</b></div><div><small>Ventas entregadas</small><b>${sales.length}</b></div><div><small>Abasto recibido</small><b>${purchases.length}</b></div></div>`+
 (waiting?note(s.order.folio+' · Pago pendiente. Entrega bloqueada. Sin cobro ni salida.'): '')+
 (pending?note(s.order.folio+' · '+(s.order.method||'CoDi')+' · '+products[s.id]+' · '+qty(s.id,s.order.amount)+' · '+money(s.order.total)+' · Cobrado, pendiente de entrega. El producto sigue en inventario.'): '')+
 (s.deal?.stage===3?note('Cosecha pagada · '+money(s.deal.cost)+'. Falta recibirla y cubrir el flete.'): '')+
  (sales.length?'<div class="last-tally"><b>Última venta · '+sales[0].folio+' · '+products[sales[0].id]+'</b>'+
  text('Pedido / entregado',qty(sales[0].id,sales[0].ordered)+' / '+qty(sales[0].id,sales[0].amount))+
  text('Diferencia',delta(sales[0].id,sales[0].diff))+
  text('Saldo tras la venta',qty(sales[0].id,sales[0].after))+'</div>':'')+
 `<div class="table"><table><caption>Existencias</caption><thead><tr><th>Producto</th><th>Inicio</th><th>Entró</th><th>Salió</th><th>Queda</th></tr></thead><tbody>${products.map((n,i)=>{const b=balance(i);return `<tr class="${b.entered||b.sold?'changed':''}"><td>${n}</td>${[initial[i],b.entered,b.sold,b.stock].map(v=>'<td>'+qty(i,v)+'</td>').join('')}</tr>`}).join('')}</tbody></table></div>
 <h4 class="block">Movimientos</h4>`+(s.log.map(r=>`<div class="entry">${ic(r.type==='out'?'store':'truck')}<div><b>${r.folio} · ${products[r.id]}</b><small>${r.type==='out'?'Venta entregada · '+(r.method||'CoDi')+(r.diff?' · '+delta(r.id,r.diff)+' de cortesía':''):'Compra con flete · '+r.supplier+' · '+r.ref+(r.diff?' · '+r.diff+' g por aclarar':'')}</small></div><span><b>${money(r.total)}</b>${r.type==='out'?'−':'+'}${qty(r.id,r.amount)}</span></div>`).join('')||info('Aquí verás cada venta entregada y cada costal recibido.'))+
 info('Este CSV incluye tu catálogo y movimientos de ejemplo. Reiniciar la demo no borra el archivo descargado.')+
 btn('csv',ic('down')+' Descargar corte para Calc')+'<div class="end">'+btn('back','Ir al mostrador','quiet')+btn('supply','Surtir tienda','quiet')+'</div>','inventory','La golondrina · Tienda virtual')
}
function download(){
 const rows=[['CORTE SIMULADO','Folio','Producto','Cantidad','Unidad','Cobrado MXN','Compra MXN','Saldo en unidades','Referencia','Lote','Pedido','Diferencia por aclarar','Al productor MXN','Flete tienda MXN']];
 const stock=initial.slice();
 products.forEach((n,i)=>rows.push(['Inicio','',n,stock[i],catalog[i].unit,'','',stock[i]]));
 for(const r of [...s.log].reverse()){
 const out=r.type==='out';stock[r.id]+=r.amount*(out?-1:1);
 rows.push([out?'Venta entregada '+(r.method||'CoDi'):'Compra recibida con flete',r.folio,products[r.id],r.amount,catalog[r.id].unit,out?(r.total/100).toFixed(2):'',out?'':(r.total/100).toFixed(2),stock[r.id],catalog[r.id].ref,r.ref||'',r.ordered??r.amount,r.diff??0,out?'':(r.cost/100).toFixed(2),out?'':(r.freight/100).toFixed(2)])}
 if(s.phase==='waiting')rows.push(['Sin cobro · Aviso pendiente',s.order.folio,products[s.id],0,catalog[s.id].unit,'','',stock[s.id],catalog[s.id].ref,'',s.order.ordered]);
 if(Folios.collected(s))rows.push(['Pago pendiente de entregar '+(s.order.method||'CoDi'),s.order.folio,products[s.id],0,catalog[s.id].unit,(s.order.total/100).toFixed(2),'',stock[s.id],catalog[s.id].ref,'',s.order.ordered]);
 if(s.deal?.stage===3)rows.push(['Compra pagada por recibir','',products[s.deal.id],0,'g','',(s.deal.cost/100).toFixed(2),stock[s.deal.id]]);
 products.forEach((n,i)=>rows.push(['Cierre','',n,stock[i],catalog[i].unit,'','',stock[i]]));
 const blob=new Blob(['\uFEFF'+rows.map(r=>r.concat(Array(Math.max(0,rows[0].length-r.length)).fill('')).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Mi-tienda-demo.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function recado(){
 $('#message').innerHTML=s.msg?`<div class="reply"><strong>Elena responde · Ficción</strong><p>«${s.msg===1?'Una ramita de epazote al final, cuando ya apagaste la lumbre.':'¡Claro que sí! El próximo costal va con Rosa el viernes.'}»</p></div>`+btn('msg','Probar otro recado','quiet','data-v="0"')+btn('repeat','Como Toño, pedir el lote de Elena '+ic('right'),'primary'):btn('send',ic('mail')+' Dejar un recado virtual','primary')
}
function refresh(){
 $('#count').hidden=!s.log.length;$('#count').textContent=s.log.length;
 renderShop();renderDeal();recado();save()
}
function menu(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',String(open))}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='localUnit')$('#localU').textContent=el.value==='ml'?'mililitros':'gramos';
 if(el.id==='lotFamily'){actDeal('lot',s.lots.findIndex(l=>catalog[l.id].group===+el.value));return}
 if(el.id==='amount'&&s.phase==='select'){
  el.min='1';el.step='1';editAmount(Number(el.value));updateQuote()
 }
 if(el.id==='net'&&s.phase==='ready'&&isGrain(s.id)){
   s.order.net=Number.isSafeInteger(el.valueAsNumber)?el.valueAsNumber:null;
   checkNet();marker();draw()
 }
 if(el.id==='received')receivedWeight();
 if(el.id==='fare'){s.fare=Number(el.value);updateOffer()}
 if(el.id==='kg'){s.kg=Number(el.value);updateOffer()}
 if(el.id==='cap'&&s.phase==='select'){s.cap=+el.value;updateQuote()}
 if(el.id==='shared'){s.shared=el.checked;updateOffer()}
 save()
});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]'),a=button?.dataset.command||button?.dataset.act,v=Number(button?.dataset.v);
 if(a!=='menu')menu(false);
 if(!button||button.disabled)return;
 if(a==='menu')return menu(!$('#nav').classList.contains('open'));
 if(a==='close')return closePrompt();
 if(a==='store')return inventory();
 if(a==='csv')return download();
 if(a==='back'||a==='supply'){modal.close();location.hash=a==='back'?'dispensadores':'red';$(location.hash).scrollIntoView();return}
 if(a==='reset')return show('¿Reiniciar la visita?',info('Se restablecerán los productos y movimientos de esta pestaña. Tus archivos descargados se conservan.')+btn('wipe','Reiniciar demo')+btn('close','Conservar mis pedidos','outline wide'));
 if(a==='wipe'){
  cancelAnimationFrame(raf);modal.close();inner.replaceChildren();
  try{sessionStorage.removeItem(SESSION_SLOT)}catch{}
  s=blank();rebuild();refresh();location.hash='inicio';
  let limpio=false;
  try{
   const guardado=sessionStorage.getItem(SESSION_SLOT);
   limpio=guardado===null||guardado===JSON.stringify(s)
  }catch{}
  if(!limpio)show('Revisa los datos del navegador',info('La vista se reinició, pero no pudimos comprobar el borrado en esta pestaña. Los datos anteriores podrían volver al recargar. Si compartes el equipo, borra los datos de este sitio desde tu navegador antes de salir.')+btn('close','Entendido'));
  return
 }
 if(a==='startBean'){
  if(canStartSample()){Object.assign(s,sample);renderShop()}
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(location.hash!=='#dispensadores'){
   try{history.pushState(null,'','#dispensadores')}catch{location.hash='dispensadores'}
  }
  const order=$('#order'),dest=$('#cost')||order;
  dest.setAttribute('tabindex','-1');dest.focus({preventScroll:true});
  // Conserva la vista del dispensador cuando cabe y deja visibles monto y acción en pantallas pequeñas.
  const top=$('#head').offsetHeight+9;
   if(canStartSample()&&innerWidth<=740){
    $('#mark').focus({preventScroll:true});window.scrollBy({top:$('.desk').getBoundingClientRect().top-top,behavior:'instant'});return
   }
  const first=$('.desk').getBoundingClientRect().top-top;
  const last=dest.getBoundingClientRect().bottom-innerHeight+21;
  window.scrollBy({top:Math.max(first,last),behavior:'instant'});return
 }
 if(a==='pay')return begin();
 if(a==='editSetup')return undoSetup();
 if(a==='place')return place();
 if(a==='tapPhone')return tapPhone();
 if(a==='abortOrder'&&Folios.cancel(s)){renderShop();say('Simulación cancelada. Inventario sin cambios.');return}
 if(['verify','foreign','invalid'].includes(a)&&s.phase==='waiting')return confirmNotice(a);
 if(a==='replay'&&s.phase==='done')return confirmNotice(a);
 if(a==='cash'&&['select','setup'].includes(s.phase)&&!catalog[s.id].cup&&modal.open){
 const q=quote();
 show('En la caja de Toño',info('Ahora eres el tendero. Confirma que recibiste el efectivo de este pedido antes de servir.')+row(products[q.id]+' · '+qty(q.id,q.amount),money(q.total))+btn('received','Confirmar efectivo simulado')+btn('close','Cancelar','outline wide'),'payment-demo');return
 }
 if((a==='authorize'||a==='received')&&['select','setup'].includes(s.phase)&&modal.open&&modal.matches('.payment-demo')){
  const q=quote();if(q.error)return;
  const placed=s.order?.placed||byNotice();
  if(withStation()&&!placed)return;
  if(s.phase==='setup'){s.phase='select';s.order=null}
  if(!Folios.issue(s,q,a==='received'?'Efectivo':paymentMethod(),balance(q.id).stock)){modal.close();renderShop();return}
  s.order.placed=placed;modal.close();
  if(a==='received')return confirmNotice('verify');
  renderShop();showScene();say('Pago pendiente. Espera la confirmación de la tienda.');return
 }
 if(a==='deliver'&&s.phase==='ready'&&reconcile()){
 if(catalog[s.id].cup||catalog[s.id].assisted){complete();return}
 s.phase='transfer';renderShop();showScene();play();return
 }
 if(a==='again'&&s.phase==='done'){s.phase='select';s.order=null;renderShop();return}
 if(a==='sampleLot'){
  const code=button.dataset.ref;
  if(s.deal && s.deal.stage<4){notify('Conservamos tu pedido en curso. Termínalo antes de probar otro lote.')}
  else{
    const i=s.lots.findIndex(l=>l.ref===code && l.kg>0);
    if(i<0){notify('El lote de muestra está agotado.');return}
    s.deal=null;s.lot=i;s.role=0;s.kg=Math.min(12,lot().kg);renderDeal();save()
  }
  $('#red').scrollIntoView();return
 }
 if(a==='repeat'){
  if(!s.deal||s.deal.stage===4){const idx=s.lots.findIndex(l=>l.ref==='FRN-01');if(idx>=0){s.deal=null;s.lot=idx;s.role=0;s.kg=Math.max(1,Math.min(12,lot().kg));renderDeal()}}
  else notify('Primero termina tu pedido en curso.');$('#red').scrollIntoView();return
 }
 if(a==='send')return show('¿Qué le dices a Elena?',info('Elige un recado para descubrir la respuesta de nuestra historia.')+btn('msg','¿Cómo guisa sus frijoles?','primary wide','data-v="1"')+btn('msg','¡Guárdeme para el viernes!','outline wide','data-v="2"'),'','Un recado imaginado');
 if(a==='msg'){modal.close();s.msg=v;recado();save();return}
 if(a==='create')return newProduct();
 if(['machine','group','product','size','channel','mode','fit','less','more','amount'].includes(a))choose(a,v);
 else actDeal(a,v)
});
function scroll(){
 const sections=$$('main section'),active=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.32).at(-1)||sections[0];
 for(const el of $$('nav a')){
 const current=el.hash==='#'+active.id;el.classList.toggle('on',current);
 if(current)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')
 }
}
document.body.insertAdjacentHTML('beforeend','<div id="sr" role="status" style="position:fixed;clip-path:inset(50%);width:1px;height:1px;overflow:hidden"></div>');
addEventListener('scroll',scroll,{passive:true});
if(s.phase==='paid')s.phase='ready';
if(s.phase==='transfer')s.phase='ready';
// Abrir el café desde el recorrido de mesa sin interrumpir una entrega pendiente.
if(new URLSearchParams(location.search).get('vista')==='cafe'){
 if(['select','done'].includes(s.phase)){
  chooseProduct(catalog.findIndex(p=>p.cup));
  s.channel=1
 }else if(!catalog[s.id].cup)notify('Termina tu pedido en curso y elige Café preparado.');
 try{history.replaceState(null,'',location.pathname+location.hash)}catch{}
}
refresh();scroll();
})();
