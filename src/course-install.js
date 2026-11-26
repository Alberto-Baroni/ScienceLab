/* Integra i nuovi motori nel medesimo catalogo/interfaccia dei laboratori di fisica. */
window.CourseLab=(()=>{
const E=CourseEngine,S=ScienceCatalogs,e=LearningContent.escape;
const sources={
 finance:[['Banca d’Italia · Pianificazione','https://economiapertutti.bancaditalia.it/aree-tematiche/risparmio-e-investimenti/la-pianificazione/index.html'],['Banca d’Italia · Calcolatore dell’interesse','https://economiapertutti.bancaditalia.it/strumenti/calcolatori/calcolatore-dell-interesse/'],['CONSOB · Strumenti e rischi','https://www.consob.it/web/investor-education/hai-deciso-di-investire-tra-quali-prodotti-scegliere-'],['Banca d’Italia · Risparmio e investimenti','https://economiapertutti.bancaditalia.it/aree-tematiche/risparmio-e-investimenti/index.html']],
 mathematics:[['Matematica multimediale.blu 3ª ed. · indice volume 1, configurazione con Tutor','https://staticmy.zanichelli.it/catalogo/assets/9788808599650_02_IND.pdf'],['Matematica multimediale.blu 3ª ed. · indice volume 2, configurazione con Tutor','https://staticmy.zanichelli.it/catalogo/assets/9788808789242_02_IND.pdf'],['Manuale blu 2.0 4ª ed. · modifiche editoriali e organizzazione degli argomenti','https://staticmy.zanichelli.it/catalogo/assets/Zanichelli_9788808418746_librifratello.pdf'],['Colori della matematica · configurazione Gamma adottata in quinta','https://cms.deascuola.it/docenti/secondaria-di-secondo-grado/materie-scientifiche/matematica/matematica-ii-biennio-e-v-anno/colori-della-matematica-edizione-blu-ii-biennio-e-v-anno-seconda-edizione-20091/']],
 computing:[['Dal bit all’intelligenza artificiale · ISBN 9788893797177','https://catalogo.sanoma.it/si-op-104157-dal-bit-all-intelligenza-artificiale.html'],['Majorana–Giorgi · programmazioni 2026/27, percorsi distinti C++ e Web/JS','https://mg-dipartimento-informatica.gitlab.io/burocrazia-scolastica/programmi-preventivi/2627/']],
 biology:[['La biologia.blu · Cellula, viventi, biosfera PLUS · indice ISBN 9788808699534','https://staticmy.zanichelli.it/catalogo/assets/9788808699534_02_IND.pdf'],['La nuova biologia.blu 2ª ed. · Genetica, DNA, evoluzione, biotech PLUS','https://staticmy.zanichelli.it/catalogo/assets/9788808964304_02_IND.pdf'],['La nuova biologia.blu 2ª ed. · Il corpo umano PLUS','https://staticmy.zanichelli.it/catalogo/assets/9788808739162_02_IND.pdf']],
 physics:[['Cutnell e Johnson 2ª ed. · volume unico adottato nel biennio','https://staticmy.zanichelli.it/catalogo/assets/9788808799869_02_IND.pdf'],['Amaldi.blu · Meccanica e termodinamica','https://staticmy.zanichelli.it/catalogo/assets/9788808999399_02_IND.pdf'],['Amaldi.blu · Onde, campo elettrico e magnetico','https://staticmy.zanichelli.it/catalogo/assets/9788808616098_02_IND.pdf'],['Nuovo Amaldi.blu 3ª ed. · volume 3 adottato in quinta','https://staticmy.zanichelli.it/catalogo/assets/9788808914057_02_IND.pdf']],
 chemistry:[['Chimica: concetti e modelli 3ª ed. · Dalla materia all’atomo','https://staticmy.zanichelli.it/catalogo/assets/9788808290090_02_IND.pdf'],['Chimica: concetti e modelli 3ª ed. · Dalla struttura atomica all’elettrochimica','https://staticmy.zanichelli.it/catalogo/assets/9788808194268_02_IND.pdf'],['Carbonio, metabolismo, biotech 2ª ed. · indice del volume adottato in quinta','https://staticmy.zanichelli.it/catalogo/assets/9788808899835_02_IND.pdf']]
};
const yearTitles={mathematics:['Numeri, algebra e geometria','Equazioni e geometria analitica','Funzioni e modelli','Trigonometria, spazio e probabilità','Analisi e applicazioni'],computing:['Computer, dati e strumenti','Algoritmi e programmazione','Funzioni, ricorsione e Web','Dati strutturati e archivi','Algoritmi, reti e calcolo scientifico'],biology:['Osservare e confrontare i viventi','Cellule, ereditarietà ed evoluzione','Informazione e metabolismo','Organizzazione e fisiologia','Biotecnologie ed ecosistemi']};
const audit=[];
yearTitles.finance=['Budget e obiettivi','Interessi, inflazione e debiti','Liquidità, obbligazioni e azioni','Fondi, ETF e diversificazione','Previdenza, leva e consapevolezza'];
for(const id of ['mathematics','computing','biology','finance']){
 const d=Study.subjects[id];S[id]={id,title:d.title,name:d.name,description:d.description,symbol:d.symbol,labs:[],cases:{},knowledge:{},games:{},categories:yearTitles[id],years:yearTitles[id].map((title,i)=>({year:i+1,title,units:[]})),references:[]};
}
function add(subject,id,title,year,modelId,base=null,catIndex=null){
 const target=S[subject],model=E.models[modelId];if(!model)throw Error('Motore mancante per '+id+': '+modelId);
 const cat=catIndex??year-1,entry={id,subject,model:modelId,base},theory=(base?.theory?base.theory+' ':'')+model.theory;
 E.registry[id]=entry;
 const lab={id,cat,title,desc:base?.theory||model.theory.split('. ')[0]+'.',tag:target.categories[cat].toUpperCase(),icon:'science',color:subject==='chemistry'?'purple':subject==='computing'?'blue':'teal',time:12,level:'3 livelli',subject,science:true,course:true,visual:'course-'+model.visual,animate:false,controls:model.controls,formula:model.formulas.slice(0,2).map(f=>f[0]).join(' · '),assumption:model.limits,theory,years:[year],question:p=>E.question(entry,p,0),keywords:theory};
 target.labs.push(lab);S.byId[id]=lab;
 const configurations=E.presets(model);
 target.cases[id]=['facile','medio','difficile'].map((level,i)=>({id:level,level,title:['Applica la relazione','Collega le grandezze','Controlla e interpreta'][i],params:configurations[i],question:p=>E.question(entry,p,i)}));
 target.knowledge[id]={explain:theory,formulas:model.formulas,curiosity:'Una previsione è più utile di un numero isolato: cambia un parametro e spiega perché la quantità osservata aumenta, diminuisce oppure resta invariata.'};
 const grade=target.years.find(y=>y.year===year);grade.units.push({id:'unit-'+id,title,topics:[...new Set([...(base?.method||[]),...model.method])],labs:[id],theory:[id],missing:[]});
 audit.push({subject,year,id,title,model:modelId,visual:model.visual,coverage:'teoria, formulario, esperimento parametrico, tre casi risolti e tre sfide',source:subject});
 return lab;
}
for(const [subject,map] of [['mathematics',MathCourseModels],['computing',ComputingCourseModels],['biology',BiologyCourseModels]]){
 const lessons=Study.subjects[subject].lessons;if(lessons.length!==map.length)throw Error('Mappa incompleta: '+subject);
 lessons.forEach((lesson,i)=>add(subject,lesson.id,lesson.title,lesson.year,map[i],lesson));
}
const extras={
 finance:FinanceCourse.labs,
 mathematics:[
 ['m-ruffini','Divisione di polinomi, Ruffini e teorema del resto',2,'ruffini'],
 ['m-irrazionali','Equazioni irrazionali, condizioni e soluzioni estranee',3,'irrational'],
 ['m-trasformazioni','Isometrie, omotetie, matrici e trasformazioni',3,'transform'],
 ['m-statistica','Frequenze, dispersione, media ponderata e statistica',2,'statistics'],
 ['m-bayes','Probabilità condizionata e teorema di Bayes',4,'bayes'],
 ['m-normale','Variabili aleatorie continue e distribuzione normale',5,'normal'],
 ['m-ottimizzazione','Problemi di massimo e minimo e teoremi delle derivate',5,'optimization'],
 ['m-quadratura','Integrazione numerica e controllo dell’errore',5,'quadrature'],
 ['m-newton','Ricerca numerica di radici e metodo di Newton',5,'newton'],
 ['m-matrici','Matrici, determinanti e simmetrie',3,'matrix'],
 ['m-tecniche-integrali','Integrali per sostituzione, parti e frazioni semplici',5,'integration-methods']
 ],
 computing:[
 ['i-sistema-operativo','Sistema operativo, processi, memoria e file system',1,'os'],
 ['i-media','Immagini, audio, campionamento e quantizzazione',1,'media-data'],
 ['i-strumenti','Videoscrittura, stili, presentazioni e leggibilità',1,'document-layout'],
 ['i-logica','Logica booleana, connettivi e porte logiche',2,'logic'],
 ['i-ricorsione','Ricorsione, stack e passaggio dei parametri',3,'recursion'],
 ['i-matrici','Matrici, record e strutture annidate',4,'matrix'],
 ['i-ordinamenti','Bubble sort, selection sort e quicksort',5,'sorting'],
 ['i-indirizzi','Indirizzi IP, subnet e dispositivi di rete',5,'address'],
 ['i-newton','Approssimazione della radice con Newton',5,'newton'],
 ['i-quadratura','Integrazione numerica con rettangoli e trapezi',5,'quadrature'],
 ['i-montecarlo','Numeri pseudocasuali e metodo Monte Carlo',5,'montecarlo'],
 ['i-taylor','Serie di Taylor, seno e numero e',5,'taylor'],
 ['i-dom','JavaScript, eventi, DOM e interfacce dinamiche',4,'dom'],
 ['i-php','Servizi Web, PHP, form e collegamento ai database',5,'web-service']
 ],
 biology:[
 ['b-enzimi','Enzimi, coenzimi e regolazione dell’attività',3,'enzyme'],
 ['b-linkage','Associazione genica, ricombinazione e genetica non mendeliana',3,'genetic-linkage'],
 ['b-mutazioni','Mutazioni, riparazione e conseguenze sull’espressione',3,'mutation'],
 ['b-virus','Virus, trasferimento genico e cicli di infezione',3,'virus'],
 ['b-sviluppo','Riproduzione, sviluppo embrionale e differenziamento',4,'embryo'],
 ['b-movimento','Scheletro, articolazioni, sarcomero e muscoli',4,'locomotor'],
 ['b-microscopia','Microscopia, scale e rapporto superficie-volume',2,'microscope'],
 ['b-biodiversita','Classificazione, piante, funghi e diversità dei viventi',2,'biodiversity'],
 ['b-evoluzione','Genetica di popolazioni, deriva e speciazione',3,'evolution'],
 ['b-biotecnologie','Sequenziamento, clonazione, CRISPR e controlli',5,'pcr']
 ],
 physics:[
 ['f-pendolo','Pendolo semplice e limite dei piccoli angoli',2,'pendulum',2],
 ['f-centro-massa','Centro di massa, baricentro e stabilità',3,'center-mass',3],
 ['f-bernoulli','Fluidodinamica: portata, continuità e Bernoulli',3,'bernoulli',4],
 ['f-viscosita','Viscosità, Stokes e velocità terminale',3,'viscosity',4],
 ['f-conduzione','Conduzione, convezione e irraggiamento',2,'heat-transfer',5],
 ['f-entropia','Entropia, frigoriferi e pompe di calore',3,'entropy',5],
 ['f-stazionarie','Onde stazionarie, armoniche e risonanza',4,'standing-wave',7],
 ['f-gauss','Flusso elettrico, Gauss e conduttori',4,'gauss',8],
 ['f-kirchhoff','Kirchhoff, generatore reale e resistività',4,'kirchhoff',8],
 ['f-rlc','Corrente alternata, circuiti LC e RLC',5,'rlc',8],
 ['f-energia-relativistica','Lorentz, quantità di moto ed energia relativistica',5,'relativistic-energy',9],
 ['f-compton','Compton, de Broglie e indeterminazione',5,'quantum',9],
 ['f-semiconduttori','Stato solido, semiconduttori e giunzione p-n',5,'semiconductor',9],
 ['f-particelle','Particelle elementari, quark e conservazioni',5,'particles',9],
 ['f-relativita-generale','Relatività generale e limite di Schwarzschild',5,'gravity-frontier',9],
 ['f-cosmologia','Astrofisica, espansione e tempo di Hubble',5,'cosmology',9],
 ['f-decibel','Intensità sonora e livelli in decibel',4,'sound-level',7]
 ],
 chemistry:[
 ['c-concentrazioni','Molarità, molalità e percentuali in massa',3,'concentration',3],
 ['c-colligative','Proprietà colligative e legge di Raoult',3,'colligative',3],
 ['c-solubilita','Prodotto di solubilità, precipitazione e ione comune',4,'solubility',3],
 ['c-idrolisi','Idrolisi dei sali e coppie acido-base',4,'hydrolysis',3],
 ['c-titolazione-debole','Titolazione di acido debole con base forte',4,'weak-titration',3],
 ['c-hess','Legge di Hess, entalpie di formazione e calorimetria',4,'hess',3],
 ['c-orbitali-molecolari','Legame di valenza, orbitali molecolari e bande',3,'molecular-orbitals',2],
 ['c-cristalli','Solidi cristallini, celle e proprietà dei liquidi',3,'crystal',2],
 ['c-reazioni-organiche','Nomenclatura, reattività e reazioni organiche',5,'organic-reactions',4],
 ['c-polimeri','Polimeri di addizione e condensazione',5,'polymer',4],
 ['c-enzimi','Enzimi, cinetica e cofattori',5,'enzyme',4]
 ]
};
extras.computing.push(...CppCourse.labs,...PythonCourse.labs);
for(const [subject,rows] of Object.entries(extras))for(const [id,title,year,model,cat] of rows)add(subject,id,title,year,model,null,cat);
for(const stage of CppCourse.stages){const grade=S.computing.years.find(y=>y.year===stage.year);grade.units.unshift({id:'cpp-'+stage.year,title:stage.title,topics:[stage.intro,'Codice C/C++ commentato, tracce ed esercizi progressivi'],labs:stage.ids,theory:stage.ids,missing:[]});}
for(const stage of PythonCourse.stages){const grade=S.computing.years.find(y=>y.year===stage.year);grade.units.unshift({id:"python-"+stage.year,title:"Python · "+stage.title,topics:[stage.intro,"Programmi Python eseguibili e verifiche con casi limite"],labs:stage.ids,theory:stage.ids,missing:[]});}
S.computing.references.push({title:"Tutorial ufficiale Python 3",url:"https://docs.python.org/3/tutorial/",note:"Sintassi, libreria standard, strutture dati ed eccezioni del percorso Python."});
// Riutilizza il costruttore di programma, conservando gli argomenti precedenti.
for(const subject of ['physics','chemistry','mathematics','computing','biology','finance']){
 const cat=S[subject];cat.references.push(...sources[subject].map(([title,url])=>({title,url,note:'Fonte primaria per il confronto dei contenuti; testi ed esercizi della suite sono originali.'})));
 cat.caseCount=Object.values(cat.cases).reduce((n,c)=>n+c.length,0);cat.curriculum=S.makeCurriculum(cat);
}
const originalState=S.state;S.state=(id,p,t)=>E.registry[id]?E.state(id,p,t):originalState(id,p,t);
const draw=ScienceView.draw2D;ScienceView.draw2D=(canvas,lab,p,t)=>{
 if(!lab.course){draw(canvas,lab,p,t);return;}
 const host=document.querySelector('#course-scene');if(!host)return;
 const entry=E.registry[lab.id],key=lab.id+JSON.stringify(p);
 if(host.dataset.renderKey!==key){host.innerHTML=CourseVisuals.render(entry.model,p);host.dataset.renderKey=key;}
};
function controlText(lab,p){return lab.controls.map(c=>`${c[1]}: ${c[7]?c[7][p[c[0]]-c[2]]:fmt(p[c[0]])+' '+c[6]}`).join('; ');}
const fmt=v=>typeof v==='number'?v.toLocaleString('it-IT',{maximumSignificantDigits:8}):String(v);
const steps=a=>`<ol class="study-steps">${a.map(s=>`<li>${e(s)}</li>`).join('')}</ol>`;
const priorLesson=LearningContent.lesson;
LearningContent.lesson=(lab,p,scenario)=>{
 if(!lab.course)return priorLesson(lab,p,scenario);
 const entry=E.registry[lab.id],m=E.models[entry.model],catalog=S[lab.subject],r=E.evaluate(entry.model,p),caseList=catalog.cases[lab.id];
 const examples=caseList.map((cs,i)=>{const q=cs.question(cs.params);return `<article class="study-example"><span class="eyebrow">CASO ${e(cs.level)}</span><h3>${e(q.text)}</h3><p class="tiny-note">${e(controlText(lab,cs.params))}</p><details><summary>Mostra il procedimento completo</summary>${steps(m.method)}<p class="worked-example">${e(q.explain)}</p><strong>Risultato: ${e(fmt(q.answer))} ${e(q.unit)}</strong></details>${Study.quiz(lab.subject+':'+lab.id+':example:'+i,q,lab.subject)}</article>`;}).join('');
 const snippets=lab.subject==='computing'&&window.CourseCode?.[entry.model];
 const code=snippets?`<h3>Codice da leggere insieme alla traccia</h3><p>${entry.model.startsWith('python-')?'Programmi Python 3 completi: leggi input e output dichiarati, scarica il sorgente o usa Scrivi codice per provare le tue soluzioni. La scena parametrica rimane la traccia del modello assegnato.':'Esempi commentati: quelli con main sono programmi completi; per i frammenti completa librerie, ingressi e programma principale nel tuo ambiente. Il simulatore esegue il modello assegnato; questi testi non vengono interpretati come programmi.'}</p>${Object.entries(snippets).map(([language,source])=>`<details class="course-code"><summary>${e(language==='python'&&PythonCourse.examples[entry.model]?'Python 3':language.toUpperCase())} · mostra il codice commentato</summary><pre><code>${e(source)}</code></pre>${language==='python'&&PythonCourse.examples[entry.model]?`<a class="secondary" download href="examples/python/${entry.model}.py">Scarica programma Python</a><p>Input: <code>${e(PythonCourse.examples[entry.model].input||'(nessuno)')}</code></p><p>Output atteso:</p><pre>${e(PythonCourse.examples[entry.model].output)}</pre>`:source.includes('int main(')&&['c','cpp'].includes(language)?`<a class="secondary" download href="examples/${language}/${entry.model}.${language}">Scarica programma ${language==='c'?'C':'C++'}</a>`:''}</details>`).join('')}`:'';
 return `<section class="lesson theory-lesson"><span class="eyebrow">TEORIA E TECNICHE DI RISOLUZIONE</span><h2>${e(lab.title)}</h2>${(entry.base?.theory?[entry.base.theory,m.theory]:[m.theory]).map(t=>`<p>${e(t)}</p>`).join('')}<h3>Formulario e condizioni</h3><div class="formula-table-wrap"><table class="formula-table"><thead><tr><th>Relazione</th><th>Significato</th><th>Unità</th><th>Condizioni</th></tr></thead><tbody>${m.formulas.map(f=>`<tr>${f.map(x=>`<td>${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${code}<h3>Come impostare la soluzione</h3>${steps(m.method)}${Study.diagram(m.method.join(' > '),'Schema del ragionamento')}<h3>Esempio con i parametri correnti</h3><p>${e(controlText(lab,p))}</p>${steps(r.work)}<h3>Tre esempi svolti e verifiche</h3>${examples}${entry.base?`<h3>Un altro esempio da ricostruire</h3><p>${e(entry.base.task)}</p><details><summary>Mostra la soluzione dell’esempio</summary>${steps(entry.base.steps)}</details><h3>Comprensione del concetto</h3>${Study.quiz(entry.base.id,entry.base.quiz,lab.subject)}`:''}<h3>Ipotesi, errori e limiti</h3><p>${e(m.limits)}</p><p>Una previsione va verificata con tutte le condizioni: controlla dominio o precondizioni, unità, segni e scala. Le figure aiutano il ragionamento; non sostituiscono una dimostrazione né tutte le caratteristiche del sistema reale.</p></section>`;
};
const experiment=SciencePanels.experiment;SciencePanels.experiment=(lab,p,scenario)=>{
 if(!lab.course)return experiment(lab,p,scenario);
 const entry=E.registry[lab.id],m=E.models[entry.model],r=E.evaluate(entry.model,p);
 return `<section class="lesson"><span class="eyebrow">ESPERIMENTO GUIDATO</span><h2>Prevedi, modifica, spiega</h2><p>${e(m.theory.split('. ')[0])}.</p>${steps([`Prima di toccare i controlli, prevedi ${r.values[0][0].toLowerCase()}.`,`Modifica “${lab.controls.find(c=>!c[7])?.[1]||lab.controls[0][1]}” di un passo ammesso e confronta il risultato. Lascia gli altri parametri invariati.`,`Annota dati e previsione: ${m.formulas[0][0]}.`,`Ripeti con un secondo valore. Spiega il cambiamento usando il modello, poi risolvi i tre livelli della sfida.`])}<h3>La scena in parole</h3><p>${e(r.work.join(' '))}</p>${Study.diagram(m.method.join(' > '),'Procedura dell’esperimento')}<button class="primary" data-tab="challenge">Apri la sfida →</button><h3>Condizioni dell’esperimento</h3><p>${e(m.limits)}</p></section>`;
};
function coverage(){return `<section class="lesson"><span class="eyebrow">CONFRONTO CON I TESTI ADOTTATI · 15 NOVEMBRE 2026</span><h1>Copertura e fonti</h1><p>Confronto degli elenchi 1BST–5BST del Majorana–Giorgi di Genova, anno 2026/27, con gli indici editoriali reperibili e la programmazione corrente del dipartimento di informatica. Sono escluse le altre materie, comprese le scienze della Terra. FinanceLab è un percorso aggiuntivo in cinque moduli, basato sulle risorse educative di Banca d’Italia e CONSOB; non deriva dai testi scolastici adottati.</p><p>Un argomento è collegato a un modello rappresentativo con teoria, formule, ipotesi, tre casi e una scena specifica. Questo indica disponibilità di attività, non equivalenza a un intero capitolo del manuale. Gli indici dei volumi di matematica 1 e 2 consultati sono della configurazione con Tutor della stessa terza edizione. Per il Manuale blu 4ª edizione sono stati verificati i materiali editoriali disponibili, non un indice completo per ogni fascicolo. Informatica distingue il percorso C++ da quello alternativo Web/JS: la presenza di un’adozione libera non identifica da sola il programma della sezione.</p>${Object.entries(sources).map(([subject,refs])=>`<h2>${e(S[subject].name)}</h2><p>${S[subject].labs.length} laboratori · ${S[subject].caseCount} casi su tre livelli.</p><ul>${refs.map(([title,url])=>`<li><a href="${url}" target="_blank" rel="noopener">${e(title)}</a></li>`).join('')}</ul><details><summary>Integrazioni e modelli disponibili</summary><ul>${audit.filter(x=>x.subject===subject).map(x=>`<li><button class="secondary" data-lab="${x.id}" data-course-subject="${subject}">${x.year}ª · ${e(x.title)}</button> · ${e(x.visual)}</li>`).join('')}</ul></details>`).join('')}<h2>Stato della verifica</h2><p>Le verifiche automatiche controllano parametri, risultati finiti, casi, collegamenti e scene. La correttezza didattica complessiva e l’esatta sequenza annuale richiedono anche la revisione con il docente; una voce generica nel programma non certifica la copertura di ogni paragrafo del libro.</p></section>`;}
document.addEventListener('click',event=>{if(event.target.closest('[data-coverage]')){document.querySelector('#main').innerHTML=coverage();document.querySelector('#breadcrumb').textContent='Copertura e fonti';window.scrollTo(0,0);}});
return {audit,sources,coverage};
})();
