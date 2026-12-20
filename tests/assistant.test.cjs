const {test}=require('node:test');
const assert=require('node:assert/strict');
const {documentMarkdown,transcribe,generate}=require('../dist/main/assistant.cjs');
test('documento contém resumo, transcrição e dica sem dados de áudio',()=>{
 const md=documentMarkdown({lines:[{time:'10:30',source:'mic',text:'A entrega é sexta.'}],tip:'Confirmar prazo.',error:''},'Entrega na sexta.');
 assert.match(md,/## Resumo/);assert.match(md,/A entrega é sexta/);assert.match(md,/Confirmar prazo/);
 assert.doesNotMatch(md,/data:audio|\.webm|\.mp3/);
});
test('integrações usam endpoints locais e retornam texto',async()=>{
 const original=global.fetch;const calls=[];
 global.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>url.includes('8080')?{text:' Olá '}:{response:' Dica '}}};
 try{
  assert.equal(await transcribe(new ArrayBuffer(44)),'Olá');
  assert.equal(await generate('pergunta'),'Dica');
  assert.equal(calls[0].url,'http://127.0.0.1:8080/inference');
  assert.equal(calls[1].url,'http://127.0.0.1:11434/api/generate');
  assert.ok(calls[0].options.body instanceof FormData);
 }finally{global.fetch=original}
});
