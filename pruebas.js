'use strict';
(()=>{
const $=id=>document.getElementById(id);
const txt=(id,t)=>{$(id).textContent=t};
const crear=(etiqueta,texto='')=>{const el=document.createElement(etiqueta);el.textContent=texto;return el};
function boton(label,accion){const b=crear('button',label);b.type='button';b.onclick=accion;return b}
function guardar(nombre,datos,tipo='text/csv'){
 const a=crear('a'),blob=new Blob([datos],{type:tipo+';charset=utf-8'});
 a.download=nombre;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function csv(nombre,filas){
 const cadena=filas.map(r=>r.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(',')).join('\r\n');
 guardar(nombre+'.csv','\uFEFF'+cadena+'\r\n')
}
const espacio='golondrina-rescate-v1';let estado,memoria=true;
function leer(){
 let copia;try{copia=sessionStorage.getItem(espacio)}catch{memoria=false}
 if(copia==null)return Rescate.inicial();
 try{return Rescate.reanudar(JSON.parse(copia))}catch{return null}
}
function avanzar(accion){
 if(accion==='nuevo'&&(estado===null||estado.fase==='cerrado'))estado=Rescate.inicial();
 else estado=Rescate.paso(estado,accion);
 if(memoria&&estado)try{sessionStorage.setItem(espacio,JSON.stringify(estado))}catch{memoria=false}
 pintar();$('titulo').setAttribute('tabindex','-1');$('titulo').focus({preventScroll:true})
}
function pintar(){
 const s=estado,f=s?.fase,atasco=s?.incidencia==='atasco',duda=s?.bitacora.some(t=>t.includes('sigue sin verificarse'));
 const pasos={
 inicio:['Doña Lucha','Un cuarto, por favor','Simula el pago una sola vez. Después podrás probar dos fallas distintas.','Listo para empezar',[['pagar','Simular pago del pedido →']]],
 pagado:['Doña Lucha','El pago ya pasó','Elige qué sucede durante la entrega. Conserva el frasco y el mismo folio.','Pago de práctica confirmado',[['atasco','Se atora a los 120 g'],['apagon','Se va la luz al servir']]],
 atasco:['Doña Lucha','Se detuvo a medio camino','Deja el frasco en la báscula y llama a Toño. Tu pago sigue registrado. No vuelvas a pagar.','Entrega detenida · Faltan 130 g',[['revisar','Pedir ayuda a Toño →']]],
 apagon:['Doña Lucha','Volvió la luz','El sistema perdió la última lectura. No vuelvas a pagar. Toño revisará tu frasco antes de continuar.','Peso desconocido · Surtido bloqueado',[['revisar','Pedir ayuda a Toño →']]],
 revision:['Toño · Revisión',duda?'El pedido sigue en pausa':'Primero, verifica el peso',duda?'Sin una lectura confiable, conserva el folio pendiente y atiende a la clienta. No hay otro cobro ni vertido.':'Descuenta el peso del frasco vacío. Si la lectura no es confiable, deja el pedido pendiente. La compuerta sigue bloqueada.','Saldo en revisión · Sin otro cobro',[[atasco?'confirmar120':'confirmar250',atasco?'Verifiqué 120 g netos':'Verifiqué 250 g netos'],...duda?[]:[['sinConfirmar','No puedo verificar el peso']]]],
 parcial:['Toño · Atención manual','Faltan 130 g','El frasco ya tiene 120 g. Completa a mano únicamente lo que falta y verifica el peso total.','120 g recibidos · 130 g pendientes',[['completar','Agregar 130 g a mano →']]],
 completo:['Toño · Conciliación','El frasco ya tiene 250 g',atasco?'120 g iniciales + 130 g a mano. Registra el total una sola vez en el mismo folio.':'El pedido ya estaba completo al volver la luz. Registra la salida sin servir más frijol.','Peso verificado · Falta registrar',[['cerrar','Registrar una salida de 250 g']]],
 cerrado:['Toño · Corte conciliado','Una sola entrega','Doña Lucha recibió su cuarto. En el libro quedan 9.75 kg, equivalentes a 39 porciones. Puedes descargar este corte de práctica.','1 pago simulado · 1 salida',[['descargar','Descargar corte para Calc ↓'],['nuevo','Probar el otro caso']]],
 };
 const [rol,titulo,msg,aviso,opciones]=pasos[f]||['Práctica detenida','No pudimos leer el folio','La copia de esta pestaña es inconsistente. No se reanudó la entrega. Inicia una práctica nueva para descartar la copia.','Bloqueado',[['nuevo','Descartar copia de práctica']]];
 txt('rol',rol);txt('titulo',titulo);txt('mensaje',msg);txt('aviso',aviso);txt('folio',s?.folio||'Práctica');
 txt('pagos',s?.pagos??'—');txt('salidas',s?.salidas??'—');txt('stock',s?(s.stock/1000).toFixed(2)+' kg':'—');
 txt('peso',s?.recibidos==null?'?':s.recibidos+' g');
 $('nivel').setAttribute('y',238-170*(s?.recibidos||0)/250);
 document.querySelector('.frasco').setAttribute('aria-label',s?.recibidos==null?'Peso en el frasco desconocido':s.recibidos+' g en el frasco');
 $('aviso').classList.toggle('alto',!!s?.bloqueado);
 $('acciones').replaceChildren();
 for(const [id,etiqueta] of opciones){
  const b=boton(etiqueta,(evento)=>{
   // Un doble clic puede aterrizar en la acción que reemplazó al botón anterior.
   if(evento.detail>1)return;
   if(id==='descargar')return csv('Entrega-de-practica',[['Modo','Folio','Incidencia','Pagos_simulados','Inicio_g','Neto_verificado_g','Salidas','Fin_g','Ingreso_real_MXN'],['Simulación',s.folio,s.incidencia,s.pagos,10000,s.recibidos,s.salidas,s.stock,'0.00']]);
   if(s===estado)avanzar(id)
  });
  b.dataset.accion=id;$('acciones').append(b)
 }
 $('bitacora').replaceChildren(...(s?.bitacora.length?s.bitacora:['Aún no hay movimientos.']).map(t=>crear('li',t)));
 txt('memoria',memoria?'Práctica independiente. Se conserva en esta pestaña.':'Esta ventana no permite guardar la práctica al recargar.')
}
estado=leer();pintar();
const registro=window.PruebaLocal, v=$('toma'),esc=window.Comparacion;
const pasos=['Se emitió un QR privado por un centavo. Todavía no se autoriza el pesaje.','La aplicación reconoció el pago. En este punto quedan 10 kg.','La jarra virtual tiene 250 g. Hasta aquí no hay ninguna salida.','El programa registró una segunda comprobación del mismo pago antes de verter.','El corte registra una salida virtual. Quedan 9.75 kg y no hubo venta comercial.'];
function seleccionar(i){
 const e=registro.eventos[i];
 v.pause();v.currentTime=e.ver_en_original_s;
 txt('leyenda',pasos[i]);
 Array.from($('saltos').children).forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)))
}
registro.eventos.forEach((ev,i)=>{
 const s=ev.ver_en_original_s,marca=[Math.floor(s/60),s%60].map(k=>String(k).padStart(2,'0')).join(':');
 const b=boton('',()=>seleccionar(i));b.append(crear('time',marca),crear('span',ev.paso));$('saltos').append(b);
 const linea=crear('div');linea.append(crear('span',ev.paso),crear('b','+'+ev.desde_solicitud_s.toFixed(3)+' s'));$('reloj').append(linea)
});
v.addEventListener('play',()=>{for(const b of $('saltos').children)b.setAttribute('aria-pressed','false');txt('leyenda','Grabación original de la prueba. Puedes seleccionar cualquiera de los cinco momentos.')});
txt('huella',registro.sha256_original);
$('json').onclick=()=>guardar('Operacion-A.json',JSON.stringify(registro,null,2),'application/json');
function dibujar(e){
 for(const b of $('casos').children)b.setAttribute('aria-pressed',String(b.dataset.caso===e.id));
 $('grafica').replaceChildren();
 for(const [t,uno,dos] of [['Tiempo total del cliente',e.total_manual_s,e.total_auto_s],['Trabajo activo de Toño',e.activo_manual_s,e.activo_auto_s],['Tiempo del cliente · Percentil 95',e.p95_manual_s,e.p95_auto_s]]){
  const wrap=crear('div');wrap.className='metrica';wrap.append(crear('strong',t));
  [uno,dos].forEach((valor,i)=>{
   const r=crear('div'),barra=crear('span');barra.style.width=100*valor/Math.max(uno,dos)+'%';
   r.append(barra,crear('b',valor+' s'));r.setAttribute('aria-label',(i?'Autoservicio ':'Con Toño ')+valor+' segundos');wrap.append(r)
  });$('grafica').append(wrap)
 }
 const ahorro=e.ahorro_cliente_s;
 txt('diferencia',Math.abs(ahorro)+' s '+(ahorro>0?'menos':'más')+' para el cliente');
 txt('supuestos',(e.previo_s?'A Toño le faltan '+e.previo_s+' s para terminar otra tarea.':'Toño está libre.')+' En '+e.ayuda_pct+' de cada 100 pedidos tiene que intervenir durante '+e.ayuda_media_s+' s en promedio.');
 txt('riesgo','Quien necesita ayuda tarda más. El percentil 95 sube de '+e.p95_manual_s+' a '+e.p95_auto_s+' s.');
 txt('tope',e.previo_s?'Si el '+e.equilibrio_cliente_pct+'% necesita ayuda, ambas opciones tardan lo mismo en promedio.':'Con Toño libre, la ayuda adicional alarga la compra en este modelo.')
}
esc.escenarios.forEach((e,i)=>{const b=boton(['Toño libre','Toño ocupado','Ayuda frecuente','Ayuda prolongada'][i],()=>dibujar(e));b.dataset.caso=e.id;$('casos').append(b)});
dibujar(esc.escenarios[1]);
for(const x of [0,3000]){
 const r=esc.banco[x],fila=crear('div');fila.append(crear('span',x?'Otra tarea de 3 s':'Sin otra tarea'),crear('b',(r.turno/1000).toFixed(2)+' s por turno · '+(r.paralelo/1000).toFixed(2)+' s en paralelo'));$('banco').append(fila)
}
function exportar(nombre,filas){csv(nombre,[Object.keys(filas[0]),...filas.map(f=>Object.values(f))])}
$('csv').onclick=()=>exportar('Escenarios-simulados',esc.escenarios);
$('pares').onclick=()=>exportar('Recorridos-de-navegador',esc.pares);
function ruta(){
 const k=['#pago','#fila'].includes(location.hash)?location.hash:'#entrega';
 document.querySelectorAll('main > section').forEach(s=>s.hidden='#'+s.id!==k);
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(k==='#pago'){if(!v.getAttribute('preload')||v.preload==='none'){v.preload='auto';v.load()}seleccionar(0)}else v.pause();
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',ruta);ruta()
})();
