export type TrackKind='mic'|'system';
export type LiveAudio={stop:()=>Promise<void>};
export function encodeWav(samples:Float32Array,rate:number):ArrayBuffer {
 const size= Math.floor(samples.length*16000/rate);
 const out=new ArrayBuffer(44+size*2),v=new DataView(out);
 const str=(offset:number,s:string)=>{for(let i=0;i<s.length;i++)v.setUint8(offset+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,36+size*2,true);str(8,'WAVEfmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 str(36,'data');v.setUint32(40,size*2,true);
 for(let i=0;i<size;i++){const x=Math.max(-1,Math.min(1,samples[Math.floor(i*rate/16000)]||0));v.setInt16(44+i*2,x*(x<0?32768:32767),true)}
 return out;
}
// Audio samples live only in memory and are discarded after transcription.
export function listen(stream:MediaStream,id:string,kind:TrackKind,onError:(m:string)=>void):LiveAudio {
 if(!stream.getAudioTracks().length)throw Error('Nenhuma faixa de áudio disponível.');
 const ctx=new AudioContext(),source=ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks()));
 const processor=ctx.createScriptProcessor(4096,1,1),mute=ctx.createGain();mute.gain.value=0;
 let chunks:Float32Array[]=[],length=0,stopped=false,pending=Promise.resolve();
 function flush(){
  if(!length)return;
  const samples=new Float32Array(length);let offset=0;
  for(const chunk of chunks){samples.set(chunk,offset);offset+=chunk.length}
  chunks=[];length=0;
  // Skip quiet segments to avoid transcribing silence.
  let energy=0;for(const x of samples)energy+=x*x;
  if(Math.sqrt(energy/samples.length)<0.003)return;
  const wav=encodeWav(samples,ctx.sampleRate);
  pending=pending.then(async()=>{await window.contexto.transcribe(id,kind,wav)})
   .catch(e=>onError('Transcrição indisponível. Verifique o whisper.cpp local. '+String(e)));
 }
 processor.onaudioprocess=e=>{
  if(stopped)return;
  const chunk=new Float32Array(e.inputBuffer.getChannelData(0));chunks.push(chunk);length+=chunk.length;
  if(length>=ctx.sampleRate*6)flush();
 };
 source.connect(processor);processor.connect(mute);mute.connect(ctx.destination);
 void ctx.resume();
 return {stop:async()=>{
  if(stopped)return pending;
  stopped=true;processor.onaudioprocess=null;flush();source.disconnect();processor.disconnect();mute.disconnect();
  stream.getTracks().forEach(t=>t.stop());await ctx.close();await pending;
 }};
}
