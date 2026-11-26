const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function fixture(){const c=require('./course-fixture.cjs')();vm.runInContext(fs.readFileSync('src/theory-support.js','utf8'),c);return c;}
test('Teoria ed esempi ai bordi disponibili per tutti i 267 laboratori',()=>{
 const c=fixture();let total=0;
 for(const subject of ['physics','chemistry','mathematics','computing','biology','finance']){
  const cat=c.ScienceCatalogs[subject];
  c.KNOWLEDGE=cat.knowledge;c.CATEGORIES=cat.categories;
  for(const lab of cat.labs){
   const p=Object.fromEntries(lab.controls.map(x=>[x[0],x[5]]));
   const html=c.TheorySupport.enrich(lab,p);
   assert.ok(html.includes('un parametro alla volta'),lab.id);
   assert.ok(!/undefined|NaN|Infinity/.test(html),lab.id);
   assert.equal(c.TheorySupport.boundaries(lab,p).length,lab.controls.filter(x=>x[2]!==x[3]).length);
   for(const b of c.TheorySupport.boundaries(lab,p))for(const example of b.cases){
    for(const control of lab.controls)if(control[0]!==b.control[0])assert.equal(example.p[control[0]],p[control[0]],lab.id);
   }
   const lesson=c.LearningContent.lesson(lab,p,cat.cases[lab.id][0]);
   assert.ok(lesson.includes('theory-extension'),lab.id);assert.ok(!/undefined|NaN/.test(lesson),lab.id);
   total++;
  }
 }assert.equal(total,267);
});
test('La spiegazione usa il procedimento del risultato richiesto, senza formula associata per indice',()=>{
 const c=fixture(),E=c.CourseEngine;
 const ruffini={model:'ruffini'},p={b:-2,cc:1,d:-3,a:2};
 assert.equal(E.question(ruffini,p,0).answer,-1);
 assert.equal(E.question(ruffini,p,1).answer,0);
 assert.equal(E.question(ruffini,p,2).answer,1);
 assert.ok(E.question(ruffini,p,0).explain.endsWith(E.evaluate('ruffini',p).work[0]));
 const bernoulli=E.question({model:'bernoulli'},{a1:6,a2:1,v1:1,rho:1000},1);
 assert.ok(Math.abs(bernoulli.answer-.6)<1e-12);
 assert.match(bernoulli.explain,/Q=/);assert.doesNotMatch(bernoulli.hint,/p₁−p₂/);
 const polynomial=E.question({model:'polynomial'},{x:3,b:2},1);
 assert.equal(polynomial.answer,12);assert.match(polynomial.explain,/2·3·2=12/);
 assert.doesNotMatch(polynomial.hint,/x²−b²/);
});
test('Casi limite: equilibrio, dati identici, assenza di calore e tasso zero',()=>{
 const c=fixture(),E=c.CourseEngine;
 assert.equal(E.evaluate('statistics',{v1:3,v2:3,v3:3,v4:3}).values[2][1],0);
 assert.equal(E.evaluate('irrational',{a:2,b:0}).values[0][1],-2);
 assert.equal(E.evaluate('bernoulli',{a1:2,a2:2,v1:1,rho:1000}).values[2][1],0);
 assert.equal(c.FinanceCourse.compound({capital:1000,rate:0,years:5,frequency:0,monthly:100,inflation:0}).balance,7000);
 assert.ok(c.TheorySupport.detail(c.ScienceCatalogs.byId['m-ruffini']).example.includes('R=−1'));
});
