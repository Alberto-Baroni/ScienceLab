const {test}=require('node:test'),assert=require('node:assert/strict'),fixture=require('./course-fixture.cjs');

test('C/C++: copia, puntatori, riferimenti, stringhe e limiti hanno esiti indipendenti',()=>{
 const {CourseEngine:E,CppCourse:C,CourseCode}=fixture();
 for(const mode of [0,1,2]){
  const r=E.evaluate('cpp-functions',{x:5,delta:3,mode});
  assert.equal(r.values[0][1],mode===0?5:8);assert.equal(r.values[1][1],8);
 }
 assert.deepEqual(Array.from(E.evaluate('cpp-operators',{a:7,b:3}).values,v=>v[1]),[2,1,7/3]);
 assert.equal(E.evaluate('cpp-memory',{n:5,index:5,base:3}).values[0][1],0);
 assert.equal(E.evaluate('cpp-memory',{n:5,index:4,base:3}).values[0][1],1);
 assert.equal(E.evaluate('cpp-strings',{word:0,capacity:4}).values[2][1],0);
 assert.equal(E.evaluate('cpp-strings',{word:0,capacity:5}).values[2][1],1);
 assert.equal(E.evaluate('cpp-files',{deleted:2,minimum:10}).values[0][1],80);
 assert.equal(E.evaluate('cpp-oop',{width:4,height:3,side:2}).values[2][1],16);
 assert.equal(C.labs.length,10);
 for(const [id,,year,model]of C.labs){assert.ok(year>=3);assert.ok(C.stages.some(s=>s.ids.includes(id)));assert.ok(CourseCode[model].cpp.includes('int main('));}
 for(const [model,codes]of Object.entries(CourseCode))for(const [language,source]of Object.entries(codes))if(['c','cpp'].includes(language)&&source.includes('int main(')){
  assert.equal(require('fs').readFileSync(require('path').join(__dirname,'../examples',language,model+'.'+language),'utf8'),source+'\n');
 }
});

test('25 nuovi giochi: ogni round ha soluzione univoca e rifiuta risposte scorrette',()=>{
 const c=fixture(),G=c.CourseGames;
 assert.equal(Object.keys(G.games).length,25);
 for(const s of ['physics','chemistry','mathematics','computing','biology'])assert.ok(Object.keys(c.ScienceCatalogs[s].games).length>=5);
 for(const id of Object.keys(G.games))for(const level of ['facile','medio','difficile'])for(let round=0;round<3;round++){
  const q=G.challenge(id,level,round);assert.ok(q.prompt);assert.ok(q.hint);
  if(q.type==='choice'){
   assert.equal(new Set(q.options).size,q.options.length,id);
   q.options.forEach((_,i)=>assert.equal(G.validAnswer(q,i),i===q.answer,id));
  }else if(q.type==='order'){
   assert.equal(new Set(q.items).size,q.items.length,id);
   const correct=q.items.map((_,i)=>i);assert.ok(G.validAnswer(q,correct));assert.ok(!G.validAnswer(q,correct.slice().reverse()));assert.ok(!G.validAnswer(q,[]));
  }else{
   assert.equal(new Set(q.pairs.map(p=>p[0])).size,q.pairs.length);assert.equal(new Set(q.pairs.map(p=>p[1])).size,q.pairs.length);
   const correct=q.pairs.map((_,i)=>[i,i]);assert.ok(G.validAnswer(q,correct));assert.ok(!G.validAnswer(q,correct.map(([a,b])=>[a,(b+1)%q.pairs.length])));assert.ok(!G.validAnswer(q,[]));
  }
 }
});
