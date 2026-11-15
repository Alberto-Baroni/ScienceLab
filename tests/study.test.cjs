const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function fixture(){const c=require('./science-fixture.cjs')();c.document={addEventListener(){}};for(const f of ['study-data','study-practice','study'])vm.runInContext(fs.readFileSync(`src/${f}.js`,'utf8'),c);return c;}
test('Tre nuove materie: cinque anni, contenuti, soluzioni e quiz coerenti',()=>{
 const c=fixture();let total=0;
 for(const s of Object.values(c.Study.subjects)){
  for(let year=1;year<=5;year++)assert.ok(s.lessons.some(l=>l.year===year),s.id+' '+year);
  for(const l of s.lessons){total++;assert.ok(l.theory.length>60);assert.ok(l.method.length>=3);assert.ok(l.steps.length>=3);assert.ok(l.schema.includes(' > '));assert.equal(l.quiz.options.length,3);assert.equal(new Set(l.quiz.options).size,3);assert.ok(l.quiz.options.includes(l.quiz.answer));assert.ok(l.task);}
 }assert.equal(total,67);
});
test('Tutti i laboratori esistenti hanno schemi, esempi e quiz validi',()=>{
 const c=fixture();let total=0;
 for(const s of [c.ScienceCatalogs.physics,c.ScienceCatalogs.chemistry])for(const lab of s.labs){
  const html=c.Study.enrich(lab);assert.ok(html.includes('Mappa del ragionamento'),lab.id);assert.ok(html.includes('Dal modello alla domanda'),lab.id);assert.equal((html.match(/data-study-quiz=/g)||[]).length,6,lab.id);assert.ok(!/undefined|NaN/.test(html),lab.id);total++;
 }assert.equal(total,106);
 const exercises=Object.values(c.StudyPractice).flat(2);assert.equal(exercises.length,30);for(const [text,steps,answer] of exercises){assert.ok(text);assert.ok(steps.split(';').length>=3);assert.ok(Number.isFinite(answer));}
});
test('Gli schemi non interpretano HTML nel contenuto',()=>{const c=fixture();assert.ok(c.Study.diagram('<script>x</script> > y').includes('&lt;script&gt;'));});
