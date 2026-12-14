'use strict';
(()=>{
const el=s=>document.querySelector(s);
const cash=x=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(Math.abs(x)<.005?0:x);
// Los saldos de la tienda de café dependen de una cotización aún desconocida.
const indicative=x=>Math.abs(x)<1?cash(x):'≈ '+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0,minimumFractionDigits:0}).format(x);
const fmt=x=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:3}).format(x);
const delta=x=>(x>=.005?'+':'')+cash(x);
const style=x=>x<-.005?'loss':'';
const row=(name,sales,cost)=>({name,sales,cost,gain:sales-cost});
const defs=[
{raw:'maíz',final:'harina',size:1,unit:'1 kg',farm:5.85,shelf:24,buy:17,local:26,offer:7.4,cost:4.43,work:7,shop:2,retail:'Maseca',processor:'Planta de harina',service:'Tortillería',
 caption:'<b>Maíz → harina nixtamalizada.</b> El precio de compra de Maseca en Campeche fue de $5.85/kg en el acuerdo de noviembre de 2025. La bolsa de 1 kg se observó en $24 en Walmart. Son referencias de operaciones distintas.',
 sources:`<p><a href="https://www.lajornadamaya.mx/yucatan/255606/productores-de-maiz-de-campeche-acuerdan-precio-de-compra-con-maseca">La Jornada Maya · Campeche, 25 nov 2025</a>. Maseca pactó $5.85/kg. Para productores elegibles se anunciaron otros $0.95/kg de apoyos públicos, excluidos del cálculo comercial. La inversión y cosecha reportadas dan un intervalo de $3.75 a $5.33/kg. Usamos $15,500 ÷ 3,500 kg, redondeado a $4.43/kg.</p>
 <p><a href="https://secam.guanajuato.gob.mx/contenido/adjuntos/publicaciones/2026/Monitoreo_maiz_2026_NOV_26.pdf#page=5">Secretaría del Campo · Guanajuato, zona 4, 26 nov 2026</a>. Promedio al productor de $5.14/kg en la zona de León. No identifica comprador ni certifica la variedad. Ajusta el costo local antes de interpretar el resultado.</p>
 <p><a href="https://www.walmart.com.mx/ip/Harina-de-maiz-Maseca-nixtamalizado-1-kg/00750107740005">Walmart · Maseca, 1 kg</a>. <a href="https://www.gob.mx/cms/uploads/attachment/file/42983/Analisis_de_la_Cadena_de_Valor_Maiz-Tortilla.pdf#page=25">Secretaría de Economía · factores históricos</a>. Por kg de maíz, 0.938 kg de harina y, si se procesa, 1.56 kg de tortillas. Se aproxima a 1.66 kg de tortillas por kg de harina.</p>`},
{raw:'robusta en bola seca',final:'soluble',size:.12,unit:'120 g',farm:53,shelf:116,buy:350,local:57.6,offer:55,cost:45,work:40,shop:20,retail:'Nescafé',processor:'Planta de soluble',service:'Cafetería',
 caption:'<b>Robusta en bola seca → café verde → soluble.</b> El acuerdo con Nestlé en Chiapas para 2026–27 anunció $53/kg con premio. Un frasco de Nescafé Clásico de 120 g se observó en $116 en Walmart. No se conoce el origen de ese frasco.',
 sources:`<p><a href="https://www.gob.mx/agricultura/prensa/gobierno-de-mexico-y-nestle-alcanzan-acuerdo-en-beneficio-de-las-y-los-productores-de-cafe-en-chiapas">Agricultura · Chiapas, 2 dic 2026</a>. La referencia de $53/kg incluye los incentivos del acuerdo para robusta en bola seca. Verifica elegibilidad y liquidación. La oferta inicial era $43. <a href="https://canal13mexico.com/noticias-2/regionales/chiapas/ponemos-2-pesos-de-nuestra-bolsa-productores-de-cafe-marchan-para-exigir-precio-justo/">Canal 13 · testimonio del Soconusco</a> reporta $45/kg de costo y una petición de $55. Solo se usa como escenario, pues la declaración no desglosa partidas ni precisa la presentación.</p>
 <p><a href="https://www.walmart.com.mx/ip/cafe-soluble-nescafe-clasico-120-g/00750105862010">Walmart · Nescafé Clásico, 120 g</a>. <a href="https://ico.org/documents/cy2021-22/icc-133-7c.pdf#page=9">Organización Internacional del Café, art. 2 y anexo</a>. Las equivalencias estadísticas son 0.50 kg de verde por kg de cereza seca y 2.6 kg de verde por kg de soluble. La merma efectiva depende del proceso. Fabricar soluble requiere una planta especializada.</p>`}
];
let coffee=0,d;
// La edición queda en esta página, incluso cuando hay cantidades vacías o inválidas.
const drafts=new Map();
function choose(c){
 if(c===coffee)return;
 drafts.set(coffee,[...document.querySelectorAll('#costos input')].map(i=>[i.id,i.value]));
 setup(c)
}
const input=(key,label,n,min=0,max=100000,step='.01')=>`<label>${label}<input id="ec-${key}" type="number" inputmode="decimal" required min="${min}" max="${max}" step="${step}" value="${n}"></label>`;
const pick=(key,x,t)=>`<button type="button" data-param="${key}" data-number="${x}">${t}</button>`;
function setup(c){
 coffee=c;d=defs[c];
 document.querySelectorAll('[data-econ]').forEach((b,i)=>b.setAttribute('aria-pressed',i===c));
 el('#econContext').innerHTML=`<b>Ejemplo independiente.</b> No se importan datos del mapa. ${d.caption}`;
 el('#ecReset').textContent='Restablecer '+(c?'café':'maíz');
 const box=c?12:10,quote=c?1322.10:193,brandLink=c?'cafe-soluble-nescafe-clasico-120-g':'harina-de-maiz-maseca-1-kg';
 el('#ecRetail').innerHTML=`<div class="over">Otra opción para la tienda</div><h3>¿Y si revendo ${d.retail} en su empaque?</h3>
 <p>Compara la compra de ${box} ${c?'frascos':'bolsas'} de ${d.unit} en <a href="https://ibarramayoreo.com/${brandLink}">Ibarra Mayoreo</a> a ${cash(quote)} con la venta al precio observado de ${cash(d.shelf)} por pieza. Son fichas de diferentes fechas y plazas. Confirma precios y disponibilidad en León.</p>
 <div class="ec-trio">${input('boxes',c?'Cajas completas':'Paquetes completos',1,1,10000,'1')}${input('boxprice','Compra por '+(c?'caja':'paquete')+' ($)',quote)}${input('overhead','Gastos extra del pedido ($)',0)}</div>
 <div id="ecBench" aria-live="polite"></div><p class="ec-mini">Comparación separada. Antes de gastos es margen bruto. Incluye en gastos extra el transporte, cobro, personal y otros costos del pedido. Los envases originales siguen en circulación.</p>`;
 el('#ecFields').innerHTML=input('kg','Kg de '+d.raw,100,1,10000,'1')+
 input('farm','Pago al productor por kg',d.offer)+
 `<div class="ec-picks">${pick('farm',d.farm,'Igualar $'+d.farm)}${pick('farm',d.offer,'Probar $'+d.offer.toFixed(2))}${c?pick('farm',43,'Inicial $43'):pick('farm',5.14,'Zona León $5.14')}</div>`+
 input('price','Precio al público por '+d.unit+' de '+d.final+' a granel',d.shelf)+
 `<div class="ec-picks">${pick('price',d.shelf,d.retail+' $'+d.shelf)}${pick('price',d.local,'Demo '+cash(d.local))}</div>
 <p>«Igualar» usa el precio de referencia del campo. Durante esta visita, cada producto conserva tus cambios.</p><p><a href="#ecRetail">Ver reventa en empaque original ↓</a></p>`;
 el('#ecSettings').innerHTML=input('cost','Cultivar 1 kg de '+d.raw,d.cost)+
 (c?input('green','Kg verdes por kg de bola seca',.5,.01,1,'.001')+input('ratio','Kg verdes por kg de soluble',2.6,1,10,'.001')+input('benCost','Beneficiar 1 kg verde ($)',6)+input('benSell','Venta base del kg verde ($)',116):input('yield','Kg de harina por kg de maíz',.938,.01,1,'.001'))+
 input('work','Proceso por kg de '+d.final+' ($)',d.work)+input('bulk','Mayoreo base por kg final ($)',d.buy)+input('shop','Gastos de tienda por kg final ($)',d.shop)+input('fare','Flete que paga la tienda por lote ($)',150)+input('travel','Costo del viaje para el fletero ($)',120);
 el('#counterTitle').textContent=d.service+' · ¿Qué pasa si compro para preparar?';
 el('#ecCounterBody').innerHTML=`<p>Opción independiente. Compara comprar ${d.final==='soluble'?'café soluble para preparar bebidas':'harina para hacer tortillas'} al precio publicado de menudeo o al mayoreo de tu propuesta, más la parte del flete por kg. Los demás gastos y el precio de venta son iguales en ambas opciones.</p>
 <div class="ec-trio">${input('yieldShop',c?'Gramos de soluble por taza':'Kg de tortilla por kg de harina',c?2:1.66,.01,100)}${input('extra',c?'Otros costos por taza':'Otros costos por kg de tortillas',c?5:7)}${input('ticket',c?'Precio por taza':'Precio por kg de tortillas',c?20:24)}</div><div id="ecService"></div>`;
 el('#ecFoot').innerHTML=d.sources+`<p>Fichas comerciales consultadas el 13 dic 2026 con SC Toreo. Los precios varían por plaza, promociones y presentación. Nuestros ejemplos a granel igualan el importe por peso. Verifica calidad, empaque y demanda antes de cotizar en León.</p>
 <p>Los importes de mayoreo y tienda de la demo vienen del catálogo ficticio de Abasto. El resto de los costos de transformación, beneficio, venta, viaje y preparación son supuestos editables. Sustitúyelos por gastos medidos de energía, trabajo, envases, merma, mantenimiento y otros costos aplicables. Se vende todo el lote por peso sin redondear a paquetes completos. Las diferencias de centavos se deben al redondeo visual.</p>
 <p>El saldo es ingreso menos los costos capturados. Faltan impuestos, costo financiero y gastos que no hayas incluido. Los resultados no describen la contabilidad de las marcas ni garantizan ahorros o demanda.</p>`;
 for(const [id,value] of drafts.get(c)??[])el('#'+id).value=value;
 el('#ecParams').open=!!el('#ecSettings input:invalid');update()
}
function calculate(x,alt){
 const kg=x.kg,green=kg*x.green,qty=coffee?green/x.ratio:kg*x.yield;
 const farm=alt?x.farm:d.farm,change=(farm-d.farm)*kg,raw=farm*kg;
 const intermediate=coffee?green*x.benSell+change:raw;
 const invoice=qty*x.bulk+change;
 const revenue=qty*(alt?x.price:d.shelf)/d.size;
 const costs=kg*x.cost+(coffee?green*x.benCost:0)+qty*(x.work+x.shop)+x.travel;
 const rows=[row(coffee?'Caficultor':'Agricultor',raw,kg*x.cost)];
 if(coffee)rows.push(row('Beneficio seco',intermediate,raw+green*x.benCost));
 rows.push(row(d.processor,invoice,intermediate+qty*x.work),row('Fletero',x.fare,x.travel),row('Tienda',revenue,invoice+x.fare+qty*x.shop));
 const result=row('Cadena completa',revenue,costs);
 if(Math.abs(rows.reduce((n,p)=>n+p.gain,0)-result.gain)>0.0001)throw Error('Descuadre en el lote');
 return {raw,green,intermediate,invoice,rows,result,qty}
}
const lines=(a,b)=>a.map((z,i)=>{
 const y=b[i],uncertain=coffee&&z.name==='Tienda';
 const balanceText=uncertain?indicative:cash;
 const note=uncertain?' aria-describedby="ecQuote"':'';
 return `<div class="ec-line"><strong>${z.name}</strong><span class="${style(z.gain)}"${note}>${balanceText(z.gain)}</span><span>${cash(y.sales)}</span><span>${cash(y.cost)}</span><b class="${style(y.gain)}"${note}>${balanceText(y.gain)}</b></div>`+
 (uncertain?'<p class="ec-provisional" id="ecQuote"><b>Saldos estimados de la tienda.</b> Falta cotizar el soluble a granel. Consulta los centavos del ejercicio en el desglose.</p>':'')
}).join('');
function explain(extra,priceEffect,net,total){
 const amount=cash(Math.abs(extra));
 const transfer=extra<0?`El productor recibe ${amount} menos. La tienda conserva ${amount} más.`
  :extra>0?`El productor recibe ${amount} más. La tienda cede ${amount} de su margen.`
  :'El pago al productor se mantiene. No hay reparto adicional entre el campo y la tienda.';
 if(!priceEffect)return transfer+' Con el mismo precio al público, el saldo de la cadena se mantiene en '+cash(total)+'.';
 const effect=Math.abs(priceEffect)<.005?'menos de un centavo':cash(Math.abs(priceEffect));
 const balance=Math.abs(net)<.005?'se mantiene al redondear a centavos':(net>0?'sube ':'baja ')+cash(Math.abs(net));
 return transfer+` Por separado, el nuevo precio al público ${priceEffect>0?'suma':'resta'} ${effect} al saldo de la tienda y de la cadena. En total, el saldo de la tienda ${balance}.`
}
function update(){
 const value=id=>el('#ec-'+id)?.valueAsNumber;
 const x=Object.fromEntries([...el('#costos').querySelectorAll('input')].map(i=>[i.id.slice(3),i.valueAsNumber]));
 document.querySelectorAll('.ec-picks button').forEach(b=>b.setAttribute('aria-pressed',x[b.dataset.param]===+b.dataset.number));
 const retail=el('#ecBench'),n=x.boxes*(coffee?12:10),total=n*d.shelf,wholesale=x.boxes*x.boxprice,gross=total-wholesale;
 retail.innerHTML=el('#ecRetail input:invalid')?'Revisa las cantidades de reventa.':`<div class="ec-band"><div><span>Venta de ${n} piezas</span><strong>${cash(total)}</strong><span>Compra ${cash(wholesale)}</span></div><div><span>Margen bruto</span><strong>${cash(gross)}</strong><span>${fmt(gross*100/total)} % de las ventas</span></div><div><span>Tras gastos extra</span><strong id="ecBoxResult">${cash(gross-x.overhead)}</strong><span>${cash((gross-x.overhead)/n)} por pieza</span></div></div>`;
 const res=el('#ecResults'),det=el('#ecWork'),svc=el('#ecService');
 const invalid=el('#scenario input:invalid');
 const warn=msg=>{res.innerHTML=`<p class="ec-alert">${msg}</p>`;det.innerHTML='';svc.innerHTML='Ajusta los datos del lote.'};
 if(invalid){warn('Revisa «'+invalid.parentNode.textContent+'». Ingresa un valor de '+invalid.min+' a '+invalid.max+' en pasos de '+invalid.step+'.');return}
 const a=calculate(x,false),b=calculate(x,true);
 if(b.invoice<0||b.intermediate<0){warn('El ajuste haría negativo un precio de venta. Revisa el pago al productor y el mayoreo base.');return}
 const seller=b.rows.at(-1),extra=b.raw-a.raw;
 const limit=(b.raw+seller.gain)/x.kg,breakEven=seller.cost*d.size/b.qty;
 const bad=b.rows.filter(r=>r.gain<-.005).map(r=>r.name);
 const priceEffect=b.result.sales-a.result.sales,net=seller.gain-a.rows.at(-1).gain;
 const active=x.price===d.shelf?'Igual al anaquel':(x.price===d.local?'Demo':'Precio propio')+' · '+delta(x.price-d.shelf)+' vs. anaquel';
 const bulk=x.bulk===d.buy?'Mayoreo base ficticio':'Mayoreo base ingresado';
 const quote=coffee?`<p class="ec-provisional" id="ecQuoteSummary"><b>Saldo de tienda muy provisional.</b> Falta cotizar el soluble a granel. ${bulk} de ${cash(x.bulk)}/kg. Los ${cash(d.shelf)} por frasco de ${d.unit} son una referencia de anaquel.</p>`:'';
 res.innerHTML=`<div class="ec-band"><div><span>De ${fmt(x.kg)} kg cosechados</span><strong>${fmt(b.qty)} kg</strong><span>de ${d.final} para venta</span></div>
 <div><span>Cambio para el campo</span><strong id="farmDelta">${delta(extra)}</strong><span>de ${cash(d.farm)} a ${cash(x.farm)}/kg</span></div>
 <div><span>${d.unit} de ${d.final} a granel</span><strong id="ecActivePrice">${cash(x.price)}</strong><span>${active}</span></div></div>
 <p class="ec-formula"><small>Pago al productor · propuesta menos referencia</small>${fmt(x.kg)} kg de ${d.raw} × (${cash(x.farm)}/kg − ${cash(d.farm)}/kg) = <b>${delta(extra)} para el campo</b></p>
 ${quote}
 <div class="ec-grid"><div class="ec-line ec-cols"><span>Por lote</span><span>Saldo<br>base</span><span>Ingreso<br>propuesto</span><span>Costo<br>propuesto</span><span>Saldo<br>propuesto</span></div>
 ${lines([...a.rows,a.result],[...b.rows,b.result])}</div>
 <p class="ec-mini">La base usa ${cash(d.farm)}/kg de cosecha y ${cash(d.shelf)} por ${d.unit} al público. ${coffee?'':bulk+' de '+cash(x.bulk)+'/kg, editable. '}El total elimina pagos internos. Saldos antes de impuestos y gastos omitidos.</p>
 <div class="ec-find"><b>${bad.length?'Con pérdida en la propuesta · '+bad.join(', '):'Se cubren los costos capturados'}</b><p>${explain(extra,priceEffect,net,b.result.gain)} La tienda cubre sus costos desde ${cash(Math.ceil(breakEven*100-1e-8)/100)} por ${d.unit}.</p></div>`;
 det.innerHTML=`${coffee?'<p id="ecExact"><b>Ejercicio con mayoreo sin cotizar.</b> Saldo de la tienda en el escenario base '+cash(a.rows.at(-1).gain)+' y en la propuesta '+cash(seller.gain)+'. La precisión del cálculo no indica una ganancia comprobada.</p>':''}<p>Un solo lote de ${fmt(x.kg)} kg. ${coffee?'Pasa por '+fmt(b.green)+' kg de verde. ':''}Cada peso adicional al productor se traslada sin recargo por las facturas intermedias. Si el pago al campo baja, las facturas bajan en la misma cantidad. Así se mantienen los saldos del procesamiento y del transporte.</p>
 <p>${coffee?'El beneficio cobra '+cash(b.intermediate)+' por el verde. ':''}La planta factura ${cash(b.invoice)} por ${fmt(b.qty)} kg. La tienda paga además ${cash(x.fare)} de flete y ${cash(x.shop*b.qty)} de operación. El fletero gasta ${cash(x.travel)}.</p>
 <p>La cadena vende ${cash(b.result.sales)} al cliente y consume ${cash(b.result.cost)} en costos propios. ${limit>=0?'Con el resto fijo, el máximo pago al campo que deja a la tienda en equilibrio es '+cash(Math.floor(limit*100+1e-8)/100)+'/kg.':'La venta no cubre los costos de la tienda aun pagando $0 al campo.'} El cultivo necesita ${cash(x.cost)}/kg para cubrir lo capturado.</p>
 <p>La transformación puede gastar hasta ${cash((b.invoice-b.intermediate)/b.qty)} por kg final para quedar en equilibrio antes de otros gastos. ${coffee?'Para el beneficio, el límite es '+cash((b.intermediate-b.raw)/b.green)+' por kg verde.':''}</p>
 <p>Base y propuesta excluyen apoyos públicos adicionales y asumen venta total. El pago del cliente puede no ser viable en el mercado. La cifra por kg es una referencia redondeada.</p>`;
 if(el('#ecCounter input:invalid')){svc.textContent='Revisa las cantidades, los costos y el precio de venta de la preparación.';return}
 const factor=coffee?value('yieldShop')/1000:1/value('yieldShop'),unit=coffee?'taza':'kg de tortilla';
 const examples=[row('Con menudeo',x.ticket,x.extra+factor*d.shelf/d.size),row('Con tu mayoreo',x.ticket,x.extra+factor*(b.invoice+x.fare)/b.qty)];
 svc.innerHTML=examples.map(l=>`<p><b>${l.name}</b> · Costo ${cash(l.cost)} · Saldo <b class="${style(l.gain)}">${cash(l.gain)}</b> por ${unit}</p>`).join('')+`<p>La preparación sustituye la reventa de la tienda en este ejercicio. Sus resultados se muestran aparte. Usa tus rendimientos, mano de obra, renta, energía, servicio y merma.</p>`;
}
el('#scenario').onsubmit=e=>e.preventDefault();
el('#costos').addEventListener('input',update);
el('#costos').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.econ!==undefined)choose(+b.dataset.econ);
 else if(b.dataset.param){el('#ec-'+b.dataset.param).value=b.dataset.number;update()}
 else if(b.id==='ecReset'){drafts.delete(coffee);setup(coffee)}
});
el('#ecFromMap').onclick=()=>choose(+el('[data-chain][aria-pressed="true"]').dataset.chain);
document.addEventListener('click',e=>{if(e.target.closest('[data-act="wipe"]')){drafts.clear();setup(0);document.querySelectorAll('#costos details').forEach(e=>e.open=false)}});
setup(0);
})();
