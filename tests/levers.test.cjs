const {test}=require('node:test'),assert=require('node:assert/strict'),P=require('../src/physics.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('Primo genere: equilibrio possibile con vantaggio maggiore, uguale o minore di uno',()=>{
 for(const bp of [.5,1,2]){const p={kind:1,load:100,power:100/bp,powerArm:bp,loadArm:1},s=P.lever(p);near(s.net,0);near(s.gain,bp);near(s.reaction,p.power+p.load);}
});
test('Secondo genere: resistenza intermedia e vantaggio sempre maggiore di uno',()=>{
 const p={load:60,power:196.2,arm:.6,extra:1.2,g:9.81},s=P.experiment('leva-secondo',p,0).meta;near(s.net,0);near(s.gain,3);near(s.requiredPower,196.2);near(s.equilibriumReaction,392.4);
});
test('Terzo genere: potenza intermedia, forza maggiore e reazione verso il basso',()=>{
 const p={load:5,power:147.15,arm:.5,extra:1,g:9.81},s=P.experiment('leva-terzo',p,0).meta;near(s.net,0);near(s.gain,1/3);near(s.requiredPower,147.15);near(s.equilibriumReaction,-98.1);
});
test('Il lavoro ideale resta uguale nonostante il vantaggio in forza',()=>{
 for(const kind of [1,2,3]){const bp=kind===3?.4:1.8,br=kind===3?1.6:.6,s=P.lever({kind,power:100,load:200,powerArm:bp,loadArm:br});const angle=.01;near(s.requiredPower*bp*angle,200*br*angle);}
});
