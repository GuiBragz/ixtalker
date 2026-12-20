import {app,BrowserWindow,ipcMain,globalShortcut,session,desktopCapturer,systemPreferences,shell} from 'electron';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {mkdir,appendFile} from 'node:fs/promises';
import {initial,transition,type Session,type Event} from './session.cjs';

let mainWindow:BrowserWindow|null=null, overlay:BrowserWindow|null=null;
let state:Session={...initial}, timer:ReturnType<typeof setInterval>|null=null;
const knownSessions=new Set<string>();
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const renderer=path.join(__dirname,'../renderer/index.html');
const preload=path.join(__dirname,'preload.cjs');
const appIcon=path.join(__dirname,'../../assets/branding/ixtalker.ico');
function trustedURL(url:string) {
  try { const u=new URL(url); return u.protocol==='file:' && decodeURIComponent(u.pathname).replace(/^\/(\w:)/,'$1').toLowerCase()===renderer.replace(/\\/g,'/').toLowerCase(); } catch {return false}
}
function secureWindow(w:BrowserWindow) {
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  w.webContents.on('will-navigate',(e)=>e.preventDefault());
}
function createMain() {
  mainWindow=new BrowserWindow({width:1080,height:760,minWidth:760,minHeight:560,backgroundColor:'#171717',title:'IXtalker',icon:appIcon,webPreferences:{preload,contextIsolation:true,nodeIntegration:false,sandbox:true}});
  secureWindow(mainWindow); void mainWindow.loadFile(renderer);
  mainWindow.on('closed',()=>{mainWindow=null});
}
function createOverlay() {
  if(overlay && !overlay.isDestroyed()) {overlay.showInactive();return}
  overlay=new BrowserWindow({width:370,height:290,minWidth:300,minHeight:200,alwaysOnTop:true,skipTaskbar:true,frame:false,resizable:true,backgroundColor:'#202020',title:'IXtalker',icon:appIcon,webPreferences:{preload,contextIsolation:true,nodeIntegration:false,sandbox:true}});
  secureWindow(overlay);
  if(process.platform==='win32') overlay.setContentProtection(true);
  void overlay.loadFile(renderer,{query:{mode:'overlay'}});
  overlay.on('closed',()=>{overlay=null;if(state.status==='active')dispatch({type:'pause'})});
}
function broadcast() {
  for(const w of [mainWindow,overlay]) if(w && !w.isDestroyed()) w.webContents.send('session:changed',state);
}
function dispatch(e:Event) {
  state=transition(state,e);
  if(state.status!=='countdown' && timer) {clearInterval(timer);timer=null}
  if(state.status==='active') createOverlay();
  if((state.status==='idle' || state.status==='paused') && overlay && !overlay.isDestroyed()) overlay.hide();
  broadcast();
}
function fromApp(sender:Electron.WebContents) {
  return (mainWindow?.webContents===sender || overlay?.webContents===sender);
}
app.setName('IXtalker');
app.whenReady().then(()=>{
  session.defaultSession.setPermissionRequestHandler((wc,permission,callback)=>{
    callback(fromApp(wc) && trustedURL(wc.getURL()) && (permission==='media' || permission==='display-capture'));
  });
  session.defaultSession.setPermissionCheckHandler((wc,permission)=>!!wc && fromApp(wc) && trustedURL(wc.getURL()) && (permission==='media' || permission==='display-capture'));
  session.defaultSession.setDisplayMediaRequestHandler(async (request,callback)=>{
    if(!request.frame || !trustedURL(request.frame.url) || process.platform!=='win32') {callback({});return}
    try {
      const sources=await desktopCapturer.getSources({types:['screen']});
      if(!sources.length){callback({});return}
      callback({video:sources[0],audio:'loopback'});
    }catch{callback({})}
  });
  ipcMain.handle('session:get',e=>{if(!fromApp(e.sender))throw Error('Origem inválida');return state});
  ipcMain.handle('session:action',(e,action:unknown)=>{
    if(!fromApp(e.sender) || typeof action!=='string')throw Error('Origem inválida');
    if(action==='start' && state.status==='idle') {
      const id=randomUUID();knownSessions.add(id);dispatch({type:'start',id});
      timer=setInterval(()=>dispatch({type:'tick'}),1000);
    } else if(action==='cancel'||action==='pause'||action==='resume'||action==='stop') dispatch({type:action});
    return state;
  });
  ipcMain.handle('audio:append',async(e,id:unknown,track:unknown,segment:unknown,bytes:unknown)=>{
    if(!fromApp(e.sender) || typeof id!=='string' || !uuid.test(id) || !knownSessions.has(id) || (track!=='mic'&&track!=='system') || typeof segment!=='string'||!uuid.test(segment) || !(bytes instanceof ArrayBuffer) || bytes.byteLength>20*1024*1024) throw Error('Áudio inválido');
    const dir=path.join(app.getPath('userData'),'recordings',id);
    await mkdir(dir,{recursive:true});await appendFile(path.join(dir,track+'-'+segment+'.webm'),Buffer.from(bytes));
    return true;
  });
  ipcMain.handle('recordings:open',async e=>{if(!fromApp(e.sender))throw Error('Origem inválida');const dir=path.join(app.getPath('userData'),'recordings');await mkdir(dir,{recursive:true});return shell.openPath(dir)});
  ipcMain.handle('mic:status',()=>process.platform==='darwin'?systemPreferences.getMediaAccessStatus('microphone'):'unknown');
  createMain();
  globalShortcut.register('CommandOrControl+Shift+Space',()=>{
    if(overlay && !overlay.isDestroyed()) {if(overlay.isVisible()) overlay.hide();else overlay.showInactive()}
    else if(mainWindow) {mainWindow.show();mainWindow.focus()}
  });
  app.on('activate',()=>{if(!mainWindow)createMain()});
});
app.on('will-quit',()=>{if(timer)clearInterval(timer);globalShortcut.unregisterAll()});
app.on('window-all-closed',()=>app.quit());
