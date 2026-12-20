export type Line={time:string;source:'mic'|'system';text:string};
export type Notes={lines:Line[];tip:string;error:string};
export async function transcribe(bytes:ArrayBuffer):Promise<string> {
 const form=new FormData();
 form.append('file',new Blob([new Uint8Array(bytes)],{type:'audio/wav'}),'segment.wav');
 form.append('response_format','json');
 form.append('language','auto');
 const r=await fetch('http://127.0.0.1:8080/inference',{method:'POST',body:form,signal:AbortSignal.timeout(120000)});
 if(!r.ok)throw Error('Whisper retornou '+r.status);
 const data=await r.json() as {text?:string};
 return (data.text||'').trim();
}
export async function generate(prompt:string):Promise<string> {
 const r=await fetch('http://127.0.0.1:11434/api/generate',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({model:process.env.IXTALKER_MODEL||'gemma3:4b',stream:false,prompt}),
  signal:AbortSignal.timeout(180000)
 });
 if(!r.ok)throw Error('Ollama retornou '+r.status);
 return ((await r.json()) as {response?:string}).response?.trim()||'';
}
export function documentMarkdown(notes:Notes,summary:string):string {
 return '# Reunião IXtalker\n\n## Resumo\n\n'+(summary||'Resumo indisponível.')+'\n\n## Transcrição\n\n'+
  notes.lines.map(l=>'**'+l.time+' · '+(l.source==='mic'?'Microfone':'Sistema')+'**\n\n'+l.text).join('\n\n')+
  '\n\n## Última dica de resposta\n\n'+(notes.tip||'Sem dica disponível.')+'\n';
}
