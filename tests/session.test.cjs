const {test}=require('node:test');
const assert=require('node:assert/strict');
const {initial,transition}=require('../dist/main/session.cjs');
test('contagem inicia automaticamente após três ticks',()=>{
 let s=transition(initial,{type:'start',id:'test'});
 assert.equal(s.remaining,3);
 for(let i=0;i<3;i++)s=transition(s,{type:'tick'});
 assert.equal(s.status,'active');assert.equal(s.remaining,0);assert.equal(s.id,'test');
});
test('cancelar impede início e pausa permite retomar',()=>{
 let s=transition(initial,{type:'start',id:'test'});
 s=transition(s,{type:'cancel'});
 assert.deepEqual(transition(s,{type:'tick'}),initial);
 s=transition({status:'active',remaining:0,id:'test'},{type:'pause'});
 assert.equal(s.status,'paused');
 s=transition(s,{type:'resume'});assert.equal(s.status,'active');
 assert.deepEqual(transition(s,{type:'stop'}),initial);
});
