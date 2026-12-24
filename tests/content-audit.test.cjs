/* Verifiche indipendenti: conservazioni, definizioni e soluzioni note. */
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const c=require('./course-fixture.cjs')(),S=c.ScienceCatalogs,E=c.CourseEngine,P=c.Physics;
vm.runInContext(fs.readFileSync('src/theory-support.js','utf8'),c);
const near=(actual,expected,relative=1e-9,absolute=1e-12)=>assert.ok(Math.abs(actual-expected)<=absolute+relative*Math.max(Math.abs(actual),Math.abs(expected)),`${actual} ≠ ${expected}`);
let seed=20261126;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
const defaults=lab=>Object.fromEntries(lab.controls.map(x=>[x[0],x[5]]));
function configurations(lab){
 const base=defaults(lab),controls=lab.controls;
 const configs=[base,...S[lab.subject||'physics'].cases[lab.id].map(cs=>cs.params)];
 // Tutte le combinazioni degli estremi, oltre a ogni opzione dei selettori.
 for(let mask=0;mask<2**controls.length;mask++)configs.push(Object.fromEntries(controls.map((x,i)=>[x[0],x[(mask>>i)&1?3:2]])));
 for(const x of controls)if(x[7])for(let v=x[2];v<=x[3];v++)configs.push({...base,[x[0]]:v});
 for(let i=0;i<12;i++)configs.push(Object.fromEntries(controls.map(x=>{
  const count=Math.floor((x[3]-x[2])/x[4]+1e-8),v=x[2]+Math.floor(random()*(count+1))*x[4];return [x[0],Math.min(x[3],Number(v.toPrecision(12)))];
 })));
 return configs;
}
test('Audit di tutti i laboratori, 930 casi, selettori e combinazioni degli estremi',t=>{
 let labs=0,cases=0,configs=0,questions=0,states=0;
 for(const subject of ['physics','chemistry','mathematics','computing','biology','finance'])for(const lab of S[subject].labs){
  labs++;const k=S[subject].knowledge[lab.id];assert.ok(k.explain&&k.formulas.length,lab.id);
  for(const f of k.formulas)assert.ok(f.length===4&&f.every(x=>typeof x==='string'),lab.id+': '+f);
  for(const cs of S[subject].cases[lab.id]){cases++;for(const x of lab.controls)assert.ok(cs.params[x[0]]>=x[2]&&cs.params[x[0]]<=x[3],lab.id+': '+x[0]);}
  for(const p of configurations(lab)){
   configs++;
   for(const cs of S[subject].cases[lab.id]){
    questions++;const q=cs.question(p);assert.ok(q.text&&q.hint&&q.explain,lab.id);
    if(q.type==='choice'){assert.ok(q.options.includes(q.answer),lab.id+': risposta assente');assert.equal(new Set(q.options).size,q.options.length,lab.id+': opzioni duplicate');}
    else {assert.ok(Number.isFinite(q.answer),lab.id);assert.ok(Number.isFinite(q.tolerance)&&q.tolerance>0,lab.id);}
   }
   if(lab.science||lab.extended){
    const initial=lab.science?S.state(lab.id,p,0):P.experiment(lab.id,p,0);
    assert.ok(Number.isFinite(initial.duration)&&initial.duration>=0,lab.id+': durata');
    for(const time of [0,initial.duration/2,initial.duration]){
     states++;const state=lab.science?S.state(lab.id,p,time):P.experiment(lab.id,p,time);
     for(const [label,value] of state.metrics)if(typeof value==='number')assert.ok(Number.isFinite(value),lab.id+': '+label);
     for(const [key,value] of Object.entries(state.meta))if(typeof value==='number')assert.ok(Number.isFinite(value),lab.id+': '+key);
    }
   }
  }
 }
 assert.equal(labs,310);assert.equal(cases,930);
 t.diagnostic(`${labs} laboratori; ${cases} casi; ${configs} configurazioni; ${questions} domande; ${states} stati temporali.`);
});
test('30 esercizi aggiuntivi: risposte ricalcolate indipendentemente',()=>{
 const expected=[Math.hypot(3,4),(10.3-10.1)/2,2*3**2/2,100/(3+2),(18-6)/4,10*2,30*2/3,2*3/3,1000*10*2,1000*10*.003,.5*4200*10,500-200,1/(1/10-1/30),.6/1.5,5*2,3,20/(4+6),10*(.3-.1)/2,5-2,800/2**3,18/18,2*100/500,23-11,20-2,2,4,2* Math.min(2,3/3),-Math.log10(.001),5-1,100*(1-2*.3)/2];
 const exercises=Object.values(c.StudyPractice).flat(2);assert.equal(exercises.length,expected.length);
 exercises.forEach((x,i)=>near(x[2],expected[i]));
});
test('Fisica: conservazione di quantità di moto, energia e perdita negli urti',()=>{
 for(let i=0;i<250;i++){
  const p={m:1+random()*5,n:1+random()*5,u:random()*6,w:-random()*3,e:random()},r=P.collision(p),reduced=p.m*p.n/(p.m+p.n);
  near(p.m*r.v1+p.n*r.v2,p.m*p.u+p.n*p.w);near(r.v2-r.v1,p.e*(p.u-p.w));
  near(r.before-r.after,.5*reduced*(1-p.e**2)*(p.u-p.w)**2);
  const launch={v:1+random()*30,angle:random()*90,g:1+random()*14,h:random()*20},q=P.projectile(launch,0),end=P.projectile(launch,q.flight);
  near(end.y,0,1e-9,1e-9);near(end.x,q.range);near(launch.v**2+2*launch.g*launch.h,(launch.v*Math.cos(P.rad(launch.angle)))**2+(launch.v*Math.sin(P.rad(launch.angle))-launch.g*q.flight)**2);
 }
});
test('Elettromagnetismo: Ampère per filo/solenoide, moto neutro e forza di Lorentz',()=>{
 const base=defaults(S.byId.magnetismo),mu=c.Science.C.mu;
 near(c.Science.evaluate('magnetismo',{...base,kind:1}).metrics[2][1],mu*base.current);
 near(c.Science.evaluate('magnetismo',{...base,kind:2}).metrics[2][1],mu*base.current*base.turns);
 for(const charge of [-1,0,1])for(const angle of [10,45,90]){
  const p={...defaults(S.byId.lorentz),charge,angle},initial=c.Science.evaluate('lorentz',p),time=charge===0?.25:initial.meta.T*.17,dt=charge===0?1e-5:initial.meta.T*1e-5;
  const at=t=>c.Science.evaluate('lorentz',p,t).meta,m=at(time),left=at(time-dt),right=at(time+dt);
  const vx=(right.x-left.x)/(2*dt),vy=(right.y-left.y)/(2*dt),mass=p.mass*c.Science.C.me,q=charge*c.Science.C.e,B=p.field/1000;
  const ax=(right.x-2*m.x+left.x)/(dt*dt),ay=(right.y-2*m.y+left.y)/(dt*dt);
  near(mass*ax,q*vy*B,2e-5,1e-30);near(mass*ay,-q*vx*B,2e-5,1e-30);
  near(Math.hypot(vx,vy,m.vz),p.speed*1e5,1e-7);
  if(charge===0){near(m.x,m.vp*time);near(m.y,0);near(m.force,0);}
  if(angle===90){near(m.pitch,0,0,0);near(m.z,0,0,0);}
 }
});
test('Circuiti e campi: derivate numeriche indipendenti',()=>{
 for(const kind of [1,2]){
  const p={kind,capacitance:100,resistance:10000,voltage:10},t=.7,dt=1e-5;
  const at=t=>c.Science.evaluate('rc',p,t).meta;
  near(p.capacitance*1e-6*(at(t+dt).u-at(t-dt).u)/(2*dt),at(t).I,1e-8);
 }
 const p={q1:2,q2:-3,distance:1,x:.2,y:.7},d=1e-5,m=c.Science.evaluate('coulomb',p).meta;
 for(const [coord,field] of [['x','Ex'],['y','Ey']]){
  const potential=delta=>c.Science.evaluate('coulomb',{...p,[coord]:p[coord]+delta}).meta.potential;
  near(-(potential(d)-potential(-d))/(2*d),m[field],1e-8);
 }
});
test('La scena 3D distingue elica, circonferenza e traiettoria rettilinea',()=>{
 for(const [charge,angle] of [[1,90],[-1,90],[1,45],[0,45]]){
  const p={...defaults(S.byId.lorentz),charge,angle},state=c.Science.evaluate('lorentz',p),segments=[];
  const api={sphere(){},rod(a,b){segments.push([a,b]);},arrow(){},cube(){},ring(){},label(){},colors:{grid:'',blue:'',orange:'',teal:''}};
  c.ScienceView.draw3D(S.byId.lorentz,state,p,state.duration/2,api);
  assert.equal(segments.length,120);
  if(angle===90)for(const segment of segments)for(const point of segment)near(point[1],.3,0,1e-15);
  if(charge===0)for(const segment of segments)for(const point of segment){near(point[2],0,0,0);near(point[1]-.3,point[0]);}
  if(charge!==0&&angle===45)assert.ok(segments.at(-1)[1][1]>segments[0][0][1]);
 }
});
test('Chimica: bilanci di massa/carica, equilibrio e stechiometria',()=>{
 for(let i=0;i<120;i++){
  const a=.05+random(),b=.05+random(),r=c.Science.evaluate('c-leggi',{magnesium:a,oxygen:b}).meta;
  near(r.product+r.leftMg+r.leftO,a+b);assert.ok(r.leftMg>=-1e-12&&r.leftO>=-1e-12);
  const p={acid:.05+random()*.15,volume:20+random()*30,added:random()*120,pka:3+random()*3},v=(p.volume+p.added)/1000,total=p.acid*p.volume/1000/v,na=.1*p.added/1000/v,ka=10**(-p.pka),ph=E.evaluate('weak-titration',p).values[0][1],h=10**(-ph);
  near(h+na,total*ka/(ka+h)+1e-14/h,1e-8);
  const amount=1+random()*5,n=1+Math.floor(random()*8),out=E.evaluate('organic-reactions',{carbons:n,moles:amount}).values.map(x=>x[1]);
  near(out[1],n*amount);near(2*out[2],(2*n+2)*amount);near(2*out[0],2*out[1]+out[2]);
 }
});
test('Hess: riscaldamento, ebollizione e vapore rispettano il bilancio energetico',()=>{
 for(const [moles,water] of [[.5,5],[1,2],[4,1]]){
  const r=E.evaluate('hess',{moles,water}),a=r.art,q=r.values[1][1];
  near(r.values[0][1],-q);near(r.values[2][1],a.temp);
  const recovered=a.temp<100?water*4.184*(a.temp-20):water*4.184*80+water*2256*a.vaporFraction+(a.temp>100?water*2.010*(a.temp-100):0);
  near(q,recovered);
 }
 near(E.evaluate('hess',{moles:1,water:2}).values[2][1],100);
});
test('Biologia e dati atomici: conteggi, normalizzazione, immagine intermedia e Lr',()=>{
 for(let parent1=0;parent1<3;parent1++)for(let parent2=0;parent2<3;parent2++)near(E.evaluate('mendel',{parent1,parent2}).values.reduce((s,v)=>s+v[1],0),1);
 const microscope=E.evaluate('microscope',{ocular:10,objective:40,real:20});near(microscope.values[0][1],400);near(microscope.values[1][1],.8);
 assert.ok(E.models.osmosis.formulas[0][3].includes('0,082057'));assert.equal(E.models.evolution.formulas[0][3],'wB=1');
 assert.equal(c.ELEMENTS[102].ElectronConfiguration,'[Rn]5f14 7s2 7p1');
 assert.equal(c.ELEMENTS[36].ItalianName,'Rubidio');assert.equal(c.ELEMENTS[102].ItalianName,'Laurenzio');assert.equal(c.ELEMENTS[116].ItalianName,'Tennesso');
 for(let Z=1;Z<=118;Z++){
  const atom=c.ELEMENTS[Z-1];assert.equal(Number(atom.AtomicNumber),Z);assert.ok(Number(atom.AtomicWeight)>Z);
  const m=S.state('c-configurazioni',{Z}).meta,orbitals=[...m.configuration.matchAll(/(\d)([spdf])(\d+)/g)],keys=orbitals.map(x=>x[1]+x[2]);
  assert.equal(new Set(keys).size,keys.length,atom.Symbol);
  near(orbitals.reduce((s,x)=>s+Number(x[3]),0),Z);
  for(const [,n,type,count]of orbitals){const l='spdf'.indexOf(type);assert.ok(l<Number(n));assert.ok(Number(count)<=2*(2*l+1));}
 }
});
test('Proporzionalità: l’invariante restituito è k per tutte e tre le leggi',()=>{
 for(const kind of [1,2,3])for(const x of [.25,1,3,10])near(c.Science.evaluate('proporzioni',{kind,k:3,x}).meta.ratio,3);
});
test('Gli esempi contestuali usano il caso parametrico corrente, anche da quota non nulla',()=>{
 const p={v:8,angle:0,g:10,h:5},lab=S.byId.proiettile,html=c.TheorySupport.worked(lab,p);
 assert.ok(html.includes('tempo di volo'));assert.ok(html.includes('h₀'));assert.ok(!html.includes('sin(2θ) / g'));
 const measure=S.byId.misure,params={length:10,noise:.5};
 assert.ok(!c.TheorySupport.worked(measure,params).includes('12,4 cm'));
});
test('Finanza: montante come somma indipendente dei singoli versamenti capitalizzati',()=>{
 for(let frequency=0;frequency<4;frequency++)for(const rate of [-5,0,6]){
  const p={capital:1000,rate,years:5,frequency,monthly:100,inflation:2},m=[1,2,4,12][frequency],factor=(1+rate/100/m)**(m/12),N=12*p.years;
  let expected=p.capital*factor**N;for(let month=1;month<=N;month++)expected+=p.monthly*factor**(N-month);
  const r=c.FinanceCourse.compound(p);near(r.balance,expected);near(r.real,expected/1.02**5);near(r.paid,7000);near(r.interest,r.balance-r.paid);
 }
});
