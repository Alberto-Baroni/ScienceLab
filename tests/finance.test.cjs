const {test}=require('node:test'),assert=require('node:assert/strict'),fixture=require('./course-fixture.cjs');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const base={capital:1000,rate:5,years:2,frequency:0,monthly:0,inflation:0};
test('Interesse composto: risultati indipendenti, versamenti e frequenze',()=>{
 const {compound}=fixture().FinanceCourse;
 const two=compound(base);near(two.balance,1102.5);near(two.simple,1100);near(two.interest,102.5);
 const zero=compound({...base,rate:0,years:5,monthly:100});near(zero.balance,7000);near(zero.interest,0);near(zero.simple,7000);
 const monthly=compound({...base,rate:6,years:1,frequency:3});near(monthly.balance,1000*1.005**12);near(monthly.annualEffective,1.005**12-1);
 const pac=compound({...base,capital:0,years:20,monthly:100});near(pac.balance,40580.44853178062);near(pac.paid,24000);
 const loss=compound({...base,capital:10000,rate:-5,years:3});near(loss.balance,8573.75);
 const real=compound({...base,years:30,inflation:2});near(real.balance,1000*1.05**30);near(real.real,1000*(1.05/1.02)**30);
});
test('Versamenti a fine mese: il primo matura 11 mesi e l’ultimo zero',()=>{
 const {compound}=fixture().FinanceCourse;
 const p={...base,capital:0,monthly:100,years:1,rate:12,frequency:3};
 const independent=Array.from({length:12},(_,k)=>100*1.01**k).reduce((a,b)=>a+b,0);
 near(compound(p).balance,independent);
});
test('Finanza: budget in deficit, prezzi obbligazionari, costi e leva',()=>{
 const c=fixture(),E=c.CourseEngine;
 assert.equal(c.ScienceCatalogs.finance.labs.length,12);assert.equal(c.ScienceCatalogs.finance.caseCount,36);
 near(E.evaluate('fin-budget',{income:2000,fixed:1500,variable:700}).values[0][1],-200);
 near(E.evaluate('fin-loan',{capital:12000,rate:0,years:1,fees:100}).values[0][1],1000);
 near(E.evaluate('fin-bond',{nominal:1000,coupon:5,yield:5,years:10}).values[1][1],1000);
 assert.ok(E.evaluate('fin-bond',{nominal:1000,coupon:5,yield:6,years:10}).values[1][1]<1000);
 near(E.evaluate('fin-funds',{capital:1000,rate:10,fee:1,years:2}).values[1][1],1000*(1.1*.99)**2);
 near(E.evaluate('fin-derivatives',{capital:1000,leverage:5,move:-30}).values[2][1],-500);
 near(E.evaluate('fin-pension',{annual:1200,rate:0,years:30}).values[0][1],36000);
});
