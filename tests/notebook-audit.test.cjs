const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const c=require('./course-fixture.cjs')();
for(const name of ['theory-support','graded-problems','worked-problems','practice-notebook'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c);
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
 'f-composizione':p=>[p.u+p.vx,Math.sqrt((p.u+p.vx)**2+p.vy**2),Math.hypot(p.u*p.t+p.vx*p.t,p.vy*p.t)],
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
const references={...second,...require('./notebook-advanced-formulas.cjs'),
 'f-attrito-statico':({m,a,k})=>[10*m*Math.sin(a*Math.PI/180),10*m*Math.cos(a*Math.PI/180)*k/100,Math.sin(a*Math.PI/180)/Math.cos(a*Math.PI/180)],
 'f-campo-uniforme':({V,d,q,m})=>[V/(d/100),q*1e-6*V/(d/100)/(m/1000),q*V],
 'f-barra':({B,L,v,R})=>[L*v*B,L*v*B/R,B*L*(L*v*B/R)],
 'm-fratte':({a,b})=>[a,b-a,Math.abs((b-a)-a)],
 'm-esponenziali':({b,a,n})=>[Math.log2(n)/Math.log2(b),Math.log2(n)/Math.log2(b)-a,Math.log2(n)/Math.log2(1/b)-a],
 'm-sfera':({R,c,h})=>[Math.abs(h-c),Math.sqrt((R-h+c)*(R+h-c)),Math.PI*(R-h+c)*(R+h-c)],
 'm-lineari':({A,B,r,t})=>[B-A,A+(B-A)/Math.exp(r*t/100),r*(A-B)/100/Math.exp(r*t/100)],
 'f-rampa':({m,a,k})=>[10*m*Math.sin(a*Math.PI/180),10*m*Math.sin((90-a)*Math.PI/180),10*Math.sin(a*Math.PI/180)-k*Math.cos(a*Math.PI/180)/10],
 'f-atwood':({a,b,t})=>[10*(b-a)/(a+b),a*(10+10*(b-a)/(a+b)),10*(b-a)/(a+b)*t*t/2],
 'f-grafici':({u,v,t})=>[(v-u)/t,u+(v-u)/2,u*t+(v-u)*t/2],
 'f-specchi':({R,d})=>[R/2,1/(2/R-1/(R/2+d)),-(R/2)/d],
 'f-potenza':({m,h,t,r})=>[m*10*h,m*10*h/t,m*10*h/(r/100)],
 'm-euclide':({p,q})=>[Math.hypot(p,Math.sqrt(p*q)),Math.hypot(q,Math.sqrt(p*q)),Math.sqrt(q*p)],
 'm-talete':({a,b,c})=>[1/(1+b/a),c/(1+b/a),a*a/(a+b)**2],
 'm-corde':({r,a,d})=>[a/2,Math.sqrt(2*r*r*(1-Math.cos(a*Math.PI/180))),Math.sqrt((r+d)**2-r*r)],
 'm-cramer':({s,t,a,b})=>[b-a,s-(t-a*s)/(b-a),(t-a*s)/(b-a)],
 'm-sistemi-quadratici':({a,b})=>[(2*a)**2+4*b,(2*a-Math.sqrt(4*a*a+4*b))/2,(2*a+Math.sqrt(4*a*a+4*b))/2],
 'm-segno':({a,b,c})=>[c>a?c:a,b,c>a?b-c:b-a],
 'm-biquadratiche':({a,b})=>[Math.sqrt(a),Math.sqrt(b),(-a)*(-b)],
 'f-torricelli':({h,y})=>[Math.sqrt(20*h),Math.sqrt(2*y/10),Math.sqrt(20*h)*Math.sqrt(y/5)],
 'f-fuga':({r})=>[4e14/(r*1e6)**2,Math.sqrt(4e14/(r*1e6))/1000,Math.sqrt(8e14/(r*1e6))/1000],
 'f-clausius':({Q,H,C})=>[-Q/H,Q/C,Q/C-Q/H],
 'm-circonferenza':({a,b})=>[Math.sqrt(a*a+b*b),a-Math.sqrt(a*a+b*b),a+Math.sqrt(a*a+b*b)],
 'm-fuochi':({a,b})=>[Math.sqrt((a-b)*(a+b)),Math.sqrt(1-(b/a)**2),Math.sqrt(a*a+b*b)],
 'm-logaritmi':({a,b,n})=>[a+Math.pow(b,n),a+1/Math.pow(b,n),Math.pow(b,n)],
 'm-induzione':({n})=>[n*(1+2*n-1)/2,(n+1)**2-n**2,n*n+2*n+1],
 'f-battimenti':({a,b,t})=>[(b+a)/2,Math.abs(b-a),Math.abs(t*a-t*b)],
 'f-condensatori':({a,b,V})=>[a+b,1/(1/a+1/b),V/(1/a+1/b)],
 'f-joule':({L,A,V,t})=>[L/(50*A),50*A*V/L,50*A*V*V*t/L],
 'f-fili':({a,b,d,L})=>[2e-7*a/(d/100)*1e6,2e-7*a*b/(d/100)*1e6,2e-7*a*b*L/(d/100)*1e6],
 'm-triangoli':({a,b,g})=>[Math.hypot(a-b*Math.cos(g*Math.PI/180),b*Math.sin(g*Math.PI/180)),a*b*Math.sin(g*Math.PI/180)/2,Math.hypot(a-b*Math.cos(g*Math.PI/180),b*Math.sin(g*Math.PI/180))/Math.sin(g*Math.PI/180)],
 'm-goniometriche':({k})=>[90-Math.acos(k/10)*180/Math.PI,90+Math.acos(k/10)*180/Math.PI,2*Math.acos(k/10)*180/Math.PI],
 'm-regressione':({a,b,c})=>[(c-a)/2,(a+b+c)/3,(c-a)*Math.sqrt(1.5)/Math.hypot(a-b,b-c,c-a)],
 'm-demoivre':({r,a,n})=>[Math.pow(r,n),Math.exp(Math.log(r)/n),a/n],
 'f-somma-relativistica':({a,b})=>[a/10+b/10,1+a/10*b/10,(a/10+b/10)/(1+a*b/100)],
 'f-spostamento':({C,V,t})=>[V*C,V/t*C,V*C*1e-6/8.854e-12],
 'f-legame':({d,A})=>[d*.001,d/1000*931.5,d/1000*931.5/A],
 'm-notevoli':({a,b})=>[a,b,a/b],
 'm-lagrange':({a,b})=>[(b-a)*(b+a),(b*b-a*a)/(b-a),(b*b-a*a)/(2*(b-a))],
 'm-catena':({a,b,x})=>[a*a*x**3+2*a*b*x*x+b*b*x,2*a*a*x+2*a*b,3*a*a*x*x+4*a*b*x+b*b],
 'm-volumi':({k,h})=>[k*h,Math.PI*(k*h)**2,Math.PI*(k*h)**2*h/3],
 'm-impropri':({p,R})=>[1/(p-1)-1/((p-1)*R**(p-1)),1/(p-1),1/((p-1)*R**(p-1))],
};
// I casi numerici della biblioteca devono essere verificati proprio ai dati pubblicati.
function matches(actual, expected, id, index) {
 if(typeof expected!=='number') return actual===expected;
 const absolute=id==='m-normale'&&index===1?1e-7:
   ['m-newton','mathematics-15','mathematics-18','mathematics-24','mathematics-25','interferenza','diffrazione'].includes(id)?1e-13:1e-30;
 return Math.abs(actual-expected)<=absolute+1e-9*Math.abs(expected);
}
test('Le serie graduate hanno tracce distinte, dati validi e calcoli coerenti con i formulari',()=>{
 const fixture=require('./course-fixture.cjs')();
 let checks=0;
 for(const [id] of fixture.CurriculumUnits.problems){
  const model=fixture.CourseEngine.models[id];
  const solve=model.solve;
  model.solve=params=>{
   for(const [key,,min,max] of model.controls){
    assert.ok(params[key]>=min && params[key]<=max,id+' '+key);
   }
   const result=solve(params);
   references[id](params).forEach((value,i)=>{
    assert.ok(matches(result.values[i][1],value,id,i),id+' '+i);
    checks++;
   });
   return result;
  };
 }
 vm.runInContext(fs.readFileSync('src/graded-problems.js','utf8'),fixture);
 assert.equal(checks,42*3*3);
 assert.equal(new Set(c.WorkedProblems.map(row=>row[1])).size,c.WorkedProblems.length);
 for(const row of fixture.GradedProblems){
  assert.ok(row.slice(1,6).every(field=>field.trim()&&!/undefined|NaN|Infinity/.test(field)),row[0]);
 }
});

test('Le 42 unità mostrano risultati riutilizzabili nei quiz anche agli estremi combinati',()=>{
 const problems=c.CurriculumUnits.problems;
 assert.equal(problems.length,42);
 for(const [id,prompt,data,method,solution,check] of problems){
  const model=c.CourseEngine.models[id];
  const defaults=Object.fromEntries(model.controls.map(control=>[control[0],control[5]]));
  const cases=c.ScienceCatalogs[c.ScienceCatalogs.byId[id].subject].cases[id];
  const samples=[defaults,...cases.map(item=>item.params)];
  for(let mask=0;mask<2**model.controls.length;mask++){
   samples.push(Object.fromEntries(model.controls.map((control,i)=>
    [control[0],control[mask & (1<<i) ? 3 : 2]])));
  }
  assert.ok([prompt,data,method,solution,check].every(text=>text.trim()),id);
  for(const p of samples){
   const expected=references[id](p);
   const {values,work}=model.solve(p);
   cases.forEach((scenario,i)=>{
    const q=scenario.question(p);
    const label=id+' '+i+' '+JSON.stringify(p);
    assert.ok(matches(values[i][1],expected[i],id,i),label);
    assert.ok(!Object.is(q.answer,-0),label);
    assert.ok(q.text.includes(model.limits),label);
    const printed=c.CurriculumUnits.format(q.answer);
    assert.ok(Math.abs(Number(printed.replace(',','.'))-q.answer)<=q.tolerance,label);
    assert.ok(work[i].includes(model.formulas[i][0]+' → ') && work[i].includes(printed),label);
    if(p===defaults) assert.ok(solution.includes(work[i]),label);
   });
  }
 }
});

test('Soluzioni escluse, soglie fisiche e cancellazioni esatte',()=>{
 const solve=(id,p)=>c.CourseEngine.models[id].solve(p);
 assert.equal(solve('m-esponenziali',{a:3,b:3,n:27}).values[1][1],0);
 assert.equal(solve('m-esponenziali',{a:-2,b:3,n:9}).values[2][1],0);
 assert.match(solve('m-fratte',{a:3,b:6}).work[2],/Nessuna soluzione/);
 assert.match(solve('m-segno',{a:-1,b:1,c:1}).work[2],/unica soluzione/);
 assert.match(solve('m-cramer',{s:2,t:5,a:2,b:5}).work[2],/non è utilizzabile/);
 assert.match(solve('m-goniometriche',{k:10}).work[2],/solo 90°/);
 assert.match(solve('f-attrito-statico',{m:5,a:45,k:100}).work[2],/limite di aderenza/);
 assert.match(solve('f-clausius',{Q:100,H:400,C:400}).work[2],/limite reversibile/i);
 assert.equal(solve('f-rampa',{m:5,a:90,k:50}).values[1][1],0);
 assert.equal(solve('m-sfera',{R:5,c:5,h:0}).values[2][1],0);
 assert.equal(solve('f-somma-relativistica',{a:-9,b:10}).values[2][1],1);
});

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
 assert.equal(total,1216);
});
