/* Strumenti di studio locali condivisi dalle cinque materie. */
window.Study=(()=>{
'use strict';
const e=LearningContent.escape, subjects={}, questions=new Map();
const format=v=>typeof v==='number'?v.toLocaleString('it-IT',{maximumSignificantDigits:8}):String(v);
const list=items=>`<ol class="study-steps">${items.map(x=>`<li>${e(x)}</li>`).join('')}</ol>`;
function diagram(text,title='Schema del concetto'){
 return `<figure class="study-diagram"><figcaption>${e(title)}</figcaption>${text.split(';').map(path=>`<ol>${path.split(' > ').map(node=>`<li>${e(node)}</li>`).join('')}</ol>`).join('')}<p class="tiny-note">Leggi i collegamenti nell’ordine delle frecce. Uno schema sintetizza: le condizioni e le spiegazioni sono nel testo.</p></figure>`;
}
for(const [id,data] of Object.entries(StudyData)){
 const lessons=data.rows.trim().split('\n').map((row,i)=>{
  const fields=row.split('|');
  if(fields.length!==10)throw new Error('Scheda non valida: '+id+' '+(i+1));
  const [year,title,theory,method,worked,prompt,answer,wrong1,wrong2,schema]=fields;
  const [task,solution]=worked.split('=>');
  return {id:id+'-'+(i+1),year:Number(year),title,theory,method:method.split(';'),task,steps:solution.split(';'),schema,
   quiz:{type:'choice',text:prompt,answer,options:[answer,wrong1,wrong2],explain:theory}};
 });
 subjects[id]={...data,id,lessons,labs:lessons,caseCount:lessons.length,unitLabel:'unità guidate'};
}
function load(subject){try{const p=JSON.parse(localStorage.getItem('sciencelab-study-'+subject)||'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{};}catch{return {};}}
function remember(subject,key){try{const p=load(subject);p[key]=true;localStorage.setItem('sciencelab-study-'+subject,JSON.stringify(p));return true;}catch{return false;}}
function quiz(key,q,subject){
 questions.set(key,{q,subject});
 // Rotazione stabile: la risposta corretta occupa posizioni diverse fra le schede.
 const seed=[...key].reduce((a,c)=>a+c.charCodeAt(0),0),choices=[...(q.options||[])];
 if(choices.length){const n=seed%choices.length;choices.push(...choices.splice(0,n));}
 return `<form class="study-quiz" data-study-quiz="${e(key)}"><p class="tiny-note" data-quiz-completed>${load(subject)[key]?'✓ Quiz già completato in questo browser.':''}</p><fieldset><legend>${e(q.text)}</legend>${q.type==='choice'?choices.map((a,i)=>`<label class="study-choice"><input required type="radio" name="response" value="${e(a)}"><span>${e(a)}</span></label>`).join(''):`<label>Risposta ${e(q.unit||'')} <input required class="study-number" name="response" inputmode="decimal" autocomplete="off" aria-label="Risposta al quiz" placeholder="Es. 3,14"></label>`}</fieldset><button class="secondary" type="submit">Verifica la comprensione</button> <button class="secondary" type="reset">Riprova</button><p class="study-feedback" role="status" aria-live="polite"></p></form>`;
}
document.addEventListener('submit',event=>{
 const form=event.target.closest('[data-study-quiz]');if(!form)return;event.preventDefault();
 const item=questions.get(form.dataset.studyQuiz);if(!item)return;
 const raw=new FormData(form).get('response'),q=item.q;
 const numeric=typeof q.answer==='number',value=numeric?Number(String(raw).trim().replace(',','.')):raw;
 const valid=!numeric||raw!==null&&String(raw).trim()!==''&&Number.isFinite(value);
 const tolerance=q.tolerance??Math.max(1e-8,Math.abs(q.answer)*0.002);
 const correct=valid&&(numeric?Math.abs(value-q.answer)<=tolerance:value===q.answer);
 const feedback=form.querySelector('.study-feedback');
 const saved=correct&&remember(item.subject,form.dataset.studyQuiz);
 if(saved)form.querySelector('[data-quiz-completed]').textContent='✓ Quiz completato in questo browser.';
 feedback.classList.toggle('success',correct);
 feedback.textContent=!valid?'Inserisci un numero valido, con punto o virgola decimale.':correct?'✓ Corretto. '+(q.explain||q.hint||'')+(saved?' Progresso salvato in questo browser.':' Il salvataggio non è disponibile in questo browser.'):'Da rivedere. '+(q.hint||q.explain||'Rileggi lo schema e riprova.');
 const label=document.querySelector('[data-study-score]');
 if(label&&activeSubject){const s=subjects[activeSubject];label.textContent=s.lessons.filter(l=>load(activeSubject)[l.id]).length+' / '+s.lessons.length+' quiz completati';}
});
document.addEventListener('reset',event=>{const f=event.target.closest('[data-study-quiz]');if(f){const out=f.querySelector('.study-feedback');out.textContent='';out.classList.remove('success');}});

const approaches={
 physics:[
 ['Misure e vettori','Definisci unità e sensibilità;Per i vettori scegli assi e scomponi;Combina le componenti;Arrotonda solo alla fine','Non sommare moduli se i vettori hanno direzioni diverse. Non confondere incertezza assoluta e relativa.','Dati con unità > Assi e componenti > Combinazione > Modulo e incertezza'],
 ['Cinematica','Scegli origine, asse e istante zero;Separa i tratti del moto;Scrivi una legge oraria per ogni tratto;Imponi l’evento richiesto e scarta tempi non fisici','Non usare distanza e spostamento come sinonimi. Due moti che si incontrano condividono posizione e tempo.','Riferimento > Leggi orarie > Evento comune > Tempo > Posizione'],
 ['Dinamica','Isola il corpo;Disegna tutte le forze reali;Proietta ΣF=ma sugli assi;Controlla versi e regime di attrito','La forza centripeta è una risultante radiale, non una forza aggiuntiva. L’attrito statico non vale sempre μN.','Corpo > Diagramma delle forze > Proiezioni > Accelerazione'],
 ['Sistemi e corpi rigidi','Definisci sistema e vincoli;Scegli polo e segni dei momenti;Verifica equilibrio o conservazione;Confronta spostamenti e lavoro','Conservazione del momento angolare richiede momento esterno risultante nullo. In equilibrio controlla sia forze sia momenti.','Sistema > Forze e momenti esterni > Equazioni > Vincoli'],
 ['Pressione e fluidi','Scegli il livello di riferimento;Distingui pressione assoluta e relativa;Disegna forze e volumi immersi;Applica equilibrio e legge idrostatica','La pressione dipende dalla profondità, non dalla forma del recipiente. La spinta usa il volume immerso.','Profondità e densità > Pressione > Forze sulle superfici > Equilibrio'],
 ['Termologia e gas','Definisci sistema e trasformazione;Converti le temperature assolute in kelvin;Scrivi il bilancio energetico;Distingui calore, lavoro ed energia interna','Nel cambio di fase il calore può variare senza cambiare temperatura. Non inserire °C in PV=nRT.','Stato iniziale > Scambi Q e W > Bilancio > Stato finale'],
 ['Ottica','Disegna normale o asse ottico;Dichiara convenzioni dei segni;Scegli Snell o equazione delle lenti;Controlla se immagine e angoli sono fisicamente possibili','L’angolo di Snell si misura dalla normale. Un’immagine virtuale richiede segni coerenti, non distanze sempre positive.','Raggio incidente > Superficie o lente > Legge ottica > Raggio o immagine'],
 ['Onde e acustica','Identifica mezzo, sorgente e osservatore;Collega velocità, frequenza e lunghezza d’onda;Calcola differenze di cammino o velocità relative;Verifica il regime del modello','La frequenza non è la velocità dell’onda. Il segno Doppler dipende da avvicinamento e allontanamento.','Sorgente > Propagazione > Fase o cammino > Osservazione'],
 ['Elettricità e magnetismo','Scegli orientamenti e riferimento del potenziale;Disegna circuito o linee di campo;Scrivi leggi dei nodi, maglie o induzione;Verifica unità, segni e bilancio di potenza','Non confondere campo e forza. In induzione il segno di Lenz descrive opposizione alla variazione del flusso.','Sorgenti e circuito > Campo o flusso > Interazione > Energia'],
 ['Fisica moderna','Identifica fenomeno e sistema di riferimento;Scegli il modello classico o quantistico appropriato;Converti eV e joule quando necessario;Controlla soglie e limiti classici','Nel fotoelettrico intensità e frequenza hanno ruoli diversi. Le formule relativistiche richiedono identificare tempo proprio e lunghezza propria.','Fenomeno > Modello > Relazione quantitativa > Limite e confronto']
 ],
 chemistry:[
 ['Materia e misure','Distingui sostanza e miscuglio;Elenca dati e unità;Converti masse, moli e volumi;Usa il rapporto coerente con l’obiettivo','Massa e quantità di sostanza non sono sinonimi. Separare un miscuglio non cambia necessariamente le sostanze.','Campione > Composizione > Quantità e unità > Metodo'],
 ['Atomo e periodicità','Parti da numero atomico e carica;Conta elettroni e neutroni;Scrivi la configurazione rispettando le regole;Collega struttura e proprietà senza ignorare eccezioni','Un isotopo cambia neutroni, uno ione elettroni. La massa atomica media non è il numero di massa di un singolo isotopo.','Z e carica > Particelle > Configurazione > Proprietà'],
 ['Legami e strutture','Conta elettroni di valenza;Scrivi la struttura;Individua domini elettronici;Deduci geometria e polarità','Legami polari non garantiscono una molecola polare: conta la somma vettoriale dei dipoli.','Elettroni di valenza > Legami e doppietti > Geometria > Polarità'],
 ['Reazioni ed equilibri','Bilancia la reazione;Converti i dati in moli;Identifica limitante o condizioni di equilibrio;Calcola e verifica conservazioni e unità','Non usare grammi direttamente nei rapporti stechiometrici. Equilibrio non significa concentrazioni uguali.','Reagenti > Moli > Rapporti e vincoli > Prodotti o equilibrio'],
 ['Organica e biochimica','Riconosci scheletro e gruppi funzionali;Conta atomi e legami;Collega struttura e proprietà;Segui trasformazioni e bilanci','Isomeri condividono formula molecolare, non necessariamente proprietà. Uno schema metabolico non è una singola reazione elementare.','Struttura > Gruppi funzionali > Interazioni > Funzione e trasformazioni']
 ]
};
function enrich(lab){
 const subject=lab.subject==='chemistry'?'chemistry':'physics',cat=ScienceCatalogs[subject];
 const approach=approaches[subject][lab.cat]||approaches[subject][0],cases=cat.cases[lab.id]||[];
 const practice=(StudyPractice[subject][lab.cat]||[]).map(([text,steps,answer,unit],i)=>`<article class="study-example"><h4>Allenamento ${i+1} · ${e(approach[0])}</h4><p>${e(text)}</p><details><summary>Mostra la soluzione guidata</summary>${list(steps.split(';'))}</details>${quiz(subject+':practice:'+lab.cat+':'+i,{text,type:'number',answer,unit,hint:'Scegli la relazione dal formulario e controlla le unità.',explain:steps.split(';').join('. ')},subject)}</article>`).join('');
 const examples=cases.map((c,i)=>{
  const q=c.question(c.params),values=lab.controls.map(control=>`${control[1]} = ${control[7]?control[7][c.params[control[0]]-control[2]]:format(c.params[control[0]])+' '+control[6]}`).join('; ');
  return `<details class="study-example"><summary>${e(c.level)} · ${e(c.title)}</summary><p>${e(q.text)}</p><p class="tiny-note">Dati del caso: ${e(values)}</p><details><summary>Mostra il procedimento e il risultato</summary><ol class="study-steps"><li>Individua l’incognita e controlla le ipotesi: ${e(lab.assumption)}</li><li>${e(q.hint)}</li><li>${e(q.explain||'Applica le relazioni indicate nel formulario, conservando le unità.')}</li><li>Risultato: <strong>${e(format(q.answer))} ${e(q.unit||'')}</strong>. ${typeof q.answer==='number'?'Controlla dimensioni, segno e ordine di grandezza.':'Confronta la scelta con le proprietà del modello.'}</li></ol></details>${quiz(subject+':'+lab.id+':'+c.level,q,subject)}</details>`;
 }).join('');
 return `<section class="lesson study-extension"><span class="eyebrow">METODO · SCHEMI · ESERCIZI · QUIZ</span><h2>Come affrontare il problema</h2><h3>${e(approach[0])}</h3>${list(approach[1].split(';'))}${diagram(approach[3],'Mappa del ragionamento')}${diagram(lab.assumption+' > '+lab.formula+' > '+(cases[0]?.question(cases[0].params).text||lab.title),'Dal modello alla domanda del laboratorio')}<div class="study-warning"><strong>Errore da evitare</strong><p>${e(approach[2])}</p></div><h3>Tre esempi guidati, con verifica</h3><p>Questi casi usano i dati predefiniti dei tre livelli, indipendenti dai cursori correnti. Apri un caso e prova a ricostruire il procedimento prima del quiz.</p>${examples}<h3>Due nuovi esercizi del percorso</h3><p>Allenamento comune alla categoria ${e(approach[0].toLowerCase())}, aggiuntivo ai tre casi del laboratorio. I progressi di questi due esercizi sono condivisi fra i laboratori della stessa categoria.</p>${practice}<h3>Verifica le ipotesi del modello</h3>${quiz(subject+':'+lab.id+':model',{type:'choice',text:'Quale descrizione rispetta le ipotesi di questo laboratorio?',answer:lab.assumption,options:[lab.assumption,'La relazione vale in ogni situazione, senza condizioni né approssimazioni.','Si può cambiare il sistema e mantenere il risultato senza ricontrollare le ipotesi.'],explain:'Nel laboratorio: '+lab.assumption},subject)}</section>`;
}
const baseLesson=LearningContent.lesson;
LearningContent.lesson=(lab,p,scenario)=>baseLesson(lab,p,scenario)+enrich(lab);

let activeSubject=null,grade=1,query='';
function open(subject){
 activeSubject=subject;grade=1;query='';
 document.documentElement.dataset.subject=subject;document.documentElement.dataset.screen='subject';
 const s=subjects[subject];document.title=s.title+' · '+s.name;
 document.querySelector('.brand').innerHTML=`<span class="brand-mark">${e(s.symbol)}</span>${e(s.title)}<i>β</i>`;
 document.querySelector('.brand').setAttribute('aria-label',s.title+', home');
 document.querySelector('.school-tag').textContent='LICEO · '+s.name.toUpperCase();
 document.querySelector('footer>span').textContent=s.title+' · Schemi, esempi e comprensione';
 document.querySelector('.sidebar nav').innerHTML=`<button class="nav-item" id="subjects-nav"><span>⌂</span> Scegli materia</button><button class="nav-item active" data-study-home>▤ Programma 1ª–5ª</button><button class="nav-item" data-study-progress>◷ I miei progressi</button><button class="nav-item" data-study-print>▤ Stampa questa pagina</button>`;
 history.replaceState(null,'','?subject='+subject);home();
}
function heading(s){return `<span class="eyebrow">${e(s.title)} · CLASSI 1ª–5ª</span><h1>${e(s.name)}: capire e risolvere</h1><p class="subtitle">${s.lessons.length} unità guidate · schemi, esempi svolti e quiz con spiegazione.</p>`;}
function home(onlyProgress=false){
 const s=subjects[activeSubject],progress=load(activeSubject);
 document.querySelector('#breadcrumb').textContent=onlyProgress?'I miei progressi':'Programma · classe '+grade+'ª';
 document.querySelector('#main').innerHTML=`${heading(s)}<div class="grade-picker" role="group" aria-label="Classe del liceo">${[1,2,3,4,5].map(y=>`<button class="grade-card ${grade===y?'selected':''}" data-study-grade="${y}" aria-pressed="${grade===y}"><strong>${y}ª classe</strong><span>${s.lessons.filter(l=>l.year===y).length} unità</span></button>`).join('')}</div><section class="lesson"><h2>Un metodo per studiare</h2>${list(['Leggi lo schema e spiega ogni collegamento con parole tue.','Scrivi dati, obiettivo e condizioni prima di scegliere una tecnica.','Prova l’esempio prima di aprire la soluzione.','Rispondi al quiz e usa la spiegazione per correggere il ragionamento.'])}<strong data-study-score>${s.lessons.filter(l=>progress[l.id]).length} / ${s.lessons.length} quiz completati</strong><p class="tiny-note">La scansione annuale segue il programma fornito e può variare tra scuole. Unità introduttive selezionate: il percorso non sostituisce un manuale completo. Progressi locali separati per materia.</p></section><label class="search"><span>⌕</span><input id="study-search" aria-label="Cerca nel programma" placeholder="Cerca in tutte le classi…" value="${e(query)}"></label><section id="study-cards" class="study-cards"></section>`;
 const input=document.querySelector('#study-search');input.oninput=()=>{query=input.value;cards(onlyProgress);};cards(onlyProgress);window.scrollTo(0,0);
}
function cards(onlyProgress){
 const s=subjects[activeSubject],p=load(activeSubject),term=query.trim().toLocaleLowerCase('it');
 const found=s.lessons.filter(l=>(term||onlyProgress||l.year===grade)&&(!onlyProgress||p[l.id])&&(!term||(l.title+' '+l.theory).toLocaleLowerCase('it').includes(term)));
 document.querySelector('#study-cards').innerHTML=found.length?found.map(l=>`<article class="lesson study-card"><span class="eyebrow">CLASSE ${l.year}ª ${p[l.id]?'· ✓ QUIZ COMPLETATO':''}</span><h2>${e(l.title)}</h2><p>${e(l.theory)}</p><button class="primary" data-study-lesson="${l.id}">Schema, esempio e quiz →</button></article>`).join(''):'<p class="lesson">Nessuna unità trovata. Prova un altro termine o completa un quiz per vederlo nei progressi.</p>';
}
function lesson(id){
 const s=subjects[activeSubject],l=s.lessons.find(x=>x.id===id);if(!l)return;grade=l.year;
 const index=s.lessons.indexOf(l),prev=s.lessons[index-1],next=s.lessons[index+1];
 document.querySelector('#breadcrumb').textContent=s.name+' / '+l.year+'ª / '+l.title;
 document.querySelector('#main').innerHTML=`<button class="secondary" data-study-home>← Torna al programma</button><section class="lesson"><span class="eyebrow">${e(s.name)} · CLASSE ${l.year}ª</span><h1>${e(l.title)}</h1><p>${e(l.theory)}</p>${diagram(l.schema)}<h2>Metodo di approccio</h2>${list(l.method)}<h2>Esempio svolto</h2><div class="worked-example"><p>${e(l.task)}</p><details class="study-solution"><summary>Mostra il ragionamento e la soluzione</summary>${list(l.steps)}</details></div><h2>Verifica la comprensione</h2><p>Rispondi prima di riaprire l’esempio. Una risposta corretta viene registrata nei progressi locali della materia.</p>${quiz(l.id,l.quiz,activeSubject)}<h2>Ricostruisci il concetto</h2><p>Copri lo schema e ridisegnalo. Spiega perché ogni passaggio è valido e indica quale condizione, se cambiata, richiederebbe un metodo diverso.</p><div class="study-pagination">${prev?`<button class="secondary" data-study-lesson="${prev.id}">← ${e(prev.title)}</button>`:''}${next?`<button class="secondary" data-study-lesson="${next.id}">${e(next.title)} →</button>`:''}</div></section>`;
 window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.studyGrade){grade=Number(b.dataset.studyGrade);query='';home();}
 else if(b.dataset.studyLesson)lesson(b.dataset.studyLesson);
 else if(b.hasAttribute('data-study-home'))home();
 else if(b.hasAttribute('data-study-progress')){query='';home(true);}
 else if(b.hasAttribute('data-study-print'))window.print();
});
return {subjects,open,enrich,diagram,quiz};
})();
