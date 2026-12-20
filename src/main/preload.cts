import {contextBridge,ipcRenderer} from 'electron';
import type {Session} from './session.cjs';
contextBridge.exposeInMainWorld('contexto',{
 get:()=>ipcRenderer.invoke('session:get'),
 action:(action:string)=>ipcRenderer.invoke('session:action',action),
 subscribe:(fn:(s:Session)=>void)=>{const listener=(_e:Electron.IpcRendererEvent,s:Session)=>fn(s);ipcRenderer.on('session:changed',listener);return ()=>ipcRenderer.removeListener('session:changed',listener)},
 append:(id:string,track:string,segment:string,bytes:ArrayBuffer)=>ipcRenderer.invoke('audio:append',id,track,segment,bytes),
 openRecordings:()=>ipcRenderer.invoke('recordings:open')
});
