import React,{useState} from 'react';
import type {Meeting} from './types';
function Inline({text}:{text:string}) {
 return <>{text.split(/(\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith('**')&&part.endsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:<React.Fragment key={i}>{part}</React.Fragment>)}</>;
}
function Markdown({text}:{text:string}) {
 return <div className="markdown">{text.split('\n').map((line,i)=>{
  const s=line.trim();
  if(!s)return null;
  if(/^#{1,6}\s/.test(s))return <h2 key={i}><Inline text={s.replace(/^#{1,6}\s+/,'')}/></h2>;
  if(/^[-*•]\s/.test(s))return <div className="md-bullet" key={i}><span>•</span><div><Inline text={s.slice(2)}/></div></div>;
  return <p key={i}><Inline text={s}/></p>;
 })}</div>;
}
export function MeetingView({meeting,onBack,onUpdate}:{meeting:Meeting;onBack:()=>void;onUpdate:(m:Meeting)=>void}) {
 const [tab,setTab]=useState<'summary'|'transcript'>('summary');
 const [question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[copied,setCopied]=useState(false);
 async function run(fn:()=>Promise<void>){setBusy(true);setError('');try{await fn()}catch(e){setError(String(e))}finally{setBusy(false)}}
 const date=new Date(meeting.date).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
 return <main className="meeting-page">
  <div className="meeting-top"><button className="secondary" onClick={onBack}>← Voltar às reuniões</button><button className="secondary" disabled={busy} onClick={()=>void run(async()=>{await window.contexto.export(meeting.id)})}>Exportar</button></div>
  <article className="meeting-document">
   <div className="meeting-date">{date}</div><h1>{meeting.title}</h1>
   <div className="meeting-toolbar">
    <div className="tabs" role="tablist">
     <button role="tab" aria-selected={tab==='summary'} className={tab==='summary'?'selected':''} onClick={()=>setTab('summary')}>Resumo</button>
     <button role="tab" aria-selected={tab==='transcript'} className={tab==='transcript'?'selected':''} onClick={()=>setTab('transcript')}>Transcrição</button>
    </div>
    <div className="toolbar-actions">
     {tab==='summary'&&<button disabled={busy} onClick={()=>void run(async()=>onUpdate(await window.contexto.regenerate(meeting.id)))}>↻ Gerar novamente</button>}
     <button onClick={()=>void run(async()=>{const text=tab==='summary'?meeting.summary:meeting.lines.map(l=>l.time+' · '+l.text).join('\n');await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),2000)})}>{copied?'Copiado':'Copiar '+(tab==='summary'?'resumo':'transcrição')}</button>
    </div>
   </div>
   {error&&<p className="error" role="alert">{error}</p>}
   {tab==='summary' ? (meeting.summary?<Markdown text={meeting.summary}/>:<p className="hint">Resumo indisponível. Use Gerar novamente com o Ollama ativo.</p>) :
    <div className="transcript-text">{meeting.lines.map((l,i)=><div key={i}><b>{l.time} · {l.source==='mic'?'Microfone':'Sistema'}</b><p>{l.text}</p></div>)}</div>}
   {answer&&<section className="tip"><b>Resposta</b><p>{answer}</p></section>}
  </article>
  <form className="meeting-question" onSubmit={e=>{e.preventDefault();if(!question.trim()||busy)return;const q=question;void run(async()=>{setAnswer(await window.contexto.ask(meeting.id,q));setQuestion('')})}}>
   <input value={question} maxLength={2000} onChange={e=>setQuestion(e.target.value)} placeholder="Pergunte sobre esta reunião…" aria-label="Pergunta sobre a reunião"/>
   <button className="primary" disabled={busy||!question.trim()}>↑</button>
  </form>
 </main>;
}
