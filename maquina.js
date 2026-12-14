// Vista didáctica. La balanza y los granos representan el avance de un pedido de prueba.
window.Maquina=(()=>{
const canvas=document.getElementById('scene'), c=canvas.getContext('2d'),tau=Math.PI*2;
const navy='#13366a',light='#fff5d5',gold='#f6b74b',pine='#0d5b59';
const palette=[['#291721','#4a3035','#614046'],['#eee1b8','#fff9de','#cbb78e'],['#c77714','#eca321','#ffda65'],['#432012','#784022','#ab6936']];
palette.push(['#827849','#a58a54','#bba35b'],['#f9dc91','#ecd094','#ffe5b0'],['#ba834c','#dfba77','#f5cf8d'],['#ddd5cc','#e8e6d7','#fffaf5'],['#5a3623','#442413','#70472d'],['#855232','#ac794b','#5c3927'],['#16161c','#443835','#696359'],['#765943','#6b513b','#584132'],['#82532a','#7b411d','#b57942'],['#b8d4ea','#f3f5f5','#7ba3d5'],['#398cad','#62b9cc','#23799f'],['#8e7d5a','#ddc99e','#baa785']);
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const rng=i=>{let v=Math.sin(i*131.251+1.31)*2401;return v-Math.floor(v)};
function path(s,fill,stroke,width=1){
 const p=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}return p
}
function box(x,y,w,h,r,f,stroke,l=1){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}}
function oval(x,y,rx,ry,f,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=f;c.fill()}
function grad(x,w,colors){const g=c.createLinearGradient(x,0,x+w,0);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function metal(x,w){return grad(x,w,['#405861','#a6babc','#fafaf0','#c8d6d7','#8a9fa4','#435860'])}
function text(t,x,y,size,col,f='Georgia'){c.fillStyle=col;c.font='bold '+size+'px '+f;c.textAlign='center';c.fillText(t,x,y)}
function stamp(x,y,r){
 c.save();c.translate(x,y);c.scale(r/41,r/41);
 oval(0,0,42,42,'#a56323');oval(0,-1,40,40,light);
 c.strokeStyle='#c1873b';c.lineWidth=1;c.beginPath();c.arc(0,-1,36,0,tau);c.stroke();
 path('M-32 15 L-11 2 -32 -2 -8 -2 Q-21 -7 -26 -16 Q-6 -16 7 -5 Q15 -14 21 -9 L29 -9 22 -6 Q15 4 4 5 Q-5 15 -16 16 L-7 6Z',navy);
 for(let i=-1;i<=1;i++){oval(i*5,-23+Math.abs(i)*2,1.5,3.5,pine,i*.65);oval(i*5,23-Math.abs(i)*2,1.5,3.5,pine,-i*.65)}c.restore()
}
function plant(x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);oval(0,0,42,6,'#63361c33');
 for(let i=-3;i<=3;i++){c.save();c.translate(i*2,-40);c.rotate(i*.32);c.scale(.8,.7+rng(i)*.5);
 path('M0 4Q-23 -25 0 -94Q13 -30 0 4',i%2?'#267664':'#114c4d');path('M0 0Q-6 -26 0 -82',null,'#96b66a',1.7);c.restore()}
 path('M-32 -51L-24 -5Q0 4 24 -5L32 -51Z',light,'#ab673c',1.5);
 box(-34,-57,68,11,4,navy);box(-25,-11,50,6,1,navy);
 for(let i=0;i<7;i++){c.save();c.translate(0,-29);c.rotate(tau*i/7);oval(0,-9,3.5,6,navy);c.restore()}
 oval(0,-29,3,3,'#ed982d');for(let i of [-1,1]){oval(i*21,-29,4,7,'#d69235');oval(i*20,-18,2,2,navy)}
 c.restore()
}
const tiles=[];
function grain(x,y,id,k,angle,seed,ctx=c){
 const p=palette[id];ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 if([5,6,7,8,9,10,11,13].includes(id)){
  const r=([5,8,11,13].includes(id)?1.8:id===10?4:2.6)*k;
  ctx.fillStyle=p[seed%3];ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();
  if(id===10){ctx.strokeStyle='#201925';ctx.stroke()}
  ctx.restore();return
 }
 ctx.scale(k*(id===1?.76:1),k*(id===1?.46:1));
 ctx.beginPath();ctx.ellipse(0,0,6,id===2?5.7:4.4,0,0,tau);
 ctx.fillStyle=p[seed%3];ctx.fill();ctx.strokeStyle=id===1?'#ac956f':'#251220b0';ctx.lineWidth=.8;ctx.stroke();
 ctx.beginPath();ctx.ellipse(-1,-1.7,3,.8,-.14,0,tau);ctx.fillStyle='#fff9dd73';ctx.fill();
 if(id===3){ctx.strokeStyle='#321809';ctx.beginPath();ctx.moveTo(-5,1);ctx.bezierCurveTo(-1,-2,1,2,5,-1);ctx.stroke()}ctx.restore()
}
function pile(id){
 if(!tiles[id]){
 const buf=document.createElement('canvas');buf.width=460;buf.height=400;
 const b=buf.getContext('2d');b.scale(2,2);b.fillStyle=palette[id][0];b.fillRect(0,0,230,200);
 const step=[5,6,7,8,9,11,13].includes(id)?3.9:id===10?7:id===1?5.3:10;
 let n=0;for(let y=200;y>=-4;y-=step*.78)for(let x=-4;x<242;x+=step){
 n++;grain(x+rng(n)*5,y+rng(n+7)*3,id,.94+rng(n+11)*.24,3*rng(n+98),n,b)}
 tiles[id]=buf}
 return tiles[id]
}
function mound(x,y,w,h,id){
 if(h<=0)return;
 c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h+2);c.quadraticCurveTo(x+w*.55,y-h-7,x+w,y-h+2);c.lineTo(x+w,y);c.closePath();c.clip();c.drawImage(pile(id),x,y-h-5,230,200);c.restore()
}
function vessel(x,y,id,fill,kind,ang=0){
 c.save();c.translate(x,y);c.rotate(ang);
 if(kind==='coffee'){
 path('M39 -66C93 -84 82 -16 38 -25',null,navy,12);
 path('M-51 -78L-44 -14Q-42 0 -28 0H28Q42 0 44 -14L51 -78Z',grad(-50,100,['#2a5c82df','#d6eeefad','#9dbbc1b3','#506f78aa']),navy,3);
 c.save();c.clip(new Path2D('M-48 -78L-41 -14Q-39 -3 -26 -3H26Q39 -3 41 -14L48 -78Z'));
 if(fill>0){box(-50,-4-68*fill,100,69*fill,0,'#673215');box(-50,-6-66*fill,100,7,3,'#efc889')}
 c.restore();box(-50,-80,100,5,3,navy);stamp(0,-40,23)
 }else{
 const pour=kind==='jug';
 const shape=pour?'M-49 -94L-44 -9Q-43 0 -34 0H32Q41 0 43 -9L50 -80L62 -94Z':'M-42 -89L-42 -80Q-54 -75 -54 -62V-11Q-54 0 -41 0H41Q54 0 54 -11V-62Q54 -75 42 -80V-89Z';
 if(pour){path('M-45 -76H-63Q-81 -76 -75 -51L-72 -39Q-67 -23 -43 -25',null,'#617f82',9);path('M-45 -76H-63Q-81 -76 -75 -51L-72 -39Q-67 -23 -43 -25',null,'#cbe3db',5)}
 const outline=path(shape,'#b8d7d791','#4b7079',2.6);
 c.save();c.clip(outline);
 if(fill>0&&ang>0){
   // Aproximación visual de la superficie libre bajo gravedad durante el traslado.
   const co=Math.cos(ang),si=Math.sin(ang);
   const low=44*si+Math.max(-3*co,-92*co);
   const high=-44*si+Math.min(-3*co,-92*co);
   const level=Math.max(low-(low-high)*Math.max(.07,Math.sqrt(fill)*.82),-107);
   c.save();c.rotate(-ang);mound(-114,low+3,228,Math.max(3,low-level+3),id);c.restore()
  }else if(fill>0)mound(-55,-3,111,Math.min(83,Math.max(7,82*fill)),id);
 box(-54,-100,110,103,0,grad(-54,108,['#efffff80','#b8d8e150','#ffffff09','#edf9fd1c','#4184a231']));box(-39,-80,6,67,4,'#ffffffa6');
 c.restore();box(-49,-97,pour?110:98,7,3,'#e5f0eae6','#577482',2);
 if(pour){for(let j=0;j<6;j++)box(20,-18-j*11,j%2?12:18,1.7,0,'#faf6dd')}
 else stamp(0,-45,23)
 }
 c.restore()
}
// La estación atendida comparte el registro. El envase se pesa o mide en su área.
function attended(it,id,phase,part,weight,cap){
 const color=it.kind==='aseo'?'#285785':it.kind==='animal'?'#784128':pine;
 const x=275;
 box(140,78,270,64,14,color);
 text(it.name,x,106,it.name.length>19?16:20,light);
 text(it.kind==='aseo'?'ÁREA DE LIMPIEZA':it.kind==='animal'?'ÁREA DE MASCOTAS':it.liquid?'MEDIDA POR VOLUMEN':'PESAJE ASISTIDO',x,128,11,'#fff2b8','Arial');
 oval(x,445,159,15,'#68341926');
 box(163,386,224,57,11,color,'#153140',2);box(151,373,248,15,4,metal(151,248),'#284952');
 box(201,397,148,34,5,'#092635','#98b7af',1);
 text((phase==='done'?0:weight)+' '+it.unit,x,421,21,'#c8ffcd','monospace');
 const done=phase==='done',pour=phase==='paid'&&part>0&&part<.99;
 const ratio=Math.min(1,weight/Math.max(1,cap));
 c.save();c.translate(done?420:275,done?433:371);
 if(it.liquid){
  box(-52,-160,104,159,13,'#acdddb9b','#3c6a75',2);
  if(ratio>0)box(-47,-4-143*ratio,94,143*ratio,7,'#368fb6');
  box(-42,-147,9,130,4,'#ffffff77');
  for(let j=1;j<=7;j++)box(20,-20*j,20,2,1,light);
  box(-52,-164,104,7,3,'#f6ffff','#426474',2)
 }else{
  c.scale(it.small?.88:1.37,it.small?.88:1.37);
  if(it.kind==='aseo'||it.kind==='animal'||it.kind==='mesa'){
   box(-55,-92,110,90,6,'#91c1ce75','#51798a',2);
   if(weight)mound(-52,-4,104,Math.max(6,82*ratio),id);
   box(-43,-84,7,70,3,'#ffffff66');
   box(-55,-95,110,6,2,color)
  }else vessel(0,0,id,ratio,'jar')
 }
 c.restore();
 if(!done){
  const angle=pour?.36:-.15;
  c.save();c.translate(268,it.small?235:185);c.rotate(angle);
  box(35,-4,112,14,6,'#9a5228');box(38,-1,106,4,1,'#eab279');
  if(it.liquid){box(-30,-17,77,32,5,color);box(-10,13,15,12,2,navy)}
  else{
    mound(-30,-3,74,18,id);
    path('M-40 -6Q-25 38 40 7L48 -5Z',metal(-40,88),'#455d65',2);
  }
  c.restore();
  if(pour){
   const gap=(it.small?266:it.liquid?207:223);
   if(it.liquid)box(257,204,8,159-135*ratio,2,'#368fb6');
   else for(let j=0;j<32;j++){
    const t=(j/32+part*10)%1;grain(263+(rng(j)-.5)*18,gap-22+(371-gap-82*ratio*(it.small?.88:1.37)+12)*t*t,id,.7,t*5,j)
   }
  }
 }
}

