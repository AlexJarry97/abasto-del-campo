'use strict';
(()=>{
const $=s=>document.querySelector(s);
const sym=id=>`<svg aria-hidden="true" viewBox="0 0 80 80"><use href="#${id}"/></svg>`;
const money=n=>new Intl.NumberFormat('es-MX',{currency:'MXN',style:'currency'}).format(n/100);
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const person=(name,city,work)=>({name,city,work});
// Una operación independiente por tramo. Dinero en centavos. El flete es por viaje.
// Los kilos de un tramo no se trasladan al siguiente sin registrar la transformación.
const leg=(base,extra,cut,seller,buyer,term,limit,check)=>({base,extra,cut,seller,buyer,term,limit,check});
const chains=[
{roles:['Cultivo maíz','Tengo un molino','Tengo tortillería'],titles:['Productor','Molino','Tortillería'],icons:['elote','molino','comal'],link:['Maíz blanco','Masa fresca'],ref:'MAI-01',lot:'maíz en grano',routes:[
{code:'M01',tag:'Vega del río',people:[
person('Milpa del Sol','Romita, Gto.','Ofrece maíz blanco seco en costales retornables.'),
person('La Rueda','León, Gto.','Compra grano, nixtamaliza y vende masa fresca. También muele tu nixtamal por encargo.'),
person('Comal de Barrio','León, Gto.','Compra masa por la mañana y elabora tortillas de mesa.')],
legs:[leg(805,35,0,16000,0,'al recibir',200,'Revisar la muestra y el peso sin costal.'),leg(1400,0,0,0,6000,'el mismo día',80,'Acordar la hora de molienda y pesar sin tina.')]},
{code:'M02',tag:'Camino del cerro',people:[
person('Los Quelites','Silao, Gto.','Ofrece maíz blanco de cosecha reciente a granel.'),
person('Piedra Clara','Silao, Gto.','Compra grano y prepara masa de nixtamal para reparto a León.'),
person('Tortillas El Patio','León, Gto.','Recibe masa fresca en tinas de retorno y vende tortillas taqueras.')],
legs:[leg(780,0,0,0,8000,'a 24 horas',250,'Cotejar humedad y pesaje con la muestra acordada.'),leg(1300,0,0,0,12500,'al recibir',100,'Probar una porción en el comal antes de aceptar.')]},
{code:'M03',tag:'Surco del Bajío',people:[
person('Tierra Serena','Irapuato, Gto.','Vende grano blanco seleccionado para nixtamal.'),
person('Dos Piedras','Silao, Gto.','Compra maíz, vende masa y muele tu nixtamal por encargo.'),
person('La Palma','Silao, Gto.','Compra masa para tortillas y recibe en el local.')],
legs:[leg(800,20,10,9500,4000,'a 48 horas',180,'Pactar por escrito la selección y el descuento por cribado.'),leg(1380,0,0,0,0,'al recibir',90,'Recoger en el molino y verificar el peso neto.')]}
]},
{roles:['Cultivo café','Tengo un beneficio','Tuesto café','Tengo cafetería'],titles:['Caficultor','Beneficio','Tostador','Cafetería'],icons:['cereza','beneficio','tueste','taza'],link:['Cereza','Café verde','Café tostado'],ref:'CAG-01',lot:'café en grano tostado',routes:[
{code:'C01',tag:'Bosque de niebla',people:[
person('Loma de Luna','Coatepec, Ver.','Ofrece cereza madura de café arábica en temporada.'),
person('Agua de Monte','Coatepec, Ver.','Recibe cereza, despulpa y seca. Trilla el pergamino y vende café verde.'),
person('Tueste Naranja','León, Gto.','Compra café verde, tuesta por lotes y surte en botes retornables.'),
person('Taza de Barro','León, Gto.','Compra café tostado en grano para barra y rellena frascos.')],
legs:[leg(1470,80,0,0,4500,'al recibir',180,'Revisar madurez y pesar la cereza sin canasta.'),leg(15500,500,0,0,54000,'a 48 horas',100,'Acordar muestra, humedad y defectos por lote.'),leg(28200,0,0,0,6000,'el mismo día',35,'Comparar perfil de taza y fecha de tueste.')]},
{code:'C02',tag:'Cañada del sur',people:[
person('Cosecha del Río','Tapachula, Chis.','Ofrece cereza de café arábica en lotes pequeños.'),
person('El Manantial','Tapachula, Chis.','Compra cereza y realiza beneficio húmedo y seco hasta obtener grano verde.'),
person('Patio Cobre','Silao, Gto.','Compra verde y entrega café de tueste medio en León.'),
person('Vapor de Casa','León, Gto.','Recibe café tostado para venta en grano y por taza.')],
legs:[leg(1560,40,10,12000,0,'a 24 horas',220,'Acordar selección por madurez y costo de clasificación.'),leg(15100,200,0,18000,51000,'a 72 horas',120,'Aprobar muestra del lote verde antes del embarque.'),leg(26900,0,0,0,13500,'a 24 horas',50,'Confirmar tueste y peso sin envase.')]},
{code:'C03',tag:'Entre cafetales',people:[
person('Flor de Altura','Huatusco, Ver.','Cultiva arábica y agrupa cosechas de cereza.'),
person('Bruma Azul','Huatusco, Ver.','Recibe cereza y procesa hasta café verde por lote.'),
person('Tueste de Casa','Coatepec, Ver.','Compra café verde y tuesta para comercios de la región.'),
person('El Portalito','Coatepec, Ver.','Sirve café y vende tueste local a granel.')],
legs:[leg(1500,50,0,4000,0,'el mismo día',150,'Separar variedades y verificar madurez.'),leg(14800,0,0,0,12000,'al recibir',80,'Revisar taza de muestra y peso de entrada.'),leg(26000,0,0,0,4000,'al recibir',30,'Confirmar fecha de tueste y entrega.')]},
]}];
// Se conserva el origen y el cliente final para comparar dos transformadores.
const [corn,coffee]=chains.map(c=>c.routes);
corn.splice(1,0,{code:'M04',tag:'Vuelta de la presa',people:[corn[0].people[0],
person('Piedra de Sol','Silao, Gto.','Compra maíz en origen y vende masa de nixtamal a tortillerías de León.'),corn[0].people[2]],
legs:[leg(740,0,0,0,11000,'a 24 horas',200,'Pesar el grano sin costales al recogerlo.'),leg(1310,0,0,0,12000,'a 24 horas',80,'Acordar la hora y devolver las tinas en el siguiente viaje.')]});
coffee.splice(1,0,{code:'C04',tag:'Ladera del agua',people:[coffee[0].people[0],
person('La Hondonada','Xico, Ver.','Recibe cereza de la región, seca y trilla el pergamino. Ofrece café verde.'),
person('Grano Dorado','León, Gto.','Compra café verde y vende tueste claro o medio a cafeterías.'),coffee[0].people[3]],
legs:[leg(1600,30,0,13000,0,'a 24 horas',180,'Revisar una muestra de cereza madura del mismo día.'),leg(15400,200,0,0,48000,'a 48 horas',90,'Validar taza, humedad y rendimiento del lote verde.'),leg(27800,0,0,0,8500,'al recibir',30,'Acuerden perfil y fecha de tueste.')]});
let pin='';
const sky=`<svg class="rsky" viewBox="0 0 1200 272" preserveAspectRatio="none" aria-hidden="true">
<defs><pattern id="lines" width="16" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path stroke="#fff7cf" opacity=".5" stroke-width="4" d="M0 0V9"/></pattern></defs>
<path fill="#f5cd65" d="M1060 160a86 86 0 1 0-172 0Z"/>
<path fill="#93beb3" d="M0 143 111 89 238 161 393 128 467 94 567 132 711 163 911 87 1038 147 1167 94 1200 109V272H0Z"/>
<path fill="#559780" d="M0 123q241-19 408 103 185-107 350-95 249 42 442 134v7H0Z"/>
<path fill="#e1bb57" d="M0 238q257-115 661-39 414-67 539-67v140H0Z"/>
<path fill="url(#lines)" d="M0 238q257-115 661-39 414-67 539-67v140H0Z"/>
<path fill="#256454" d="M0 161q256 9 523 111H0ZM700 272q229-92 500-104v104Z"/>
<path fill="#96ae56" d="M0 222q340 79 709-17 252-60 491-5v72H0Z"/>
<path fill="#e8be70" d="M523 272q53-33 216-61 38-7 21-15l-39-10q102 12 36 26-160 32-170 60Z"/>
<path d="M0 253q213-4 370 19H0Zm776 19q148-59 424-52v52" fill="#458468"/>
<g fill="#1d6053"><path id="plant" d="M65 269q-13-28-38-37 24-1 36 13-12-25-14-46 15 8 23 38 5-40 19-52 5 33-9 58 16-19 36-19-29 23-37 47Z"/><use href="#plant" transform="translate(1130 61) scale(.78)"/><use href="#plant" transform="translate(1050 106) scale(.62)"/><use href="#plant" transform="translate(102 147) scale(.47)"/></g></svg>`;
let chain=0,role=0,target=1,route,edge,qty;
const data=()=>chains[chain];
const options=(a,byIndex=false)=>a.map((x,i)=>`<option value="${byIndex?i:x}">${x}</option>`).join('');
function init(c){
 chain=c;role=0;pin='';target=1;
 $('#scopeMap').textContent=c?'Esta ruta va de la cereza al café tostado. El simulador de costos usa café verde para hacer soluble, con otros pesos y precios.':'Esta ruta pasa por el molino de masa fresca. El simulador de costos usa harina de maíz, con otros pesos y precios.';
 $('#ecFromMap').textContent=c?'Otro ejemplo con café soluble ↓':'Otro ejemplo con harina ↓';
 document.querySelectorAll('[data-chain]').forEach((b,i)=>b.setAttribute('aria-pressed',i===c));
 $('#rolemap').innerHTML=options(data().roles,true);
 const cities=[...new Set(data().routes.map(r=>r.people.at(-1).city))];
 $('#citymap').innerHTML=options([...cities,'Todas']);
 $('#searchmap').placeholder=c?'Tostador, Coatepec, cereza…':'Molino, Silao, nixtamal…';
 $('#searchmap').value='';
 $('#references').innerHTML=references[c];
 display();
}
function match(){
 const city=$('#citymap').value,words=plain($('#searchmap').value).split(/\s+/);
 return data().routes.filter(r=>{
  if(pin&&r.people[role].name!==pin)return false;
  if(city!=='Todas'&&city!==r.people.at(-1).city)return false;
  const text=plain([r.code,r.tag,...data().link,...data().titles,...r.people.flatMap(p=>Object.values(p))].join(' '));
  return words.every(w=>text.includes(w))
 });
}
function plot(){
 const {icons,titles,link}=data();
 $('#pathmap').innerHTML=`<div class="panorama">${sky}<svg class="bird" aria-hidden="true"><use href="#ave"/></svg>
 <div class="pathnodes" style="--size:${icons.length}">
 ${titles.map((s,i)=>`<div class="station"><button data-node="${i}" aria-pressed="${target===i}" aria-label="Ver ${s}${role===i?', mi actividad':''}">
 <span class="medal">${sym(icons[i])}</span><span class="stopname">${s}${role===i?'<small>Mi actividad</small>':''}</span></button>
 ${link[i]?`<span class="pathway"><span>${link[i]}</span><svg viewBox="0 0 150 20" preserveAspectRatio="none" aria-hidden="true"><path d="M1 10H142" stroke="currentColor" stroke-dasharray="3 7" stroke-width="3.2" stroke-linecap="round"/><path fill="currentColor" d="M136 3l13 7-13 7Z"/></svg></span>`:''}</div>`).join('')}
 </div></div>`
}
function totals(l,k){
 const amount=(l.base+l.extra-l.cut)*k;
 return {net:amount-l.seller,cost:amount+l.buyer}
}
function unit(l,k){
 const {net,cost}=totals(l,k);
 return role<=edge?`${money(net/k)} netos/kg para quien vende`:`${money(cost/k)}/kg con flete para quien compra`
}
function display(keep=false,compare=false){
 const found=match(),{titles,link}=data();
 if(!keep||!found.includes(route))route=found[0];
 if(!compare){edge=target===role?Math.min(role,link.length-1):(target>role?target-1:target);
 qty=edge===0?100:edge===1?50:20;}
 plot();
 $('#partners').innerHTML=`<div class="routehead"><h3>${titles[target]} <em>· ${found.length} ${found.length===1?'ruta':'rutas'}</em></h3>
 <span role="status">${found.length?`Elige un eslabón del dibujo o una ruta. Compara ${qty} kg de ${link[edge].toLowerCase()}.`:'Sin coincidencias en esta entrega.'}</span></div>`+
 (route?`<div class="same"><button id="pin" aria-pressed="${!!pin}">${pin?'Ver otros perfiles':'Solo rutas de '+route.people[role].name}</button><span id="comparison"></span></div><div class="choices"><div class="rlist">${found.map(r=>{
 const p=r.people[target],leg=r.legs[edge];
 return `<button class="rchoice" data-pick="${r.code}" aria-pressed="${r===route}"><span class="rplace">${p.city} <b>${r.code}</b></span>
 <strong>${p.name}</strong><span>${p.work}</span><span class="rnet">${unit(leg,qty)} · Pago ${leg.term}</span></button>`}).join('')}</div><div id="routefile"></div></div>`:`<div class="nomatch">Prueba con otra ciudad o busca una actividad en todas las rutas. <button id="clearroute">Ver todas las ciudades y perfiles</button></div>`);
 if(route)file();
}
function file(){
 const {titles,link,lot,ref}=data();
 const {tag,people,code}=route;
 $('#routefile').innerHTML=`<div class="rplace">Ruta ${code} · ${tag} <span>Ejemplo en MXN</span></div>
 <div class="rlinks">${people.map((p,i)=>`<button data-peer="${i}" aria-pressed="${i===target}"><small>${titles[i]}</small><b>${p.name}</b><span>${p.city}</span></button>`).join('')}</div>
 <label>Trato que quiero revisar<select id="whichleg">${link.map((k,i)=>`<option value="${i}" ${edge===i?'selected':''}>${k} · ${people[i].name} → ${people[i+1].name}</option>`).join('')}</select></label>
 <div id="terms"></div>
 <details class="moretrade"><summary>Probar un pedido en la tienda</summary><p>La tienda usa su propio catálogo. Abrirás otro lote de ${lot} con su propio precio. Se conservan las compras en curso.</p>
 <button class="outline" data-act="sampleLot" data-ref="${ref}">Ver otro lote de ${lot}</button></details>`;
 trade()
}
function trade(){
 const l=route.legs[edge];
 $('#terms').innerHTML=`<div class="rfigure"><label>Kilos de ${data().link[edge].toLowerCase()}<input type="number" id="routekg" value="${Math.min(qty,l.limit)}" min="1" max="${l.limit}" step="1" required></label><div><b>${money(l.base)}/kg de base</b><br>+ ${money(l.extra)} de prima − ${money(l.cut)} de descuento por kg</div></div>
 <div id="resultmap" aria-live="polite"></div>
 <p class="qual">${l.check} Cada tramo tiene su propio peso. ${chain?'El beneficio transforma la cereza en café verde.':'Este trato cubre una compraventa. Moler tu propio nixtamal se cotiza aparte.'}</p>`;
 calc()
}
function calc(){
 const l=route.legs[edge],i=$('#routekg'),out=$('#resultmap');
 const valid=i.validity.valid;
 if(valid)qty=i.valueAsNumber;
 const offers=match();
 const same=offers.filter(r=>r.people[role].name===route.people[role].name);
 $('#comparison').textContent=(pin?pin+' · ': '')+same.length+(same.length===1?' ruta para este perfil':' rutas para este perfil')+' · Cambia los kilos en el trato.';
 $('.routehead span').textContent=valid?`Compara ${qty} kg de ${data().link[edge].toLowerCase()}. Elige un eslabón o una ruta.`:'Ajusta los kilos para comparar.';
 document.querySelectorAll('.rnet').forEach((p,j)=>{
   const offer=offers[j].legs[edge];
   p.textContent=!valid?'Volumen por ajustar':qty>offer.limit?`Máximo ${offer.limit} kg en este tramo`:`${unit(offer,qty)} · Pago ${offer.term}`;
 });
 if(!valid){out.innerHTML=`<p>Elige entre 1 y ${l.limit} kg enteros de este lote.</p>`;return}
 const k=i.valueAsNumber,{net,cost}=totals(l,k);
 out.innerHTML=`<div class="rtot"><div>${route.people[edge].name} recibe<strong>${money(net)}</strong>Flete restado · ${money(l.seller)}<br>Pago ${l.term}</div><div>${route.people[edge+1].name} paga<strong>${money(cost)}</strong>Flete sumado · ${money(l.buyer)}<br>${money(cost/k)}/kg entregado</div></div>${net<=0?'<b class="rwarn">El flete absorbe todo el ingreso de la venta. Revisa el volumen o comparte el viaje.</b>':''}`
}
function focus(s){const n=$(s);n?.focus({preventScroll:true})}
$('#rolemap').onchange=e=>{
 pin='';role=+e.target.value;target=role===0?1:role-1;display()
};
$('#citymap').onchange=()=>{pin='';display()};
$('#searchmap').oninput=()=>display(true,true);
$('#renew').onclick=()=>{ $('#searchmap').value='';display(true,true);focus('#searchmap') };
$('#mapa').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.chain!==undefined){if(+d.chain!==chain)init(+d.chain);return}
 if(b.id==='clearroute'){pin='';$('#searchmap').value='';$('#citymap').value='Todas';display();focus('#searchmap');return}
 if(d.node!==undefined||d.peer!==undefined){
   const peer=d.peer!==undefined;
   target=+(peer?d.peer:d.node);display(true);
   focus(`[data-${peer?'peer':'node'}="${target}"]`);
   if(!peer&&innerWidth<=940)$('#partners').scrollIntoView({block:'start'});
 }
 if(b.id==='pin'){pin=pin?'':route.people[role].name;display(true,true);focus('#pin');return}
 if(d.pick){
   route=match().find(r=>r.code===d.pick);
   display(true,true);focus(`[data-pick="${route.code}"]`);
   if(innerWidth<=940)$('#routefile').scrollIntoView({block:'start'})
 }
 if(d.eco!==undefined)eco(+d.eco);
});
$('#partners').addEventListener('change',e=>{
 if(e.target.id==='whichleg'){
  edge=+e.target.value;qty=edge===0?100:edge===1?50:20;trade()
 }
});
$('#partners').addEventListener('input',e=>{if(e.target.id==='routekg')calc()});
const form=$('#plastics');
function eco(mode){
 const values=mode?[100,5,1,800]:[100,5,1,0];
 [...form.querySelectorAll('input')].forEach((i,j)=>i.value=values[j]);balance();
}
function balance(){
 const inputs=[...form.querySelectorAll('input')],o=$('#balance');
 if(inputs.some(i=>!i.validity.valid)){o.textContent='Revisa los cuatro campos. Usa entregas enteras y gramos sin valores negativos.';return}
 const [n,x,y,z]=inputs.map(i=>i.valueAsNumber);
 const base=n*Math.round(100*x),actual=n*Math.round(100*y)+Math.round(100*z),d=base-actual;
 const g=n=>(n/100).toLocaleString('es-MX',{maximumFractionDigits:2})+' g';
 o.innerHTML=`<strong>${d?g(Math.abs(d))+(d>0?' menos':' más'):'Mismo peso de plástico'}</strong>Antes ${g(base)} · Ahora ${g(actual)} · ${n} entregas`
}
form.oninput=balance;form.onsubmit=e=>e.preventDefault();
document.addEventListener('click',e=>{
 if(e.target.closest('[data-act="wipe"]')){init(0);eco(0);$('#fieldnotes').open=false}
});
const references=[
 `<p>En León, <a href="https://www.molienda.com.mx/">La Molienda</a> describe cómo nixtamaliza y muele el grano. <a href="https://tortilleriahnoscaden.wixsite.com/hermanoscadengo">Hermanos Cadengo</a> anuncia molienda de nixtamal. Pregunta si compran maíz, aceptan nixtamal de terceros o reparten masa fresca. Son servicios distintos.</p>`,
 `<p><a href="https://uciri.com/spanish/Nosotros.html">UCIRI</a> reúne productores de Oaxaca. <a href="https://www.grupocafetalerosanfrancisco.com/procesos">Grupo Cafetalero San Francisco</a> describe beneficio húmedo y seco en Coatepec. <a href="https://tokeri-cafe.odoo.com/">T’okeri</a> tuesta en León. Pregunta qué presentación reciben, cómo la califican y cuándo liquidan.</p>`
].map(x=>x+`<p>Referencias públicas independientes. Falta confirmar interés, capacidad y condiciones. Los enlaces abren páginas externas. Ninguna de estas organizaciones forma parte de las rutas simuladas.</p>`);
init(0);balance();
})();
