import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {Action,Session,Notes,Meeting} from './types';
import {MeetingView} from './MeetingView';
import {listen,type LiveAudio} from './recording';
import './style.css';
import brandIcon from '../../assets/branding/ixtalker-icon.png';
import brandLogo from '../../assets/branding/ixtalker-logo.png';

const empty:Session={status:'idle',remaining:0,id:null};
const isOverlay=new URLSearchParams(location.search).get('mode')==='overlay';
function Icon({name,size=20}:{name:string;size?:number}) {
 const paths:Record<string,React.ReactNode>={
  wave:<><path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 6v12M23 10v4"/></>,
  mic:<><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/></>,
  monitor:<><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8"/></>,
  people:<><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5"/></>,
  shield:<><path d="M12 3 4 6v6c0 5 5 8 8 10 3-2 8-5 8-10V6z"/><path d="m9 12 2 2 4-5"/></>,
  play:<path d="m8 5 12 7-12 7z"/>,
  pause:<><path d="M8 5v14M16 5v14"/></>,
  stop:<rect x="6" y="6" width="12" height="12" rx="2"/>,
  folder:<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3z"/>,
  spark:<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>
 };
 return <svg width={size} height={size} viewBox={name==='wave'?'0 0 26 24':'0 0 24 24'} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
function Brand({logo=false}:{logo?:boolean}){return logo ? <div className="brand-lockup"><img src={brandLogo} alt="IXtalker"/></div> : <div className="brand"><img className="brand-image" src={brandIcon} alt=""/><div>IXtalker<span>MEETING ASSISTANT</span></div></div>}
function App(){
 const [s,setS]=useState<Session>(empty);
 const [error,setError]=useState('');
 const [micState,setMicState]=useState('Aguardando');
 const [systemState,setSystemState]=useState('Desligado');
 const system=useRef<LiveAudio|null>(null);
 const [notes,setNotes]=useState<Notes>({lines:[],tip:'',error:''});
 const [meetings,setMeetings]=useState<Meeting[]>([]);
 const [selected,setSelected]=useState<Meeting|null>(null);
 const active=useRef<Session>(empty);
 useEffect(()=>{void window.contexto.get().then(setS);return window.contexto.subscribe(setS)},[]);
 useEffect(()=>{active.current=s},[s]);
 useEffect(()=>{void window.contexto.notes().then(setNotes);return window.contexto.subscribeNotes(setNotes)},[]);
 useEffect(()=>{if(!isOverlay)void window.contexto.history().then(setMeetings).catch(e=>setError(String(e)))},[]);
 useEffect(()=>{
  if(!isOverlay&&notes.completedId)void window.contexto.history().then(list=>{
   setMeetings(list);setSelected(list.find(m=>m.id===notes.completedId)||null);
  }).catch(e=>setError(String(e)));
 },[notes.completedId]);
 useEffect(()=>{
  if(!isOverlay||s.status!=='active'||!s.id)return;
  let cancelled=false, recording:LiveAudio|null=null;
  const id=s.id;
  setMicState('Conectando');
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})
   .then(stream=>{if(cancelled){stream.getTracks().forEach(t=>t.stop());return}
    try{recording=listen(stream,id,'mic',setError);setMicState('Acompanhando')}
    catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
   }).catch(e=>{if(!cancelled){setMicState('Indisponível');setError('Microfone: '+(e instanceof Error?e.message:'acesso negado'))}});
  return ()=>{
   cancelled=true;
   const sys=system.current;system.current=null;
   void Promise.all([recording?.stop(),sys?.stop()]).then(()=>window.contexto.drained(id)).catch(()=>window.contexto.drained(id));
   setSystemState('Desligado');setMicState('Pausado');
  };
 },[s.status,s.id]);
 async function action(a:Action){try{setError('');setS(await window.contexto.action(a))}catch(e){setError(String(e))}}
 async function toggleSystem(){
  if(system.current){void system.current.stop();system.current=null;setSystemState('Desligado');return}
  if(!s.id||s.status!=='active')return;
  try{
   const id=s.id;
   const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
   if(active.current.status!=='active'||active.current.id!==id){stream.getTracks().forEach(t=>t.stop());return}
   if(!stream.getAudioTracks().length){stream.getTracks().forEach(t=>t.stop());throw Error('Áudio do sistema indisponível.')}
   try{system.current=listen(stream,id,'system',setError);setSystemState('Acompanhando')}catch(e){stream.getTracks().forEach(t=>t.stop());throw e};
  }catch(e){setError('Áudio do sistema: '+(e instanceof Error?e.message:String(e)))}
 }
 if(isOverlay)return <div className="overlay">
  <div className="overlay-title"><Brand/><span className="live-dot"/></div>
  <div className="overlay-body"><div className="eyebrow">REUNIÃO AO VIVO</div>
  <h2>Acompanhamento</h2>
  <div className="track"><Icon name="mic"/><span>Microfone</span><b>{micState}</b></div>
  <div className="track"><Icon name="monitor"/><span>Sistema</span><b>{systemState}</b></div>
  <button className="secondary full" onClick={()=>void toggleSystem()}>{system.current?'Desligar áudio do sistema':'Adicionar áudio do sistema'}</button>
  {notes.tip&&<div className="tip"><b>Dica de resposta</b><p>{notes.tip}</p></div>}
  {(error||notes.error)&&<p className="error">{error||notes.error}</p>}
  <button className="secondary full" onClick={()=>void action('pause')}><Icon name="pause" size={16}/> Pausar</button>
  </div>
 </div>;
 if(selected&&!isOverlay)return <MeetingView key={selected.id} meeting={selected} onBack={()=>setSelected(null)} onUpdate={m=>{
  setSelected(m);setMeetings(list=>list.map(x=>x.id===m.id?m:x));
 }}/>;
 const statusText={idle:'Pronto para iniciar',countdown:'Iniciando',active:'Em acompanhamento',paused:'Pausado'}[s.status];
 return <div className="layout">
  <aside><Brand logo/><div className="side-label">ESPAÇO DE TRABALHO</div>
   <div className="side-active"><Icon name="wave"/> Reunião</div>
   <div className="side-footer"><Icon name="shield"/><div>Processamento local<span>Áudio neste dispositivo</span></div></div>
  </aside>
  <main><header><span>WORKSPACE / <b>REUNIÃO</b></span><span className="local"><i/> Desktop</span></header>
  <div className="content">
   <div className="eyebrow accent">ASSISTENTE DE REUNIÕES</div>
   <h1>Sala de reunião</h1><p className="intro">Acompanhe conversas e organize o contexto da sua reunião.</p>
   <section className="hero">
    <div className="hero-top"><div className="hero-icon"><img src={brandIcon} alt=""/></div><span className="status"><i className={s.status==='active'?'on':''}/>{statusText}</span></div>
    {s.status==='countdown'?<>
      <h2>Começando em {s.remaining}s</h2>
      <p>Se possível, avise os participantes e pergunte se todos concordam com a transcrição.</p>
      <div className="progress"><div className={'count count-'+s.remaining}/></div>
      <button className="secondary" onClick={()=>void action('cancel')}>Cancelar</button>
    </>:<>
      <h2>{s.status==='active'?'Reunião em andamento':s.status==='paused'?'Acompanhamento pausado':'Iniciar acompanhamento'}</h2>
      <p>As anotações e a transcrição serão salvas como texto ao encerrar. O áudio permanece temporariamente em memória.</p>
      <div className="buttons">
       {s.status==='idle'&&<button className="primary" disabled={notes.finishing} onClick={()=>void action('start')}><Icon name="play" size={17}/> Iniciar acompanhamento</button>}
       {s.status==='active'&&<button className="secondary" onClick={()=>void action('pause')}><Icon name="pause" size={17}/> Pausar</button>}
       {s.status==='paused'&&<button className="primary" onClick={()=>void action('resume')}><Icon name="play" size={17}/> Retomar</button>}
       {(s.status==='active'||s.status==='paused')&&<button className="secondary" onClick={()=>void action('stop')}><Icon name="stop" size={17}/> Encerrar</button>}
      </div>
    </>}
   </section>
   {(error||notes.error)&&<p className="error">{error||notes.error}</p>}
   <div className="cards">
    <section className="card"><div className="card-icon"><Icon name="mic"/></div><h3>Áudio da reunião</h3><p>Microfone ao iniciar. No painel flutuante, adicione o áudio do sistema no Windows.</p></section>
    <section className="card"><div className="card-icon"><Icon name="people"/></div><h3>Participantes</h3><p>Separação de vozes e nomes por contexto estão previstas para a próxima etapa.</p></section>
    <section className="card"><div className="card-icon"><Icon name="spark"/></div><h3>Assistência por IA</h3><p>Dicas de resposta geradas a partir da transcrição com o Ollama local.</p></section>
   </div>
   {notes.finishing&&<p className="hint">Salvando transcrição e preparando resumo…</p>}
   <section className="history-list"><h2>Reuniões salvas</h2>
    {meetings.length ? meetings.map(m=><button className="meeting-row" key={m.id} onClick={()=>setSelected(m)}>
      <span><b>{m.title}</b><small>{new Date(m.date).toLocaleString('pt-BR')}</small></span><span>→</span>
    </button>) : <p className="hint">As reuniões encerradas aparecerão aqui.</p>}
   </section>
   <p className="hint">Ctrl + Shift + Espaço alterna o painel flutuante.</p>
  </div></main>
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>);
