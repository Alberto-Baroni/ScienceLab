const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const P=require('../src/physics.js');
const near=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
test('Vettori opposti e ortogonali: somma e prodotti',()=>{
 const opposite=P.vector({a:4,b:4,alpha:0,beta:180});near(opposite.r,0);near(opposite.dot,-16);
 const orth=P.vector({a:3,b:4,alpha:0,beta:90});near(orth.r,5);near(orth.dot,0);near(orth.cross,12);
});
test('Lancio: quota nulla alla fine e gittate complementari',()=>{
 const p={v:20,angle:30,g:9.81},launch=P.projectile(p,0),end=P.projectile(p,launch.flight);
 near(end.y,0);near(end.x,launch.range);near(launch.range,P.projectile({...p,angle:60},0).range);
});
test('Attrito statico bilancia la forza; oltre soglia compare accelerazione',()=>{
 const rest=P.forces({m:2,mu:.5,f:5});near(rest.a,0);near(rest.friction,5);
 const sliding=P.forces({m:2,mu:.5,f:15});near(sliding.a,(15-9.81)/2);
});
test('Urti: quantità di moto, energia elastica e corpi uniti',()=>{
 for(const e of [0,.5,1])for(const m of [1,3,5]){
  const p={m,n:2,u:4,w:-2,e},v=P.collision(p);near(m*v.v1+2*v.v2,v.momentum);
  near(v.v2-v.v1,e*(p.u-p.w));assert.ok(v.after<=v.before+1e-9);
  if(e===1)near(v.before,v.after);if(e===0)near(v.v1,v.v2);
 }
});
test('Rotolamento: sfera prima del disco e dell’anello',()=>{
 const base={angle:20,s:6};const sphere=P.rolling({...base,k:.4}),disk=P.rolling({...base,k:.5}),ring=P.rolling({...base,k:1});
 assert.ok(sphere.time<disk.time&&disk.time<ring.time);near(disk.v**2,2*disk.a*base.s);
});
test('Catalogo: 33 laboratori con domande finite anche agli estremi dei cursori',()=>{
 const context={window:{},Physics:P};vm.runInNewContext(fs.readFileSync(require.resolve('../src/catalog.js'),'utf8'),context);
 vm.runInNewContext(fs.readFileSync(require.resolve('../src/extensions.js'),'utf8'),context);vm.runInNewContext(fs.readFileSync(require.resolve('../src/levers.js'),'utf8'),context);vm.runInNewContext(fs.readFileSync(require.resolve('../src/pulleys.js'),'utf8'),context);const labs=context.window.LABS;assert.equal(labs.length,33);assert.equal(new Set(labs.map(l=>l.id)).size,33);
 for(const l of labs)for(const index of [2,3,5]){const p=Object.fromEntries(l.controls.map(c=>[c[0],c[index]]));const q=l.question(p);assert.ok(Number.isFinite(q.answer),l.id);assert.ok(q.tolerance>0);}
});
