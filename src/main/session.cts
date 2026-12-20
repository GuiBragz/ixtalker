export type Status = 'idle' | 'countdown' | 'active' | 'paused';
export type Session = {status:Status; remaining:number; id:string|null};
export const initial:Session = {status:'idle',remaining:0,id:null};
export type Event = {type:'start';id:string} | {type:'tick'} | {type:'cancel'} | {type:'pause'} | {type:'resume'} | {type:'stop'};
export function transition(s:Session,e:Event):Session {
  if(e.type==='start' && s.status==='idle') return {status:'countdown',remaining:3,id:e.id};
  if(e.type==='tick' && s.status==='countdown') return s.remaining<=1 ? {...s,status:'active',remaining:0} : {...s,remaining:s.remaining-1};
  if(e.type==='cancel' && s.status==='countdown') return {...initial};
  if(e.type==='pause' && s.status==='active') return {...s,status:'paused'};
  if(e.type==='resume' && s.status==='paused') return {...s,status:'active'};
  if(e.type==='stop') return {...initial};
  return s;
}
