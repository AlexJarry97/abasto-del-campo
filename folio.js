'use strict';
// Máquina de estados EXCLUSIVA del simulador sin red. No verifica pagos bancarios.
// El servicio del puesto usa su propio libro y no confía en estos objetos de UI.
const Folios=(()=>{
 const open=s=>['waiting','paid','ready','transfer'].includes(s.phase);
 const collected=s=>['paid','ready','transfer'].includes(s.phase)&&!!s.order?.confirmed;
 const next=s=>'V-'+String((s.issued||0)+1).padStart(3,'0');
 function issue(s,q,method,stock){
  if(s.phase!=='select'||q.error||q.id!==s.id||!Number.isSafeInteger(q.amount)||q.amount<1||
    !Number.isSafeInteger(q.total)||q.total<1||q.amount>stock||(!q.coffee&&q.amount>s.cap))return false;
  const folio=next(s);
  s.issued=(s.issued||0)+1;
  s.order={...q,method,folio,ordered:q.amount,net:q.amount,confirmed:false,currency:'MXN'};
  s.phase='waiting';return true
 }
 function cancel(s){
  if(s.phase!=='waiting'||s.order?.confirmed)return false;
  s.order=null;s.phase='select';return true
 }
 function event(o){
  return {folio:o.folio,total:o.total,currency:o.currency,method:o.method,confirmed:true}
 }
 function accept(s,notice){
  if(!notice)return 'invalid';
  const o=s.order;
  if(s.log.some(r=>r.type==='out'&&r.folio===notice.folio))return 'duplicate';
  if(!o||notice.folio!==o.folio)return 'foreign';
  if(notice.total!==o.total||notice.currency!=='MXN'||notice.method!==o.method||notice.confirmed!==true)return 'invalid';
  if(o.confirmed)return 'duplicate';
  if(s.phase!=='waiting')return 'invalid';
  o.confirmed=true;delete o.rejection;s.phase='paid';return 'ok'
 }
 function verdict(s,profile,stock){
  const o=s.order;
  if(!o||!o.confirmed||o.id!==s.id||!['ready','transfer'].includes(s.phase))return 'blocked';
  const d=o.net;
  if(!Number.isSafeInteger(d)||d<=0)return 'integer';
  if((profile.cup||profile.assisted)&&d!==o.ordered)return 'blocked';
  if(d<o.ordered)return 'short';
  if(!profile.cup&&d>s.cap)return 'cap';
  if(d>profile.max&&!profile.cup)return 'max';
  if(d>stock)return 'stock';
  return 'ok'
 }
 function deliver(s,profile,stock){
  if(verdict(s,profile,stock)!=='ok'||s.log.some(r=>r.folio===s.order.folio))return false;
  const o=s.order;
  const record={...o,type:'out',amount:o.net,diff:o.net-o.ordered,before:stock,after:stock-o.net};
  s.log.unshift(record);s.order={...record};s.phase='done';return true
 }
 return {open,collected,next,issue,cancel,event,accept,verdict,deliver}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Folios;