// Las mallas y la luz vienen de Blender. La balanza lee el mismo estado que el ticket.
const art=Object.fromEntries([...document.querySelectorAll('#taller img')].map(i=>[i.alt,i]));
const renders=['grano','arroz','maiz','cafe','lenteja'];
const layer=(n,x=0,y=0,w=550,h=520)=>c.drawImage(art[n],x,y,w,h);
let loaded=false,latest;
Promise.all(Object.values(art).map(i=>i.decode())).then(()=>{
 loaded=Boolean(art.grano); if(latest)paint(latest)
}).catch(()=>{canvas.dataset.vista='esquema'});
function shadow(x,y,r,a=1){
 c.save();c.translate(x,y);c.scale(r,r*.156);c.globalAlpha*=a;
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'#261608bb');g.addColorStop(.48,'#3319057a');g.addColorStop(1,'#2e190400');oval(0,0,1,1,g);c.restore()
}
const textures=new Map();
function harvest(id){
 if(!renders[id])return pile(id);
 if(!textures.has(id)){
  const buffer=document.createElement('canvas');buffer.width=460;buffer.height=400;
  const b=buffer.getContext('2d');
  // Muestras del mismo lote renderizado, sin el medallón ni los reflejos.
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    b.save();b.translate(86*i+(i%2?86:0),152*j+(j%2?152:0));b.scale(i%2?-1:1,j%2?-1:1);
    b.drawImage(art[renders[id]],i%3===1?628:386,210,86,152,0,0,86,152);b.restore()
  }textures.set(id,buffer)
 }
 return textures.get(id)
}
function beaker(kind,x,y,k,fill,id,ang=0,liquid=false){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);
 const cup=kind==='taza',jug=kind==='jarra',r=jug?42:cup?40:44,R=r-(jug?5:cup?8:0),h=jug?79:cup?69:84;
 c.save();
 c.beginPath();c.moveTo(-r,-h);c.ellipse(0,-h,r,6,0,Math.PI,tau);
 c.lineTo(R,-4);c.ellipse(0,-4,R,5,0,0,Math.PI);c.closePath();c.clip();
 box(-r,-97,r*2,104,0,grad(-r,2*r,['#c1dbe85c','#dcedf530','#c5e8ff06','#a3badb28','#1d34473c']));
 if(fill>0){
  const dep=4+(h-10)*Math.min(1,fill);
  if(liquid||cup){
   const y0=-dep;
   box(-r,y0,2*r,95,0,grad(-r,2*r,cup?['#310e06','#6b280e','#55200b','#31150a']:['#105889','#42adbd','#167bad']));
   oval(0,y0,R+(r-R)*fill,5,cup?'#e1ac68':'#bbedfc');
   oval(0,y0-1,(R+(r-R)*fill)*.9,4,cup?'#9a501f':'#8bdfeb')
  }else{
   c.save();c.rotate(-ang);
   // Plano horizontal que conserva el área aparente de la sección durante el giro.
   // Usamos cuadratura sobre 40 tiras de pared inclinada, sin simular caudal físico.
   let level=-dep;
   if(ang>.001){
    const si=Math.sin(ang),co=Math.cos(ang);
    let lo=-116,hi=116;
    for(let it=0;it<13;it++){
     const guess=(lo+hi)/2;let area=0,total=0;
     for(let j=0;j<40;j++){
      const a=(j+.5)/40,rad=R+(r-R)*a,Y=-4-a*(h-4);
      const edge=(guess-Y*co)/si;
      area+=Math.min(2*rad,Math.max(0,rad-edge));total+=2*rad;
     }
     if(area/total>fill*.91)lo=guess;else hi=guess
    }
    level=(lo+hi)*.5
   }
   c.beginPath();c.moveTo(-102,102);c.lineTo(-102,level+3);c.quadraticCurveTo(0,level-7,102,level+3);c.lineTo(102,102);c.closePath();c.clip();
   c.drawImage(harvest(id),-113,level-6,230,200);
   if(!ang&&id===0){
    // El borde del montón ayuda a separar los frijoles del respaldo oscuro.
    c.globalCompositeOperation='screen';c.fillStyle='#95554344';c.fillRect(-r,level-4,2*r,6);
    c.globalCompositeOperation='source-over';
    for(let j=0;j<9;j++)kernel(-34+j*8.5,level+1+rng(j)*3,.84,rng(j+1)*2,j)
   }
   c.restore()
  }
 }
 box(-r,-99,r*2,108,0,grad(-r,2*r,['#071d356e','#fdfaff28','#daeef600','#ffffff00','#14172955']));
 c.restore();
 layer(kind,-90,-114.5,180,132);
 c.restore()
}
function kernel(x,y,k,spin,seed){
 c.save();c.translate(x,y);c.rotate(spin);c.scale(k,k*(.73+.23*Math.sin(spin+seed)));
 const g=c.createRadialGradient(-1.7,-2.4,.2,-.5,-1.3,5.6);
 g.addColorStop(0,'#9d8683');g.addColorStop(.24,'#533f44');g.addColorStop(.74,'#291c28');g.addColorStop(1,'#130f16');
 path('M-5.7 1C-6 -2.4 -3 -4.7 .7 -4.1S6.4 -1.8 5.6 .8Q4.6 4.7 1 3.3Q-.6 2.7 -2.3 3.55C-4.2 4 -5.6 3 -5.7 1Z',g);
 oval(-1.5,-2.45,1.5,.42,'#ffede788',-.25);if(seed%4===1)oval(.5,2,1.6,.4,'#bfa18a98',.03);c.restore()
}
function falling(startX,startY,endX,endY,p,id,freq=9){
 for(let j=0;j<26;j++){
  const t=(p*freq+j/26)%1;
  if(t>p*freq||1-t>(1-p)*freq)continue;
  const x=startX+(endX-startX)*t+(rng(j+1)-.5)*(10+14*t),y=startY+(endY-startY)*t*t,k=.7+rng(j)*.23,spin=t*6+rng(j)*8;
  if(id===0)kernel(x,y,k,spin,j);else grain(x,y,id,k,spin,j)
 }
}
function workshop({profile,id,phase,amount,p,cap,stock,placed,move},fraction,weight){
 const cup=profile.cup,done=phase==='done',transfer=phase==='transfer',paid=phase==='paid',assist=profile.assisted;
 const mode=assist?'mesa':renders[id],x=275,y=388;
 canvas.dataset.vista=mode;canvas.dataset.peso=String(transfer||done?0:weight);
 layer(mode);
 if(!assist){
  // Dos vistas del mismo depósito. Solo se recorta el contenido, conservando las piezas.
  const left=Math.max(0,stock-(done?0:weight)),ratio=Math.min(1,left/(cup?6000:10000));
  if(ratio<1){
   const level=199-119*ratio;
   c.save();c.beginPath();c.moveTo(170,59);c.lineTo(380,59);c.lineTo(380,level+4);
   for(let i=380;i>=170;i-=4)c.lineTo(i,level+3*Math.cos((i-172)/33)+2.8*Math.sin(i*.63));c.closePath();c.clip();layer(cup?'cafevacia':'vacia');c.restore()
  }
 }
 c.save();c.shadowColor='#8effcd99';c.shadowBlur=10;
 text(canvas.dataset.peso+' '+profile.unit,275,442,19,'#baffdc','monospace');c.restore();
 if(assist){
  const k=profile.small?.86:1.38;
  c.save();c.shadowColor='#33200e30';c.shadowBlur=14;c.shadowOffsetY=6;
  box(109,64,332,84,11,profile.kind==='aseo'?navy:profile.kind==='animal'?'#6b3619':pine);c.restore();
  text(profile.name,x,100,Math.min(24,290/Math.max(1,profile.name.length)*1.65),light);
  text(profile.kind==='aseo'?'SOLO LIMPIEZA':profile.kind==='animal'?'SOLO MASCOTAS':profile.liquid?'MEDIDA POR VOLUMEN':'PESAJE ASISTIDO',x,128,12,'#ffdd93','Arial');
  if(!done){
   const pour=paid&&p>.04&&p<.98,sy=profile.small?242:206;
   c.save();c.translate(276,sy);c.rotate(pour?-.65:-.13);
   if(profile.liquid){box(-18,-30,85,44,9,'#304a6b');box(-32,-12,17,14,3,metal(-32,17))}
   else{layer('cuchara',-130,-80,260,160);if(phase==='select'||pour)mound(-50,-11,100,pour?8:17,id)}
   c.restore();
   if(pour&&!profile.liquid)falling(244,sy+22,273,y-k*(6+70*weight/cap),p,id);
   if(pour&&profile.liquid)box(251,sy+12,6,y-sy-22-70*k*weight/cap,2,'#4f9bcd')
  }
  const xx=done?438:x,yy=done?460:y;shadow(xx,yy,66*k);
  beaker('frasco',xx,yy,k,weight/cap,id,0,profile.liquid);return
 }
 if(paid&&p>.03&&p<.987){
  const endY=y-6-(cup?60:71)*weight/(cup?360:1000);
  if(cup)box(270,287,10,Math.max(0,endY-286),4,grad(270,10,['#361505','#c87d36','#471903']));
  else falling(x,288,x,endY,(p-.03)/.957,id,8)
 }
 if(cup){
  if(!placed)return;
  const xx=done?435:x+(1-smooth(move))*210,yy=done?456:y-Math.sin(move*Math.PI)*16;
  shadow(xx,yy,63);beaker('taza',xx,yy,1,weight/360,id);
  if(done||phase==='ready')for(let j=-1;j<=1;j++)path('M'+(xx+j*15)+' '+(yy-80)+'q-8 -6 -1 -14t0 -12',null,'#fffbedad',2);
  return
 }
 if(!transfer&&!done){
  if(placed){
    const xx=448+180*(1-smooth(move)),yy=459-Math.sin(move*Math.PI)*22;
    shadow(xx,459,73);beaker('frasco',xx,yy,1.18,0,id)
  }
  shadow(x,y,62);beaker('jarra',x,y,1,weight/1000,id);return
 }
 const f=done?1:smooth((p-.33)/.47),k=1.18;
 shadow(448,459,73);beaker('frasco',448,459,k,f*amount/cap,id);
 if(done)return;
 const lift=smooth(p/.30),a=1.56*smooth((p-.09)/.26)+.93*smooth((p-.35)/.44);
 const sx=332+104*lift,sy=303-37*Math.sin(lift*Math.PI)+7*lift;
 if(p>.32&&p<.86)falling(sx,sy,449,449-84*f*amount/cap,(p-.32)/.54,id,7);
 c.save();c.globalAlpha=1-smooth((p-.82)/.18);
 beaker('jarra',sx-57*Math.cos(a)-85*Math.sin(a),sy-57*Math.sin(a)+85*Math.cos(a),1,(1-f)*amount/1000,id,a);c.restore()
}

