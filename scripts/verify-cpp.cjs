/* Compila il codice effettivamente distribuito e verifica gli output documentati. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),work=path.join(root,'.tmp','cpp-verification'),reportDir=work;
const c=require('../tests/course-fixture.cjs')();
vm.runInContext(fs.readFileSync(path.join(root,'src/oop-guide.js'),'utf8'),c);
const E=c.CourseEngine;
const toolRoot=process.env.SCIENCELAB_COMPILER_DIR||path.join(root,'.tools','llvm-mingw-20261117-ucrt-x86_64'),bin=path.join(toolRoot,'bin');
const cc=process.env.CC||path.join(bin,'clang.exe'),cxx=process.env.CXX||path.join(bin,'clang++.exe');
const env={...process.env},pathKey=Object.keys(env).find(k=>k.toLowerCase()==='path')||'PATH';env[pathKey]=bin+path.delimiter+(env[pathKey]||'');
env.TEMP=work;env.TMP=work;
fs.mkdirSync(work,{recursive:true});fs.mkdirSync(reportDir,{recursive:true});
const probe=spawnSync(cxx,['--version'],{encoding:'utf8',env,timeout:10000,windowsHide:true});
if(probe.error||probe.status!==0)throw Error('Compilatore assente. Installa LLVM-MinGW oppure imposta CC, CXX e SCIENCELAB_COMPILER_DIR. '+(probe.error?.message||probe.stderr));
const report={date:new Date().toISOString(),compiler:probe.stdout.trim(),standards:['C11','C++17'],flags:['-Wall','-Wextra','-pedantic','-Werror','-fsanitize=undefined','-fno-sanitize-recover=all'],units:[],failures:[]};
const units=[],norm=s=>String(s).replace(/\r\n/g,'\n').trim();
const trial=(name,input,output,extra={})=>({name,input,output,...extra});
const numbers=(name,input,expected,extra={})=>({name,input,expected,...extra});
const rejects=(name,input,extra={})=>({name,input,status:1,output:'',...extra});
function unit(id,source,language,cases,file=null){units.push({id,source,language,cases,file});}
function values(model,p){return Array.from(E.evaluate(model,p).values,v=>v[1]);}
const data='1 10\n2 20\n3 30\n4 40\n';
function programCases(id,language){
 switch(id){
 case 'cpp-start':return [numbers('7 e 3','7 3\n',[10,21]),numbers('zero','0 1\n',[1,0]),numbers('massimi del modello','30 12\n',[42,360]),rejects('testo non numerico','x 3\n'),rejects('secondo intero mancante','7\n'),rejects('input assente','')];
 case 'cpp-operators':return [numbers('divisione e resto','',values(id,{a:7,b:3}))];
 case 'cpp-control':return [numbers('somma inclusiva fino a 5','',[15])];
 case 'cpp-functions':return [numbers('copia e modifica del chiamante','',[5,8])];
 case 'cpp-memory':return [numbers('elemento all’indice 2','',[5])];
 case 'cpp-strings':return [trial('CASA','CASA\n','4'),trial('SCIENZA','SCIENZA\n','7'),trial('ALGORITMO','ALGORITMO\n','9'),trial('riga vuota','\n','0'),trial('nessun newline finale','CASA','4'),trial('31 caratteri','A'.repeat(31)+'\n','31'),trial('31 caratteri senza newline','A'.repeat(31),'31'),language==='c'?rejects('buffer insufficiente','A'.repeat(32)+'\n'):trial('stringa dinamica lunga','A'.repeat(100)+'\n','100'),rejects('input assente','')];
 case 'cpp-records':return [trial('record sopra soglia','','1\n3')];
 case 'cpp-files':return [numbers('cancellazione logica e somma','',[80],{files:{'dati.txt':data}}),numbers('archivio vuoto','',[0],{files:{'dati.txt':''}}),rejects('file mancante',''),...Object.entries({testo:'errore\n',incompleto:'1 10\n2',righeSpezzate:'1\n10\n',extra:'1 10 extra\n',nonFinito:'1 nan\n',rigaVuota:'\n',separatoreAssente:'1.2\n',idFuoriIntervallo:'999999999999999999999999999 10\n',overflowSomma:'1 1e308\n3 1e308\n'}).map(([name,contents])=>rejects(name,'',{files:{'dati.txt':contents}}))];
 case 'cpp-oop':return [numbers('dispatch virtuale','',[16])];
 case 'cpp-cost':return [numbers('indice nel vettore ordinato','',[2])];
 case 'taylor':return [numbers('seno, errore ed e','',values('taylor',{angle:1,terms:4}))];
 case 'montecarlo':return [numbers('seme 7, 1000 campioni','',[values('montecarlo',{samples:1000,seed:7})[0]])];
 case 'oop':return [trial('conto ordinario e risparmio','','100.00\n105.00')];
 case 'oop-minecraft':return [trial('output spiegato nella guida','',c.OopGuide.output)];
 default:throw Error('Programma senza verifica: '+id);
 }
}
for(const language of ['c','cpp'])for(const name of fs.readdirSync(path.join(root,'examples',language)).filter(n=>n.endsWith('.'+language)).sort()){
 const file=path.join('examples',language,name),id=path.basename(name,'.'+language);
 unit(language+'-'+id,fs.readFileSync(path.join(root,file),'utf8'),language,programCases(id,language),file);
}
// Contesto minimo per i frammenti: librerie, dati di ingresso e punto di osservazione.
// Il testo didattico è inserito senza modificarlo.
const header='#include <algorithm>\n#include <cmath>\n#include <fstream>\n#include <iomanip>\n#include <iostream>\n#include <sstream>\n#include <stdexcept>\n#include <string>\n#include <vector>\nusing namespace std;\n';
const main=body=>'int main() { cout << setprecision(12); '+body+'\n}\n';
const partial={
 'selection-code':{before:'double prezzo,soglia,sconto; cin>>prezzo>>soglia>>sconto;',cases:[numbers('soglia inclusa','100 100 10',[90]),numbers('sotto soglia','99 100 10',[99]),numbers('oltre soglia','101 100 10',[90.9])]},
 loop:{before:'int n; cin>>n;',cases:[numbers('somma vuota','0',[0]),numbers('primo addendo','1',[1]),numbers('cinque addendi','5',[15])]},
 recursion:{global:true,afterMain:'int n; cin>>n; if(n<0||n>20)return 1; cout<<fattoriale(n);',cases:[numbers('caso base','0',[1]),numbers('5!','5',[120]),numbers('8!','8',[40320]),rejects('argomento negativo','-1')]},
 array:{global:true,afterMain:'vector<double> dati{2,4,6}; cout<<media(dati)<<"\\n"; try { (void)media({}); return 2; } catch(const invalid_argument& x) { cout<<x.what(); }',cases:[trial('media e vettore vuoto','','4\nNessun dato')]},
 matrix:{before:'int modified;cin>>modified;int n=3;vector<vector<int>> a(n,vector<int>(n,1));for(int i=0;i<n;i++)a[i][i]=3;a[0][1]+=modified;',after:'cout<<traccia<<" "<<simmetrica;',cases:[numbers('simmetrica','0',[9,1]),numbers('asimmetrica','1',[9,0])]},
 search:{global:true,afterMain:'int n,target;cin>>n>>target;vector<int>a;for(int i=0;i<n;i++)a.push_back(2*i+1);cout<<cerca(a,target);',cases:[numbers('presente','12 9',[4]),numbers('assente','12 4',[-1]),numbers('vuoto','0 9',[-1]),numbers('un elemento','1 1',[0])]},
 sorting:{before:'int n;cin>>n;vector<int>a(n);for(int& x:a)cin>>x;',after:'for(int x:a)cout<<x<<" ";',cases:[numbers('disordinato','5 9 2 15 6 20',[2,6,9,15,20]),trial('vuoto','0',''),numbers('duplicati e negativi','5 -1 2 -1 0 2',[-1,-1,0,2,2]),numbers('ordinato','3 1 2 3',[1,2,3])]},
 file:{before:'try {',after:'} catch(const exception& x) { cerr<<x.what(); return 1; }',cases:[trial('lettura e segnalazione righe invalide','','',{files:{'dati.txt':'2\n3\nerrore\n4\n'},stderr:'Riga non valida'}),rejects('apertura fallita','',{stderr:'Apertura fallita'})]},
 bisection:{prefix:'double f(double x){return x*x-2;}\n',before:'double a=1,b=2,tolleranza=1e-9;int massimo=40;',after:'cout<<radice;',cases:[numbers('radice di 2','',[Math.SQRT2],{tolerance:1e-9})]},
 newton:{before:'double a,x;int iterazioni;cin>>a>>x>>iterazioni;',cases:[numbers('tre iterazioni','2 2 3',[values('newton',{target:2,initial:2,iterations:3})[0]]),numbers('radice esatta','4 2 3',[2])]},
 quadrature:{prefix:'double f(double x){return x*x;}\n',before:'double b;int n;cin>>b>>n;',after:'cout<<area;',cases:[numbers('trapezi con due intervalli','2 2',[3]),numbers('trapezi con sei intervalli','3 6',[9.125])]}
};
for(const [id,languages]of Object.entries(c.CourseCode))for(const [language,code]of Object.entries(languages))if(['c','cpp'].includes(language)&&!code.includes('int main(')){
 const spec=partial[id];if(!spec)throw Error('Frammento senza verifica: '+id);
 unit('snippet-'+id,header+(spec.prefix||'')+(spec.global?code+'\n'+main(spec.afterMain):main((spec.before||'')+'\n'+code+'\n'+(spec.after||''))),language,spec.cases);
}
const cards=Object.fromEntries(c.OopGuide.cards.map(x=>[x.id,x.code]));
const cat='class Gatto : public Animale { public: std::string verso() const override {return "Miao";} };\n';
const cardHarness={
 classe:{run:'Lupo luna;luna.nome="Luna";luna.ulula();',out:'Auu!'},
 oggetto:{prefix:cards.classe,body:true,out:'Auu!'},
 incapsulamento:{run:'Giocatore alex;alex.subisciDanno(-1);cout<<alex.vita()<<" ";alex.subisciDanno(6);cout<<alex.vita()<<" ";alex.subisciDanno(100);cout<<alex.vita();',out:'20 14 0'},
 astrazione:{run:'Piccone p;p.rompiBlocco();',out:'Blocco rotto'},
 ereditarieta:{run:'Cane rex;const Animale& a=rex;cout<<a.verso();',out:'Bau'},
 polimorfismo:{prefix:cards.ereditarieta+'\n'+cat,split:'\nCane rex;',out:'Bau\nMiao'},
 associazione:{prefix:cards.ereditarieta,run:'Cane rex;Veterinario vet;vet.visita(rex);',out:'Visita: Bau'},
 aggregazione:{prefix:cards.incapsulamento,split:'\nGiocatore alex;',run:'cout<<alex.vita();',out:'20'},
 composizione:{run:'Giocatore alex;alex.raccogliDiamante();cout<<"ok";',out:'ok'}
};
for(const [id,code]of Object.entries(cards)){
 const h=cardHarness[id];if(!h)throw Error('Scheda OOP senza verifica: '+id);
 let source;if(h.body)source=header+(h.prefix||'')+'\n'+main(code);
 else if(h.split){const split=code.indexOf(h.split);if(split<0)throw Error('Separazione assente '+id);source=header+(h.prefix||'')+'\n'+code.slice(0,split)+'\n'+main(code.slice(split)+'\n'+(h.run||''));}
 else source=header+(h.prefix||'')+'\n'+code+'\n'+main(h.run);
 unit('oop-card-'+id,source,'cpp',[trial('comportamento della scheda','',h.out)]);
}
function numericCheck(actual,expected,tolerance=5e-6){
 const tokens=norm(actual).split(/\s+/).filter(Boolean).map(Number);
 return tokens.length===expected.length&&tokens.every((v,i)=>Number.isFinite(v)&&Math.abs(v-expected[i])<=Math.max(1e-12,Math.abs(expected[i])*tolerance));
}
function fail(message){report.failures.push(message);console.error('ERRORE: '+message);}
for(const u of units){
 const dir=path.join(work,u.id);fs.mkdirSync(dir,{recursive:true});
 const source=path.join(dir,'example.'+u.language),exe=path.join(dir,'example.exe');fs.writeFileSync(source,u.source);
 const compiler=u.language==='c'?cc:cxx,args=['-std='+ (u.language==='c'?'c11':'c++17'),...report.flags,'-O0','-g',source,'-o',exe];
 const compiled=spawnSync(compiler,args,{env,cwd:dir,encoding:'utf8',timeout:60000,windowsHide:true});
 const item={id:u.id,source:u.file||'frammento incorporato con contesto di prova',compiled:compiled.status===0&&!compiled.error,diagnostics:compiled.stderr||'',cases:[]};report.units.push(item);
 if(!item.compiled){fail(u.id+': compilazione fallita\n'+(compiled.error?.message||compiled.stderr));continue;}
 for(let i=0;i<u.cases.length;i++){
  const t=u.cases[i],caseDir=path.join(dir,'case-'+i);fs.mkdirSync(caseDir,{recursive:true});
  for(const [file,contents]of Object.entries(t.files||{}))fs.writeFileSync(path.join(caseDir,file),contents);
  const run=spawnSync(exe,[],{cwd:caseDir,env,input:t.input||'',encoding:'utf8',timeout:5000,windowsHide:true}),expectedStatus=t.status??0;
  const ok=!run.error&&run.status===expectedStatus&&(t.expected?numericCheck(run.stdout,t.expected,t.tolerance):norm(run.stdout)===norm(t.output||''))&&norm(run.stderr)===norm(t.stderr||'');
  item.cases.push({name:t.name,passed:ok,status:run.status,expectedStatus,output:run.stdout||'',expected:t.expected||t.output||'',stderr:run.stderr||'',...(run.error?{error:run.error.message}:{})});
  if(!ok)fail(u.id+' / '+t.name+': stato '+run.status+', output '+JSON.stringify(run.stdout)+', stderr '+JSON.stringify(run.stderr));
 }
 console.log(`${u.id}: ${item.cases.filter(t=>t.passed).length}/${item.cases.length}`);
}
report.summary={standalonePrograms:units.filter(u=>u.file).length,fragments:units.filter(u=>!u.file).length,compiled:report.units.filter(u=>u.compiled).length,units:units.length,executions:report.units.reduce((n,u)=>n+u.cases.length,0),passed:report.units.reduce((n,u)=>n+u.cases.filter(t=>t.passed).length,0),failures:report.failures.length};
fs.writeFileSync(path.join(reportDir,'cpp-verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.summary));
process.exitCode=report.failures.length?1:0;
