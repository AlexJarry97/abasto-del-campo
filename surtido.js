'use strict';
// La referencia del producto y su uso son independientes de la ilustración.
// Precios y cantidades de ejemplo. Los perfiles son propuestas de prueba, sin certificación física.
window.Surtido=(()=>{
 const groups=['Granos','Harina, azúcar y sal','Café seco','Especias','Otros giros','Mi surtido'];
 const profiles={
  grano:['Granos','Pesamos el grano en la jarra de la tienda. Luego lo pasas a tu frasco. Solo pagas el grano.'],
  harina:['Polvo fino','Módulo cerrado por ensayar. Medir polvo, grumos y residuos.'],
  cristal:['Cristales','Comprobar humedad y fugas al cerrar.'],
  cafe:['Café en grano','Circuito propio para cuidar el aroma y observar roturas.'],
  fino:['Café molido o soluble','Probar un depósito cerrado para cada presentación.'],
  especia:['Porción pequeña','Báscula de precisión y utensilio exclusivo.'],
  animal:['Alimento animal','Equipo exclusivo para mascotas. Registrar fórmula y lote.'],
  aseo:['Limpieza','Área y equipo separados de los alimentos.'],
  mesa:['Mostrador asistido','Atiende el tendero con el equipo adecuado a este producto.'],
  bebida:['Bebida preparada','Cuenta el volumen servido, no el peso del café seco.']
 };
 function item(ref,name,group,price,stock,kind,art,unit='g',source=null){
   const small=kind==='especia', liquid=unit==='ml';
   return {ref,name,group,rate:price*100,stock,kind,art,unit,source,small,liquid,
    cup:kind==='bebida',assisted:!['grano','bebida'].includes(kind),
    base:liquid?'L':'kg',title:profiles[kind][0],tip:profiles[kind][1],
    caps:small?[10,25,50,100]:[200,500,1000],sizes:small?[5,10,25,50]:[100,250,500,1000],
    quantity:small?10:250,cap:small?25:500,max:small?100:1000,step:small?5:50}
 }
 const base=[
  item('FRN','Frijol negro',0,36,10000,'grano',0,'g',[22,65,'La Golondrina','Guanajuato','Caldo espeso']),
  item('ARR','Arroz',0,32,8000,'grano',1,'g',[19,48,'Las Garzas','Jalisco','Grano largo']),
  item('MAI','Maíz',0,24,6500,'grano',2,'g',[14,95,'El Mezquite','Querétaro','Para nixtamal']),
  item('TAZ','Café de olla',-1,0,6000,'bebida',3,'ml'),
  item('LEN','Lenteja',0,42,9000,'grano',4,'g',[25,30,'El Surco','Guanajuato','Grano chico']),
  item('HAR','Harina de maíz',1,26,4500,'harina',5,'g',[17,40,'El Molino','Guanajuato','Nixtamalizada']),
  item('AZU','Azúcar',1,30,6000,'cristal',6,'g',[19,50,'Los Cañaverales','Jalisco','Estándar']),
  item('SAL','Sal de grano',1,18,4500,'cristal',7,'g',[10,40,'Las Salinas','Colima','Grano grueso']),
  item('CAG','Café en grano',2,280,3500,'cafe',3,'g',[190,22,'El Cafetal','Chiapas','Tueste medio']),
  item('CAM','Café molido',2,300,3000,'fino',8,'g',[204,30,'La Niebla','Veracruz','Para filtro']),
  item('CAS','Café soluble',2,480,1500,'fino',9,'g',[350,18,'La Sierra','Puebla','Granulado']),
  item('PIM','Pimienta negra',3,380,600,'especia',10,'g',[270,14,'Las Palmas','Veracruz','Entera']),
  item('PIC','Pimienta molida',3,420,380,'especia',11,'g',[295,16,'La Cima','Puebla','Molida fina']),
  item('PER','Croqueta de perro',4,55,12000,'animal',12),
  item('GAT','Croqueta de gato',4,74,7000,'animal',12),
  item('DET','Detergente en polvo',4,38,5000,'aseo',13),
  item('JAB','Jabón líquido',4,44,8000,'aseo',14,'ml')
 ];
 const lots=()=>base.flatMap((p,id)=>{
   if(!p.source)return [];
   const [cost,kg,alias,area,tip]=p.source;
   return [{id,alias,area,tip,cost:cost*100,kg,ref:p.ref+'-01'}]
 });
 const valid=x=>typeof x.name==='string'&&/^[\p{L}\d][\p{L} \d.-]{0,25}$/u.test(x.name)&&['g','ml'].includes(x.unit)&&Number.isSafeInteger(x.price)&&x.price>=1&&x.price<=999&&Number.isSafeInteger(x.stock)&&x.stock>0&&x.stock<=1000000;
 const added=(x,i)=>item('LOCAL-'+(i+1),x.name,5,x.price,x.stock,'mesa',x.unit==='g'?15:14,x.unit);
 return {base,groups,lots,valid,added}
})();
