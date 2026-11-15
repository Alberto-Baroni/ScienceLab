const {test}=require('node:test'),assert=require('node:assert/strict');
const fixture=require('./course-fixture.cjs');
test('Ogni motore ha scene specifiche e risultati finiti ai livelli e ai bordi',()=>{
 const c=fixture();let checked=0;
 for(const m of Object.values(c.CourseEngine.models)){
  const def=Object.fromEntries(m.controls.map(x=>[x[0],x[5]]));
  const params=[def,...c.CourseEngine.presets(m),...['min','max'].map(edge=>Object.fromEntries(m.controls.map(x=>[x[0],x[edge==='min'?2:3]]))),...m.controls.flatMap(x=>[{...def,[x[0]]:x[2]},{...def,[x[0]]:x[3]}])];
  for(const p of params){const r=c.CourseEngine.evaluate(m.id,p);assert.ok(r.values.every(v=>Number.isFinite(v[1])),m.id);assert.equal(r.work.length,3,m.id);const svg=c.CourseVisuals.render(m.id,p);assert.ok(svg.includes('data-scene-kind="'+m.visual+'"'),m.id);assert.ok(!/undefined|NaN|Infinity/.test(svg),m.id);checked++;}
 }assert.ok(checked>800);
});
test('Sei cataloghi: collegamenti, casi, formulari e curricoli coerenti',()=>{
 const c=fixture(),ids=new Set();let total=0;
 for(const subject of ['physics','chemistry','mathematics','computing','biology','finance']){
  const cat=c.ScienceCatalogs[subject];assert.equal(cat.years.length,5);assert.equal(cat.caseCount,cat.labs.length*3);
  for(const lab of cat.labs){assert.ok(!ids.has(lab.id));ids.add(lab.id);assert.ok(cat.knowledge[lab.id]);if(lab.course){assert.ok(lab.theory.length>450);for(const cs of cat.cases[lab.id]){const q=cs.question(cs.params);assert.ok(Number.isFinite(q.answer));assert.ok(q.explain.length>15);assert.ok(q.tolerance>0);assert.ok(c.ScienceCatalogs.state(lab.id,cs.params).metrics.length===3);}}total++;}
  for(const year of cat.years)for(const unit of year.units){assert.equal(unit.missing.length,0);for(const id of [...unit.labs,...unit.theory])assert.ok(cat.labs.some(l=>l.id===id),id);}
 }assert.ok(total>200);assert.equal(c.CourseLab.audit.length,total-106);
});
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
test('Risultati indipendenti di matematica, algoritmi e biologia',()=>{
 const E=fixture().CourseEngine;
 near(E.evaluate('ruffini',{b:-2,cc:1,d:-3,a:2}).values[0][1],-1);
 near(E.evaluate('quadrature',{b:2,n:2}).values[0][1],3);
 near(E.evaluate('normal',{mean:0,sd:1,x:0}).values[1][1],.5,1e-7);
 near(E.evaluate('bayes',{prior:10,sensitivity:90,falsepositive:5}).values[0][1],100*2/3);
 near(E.evaluate('mendel',{parent1:1,parent2:1}).values[1][1],.5);
 near(E.evaluate('meiosis',{ploidy:1,phase:2}).values[0][1],2);
 near(E.evaluate('mitosis',{ploidy:1,phase:1}).values[1][1],8);
 near(E.evaluate('pcr',{initial:1,cycles:10,efficiency:100}).values[0][1],1024);
 for(let algorithm=0;algorithm<3;algorithm++){const r=E.evaluate('sorting',{algorithm,seed:7,step:2});assert.deepEqual([...r.art.sorted],[...r.art.original].sort((a,b)=>a-b));}
 const mc=E.evaluate('montecarlo',{samples:1000,seed:7});assert.ok(Math.abs(mc.values[0][1]-Math.PI)<.2);
 for(const angle of [0,180,360])near(E.evaluate('trig',{angle}).values[0][1],0,0);
 near(E.evaluate('trig',{angle:90}).values[1][1],0,0);
 near(E.evaluate('taylor',{angle:1,terms:8}).values[0][1],Math.sin(1),1e-12);
});
test('Fisica e chimica: conservazioni e bilanci indipendenti',()=>{
 const E=fixture().CourseEngine;
 const fluid=E.evaluate('bernoulli',{a1:6,a2:1,v1:1,rho:1000});near(fluid.values[0][1],6);near(fluid.values[2][1],17500);
 const electric=E.evaluate('kirchhoff',{v:12,r1:6,r2:12,internal:.5});near(electric.values[0][1],12/4.5);
 near(E.evaluate('colligative',{molality:.5,factor:2,fraction:.9}).values[0][1],1.86);
 const sol=E.evaluate('solubility',{pk:10,common:2});near(sol.values[2][1],1e-10,1e-20);
 const titration=E.evaluate('weak-titration',{acid:.1,volume:25,added:12.5,pka:4.5});near(titration.values[0][1],4.5,.002);
 const eq=E.evaluate('weak-titration',{acid:.1,volume:25,added:25,pka:4.5});assert.ok(eq.values[0][1]>7);
 near(E.evaluate('molecular-orbitals',{molecule:3}).values[0][1],2);
 near(E.evaluate('organic-reactions',{carbons:3,moles:2}).values[0][1],10);
});
