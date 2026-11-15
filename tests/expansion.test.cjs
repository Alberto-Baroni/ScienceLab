const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),P=require('../src/physics.js');
function catalog(){const c={window:{},Physics:P};for(const file of ['catalog','extensions','levers','pulleys','knowledge'])vm.runInNewContext(fs.readFileSync(require.resolve('../src/'+file+'.js'),'utf8'),c);return c.window;}
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} ≠ ${b}`);
test('Incontro e inseguimento chiudono il distacco nel tempo previsto',()=>{
 for(const id of ['incontro','inseguimento']){const p=id==='incontro'?{d:360,va:8,vb:10}:{va:8,vb:20,delay:10};const start=P.experiment(id,p,0),end=P.experiment(id,p,start.duration);near(end.points[0].x,end.points[1].x);if(id==='inseguimento')near(start.meta.chase,80/12);}
});
test('Frenata separa reazione e arresta senza inversione',()=>{
 const p={kmh:72,reaction:1,decel:10},s=P.experiment('frenata',p,0);near(s.meta.reaction,20);near(s.meta.brake,20);near(s.meta.stop,40);const end=P.experiment('frenata',p,100);near(end.points[0].x,40);near(end.points[0].v,0);
});
test('Moto a tratti è continuo nei raccordi e termina da fermo',()=>{
 const p={vmax:10,acc:1,cruise:10,brake:1},s=P.experiment('viaggio',p,0);near(s.meta.total,200);near(s.duration,30);
 for(const t of [10,20]){const left=P.experiment('viaggio',p,t-1e-8),right=P.experiment('viaggio',p,t+1e-8);near(left.points[0].x,right.points[0].x,1e-5);near(left.points[0].v,right.points[0].v,1e-5);}near(P.experiment('viaggio',p,30).points[0].v,0);
});
test('Caduta, lancio da quota e propagazione del suono',()=>{
 const p={h:19.62,vdown:0,g:9.81};near(P.experiment('caduta',p,0).duration,2);near(P.experiment('caduta',p,2).points[0].y,0);
 const launch=P.projectile({h:19.62,v:10,angle:0,g:9.81},0);near(launch.flight,2);near(launch.range,20);
 const well=P.experiment('pozzo',{h:19.62,sound:340,g:9.81},0);near(well.duration,2+19.62/340);
});
test('Razzo: decollo, continuità allo spegnimento e apogeo',()=>{
 const p={mass:80,thrust:1450,burn:4,g:9.81},s=P.experiment('razzo',p,0);near(P.experiment('razzo',p,s.meta.apex).points[0].v,0);near(P.experiment('razzo',p,s.meta.apex).points[0].y,s.meta.max);near(P.experiment('razzo',p,s.duration).points[0].y,0,1e-6);
 const left=P.experiment('razzo',p,4-1e-8),right=P.experiment('razzo',p,4+1e-8);near(left.points[0].y,right.points[0].y,1e-5);
 const rest=P.experiment('razzo',{...p,thrust:500},2);near(rest.points[0].y,0);near(rest.meta.max,0);
});
test('Pressione, Stevino e manometro usano le corrette conversioni',()=>{
 near(P.experiment('pressione',{force:500,area:100},0).meta.pressure,50000);
 const s=P.experiment('stevino',{rho:1000,g:9.81,depth:10,p0:101.3},0);near(s.meta.gauge,98100);near(s.meta.absolute,199400);
 near(P.experiment('manometro',{rho:1000,g:9.81,dh:20,p0:101.3},0).meta.delta,1962);
});
test('Pascal conserva volume e lavoro',()=>{
 const p={f1:200,a1:10,a2:100,stroke:10},s=P.experiment('pascal',p,0);near(s.meta.f2,2000);near(s.meta.s2,1);near(s.meta.work,s.meta.f2*s.meta.s2/100);
});
test('Nave: Archimede, acqua più densa e sovraccarico',()=>{
 const p={mass:10000,cargo:20000,rho:1000,length:12,width:4,height:2,g:9.81},s=P.experiment('nave',p,0);near(s.meta.draft,.625);near(s.meta.buoyancy,s.meta.weight);
 assert.ok(P.experiment('nave',{...p,rho:1030},0).meta.draft<s.meta.draft);
 const sunk=P.experiment('nave',{...p,cargo:150000},0);assert.ok(sunk.meta.buoyancy<sunk.meta.weight);assert.ok(sunk.meta.freeboard<0);
});
test('Navigazione: la rotta compensata annulla la deriva',()=>{
 const p={boat:8,current:2,angle:90,width:80},s=P.experiment('navigazione',p,0);near(s.duration,10);near(s.meta.drift,20);near(P.experiment('navigazione',{...p,angle:s.meta.heading},0).meta.drift,0);
});
test('99 casi coerenti, formule complete e valori finiti anche agli estremi',()=>{
 const {LABS,ScenarioBank,KNOWLEDGE,GAMES}=catalog();assert.equal(LABS.length,33);assert.equal(ScenarioBank.count,99);assert.equal(Object.keys(GAMES).length,11);
 for(const l of LABS){assert.ok(KNOWLEDGE[l.id]?.formulas.length>=3,l.id);for(const scenario of ScenarioBank.cases[l.id]||[]){for(const c of l.controls)assert.ok(scenario.params[c[0]]>=c[2]&&scenario.params[c[0]]<=c[3],l.id+':'+c[0]);for(const p of [scenario.params,...[2,3].map(index=>Object.fromEntries(l.controls.map(c=>[c[0],c[index]])))])assert.ok(Number.isFinite(scenario.question(p).answer),l.id);}
  if(l.extended)for(const index of [2,3,5]){const p=Object.fromEntries(l.controls.map(c=>[c[0],c[index]])),initial=P.experiment(l.id,p,0);for(const t of [0,initial.duration/2,initial.duration,initial.duration+1]){const s=P.experiment(l.id,p,t);for(const m of s.metrics)assert.ok(Number.isFinite(m[1]),l.id);for(const q of s.points)for(const key of ['x','y','v'])assert.ok(Number.isFinite(q[key]),l.id);}}
 }
});
