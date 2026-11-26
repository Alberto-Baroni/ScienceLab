const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=require('./course-fixture.cjs')(),E=c.CourseEngine;
test('Python: nove laboratori e modelli verificati con valori indipendenti ai limiti',()=>{
 assert.equal(c.PythonCourse.labs.length,9);const stageIds=c.PythonCourse.stages.flatMap(s=>s.ids);assert.equal(new Set(stageIds).size,9);
 for(const [id,,,model]of c.PythonCourse.labs){assert.ok(stageIds.includes(id));assert.ok(c.ScienceCatalogs.byId[id]);assert.ok(c.PythonCourse.details[model].limit);assert.equal(fs.readFileSync(`examples/python/${model}.py`,'utf8'),c.PythonCourse.examples[model].source);}
 for(let a=-10;a<=10;a++)for(let b=1;b<=5;b++){const r=E.evaluate('python-operators',{a,b}).values;assert.equal(r[0][1],Math.floor(a/b));assert.equal(r[2][1],a);assert.ok(r[1][1]>=0&&r[1][1]<b);}
 for(let n=0;n<=100;n++)assert.equal(E.evaluate('python-control',{n}).values[0][1],Array.from({length:n},(_,i)=>i+1).reduce((s,x)=>s+x,0));
 assert.equal(E.evaluate('python-functions',{n:0}).values[0][1],1);assert.equal(E.evaluate('python-functions',{n:10}).values[0][1],3628800);
 assert.deepEqual(Array.from(E.evaluate('python-lists',{n:0,start:-4}).values,x=>x[1]),[0,0,0]);
 assert.deepEqual(Array.from(E.evaluate('python-strings',{repeats:0}).values,x=>x[1]),[0,0,0]);
 assert.deepEqual(Array.from(E.evaluate('python-files',{rows:0}).values,x=>x[1]),[0,0,0]);
 assert.deepEqual(Array.from(E.evaluate('python-oop',{balance:0,deposit:0}).values,x=>x[1]),[0,0,0]);
});
test('Editor: divisione Python distinta da C/C++ e tracce separate per linguaggio',()=>{
 vm.runInContext(fs.readFileSync('src/code-practice.js','utf8'),c);
 assert.equal(c.CodePractice.exerciseFor('division','python').tests[2][2],'-3');assert.equal(c.CodePractice.exerciseFor('division','cpp').tests[2][2],'-2');
 for(const [id]of c.PythonCourse.labs)assert.ok(c.CodePractice.supports(c.ScienceCatalogs.byId[id]));
});
