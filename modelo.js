import * as T from './vendor/three.module.min.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {placa as crearPlaca,hx711} from './placa.js';

export function construir(canvas){
 const render=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.25,250),V=T.Vector3,pi=Math.PI;
 const env=new RoomEnvironment(),bake=new T.PMREMGenerator(render);
 scene.environment=bake.fromScene(env,.04).texture;scene.environmentIntensity=.83;env.dispose();bake.dispose();
 const mat=(color,roughness=.48,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const glass=(color,o,r=.13)=>mat(color,r,.04,{transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false});
 const metal=mat(0xc6c4b8,.3,.88),chrome=mat(0xece7da,.16,.94),dark=mat(0x393739,.4,.66),navy=mat(0x0c385e),red=mat(0xc72812),abs=mat(0x201e22),gold=mat(0xda9e49,.3,.66),clear=glass(0x779a9a,.135),acrylic=glass(0x6b949c,.42),edge=glass(0xe3f5ff,.71),frost=glass(0xa1b6bf,.28,.41),milk=glass(0xc7d6da,.76,.32);
 const sat=v=>Math.max(0,Math.min(1,v)), ease=v=>(v=sat(v),v*v*(3-2*v));
 let seed=27;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,x,y,z)=>add(p,new T.Group(),x,y,z);
 const mesh=(p,g,m,x,y,z)=>add(p,new T.Mesh(g,m),x,y,z);
 const box=(p,m,x,y,z,w,h,d,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
 const tube=(p,m,a,b,r,n=12)=>{const u=new V(...a),v=new V(...b),o=mesh(p,new T.CylinderGeometry(r,r,u.distanceTo(v),n),m);o.position.lerpVectors(u,v,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return o};
 const pipe=(p,m,pts,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new V(...v))),pts.length*6,r,8),m);
 const cyl=(p,m,x,y,z,r,h,n=36)=>mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z);
 const ring=(p,m,x,y,z,r,b)=>{let t=mesh(p,new T.TorusGeometry(r,b,8,56),m,x,y,z);t.rotation.x=pi/2;return t};
 function screw(p,x,y,z,front=false){const b=group(p,x,y,z);if(front)b.rotation.x=pi/2;cyl(b,dark,0,0,0,.275,.05);cyl(b,chrome,0,.07,0,.23,.13);cyl(b,dark,0,.14,0,.115,.02,6)}
 function texture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const woodMap=texture(1024,512,(c,w,h)=>{for(let j=0;j<h;j++){let n=rand()*20-10;for(let i=0;i<w;i+=2){let y=j+2*Math.sin(j*.055+i*.008)+9*Math.sin(i*.004+j*.016)+4*Math.cos(j*.025+i*.001),v=6*Math.sin(y*.46)+4*Math.cos(y*.911)+9*Math.cos(y*.11)+n+rand()*12-6;c.fillStyle='rgb('+(188+v)+','+(126+v)+','+(70+v*.85)+')';c.fillRect(i,j,2,1)}}});
 const wood=mat(0xdbd4ce,.54,0,{map:woodMap}),pale=mat(0xf2c888,.54),ply=mat(0x9c6233,.57);
 const stand=group(scene,0,0,0);
 const shadowMap=texture(128,128,c=>{let g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#231809');g.addColorStop(.45,'#281a1280');g.addColorStop(1,'#37220900');c.fillStyle=g;c.fillRect(0,0,128,128)});
 function shade(p,x,y,z,w,d,opacity=.5){let s=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity}),x,y,z);s.rotation.x=-pi/2;return s}
 shade(stand,0,.001,0,52,32,.55);shade(stand,-4,.01,-2,48,30,.3);
 for(let i of [-1,1])for(let j of [-1,1]){cyl(stand,abs,i*13,.22,j*8,.82,.44);shade(stand,i*13,0,j*8,7,5)}
 box(stand,wood,0,1,0,30,1.32,21,.22);
 for(let j=0;j<4;j++)box(stand,j%2?ply:pale,0,.61+j*.231,0,30.012,.055,21.01,.026);
 // La plataforma de pesaje se apoya en el extremo libre de la celda.
 const x=5.4,z=1.65;
 shade(stand,x,1.68,z,21,21,.82);box(stand,wood,x,2.05,z,13,.67,13,.17);
 box(stand,dark,x-3.5,2.55,z,2,.42,2);
 box(stand,metal,x,3.45,z,8.2,1.43,1.96,.08);box(stand,dark,x+3.5,4.37,z,1.8,.45,1.9);
 for(let k of [-.62,.62])tube(stand,abs,[x+k,3.43,z+1],[x+k,3.43,z-1],.48,26);
 box(stand,pale,x,4.94,z,13,.72,13,.15);box(stand,wood,x,5.29,z,12.96,.15,12.96,.07);
 for(let i of [-1,1])for(let j of [-1,1])screw(stand,x+i*5.72,5.39,z+j*5.72);
 shade(stand,-4.6,1.69,-3,13,14);box(stand,wood,-4.9,2,-3,7.6,.63,8,.16);
 for(let i of [-1,1])for(let j of [-1,1])screw(stand,-4.9+i*3,2.34,-3+j*3.25);
 cyl(stand,metal,-4.35,11.42,-2.8,1.68,18.22);
 for(let h of [2.6,18.8,20.6]){cyl(stand,chrome,-4.35,h,-2.8,1.9,.48);ring(stand,dark,-4.35,h+.28,-2.8,1.73,.055)}
 box(stand,wood,-3.8,20.4,-2.65,4.25,3.45,4.6,.16);box(stand,metal,.5,20,-2.65,10,.96,2,.12);
 for(const i of [-1,1])screw(stand,-3.8+i,20.6,-.34,true);
 const uno=add(stand,crearPlaca(T),-9.4,19.8,1.18);
 box(stand,metal,-8,19.84,-.45,6,1.1,1.27,.11);
 const hx=add(stand,hx711(T),-10.6,2.57,-.86);hx.rotation.x=-pi/2;
 box(stand,wood,-10.6,1.95,-.86,5.8,.58,4.2,.18);
 const wires=[mat(0xc4261b),mat(0x17222b),mat(0xedb827),mat(0x176451)];
 const port=(obj,key)=>obj.localToWorld(new V(...obj.userData.ports[key])).toArray();
 for(const [k,[a,b]] of [['5V','VCC'],['GND','GND'],['D2','DT'],['D3','SCK']].entries()){
  const start=port(uno,a),end=port(hx,b),upper=k>=2;
  pipe(stand,wires[k],[start,[start[0],start[1]+(upper?1:-1),start[2]+.85],[-5.26+k*.24,upper?20.45:13.5,3.3],[-6.37+k*.2,10,.46],[-7.84+k*.16,4.37,-.67],end],.067)
 }
 for(const [j,key] of ['E+','E-','A-','A+'].entries())pipe(stand,wires[j],[port(hx,key),[-13.25-j*.2,2.72,1.1-j*.32],[-10.4,2,2.03-j*.22],[-3,1.96,1.78-j*.2],[1.28,3.42,z-j*.14]],.053);
 const usb=port(uno,'USB');box(stand,abs,usb[0]-.61,usb[1],usb[2],1.5,1.11,1.19,.2);
 pipe(stand,abs,[usb,[usb[0]-2.45,usb[1],usb[2]],[-17,17,2],[-16.3,7,2],[-17.2,1,1],[-20,.25,-2],[-20,.24,-7],[-16,.24,-9]],.17);
 box(stand,dark,-15.46,.37,-9,1.6,.65,1.35,.18);box(stand,chrome,-14.14,.37,-9,1.15,.48,1.15,.04);
 // Bloque de compuerta, corredera y servomotor.
 const valve=group(stand,x,20,z);
 for(const i of [-1,1]){box(valve,metal,0,0,i*2.14,9.8,1.24,.59,.08);box(valve,acrylic,0,i*.8,0,10.2,.36,5.5,.09);for(const j of [-1,1])screw(valve,j*4.2,1.02,i*2.1)}
 box(valve,abs,-3.62,0,.02,2.66,3.28,3.53,.23);box(valve,navy,-3.62,0,1.88,2.1,1.59,.18,.03);
 tube(valve,chrome,[-3.62,0,1.86],[-3.62,0,2.97],.54,24);
 let horn=group(valve,-3.62,0,3);box(horn,milk,0,.7,0,.55,2.35,.33,.15);screw(horn,0,0,.2,true);
 for(let i=0;i<3;i++)pipe(stand,wires[i],[[-7.95,17,1.7+i*.19],[-6,14.3-i*.21,0],[-.4,15-i*.21,-.2],[.17,19.5-i*.19,1],[1.1,19.6-i*.19,z]],.088);
 const gate=group(valve,0,0,0);box(gate,chrome,1.9,0,0,7.8,.28,3.76,.1);box(gate,red,5.9,0,0,.62,2.51,4.15,.19);
 tube(gate,chrome,[6.18,0,0],[6.78,0,0],.38);tube(gate,red,[6.72,0,0],[7,0,0],.74,24);
 box(gate,red,2.8,0,2.43,1.24,.67,.79,.12);screw(gate,2.8,0,2.83,true);
 let link=tube(valve,chrome,[-3.62,1.23,3.19],[2.8,0,3.19],.115);
 const hopper=group(stand,x,21,z);
 function shell(p,levels,m){const points=[],indices=[];for(let j=0;j<levels.length;j++){const [y,a,b]=levels[j];let k=points.length/3;points.push(-a,y,b,a,y,b,a,y,-b,-a,y,-b);if(j)for(let i=0;i<4;i++){let s=k+i,t=k+(i+1)%4;indices.push(s-4,t-4,s,s,t-4,t)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g=g.toNonIndexed();g.computeVertexNormals();mesh(p,g,m)}
 const levels=[[0,1.65,1.65],[1.1,1.65,1.65],[7.3,6.5,5.5],[15.2,6.5,5.5]];
 shell(hopper,levels,clear);
 for(const i of [-1,1])for(const j of [-1,1]){for(let k=1;k<levels.length;k++){let [y,a,b]=levels[k],[Y,A,B]=levels[k-1];tube(hopper,edge,[a*i,y,b*j],[A*i,Y,B*j],.076)}}
 for(const [y,a,b] of levels.slice(1))for(let i of [-1,1]){
  box(hopper,y===15.2?edge:acrylic,0,y,b*i,2*a,.16,.17,.068);box(hopper,y===15.2?edge:acrylic,a*i,y,0,.17,.16,2*b,.068)
 }
 for(let i=0;i<6;i++)box(hopper,edge,5.48,9+i*.87,5.52,i%2?.48:1,.068,.06);
 const badge=texture(384,384,(c)=>{
  c.fillStyle='#153d61';c.beginPath();c.arc(192,192,191,0,pi*2);c.fill();
  c.fillStyle='#fff5dc';c.beginPath();c.arc(192,192,178,0,pi*2);c.fill();
  c.strokeStyle='#b78248';c.lineWidth=6;c.beginPath();c.arc(192,192,161,0,pi*2);c.stroke();
  c.translate(45,103);c.scale(2.5,2.5);
  c.fillStyle='#14395c';c.fill(new Path2D('M115 31l-11 4C92 52 82 55 67 56 55 68 38 73 24 74c15-7 23-16 30-23L38 51 1 69 29 45 1 32 44 40 60 37C46 33 39 28 33 24l11 1C35 20 26 12 17 7c39 2 50 10 64 24l7-2q10-12 18 1Z'));
  c.fillStyle='#d15d25';c.fill(new Path2D('M104 35q-7 13-25 15 10-7 13-12z'));c.fillStyle='#fff5dc';c.beginPath();c.arc(100,30,1.9,0,pi*2);c.fill()
 });
 mesh(hopper,new T.PlaneGeometry(4.7,4.7),new T.MeshBasicMaterial({map:badge,alphaTest:.4}),0,10.65,5.54);
 const jug=group(stand,x,5.4,z);
 const jugShadow=shade(stand,x,5.385,z,12,12,.62);
 const lathe=(p,points,m)=>mesh(p,new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),64),m);
 lathe(jug,[[0,0],[3.62,0],[3.8,.26],[4.36,9.68],[4.19,9.68],[3.62,.35]],frost);
 ring(jug,milk,0,.25,0,3.74,.14);ring(jug,milk,0,9.62,0,4.32,.125);
 pipe(jug,milk,[[3.94,8.51,0],[5.65,8.32,0],[6.13,7.58,0],[6.13,3.45,0],[5.65,2.41,0],[3.86,2.36,0]],.43);
 pipe(jug,milk,[[-4,9.61,1.35],[-5.15,9.87,0],[-4,9.61,-1.35]],.104);
 for(let k=1;k<=9;k++)box(jug,edge,.3,k,3.82+k*.058,k%2?.8:1.5,.091,.07);
 const jar=group(stand,-6.26,1.7,6.13);
 lathe(jar,[[0,0],[3.55,0],[3.87,.33],[3.87,7.12],[3.42,8],[3.42,9],[3.25,9],[3.25,8],[3.67,7.12],[3.67,.4],[0,.4]],glass(0x98cabc,.22));
 for(let h of [8.3,8.66,9,.25])ring(jar,acrylic,0,h,0,h<1?3.73:3.45,.135);
 shade(jar,0,.03,0,10,10,.4);
 // Una malla instanciada por recipiente. El peso es ilustrativo.
 const geo=new T.SphereGeometry(1,10,7),arr=geo.attributes.position;
 for(let i=0;i<arr.count;i++){const xx=arr.getX(i);arr.setY(i,arr.getY(i)+.23*xx*xx)}geo.computeVertexNormals();
 const bean=mat(0x23191c,.32,.04);
 const dummy=new T.Object3D();
 function beans(p,points){const o=new T.InstancedMesh(geo,bean,points.length);p.add(o);o.frustumCulled=false;
  for(const [i,[a,b,c]] of points.entries()){dummy.position.set(a,b,c);dummy.rotation.set(rand()*2,rand()*pi,rand()-.5);let s=.84+rand()*.24;dummy.scale.set(.59*s,.34*s,.395*s);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color().setScalar(.62+rand()*.92))}return o}
 let pts=[];for(let h=.35;h<11.95;h+=.63){
  let a=1.65+4.85*sat((h-1.1)/6.2)-.54,b=1.65+3.85*sat((h-1.1)/6.2)-.54;
  for(let i=-a+rand()*.54;i<a;i+=.92)for(let j=-b+rand()*.38;j<b;j+=.79)if(h<11.84-.017*(i*i+j*j)+.35*rand())pts.push([i+.23*rand(),h+.27*rand(),j+.24*rand()])}
 const pile=beans(hopper,pts),full=pts.length;pts=[];
 for(let h=.69;h<7.67;h+=.625)for(let i=-3.3;i<3.4;i+=.88)for(let j=-3.3;j<3.4;j+=.76)if(Math.hypot(i,j)<3.23&&h<7.8-.1*(i*i+j*j))pts.push([i+rand()*.3,h+rand()*.27,j+rand()*.3]);
 const cup=beans(jug,pts),can=beans(jar,pts),portion=pts.length,flow=beans(stand,pts.slice(0,48));
 const inCup=Float32Array.from(cup.instanceMatrix.array);const lamp=mat(0xffad20);box(stand,lamp,-10.12,20.3,2.09,.18,.14,.2);
 const key=add(scene,new T.DirectionalLight(0xffeed6,1.22),-13,34,23);
 add(scene,new T.DirectionalLight(0xfff2df,1.12),12,24,-20);
 add(scene,new T.HemisphereLight(0xfff7ed,0xbeb2a1,.34));
 let yaw=.46,pitch=.215,zoom=1,target=new V(0,16.2,0),drag,manual=false;
 function view(){const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  cam.aspect=aspect;cam.updateProjectionMatrix();
  const radius=Math.max(94,87/aspect)/zoom;
  cam.position.setFromSphericalCoords(radius,pi/2-pitch,yaw).add(target);cam.lookAt(target);render.render(scene,cam)}
 function resize(){render.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));render.setSize(canvas.clientWidth,canvas.clientHeight,false);view()}
 new ResizeObserver(resize).observe(canvas);
 canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 canvas.addEventListener('pointermove',e=>{if(!drag)return;manual=true;yaw=drag[2]+(drag[0]-e.clientX)*.009;pitch=Math.min(.94,Math.max(-.05,drag[3]+(e.clientY-drag[1])*.006));view()});
 const focuses=[[0,16.2,0,.46,.215,1],[5.4,28.5,1.65,.53,.28,1.98],[-8.2,18,1,.29,.185,2.27],[5.4,19.6,1.65,.38,.09,2.24],[3,9.1,1.65,.41,.11,1.86]];
 function focus(i){const [a,b,c,d,e,f]=focuses[i];target.set(a,b,c);yaw=d;pitch=e;zoom=f;manual=false;view()}
 function update(fill,transfer,showJar){
  const open=ease(fill*8)*(1-ease((fill-.81)*7.5)),pour=ease((transfer-.29)/.46);
  gate.position.x=3.73*open;horn.rotation.z=-1.46*open;
  let a=new V(-3.62+1.22*Math.sin(open*1.46),1.22*Math.cos(open*1.46),3.19),b=new V(2.8+3.73*open,0,3.19);
  link.position.lerpVectors(a,b,.5);link.scale.y=a.distanceTo(b)/link.geometry.parameters.height;link.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize());
  jar.visible=showJar;pile.count=full-Math.round(portion*fill);cup.count=Math.round(portion*fill*(1-pour));can.count=Math.round(portion*pour);
  const lift=ease(transfer/.25)*(1-ease((transfer-.79)/.21)),tilt=ease((transfer-.14)/.23)*(1-ease((transfer-.7)/.18));
  jug.position.set(x-2.1*lift,5.4+10.4*lift+3.8*tilt,z+ease(transfer/.113)*(1-ease((transfer-.896)/.104))*7.85);jug.rotation.z=tilt*1.92;jugShadow.material.opacity=.62*(1-lift);
  const offsets=cup.instanceMatrix.array;
  for(let i=0;i<cup.count;i++){let at=i*16+12;offsets[at]=inCup[at]*(1-tilt*.54)-1.47*tilt;offsets[at+1]=inCup[at+1]+tilt*(1.15+7.45*pour);offsets[at+2]=inCup[at+2]}
  cup.instanceMatrix.needsUpdate=true;
  let falling=fill>0&&fill<1,stream=transfer>.28&&transfer<.76,t=stream?transfer:fill;
  flow.count=stream||falling?Math.ceil(42*(stream?Math.sin(pi*(t-.28)/.48)**.45:Math.sin(pi*t)**.45)):0;
  for(let i=0;i<flow.count;i++){let q=(i*.618+t*6)%1;let r=Math.sin(i*451)*.61,s=Math.cos(i*52)*.49;
   if(stream){let lip=jug.localToWorld(new V(-4.7,9.7,0));dummy.position.set(lip.x+q*(-6.26-lip.x)+r,lip.y+(2.5+pour*6.8-lip.y)*q*q,lip.z+q*(6.13-lip.z)+s)}
   else dummy.position.set(x+r,19-(13-fill*6)*q*q,z+s);
   dummy.scale.set(.53,.33,.37);dummy.rotation.set(t*40+i,t*15+i*3,i*1.5);dummy.updateMatrix();flow.setMatrixAt(i,dummy.matrix)
  }flow.instanceMatrix.needsUpdate=true;view()
 }
 resize();update(0,0,false);return {update,focus,rotate:t=>{yaw+=t;view()}};
}
