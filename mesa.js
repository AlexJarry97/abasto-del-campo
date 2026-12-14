const $=id=>document.getElementById(id);
const btn=$('accion'),preview=$('still'),help=$('ayuda'),canvas=$('modelo'),piezas=[...document.querySelectorAll('.piezas button')];
const guia=['Arrastra para girar · Elige una pieza para acercarte','La tolva guarda el frijol y lo dirige hacia la salida.','El Arduino recibirá la orden por USB al validar el pago.','Un servo abrirá la compuerta y anticipará el corte del flujo.','La báscula con HX711 medirá el peso sin contar la jarra.'];
let modelo,estado=0,detalle=0,ocupada=false,limitada=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const label=txt=>{btn.replaceChildren(txt);const flecha=document.createElement('span');flecha.textContent='→';flecha.ariaHidden='true';btn.append(flecha)};
function acercar(k){
 detalle=k;
 if(modelo)modelo.focus(k);
 help.textContent=guia[k];piezas.forEach((b,i)=>b.setAttribute('aria-pressed',k===i+1));
}
piezas.forEach((b,i)=>b.onclick=()=>acercar(detalle===i+1?0:i+1));
$('volver').onclick=()=>acercar(0);
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>modelo?.rotate(Number(b.dataset.dir)));
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')acercar(0);else modelo?.rotate(e.key==='ArrowLeft'?-.28:.28)}};
function ligera(){
 limitada=true;modelo=null;preview.hidden=false;canvas.hidden=true;canvas.style.display='none';
 guia[0]='Vista ligera · Elige una pieza para conocer su función';
 document.querySelector('.girar').style.display='none';acercar(0);actualizar(estado===0?0:1,estado===2?1:0)
}
canvas.addEventListener('webglcontextlost',ligera);
const lento=setTimeout(()=>{if(!modelo){ligera();btn.disabled=false}},7000);
import('./modelo.js').then(lib=>{
 if(limitada)return;
 modelo=lib.construir(canvas);preview.hidden=true;acercar(0);
}).catch(()=>ligera()).finally(()=>{clearTimeout(lento);btn.disabled=false});
function actualizar(lleno,vertido){
 const listo=vertido===1;
 if(modelo)modelo.update(lleno,vertido,lleno===1);
 else{
  let archivo=listo?'frasco.webp':vertido>0?'vertido.webp':lleno===1?'jarra.webp':lleno>0?'pesaje.webp':'mesa.webp';
  if(preview.getAttribute('src')!==archivo)preview.src=archivo;
 }
 $('peso').textContent=(listo?250:Math.floor(lleno*250))+' g';
 $('barra').style.width=lleno*100+'%';
}
function animar(ms,callback){
 return new Promise(resolve=>{
  if(reduced.matches){callback(1);resolve();return}
  let inicio;
  const tick=ahora=>{inicio??=ahora;let x=Math.min(1,(ahora-inicio)/ms);callback(x);if(x===1)resolve();else requestAnimationFrame(tick)};
  requestAnimationFrame(tick)
 })
}
function mensaje(p,texto){$('paso').textContent=p+' / 3';$('mensaje').textContent=texto}
btn.onclick=async()=>{
 if(ocupada)return;ocupada=true;btn.disabled=true;
 acercar(0);
 if(estado===0){
  label('Pesando…');mensaje(2,'Pago simulado confirmado. La compuerta se abre y la báscula pesa el frijol.');
  await animar(2350,v=>actualizar(1-(1-v)**1.27,0));
  estado=1;mensaje(2,'Ya tienes 250 g en la jarra. El inventario cambia al entregar el frijol en tu frasco.');label('Pasar a mi frasco')
 }else if(estado===1){
  label('Sirviendo…');mensaje(3,'La jarra pasa el frijol a tu frasco. El tendero espera la entrega.');
  $('recipiente').textContent='Porción medida';
  await animar(2250,v=>actualizar(1,v));
  estado=2;$('recipiente').textContent='En tu frasco';$('stock').textContent='9.75 kg';
  mensaje(3,'¡Listo! El tendero ve una sola salida de 250 g. Quedan 39 porciones de un cuarto.');
  $('corte').href='data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFFModo,Producto,Inicio_g,Entregado_g,Final_g,Salidas,Ingreso_MXN\r\nSimulación,Frijol negro,10000,250,9750,1,0.00\r\n');
  $('corte').hidden=false;label('Reiniciar demostración')
 }else{
  estado=0;actualizar(0,0);$('recipiente').textContent='Peso en la jarra';$('stock').textContent='10.00 kg';$('corte').hidden=true;
  mensaje(1,'La compuerta espera la confirmación de pey. Tú puedes simularla aquí.');label('Simular pago CoDi')
 }
 btn.disabled=false;ocupada=false
};
