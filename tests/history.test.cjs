const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {saveMeeting,readMeeting,listMeetings}=require('../dist/main/history.cjs');
test('histórico salva somente documento de texto e rejeita caminhos arbitrários',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ixtalker-test-'));
 try{
  const m={id:randomUUID(),date:new Date().toISOString(),title:'Planejamento',summary:'## Ações',lines:[{time:'10:00',source:'mic',text:'Olá'}]};
  await saveMeeting(dir,m);
  assert.deepEqual(await readMeeting(dir,m.id),m);
  assert.deepEqual(await listMeetings(dir),[m]);
  assert.deepEqual(await fs.readdir(dir),[m.id+'.json']);
  await assert.rejects(readMeeting(dir,'../arquivo'));
 }finally{await fs.rm(dir,{recursive:true,force:true})}
});
