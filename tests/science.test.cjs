const {test}=require('node:test'),assert=require('node:assert/strict'),load=require('./science-fixture.cjs');
const c=load(),S=c.ScienceCatalogs,E=c.Science.evaluate,C=c.Science.C;
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<=eps*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const params=id=>Object.fromEntries(S.byId[id].controls.map(v=>[v[0],v[5]]));
test('106 laboratori, 318 casi e programmi completi senza rimandi mancanti',()=>{
 assert.equal(S.physics.labs.length,71);assert.equal(S.chemistry.labs.length,35);let count=0;
 for(const subject of [S.physics,S.chemistry]){assert.equal(subject.years.length,5);for(const y of subject.years)for(const u of y.units){assert.ok(u.labs.length,JSON.stringify(u));for(const id of u.labs)assert.ok(S.byId[id],id);assert.equal(u.missing.length,0);}
 for(const lab of subject.labs){assert.ok(lab.years.length,lab.id);assert.ok(subject.knowledge[lab.id].formulas.length>=3,lab.id);for(const scenario of subject.cases[lab.id]){count++;for(const v of lab.controls)assert.ok(scenario.params[v[0]]>=v[2]&&scenario.params[v[0]]<=v[3],lab.id+v[0]);const q=scenario.question(scenario.params);if(q.type==='choice')assert.ok(q.options.includes(q.answer),lab.id+': '+q.answer);else assert.ok(Number.isFinite(q.answer),lab.id);}}
 }assert.equal(count,318);
});
test('Tutti i nuovi modelli hanno misure finite ai tre livelli e ai limiti dei controlli',()=>{
 for(const lab of Object.values(S.byId).filter(l=>l.science)){const d=params(lab.id),variants=[d,...S[lab.subject].cases[lab.id].map(q=>q.params),...[2,3].map(i=>Object.fromEntries(lab.controls.map(v=>[v[0],v[i]])))];for(const v of lab.controls)for(const i of [2,3])variants.push({...d,[v[0]]:v[i]});
 for(const p of variants){const initial=S.state(lab.id,p,0);assert.ok(Number.isFinite(initial.duration)&&initial.duration>0,lab.id);for(const t of [0,initial.duration/2,initial.duration]){const state=S.state(lab.id,p,t);assert.equal(state.metrics.length,3,lab.id);for(const [key,value]of state.metrics)assert.ok(typeof value==='string'||Number.isFinite(value),lab.id+': '+key);for(const [key,value]of Object.entries(state.meta))if(typeof value==='number')assert.ok(Number.isFinite(value),lab.id+': '+key);for(const xy of state.curve||[])assert.ok(Number.isFinite(xy.x)&&Number.isFinite(xy.y),lab.id);}}
 }
});
test('Ottica: Snell, riflessione totale, immagine reale/virtuale e piano focale',()=>{
 const p={n1:1,n2:1.5,angle:30};near(Math.sin(E('rifrazione',p).meta.angle*Math.PI/180),1/3);assert.equal(E('rifrazione',{n1:1.5,n2:1,angle:60}).meta.total,1);
 near(E('lenti',{kind:1,focal:10,distance:30,height:2}).meta.q,15);near(E('lenti',{kind:2,focal:10,distance:30,height:2}).meta.q,-7.5);assert.equal(E('lenti',{kind:1,focal:10,distance:10,height:2}).meta.infinite,1);
});
test('Meccanica e termodinamica: conservazione e primo principio',()=>{
 const p={mass:2,speed:6,angle:35},m=E('urti-obliqui',p).meta;near(m.v1x+m.v2x,6);near(m.v1y+m.v2y,0);near(m.v1**2+m.v2**2,36);
 const op=params('orbite'),o=E('orbite',op,0),half=E('orbite',op,o.duration/2);near(o.meta.r,op.axis*1e6*(1-op.ecc));near(half.meta.r,op.axis*1e6*(1+op.ecc));
 for(let kind=1;kind<=4;kind++){const m=E('termodinamica',{moles:1,temp:300,volume:20,factor:2,kind}).meta;near(m.Q-m.W,m.dU);if(kind===4)near(m.Q,0);if(kind===3)near(m.dU,0);}
});
test('Circuiti, Faraday e relatività verificati con valori indipendenti',()=>{
 near(E('circuiti',{kind:2,r1:100,r2:100,r3:100,voltage:12}).meta.I,.36);
 const p={kind:1,capacitance:100,resistance:10000,voltage:10};near(E('rc',p,1).meta.u,10*(1-Math.exp(-1)));
 const ip={turns:10,area:.1,field:.2,frequency:2},tm=.08,dt=1e-6;near(E('induzione',ip,tm).meta.emf,-(E('induzione',ip,tm+dt).meta.flux-E('induzione',ip,tm-dt).meta.flux)/(2*dt),1e-6);
 near(E('relativita',{beta:.6,properTime:4,length:10,mass:1}).meta.gamma,1.25);near(E('nucleare',{initial:100,halfLife:5,defect:.1,nucleons:10},5).meta.remaining,50);
});
test('Moli e reazioni: conteggio, conservazione e coefficienti primitivi',()=>{
 near(E('c-mole',{compound:1,mass:18.015}).meta.N,C.NA);
 const p={magnesium:24.305,oxygen:10},m=E('c-leggi',p).meta;near(m.product+m.leftMg+m.leftO,34.305);near(m.leftO,0);
 for(let reaction=1;reaction<=4;reaction++){const [a,b,d,e]=c.Science.reactions[reaction-1].balance;near(E('c-bilanciamento',{reaction,a,b,c:d,d:e}).meta.score,0);assert.ok(E('c-bilanciamento',{reaction,a:2*a,b:2*b,c:2*d,d:2*e}).meta.score>0);}
 const st=E('c-stechiometria',{nitrogen:2,hydrogen:3,yield:80}).meta;near(st.actual,1.6);near(st.remainingN,1);near(st.remainingH,0);
});
test('pH: autoprotolisi, acido debole, tampone e titolazione',()=>{
 near(c.Science.acidPH(0),7);near(c.Science.acidPH(.01),2);near(c.Science.acidPH(-.01),12);
 const m=E('c-ph',{kind:3,exponent:-2}).meta;near(m.h-.01*1.8e-5/(1.8e-5+m.h)-1e-14/m.h,0,1e-12);near(m.h*m.oh,1e-14,1e-20);
 near(E('c-tampone',{acid:.1,base:.1,add:0}).meta.ph,4.76);near(E('c-titolazione',{acidC:.1,acidV:25,baseC:.1,added:25}).meta.ph,7);
});
test('Elettrochimica e condensazione biomolecolare',()=>{
 near(E('c-redox',{sample:1,temp:298.15,zinc:.1,copper:.1}).meta.E,1.10);near(E('c-elettrolisi',{current:1,minutes:60,yield:100}).meta.mass,63.546*3600/(2*C.F));
 near(E('c-carboidrati',{units:2}).meta.molar,342.297);near(E('c-proteine',{units:2,kind:1,temp:20}).meta.molar,132.119);
});
test('118 elementi, configurazioni non abbreviate e geometrie compatibili',()=>{
 assert.equal(c.ELEMENTS.length,118);for(let Z=1;Z<=118;Z++){const m=S.state('c-configurazioni',{Z}).meta;assert.ok(m.shell>=1&&m.outer>0,`${Z}: ${JSON.stringify(m)}`);const total=[...m.configuration.matchAll(/\d[spdf](\d+)/g)].reduce((n,r)=>n+Number(r[1]),0);assert.equal(total,Z,Z+': '+m.configuration);}
 const [N,A,B]=c.MoleculeShapes.pyramidal.atoms,v=a=>a.slice(1).map((x,i)=>x-N[i+1]),a=v(A),b=v(B),angle=Math.acos(a.reduce((s,x,i)=>s+x*b[i],0)/Math.hypot(...a)/Math.hypot(...b))*180/Math.PI;assert.ok(Math.abs(angle-107)<1,angle);
});
