export type Session = {status:'idle'|'countdown'|'active'|'paused';remaining:number;id:string|null};
export type Action = 'start'|'cancel'|'pause'|'resume'|'stop';
export type Notes={lines:{time:string;source:'mic'|'system';text:string}[];tip:string;error:string;finishing?:boolean;completedId?:string};
export type Meeting={id:string;date:string;title:string;summary:string;lines:Notes['lines']};
declare global {
 interface Window {
  contexto:{
   get:()=>Promise<Session>;
   action:(a:Action)=>Promise<Session>;
   subscribe:(fn:(s:Session)=>void)=>()=>void;
   notes:()=>Promise<Notes>;
   subscribeNotes:(fn:(n:Notes)=>void)=>()=>void;
   transcribe:(id:string,track:'mic'|'system',bytes:ArrayBuffer)=>Promise<boolean>;
   drained:(id:string)=>Promise<void>;
   history:()=>Promise<Meeting[]>;
   regenerate:(id:string)=>Promise<Meeting>;
   ask:(id:string,q:string)=>Promise<string>;
   export:(id:string)=>Promise<string>;
  }
 }
}