function paint({id=0,profile,amount=0,phase='select',p=0,cap=500,channel='local',stock=10000,placed=true,move=1}){
 const coffee=profile.cup, pay=phase==='paid',served=phase==='ready'||phase==='done',transfer=phase==='transfer',finished=phase==='done';
 const servedFraction=pay?smooth((p-.045)/.95):served||transfer?1:0;
 const weight=Math.round(amount*servedFraction);
 const theme=coffee?'#173567':pine;
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,550,520);c.lineJoin='round';c.lineCap='round';
 latest={id,profile,amount,phase,p,cap,channel,stock,placed,move};
 if(loaded){workshop(latest,servedFraction,weight);return}
 c.save();c.globalAlpha=.4;
 path('M80 407V239A195 195 0 0 1 470 239V407Z',coffee?'#ffebbc':'#fff9dd');
 path('M94 406V239A181 181 0 0 1 456 239V406',null,'#fffdf3',2);
 for(const [x,y] of [[93,214],[132,115],[450,111],[464,256]]){c.fillStyle='#d59328';c.translate(x,y);path('M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12','#ce8224');c.translate(-x,-y)}
 c.restore();
 oval(274,447,178,16,'#60391938');plant(82,425,.9);
 if(profile.assisted){attended(profile,id,phase,servedFraction,weight,cap);return}
 if(!transfer&&!finished){
 c.save();c.translate(462,430);oval(1,1,52,7,'#64381833');mound(-43,-33,86,10,id);
 path('M-46 -35Q-42 -3 -21 0H21Q42 -3 46 -35Z','#fff3d3','#b27c54',1);box(-48,-37,96,7,3,navy);box(-24,-5,48,5,2,navy);
 for(let j=-2;j<=2;j++){c.save();c.translate(j*16,-19);c.rotate(.785);box(-5,-5,10,10,0,j%2?navy:'#c9572b');c.restore()}c.restore()}
 // Chasis, tubo de descarga y tolva.
 box(183,146,184,281,25,theme,'#072f39',3);box(194,197,162,211,17,grad(194,162,['#142e39','#3c5560','#112938']));
 for(let x of [170,340])box(x,435,40,14,4,'#323737');
 box(174,69,202,149,19,'#acc7bd','#374a54',3);
 c.save();c.beginPath();c.roundRect(180,75,190,139,14);c.clip();
 const available=Math.max(0,stock-(finished?0:weight));
 mound(178,215,194,Math.min(129,127*Math.sqrt(available/(coffee?6000:10000))),id);
 box(179,70,192,150,10,grad(180,190,['#bad4d760','#fffbe81e','#ffffff00','#21435333','#ceddd060']));
 box(190,71,10,145,4,'#fffef759');box(206,71,3,145,1,'#fffef75f');c.restore();
 box(164,50,222,31,11,theme,'#1c3a46',2);box(168,55,214,4,2,'#fffde532');box(164,75,222,5,2,gold);
 box(251,40,48,11,5,'#795e33');box(250,38,50,9,4,gold);
 box(165,207,220,36,10,theme,'#122e42',2);box(170,208,210,4,1,gold);stamp(275,144,43);
 text(coffee?'CAFÉ DE OLLA':'LA GOLONDRINA',275,232,13,light);
 path('M230 243H320L299 264H251Z',metal(230,90),'#35505c',2);
 box(251,262,48,11,3,metal(251,48),'#3e565d',1);box(256,271,38,3,1,'#33464a');
 if(coffee)box(294,254,66,11,5,'#1d2426');
 box(155,397,240,45,11,theme,'#183245',2);box(162,388,226,13,4,metal(162,226),'#284952');
 box(211,406,128,28,5,'#092635','#98b7af',1);
 const v=transfer?Math.round(amount*(1-smooth((p-.23)/.55))):weight;
 text(`${finished||transfer?0:v} ${coffee?'ml':'g'}`,275,426,19,'#c8ffcd','monospace');
 for(const x of [181,368]){oval(x,420,6,6,'#17333d');oval(x,420,4,4,x===181?'#fbce63':'#91efb9')}
 if(pay&&p>.015&&p<.992){
  if(coffee){box(270,273,10,109-66*servedFraction,3,'#5f3016');box(272,273,2,100-66*servedFraction,1,'#af6027')}
  else for(let j=0;j<25;j++){
    const a=(p*13+j/25)%1;
    if(p*13<j/25||p>.947&&a<.48)continue;
    const y=277+a*a*(108-amount*.078*servedFraction);
    grain(275+(rng(j)-.5)*(17+16*a),y,id,.86,rng(j)*7+9*a,j)
  }
 }
 if(coffee){
  c.save();if(finished)c.translate(163,45);
  vessel(275,387,id,weight/360,'coffee');
  if(served){for(let j=0;j<3;j++){let x=253+j*22;path(`M${x} 300 q-9 -7 -1 -15 t0 -13`,null,'#fffcdfbb',3)}}
  c.restore()
 }else if(transfer||finished){
  const lift=smooth(p/.26),f=finished?1:smooth((p-.31)/.50);
  const a=1.43*smooth((p-.09)/.24)+.93*smooth((p-.31)/.46);
  const spoutX=335+89*lift,spoutY=293-56*Math.sin(lift*Math.PI)+9*lift;
  const x=spoutX-60*Math.cos(a)-94*Math.sin(a),y=spoutY-60*Math.sin(a)+94*Math.cos(a);
  if(!finished&&p>.31&&p<.84){for(let j=0;j<25;j++){const r=(p*7+j/25)%1;
   if(p-.31<r*.072||p-.77>r*.072)continue;
   grain(spoutX+18*r+(rng(j)-.5)*12,spoutY+(431-76*f*amount/cap-spoutY)*r*r,id,.85,r*8,j)
  }}
  if(!finished){c.save();c.globalAlpha=1-smooth((p-.8)/.2);vessel(x,y,id,(1-f)*amount/1000,'jug',a);c.restore()}
  vessel(438,435,id,f*amount/cap,'jar');
 }else vessel(275,387,id,weight/1000,'jug')
}
return {paint,palette}
})();
