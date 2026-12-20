import {contextBridge,ipcRenderer} from 'electron';
import type {Session} from './session.cjs';
import type {Notes,Meeting} from './assistant.cjs';
contextBridge.exposeInMainWorld('contexto',{
 get:()=>ipcRenderer.invoke('session:get'),
 action:(action:string)=>ipcRenderer.invoke('session:action',action),
 subscribe:(fn:(s:Session)=>void)=>{const listener=(_e:Electron.IpcRendererEvent,s:Session)=>fn(s);ipcRenderer.on('session:changed',listener);return ()=>ipcRenderer.removeListener('session:changed',listener)},
 notes:()=>ipcRenderer.invoke('notes:get'),
 subscribeNotes:(fn:(n:Notes)=>void)=>{const listener=(_e:Electron.IpcRendererEvent,n:Notes)=>fn(n);ipcRenderer.on('notes:changed',listener);return ()=>ipcRenderer.removeListener('notes:changed',listener)},
 transcribe:(id:string,track:string,bytes:ArrayBuffer)=>ipcRenderer.invoke('audio:transcribe',id,track,bytes),
 drained:(id:string)=>ipcRenderer.invoke('audio:drained',id),
 history:()=>ipcRenderer.invoke('history:list'),
 regenerate:(id:string)=>ipcRenderer.invoke('history:regenerate',id),
 ask:(id:string,q:string)=>ipcRenderer.invoke('history:ask',id,q),
 export:(id:string)=>ipcRenderer.invoke('history:export',id)
});
