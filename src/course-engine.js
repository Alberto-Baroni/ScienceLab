/* Motori e contratti dei laboratori del curricolo. Nessun codice utente eseguito. */
window.CourseEngine=(()=>{
const models={},registry={},c=(key,label,min,max,step,value,unit='')=>[key,label,min,max,step,value,unit],
 choice=(key,label,labels,value=0)=>[key,label,0,labels.length-1,1,value,'',labels];
function define(id,spec){if(models[id])throw Error('Modello duplicato: '+id);models[id]={...spec,id};}
function result(values,work,art={}){return {values,work:work.map(t=>String(t).replace(/-?\d+\.\d{8,}(?:e[+-]?\d+)?/gi,n=>Number(n).toLocaleString('it-IT',{maximumSignificantDigits:8}))),art};}
function evaluate(id,p){const m=models[id];if(!m)throw Error('Modello assente: '+id);const r=m.solve(p);if(r.values.length<3||r.values.some(v=>typeof v[1]!=='number'||!Number.isFinite(v[1])))throw Error('Risultato non finito: '+id);return r;}
function question(entry,p,level){const m=models[entry.model],r=evaluate(entry.model,p),v=r.values[level],steps=r.work[level];return {type:'number',text:`${m.prompts?.[level]||'Calcola '+v[0].toLowerCase()} (${v[2]||'numero puro'}).`,answer:v[1],unit:v[2],tolerance:v[1]===0?1e-10:Math.abs(v[1])*0.002,hint:m.formulas[Math.min(level,m.formulas.length-1)][0]+'. '+m.method[Math.min(level,m.method.length-1)],explain:m.method.join(' → ')+'. '+m.formulas[Math.min(level,m.formulas.length-1)][0]+'. '+steps};}
function state(id,p,t=0){const entry=registry[id],r=evaluate(entry.model,p);return {duration:12,metrics:r.values,meta:{course:true,...r.art},curve:[],points:[],t};}
function presets(m){return [0,1,2].map(level=>Object.fromEntries(m.controls.map((c,i)=>{const mid=c[5],delta=(c[3]-c[2])*(level===0?0:level===1?.12:-.17),raw=Math.max(c[2],Math.min(c[3],mid+(i%2?-delta:delta)));return [c[0],c[7]||c[4]===1?Math.round(raw):Math.round(raw/c[4])*c[4]];})));}
return {models,registry,c,choice,define,result,evaluate,question,state,presets};
})();
