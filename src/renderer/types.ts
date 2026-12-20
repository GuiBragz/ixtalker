export type Session = {status:'idle'|'countdown'|'active'|'paused';remaining:number;id:string|null};
export type Action = 'start'|'cancel'|'pause'|'resume'|'stop';
declare global {
 interface Window {
  contexto:{
   get:()=>Promise<Session>;
   action:(a:Action)=>Promise<Session>;
   subscribe:(fn:(s:Session)=>void)=>()=>void;
   append:(id:string,track:'mic'|'system',segment:string,bytes:ArrayBuffer)=>Promise<boolean>;
   openRecordings:()=>Promise<string>;
  }
 }
}
