export type TrackKind = 'mic'|'system';
export type Recording = {stop:()=>void};
export function recordStream(stream:MediaStream,sessionId:string,kind:TrackKind,onError:(message:string)=>void):Recording {
 const mime=['audio/webm;codecs=opus','audio/webm'].find(m=>MediaRecorder.isTypeSupported(m));
 if(!mime) throw new Error('Codec WebM indisponível neste dispositivo.');
 const audio=new MediaStream(stream.getAudioTracks());
 if(!audio.getAudioTracks().length) throw new Error('Nenhuma faixa de áudio disponível.');
 const recorder=new MediaRecorder(audio,{mimeType:mime});
 const segment=crypto.randomUUID();
 let pending=Promise.resolve();
 recorder.ondataavailable=e=>{
  if(!e.data.size)return;
  pending=pending.then(async()=>{await window.contexto.append(sessionId,kind,segment,await e.data.arrayBuffer())})
   .catch(()=>onError('Não foi possível salvar uma parte do áudio local.'));
 };
 recorder.onerror=()=>onError('Erro durante a gravação de áudio.');
 recorder.start(3000);
 return {stop:()=>{if(recorder.state!=='inactive')recorder.stop();stream.getTracks().forEach(t=>t.stop())}};
}
