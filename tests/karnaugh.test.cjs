const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/karnaugh.js');
function check(n,values){
 const r=K.solve(n,values);
 for(let i=0;i<values.length;i++){
  const output=Number(r.groups.some(g=>g.cells.includes(i)));
  if(values[i]!==2)assert.equal(output,values[i],`mintermine ${i}`);
 }
 for(const g of r.groups){
  assert.equal(Math.log2(g.cells.length)%1,0);
  assert.ok(g.cells.every(i=>values[i]!==0));
  assert.equal(g.cells.length,2**(n-g.literals));
 }
 return r;
}
test('Esempi indipendenti: XOR, quattro angoli, costanti e don’t care',()=>{
 let r=check(2,[0,1,1,0]);assert.equal(r.groups.length,2);assert.equal(r.literals,4);
 const four=K.initial(4);r=check(4,four.values);assert.equal(r.expression,'¬B·¬D');assert.deepEqual(r.groups[0].cells,[0,2,8,10]);
 r=check(3,K.initial(3,K.examples.dc).values);assert.equal(r.expression,'C');assert.equal(r.literals,1);
 assert.equal(check(4,Array(16).fill(1)).expression,'1');
 assert.equal(check(4,Array(16).fill(0)).expression,'0');
 assert.equal(check(4,Array(16).fill(2)).expression,'0');
});
test('Tutte le funzioni fino a tre variabili e campioni a quattro preservano la verità',()=>{
 for(const n of [2,3])for(let mask=0;mask<2**(2**n);mask++)check(n,Array.from({length:2**n},(_,i)=>(mask>>i)&1));
 let seed=3841;
 for(let sample=0;sample<150;sample++){
  const values=Array.from({length:16},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%3;});
  check(4,values);
 }
});
test('Codice Gray: anche attraverso il bordo cambia un solo bit',()=>{
 for(const n of [1,2]){const codes=K.gray(n);for(let i=0;i<codes.length;i++){const a=parseInt(codes[i],2),b=parseInt(codes[(i+1)%codes.length],2),d=a^b;assert.ok(d>0&&(d&(d-1))===0);}}
 assert.throws(()=>K.solve(5,[]));
});
