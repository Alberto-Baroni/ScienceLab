const {test}=require('node:test'),assert=require('node:assert/strict'),P=require('../src/physics.js'),fs=require('node:fs'),vm=require('node:vm');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('Carrucola fissa, mobile e paranco: forza, spostamento e lavoro',()=>{
 for(const n of [1,2,3,4,6,8]){const s=P.pulley({mass:40,segments:n,lift:.8,pull:40*9.81/n,g:9.81});near(s.requiredPull,392.4/n);near(s.ropeTravel,n*.8);near(s.requiredPull*s.ropeTravel,392.4*.8);near(s.net,0);}
});
test('Vengono contati i tratti portanti, con n intero positivo',()=>{
 for(const n of [0,-1,2.5])assert.throws(()=>P.pulley({mass:10,segments:n,lift:1,pull:20,g:9.81}),RangeError);
 near(P.experiment('carrucola-fissa',{mass:20,lift:.5,pull:196.2,g:9.81},0).meta.gain,1);
 near(P.experiment('carrucola-mobile',{mass:20,lift:.5,pull:98.1,g:9.81},0).meta.gain,2);
});
test('Mappa quinquennale: riferimenti validi e copertura onesta',()=>{
 const c={window:{},Physics:P};for(const name of ['catalog','extensions','levers','pulleys','knowledge','curriculum'])vm.runInNewContext(fs.readFileSync(require.resolve('../src/'+name+'.js'),'utf8'),c);
 const {LABS,Curriculum}=c.window;assert.equal(Curriculum.years.length,5);assert.equal(Curriculum.years[0].units.length,5);
 for(const y of Curriculum.years)for(const u of y.units){for(const id of [...u.labs,...u.theory])assert.ok(LABS.some(l=>l.id===id),id);if(Curriculum.state(u)==='planned')assert.equal(u.labs.length,0);}
 for(const y of Curriculum.years.filter(y=>y.year>=4))assert.equal(Curriculum.available(y).length,0);
 for(const l of LABS)assert.ok(l.years.length>0,l.id);
 const statics=Curriculum.years[0].units.find(u=>u.id==='statica');for(const id of ['leva','leva-secondo','leva-terzo','carrucola-fissa','carrucola-mobile','paranco'])assert.ok(statics.labs.includes(id));
});
