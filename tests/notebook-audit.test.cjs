const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const c=require('./course-fixture.cjs')();
for(const name of ['theory-support','worked-problems','practice-notebook'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c);
// Relazioni di controllo indipendenti dalle funzioni che generano le domande.
const second={
 rettilineo:p=>[p.v+4*p.a,4*p.v+16*p.a,p.v+3*p.a],
 proiettile:p=>{const vy=p.v*Math.sin(p.angle*Math.PI/180),vx=p.v*Math.cos(p.angle*Math.PI/180),t=(vy+Math.sqrt(vy**2+2*p.g*p.h))/p.g;return [t,vx*t,Math.hypot(vx,vy-p.g*t/4)];},
 circolare:p=>[p.r*p.omega,p.r*(p.omega+4*p.alpha)**2,p.r*Math.hypot((p.omega+4*p.alpha)**2,p.alpha)],
 armonico:p=>[2*Math.PI*Math.sqrt(p.m/p.k),p.amp*Math.sqrt(p.k/p.m),3*p.k*p.amp**2/8],
 incontro:p=>[p.d/(p.va+p.vb),p.d*p.va/(p.va+p.vb),(p.d+2*p.vb)/(p.va+p.vb)],
 inseguimento:p=>{const d=p.va*p.delay,t=d/(p.vb-p.va);return [d,t,p.vb*t];},
 frenata:p=>{const v=p.kmh/3.6;return [v,v*p.reaction+v*v/(2*p.decel),v*p.reaction+v*v/p.decel];},
 caduta:p=>{const v=Math.sqrt(p.vdown**2+2*p.g*p.h);return [2*p.h/(v+p.vdown),v,Math.sqrt(p.vdown**2+p.g*p.h)];},
 verticale:p=>[p.vup/p.g,p.h+p.vup**2/(2*p.g),(p.vup+Math.sqrt(p.vup**2+2*p.g*p.h))/p.g],
 viaggio:p=>{const a=p.vmax/p.acc,b=p.vmax/p.brake,d=p.vmax*((a+b)/2+p.cruise);return [a,d,d/(a+p.cruise+b)];},
 pozzo:p=>{const t=Math.sqrt(2*p.h/p.g),s=p.h/p.sound;return [t,t+s,p.g*s*(t+s/2)];},
 newton:p=>{const f=Math.max(0,p.f-p.mu*p.m*9.81);return [f,f/p.m,p.m*(2+9.81*p.mu)];},
 razzo:p=>{const a=p.thrust/p.mass-p.g,v=Math.max(0,a)*p.burn,h=v*p.burn/2;return [a,h,h+v*v/(2*p.g)];},
 energia:p=>{const v=Math.sqrt(19.62*p.h);return [p.m*9.81*p.h,v,p.m*9.81*v/2];},
 temperatura:p=>{const d=p.length*p.alpha*(p.temp-20)/1e6;return [273.15+p.temp,d*1000,p.length+d];},
 calorimetria:p=>{const m=p.m1+p.m2,t=p.t1+(p.t2-p.t1)*p.m2/m;return [m,t,4186*p.m1*p.m2*(p.t2-p.t1)/m];},
 passaggi:p=>{let q=1000*p.energy/p.mass,t=-20;for(const [energy,rise] of [[42000,20],[334000,0],[418600,100],[2256000,0]]){const used=Math.min(q,energy);t+=rise*used/energy;q-=used;}return [1000*p.energy,334000*p.mass,t+q/2010];},
 gas:p=>[p.temp*(p.kind===1?1:p.factor),p.volume*(p.kind===3?1:p.factor),p.pressure*p.volume/(8.314462618*p.temp)],
 rifrazione:p=>{const sin=p.n1*Math.sin(p.angle*Math.PI/180)/p.n2;return [299792458/p.n2,sin>1?'No: riflessione totale':'Sì',sin>1?'Riflessione totale':Math.asin(sin)*180/Math.PI];},
 lenti:p=>{const f=p.focal*([1,3].includes(p.kind)?1:-1),q=f*p.distance/(p.distance-f);return [f>0?'Positivo':'Negativo',p.distance===f?'All’infinito':q,p.distance===f?'Paralleli':-p.height*q/p.distance];},
 'f-pendolo':p=>[2*Math.PI*Math.sqrt(p.length/p.g),Math.sqrt(p.g/p.length),2*p.length*Math.sin(p.angle*Math.PI/360)**2],
 'f-conduzione':p=>{const r=p.thickness/(p.k*p.area);return [p.dt/r,r,60*p.dt/r];},
 'mathematics-7':p=>{const x=(p.q2-p.q1)/(p.m1-p.m2);return [x,p.m2*x+p.q2,p.m1-p.m2];},
 'mathematics-8':p=>[Math.sqrt(p.k**2*p.n),Math.sqrt(p.n)/p.n,p.k**2*p.n],
 'mathematics-9':p=>[p.a**2*(p.r2-p.r1)**2,(p.r2+p.r1)/2,-p.a*(p.r2-p.r1)**2/4],
 'mathematics-10':p=>[(p.x-p.zero)/(p.x-p.pole),Math.abs(p.zero-p.pole),Math.abs(p.x-p.zero)],
 'mathematics-11':p=>[2*Math.PI*p.r,Math.PI*p.r**2,Math.PI*p.r**2*p.k**2],
 'mathematics-12':p=>{const n=p.red+p.blue;return [p.red/n,p.red*(p.red-1)/(n*(n-1)),p.red/(n-1)];},
 'm-ruffini':p=>[p.a**3+p.b*p.a**2+p.cc*p.a+p.d,p.b+p.a,p.cc+p.a*p.b+p.a**2],
 'm-statistica':p=>{const a=Object.values(p).sort((a,b)=>a-b),m=a.reduce((s,n)=>s+n)/4;return [m,(a[1]+a[2])/2,Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/4)];}
};
const references={...second,...require('./notebook-advanced-formulas.cjs')};
// I casi numerici della biblioteca devono essere verificati proprio ai dati pubblicati.
function matches(actual, expected, id, index) {
 if(typeof expected!=='number') return actual===expected;
 const absolute=id==='m-normale'&&index===1?1e-7:
   ['m-newton','mathematics-15','mathematics-18','mathematics-24','mathematics-25','interferenza','diffrazione'].includes(id)?1e-13:1e-30;
 return Math.abs(actual-expected)<=absolute+1e-9*Math.abs(expected);
}
test('Dalla seconda alla quinta: ricalcolo indipendente dei tre obiettivi su configurazioni iniziali, estremi e casi singolari',()=>{
 const failures=new Set();
 for(const [id,oracle] of Object.entries(references)){
  const l=c.ScienceCatalogs.byId[id],cases=c.ScienceCatalogs[l.subject||'physics'].cases[id];
  for(const s of cases){
   const base=s.params,inputs=[base,...l.controls.flatMap(control=>[control[2],control[3]].map(v=>({...base,[control[0]]:v})))];
   if(id==='lenti')inputs.push({...base,kind:1,distance:base.focal});
   if(id==='passaggi')for(const q of [42,376,794.6])inputs.push({...base,energy:q*base.mass});
   for(const p of inputs)oracle(p).forEach((value,i)=>{
     const actual=cases[i].question(p).answer;
     const match=matches(actual,value,id,i);
     if(!match && ![...failures].some(s=>s.startsWith(id+' '+i+' ')))failures.add(id+' '+i+' '+actual+' ≠ '+value+' '+JSON.stringify(p));
   });
  }
 }
 assert.deepEqual([...failures],[]);
});
test('Quaderni dalla seconda alla quinta: tutte le risposte e i procedimenti pubblicati',()=>{
 let total=0;
 for(const subject of ['physics','mathematics']){
  const catalog=c.ScienceCatalogs[subject],seen=new Set();
  for(const year of catalog.years.slice(1))for(const id of year.units.flatMap(u=>u.labs)){
   if(seen.has(id))continue;seen.add(id);
   assert.ok(references[id],id);
   assert.ok(c.WorkedProblems.some(([ids])=>ids.split(' ').includes(id)), 'Problema svolto mancante: '+id);
   const original=catalog.cases[id];
   catalog.cases[id]=original.map((s,i)=>({...s,question(p){
     const q=s.question(p),expected=references[id](p)[i];
     assert.ok(matches(q.answer,expected,id,i),id+': '+q.answer+' ≠ '+expected);
     return q;
   }}));
   try{c.PracticeNotebook.render(c.ScienceCatalogs.byId[id],true,(q,steps)=>{
    assert.ok(steps.length>=2&&steps.every(x=>typeof x==='string'&&x.trim()&&!/undefined|NaN|Infinity/.test(x)),id);
    if(typeof q.answer==='number'){assert.ok(Number.isFinite(q.answer),id);if(q.answer!==0)assert.ok(q.tolerance<Math.abs(q.answer),id);}
    else assert.ok(q.options.includes(q.answer),id);
    total++;
   });}finally{catalog.cases[id]=original;}
  }
 }
 assert.equal(total,868);
});
