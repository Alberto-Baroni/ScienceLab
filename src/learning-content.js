window.LearningContent=(()=>{
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const table=rows=>`<div class="formula-table-wrap"><table class="formula-table"><thead><tr><th>Formula</th><th>Significato</th><th>Unità</th><th>Quando vale</th></tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>`<td${i===0?' class="math-cell"':''}>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function lesson(lab,p,scenario){const k=KNOWLEDGE[lab.id],q=scenario?scenario.question(p):lab.question(p);return `<section class="lesson theory-lesson"><span class="eyebrow">TEORIA · ${escape(CATEGORIES[lab.cat])}</span><h2>Capire ${escape(lab.title.toLowerCase())}</h2><p>${escape(k.explain)}</p><h3>Formulario completo del laboratorio</h3><p class="tiny-note">${lab.subject==='chemistry'?'Chimica: n quantità di sostanza (mol), M massa molare (g/mol), m massa (g), concentrazioni (mol/L), T temperatura assoluta (K). Volumi in L o mL come indicato; il pH è adimensionale. ':''}Convenzioni fisiche: m massa (kg), t tempo (s), x/y/h lunghezze (m), v velocità (m/s), a e g accelerazioni (m/s²), F forza (N), ρ densità (kg/m³), A area (m²). Angoli in radianti nelle formule, salvo controlli esplicitamente in gradi. Simboli specifici e condizioni sono indicati nella tabella e nei controlli.</p>${table(k.formulas)}<h3>Un esempio con i tuoi parametri</h3><p>${escape(q.text)}</p><div class="worked-example"><strong>Ragionamento</strong><p>${escape(q.hint)}</p><p>${escape(q.explain||q.hint)}</p><strong>Risultato: ${typeof q.answer==='number'?ScienceView.format(q.answer):escape(q.answer)} ${escape(q.unit)}</strong></div><div class="curiosity"><span class="eyebrow">UNA CURIOSITÀ DA VERIFICARE</span><p>${escape(k.curiosity)}</p></div><h3>Ipotesi e limiti</h3><p>${escape(lab.assumption)}</p></section>`;}
const libraryTopics = new Map();
for (const row of `misure strumenti|Metrologia|Incertezza di misura e propagazione degli errori
dimensioni|Analisi dimensionale|Principio di omogeneità dimensionale
vettori|Composizione dei vettori|Regola del parallelogramma e teorema di Pitagora sulle componenti
prodotti|Algebra vettoriale|Prodotto scalare e prodotto vettoriale
rettilineo|Moto rettilineo|Legge oraria e legge della velocità ad accelerazione costante
f-composizione|Composizione del moto nel piano|Composizione dei moti secondo Galileo, principio di indipendenza dei moti, somma vettoriale e teorema di Pitagora
proiettile|Moto parabolico|Principio di indipendenza dei moti di Galileo, moto uniforme orizzontale e caduta libera verticale
circolare|Moto circolare|Relazione fra velocità angolare e tangenziale, accelerazione centripeta
armonico|Moto armonico|Legge di Hooke e secondo principio della dinamica
relativo navigazione|Moto relativo|Trasformazioni di Galileo e composizione delle velocità
newton|Dinamica del punto materiale|Secondo principio della dinamica e legge dell’attrito radente
energia|Energia meccanica|Teorema dell’energia cinetica e conservazione dell’energia meccanica
urti urti-obliqui|Urti e quantità di moto|Conservazione della quantità di moto e bilancio dell’energia cinetica
leva leva-secondo leva-terzo|Equilibrio delle leve|Equilibrio dei momenti e delle forze
carrucola-fissa carrucola-mobile paranco|Macchine semplici|Equilibrio delle forze e conservazione del lavoro nel sistema ideale
rotolamento|Rotolamento senza strisciamento|Conservazione dell’energia e vincolo di puro rotolamento
incontro inseguimento|Moto rettilineo relativo|Legge oraria del moto uniforme e condizione di incontro
frenata viaggio|Cinematica a tratti|Leggi del moto uniforme e uniformemente accelerato
caduta verticale|Moto verticale in gravità uniforme|Legge della caduta libera e conservazione dell’energia meccanica
pozzo|Caduta libera e propagazione del suono|Legge della caduta libera e additività dei tempi di percorrenza
razzo|Dinamica del lancio verticale|Secondo principio della dinamica e legge della caduta libera
pressione|Pressione di contatto|Definizione di pressione media
stevino manometro|Equilibrio idrostatico|Legge di Stevino
pascal|Trasmissione della pressione|Principio di Pascal e conservazione del volume
nave|Galleggiamento|Principio di Archimede ed equilibrio verticale
proporzioni|Proporzionalità e grafici|Proporzionalità diretta, inversa e quadratica
equilibrio-funi|Statica dei sistemi di forze|Equilibrio delle componenti orizzontali e verticali
temperatura|Dilatazione termica|Legge della dilatazione lineare e conversione delle scale termometriche
calorimetria|Scambi di calore|Legge fondamentale della calorimetria e bilancio energetico
passaggi|Transizioni di fase|Calore latente e bilancio energetico
gas|Gas ideali|Equazione di stato e leggi di Boyle, Charles e Gay-Lussac
rifrazione|Ottica geometrica|Legge di Snell e condizione di riflessione totale
lenti|Formazione delle immagini|Equazione dei punti coniugati e ingrandimento trasversale
rotazione|Dinamica rotazionale|Teorema del momento angolare e conservazione del momento angolare
impulso|Impulso e quantità di moto|Teorema dell’impulso
orbite|Gravitazione e orbite|Gravitazione universale e leggi di Keplero
rotante|Sistemi di riferimento rotanti|Forza centrifuga e forza di Coriolis
cinetica-gas|Teoria cinetica dei gas|Equipartizione dell’energia ed equazione di stato
termodinamica|Trasformazioni termodinamiche|Primo principio della termodinamica
carnot f-entropia|Macchine termiche|Secondo principio della termodinamica e teorema di Carnot
onde|Onde periodiche|Relazione fra velocità, frequenza e lunghezza d’onda
doppler|Acustica|Effetto Doppler
interferenza|Interferenza da doppia fenditura|Principio di sovrapposizione e condizioni di interferenza di Young
diffrazione|Diffrazione da fenditura|Principio di Huygens-Fresnel e condizione dei minimi
coulomb|Elettrostatica|Legge di Coulomb e principio di sovrapposizione
condensatori|Capacità elettrica|Capacità del condensatore piano ed energia del campo elettrico
circuiti f-kirchhoff|Reti elettriche|Legge di Ohm e leggi di Kirchhoff
rc|Transitori elettrici|Legge delle maglie e legge di carica e scarica del condensatore
magnetismo|Magnetostatica|Teorema della circuitazione di Ampère
lorentz|Cariche in campo magnetico|Forza di Lorentz e secondo principio della dinamica
conduttore|Forza magnetica su una corrente|Seconda legge di Laplace
induzione induttanza trasformatore|Induzione elettromagnetica|Legge di Faraday-Neumann-Lenz
maxwell|Onde elettromagnetiche|Relazione fra campi elettrico e magnetico e legge di Malus
relativita f-energia-relativistica|Relatività ristretta|Trasformazioni di Lorentz ed equivalenza massa-energia
corpo-nero|Radiazione termica|Leggi di Wien e Stefan-Boltzmann
fotoelettrico|Effetto fotoelettrico|Equazione fotoelettrica di Einstein e relazione di Planck
dualismo|Onde di materia|Relazione di de Broglie e interferenza
bohr|Spettri atomici|Livelli di Bohr e condizione di frequenza per le transizioni
nucleare|Fisica nucleare|Legge del decadimento radioattivo ed equivalenza massa-energia
f-pendolo|Oscillazioni del pendolo|Secondo principio della dinamica e approssimazione dei piccoli angoli
f-centro-massa|Sistemi di punti materiali|Definizione di centro di massa e bilancio dei momenti
f-bernoulli|Fluidodinamica ideale|Equazione di continuità e teorema di Bernoulli
f-viscosita|Dinamica dei fluidi viscosi|Legge di Stokes e principio di Archimede
f-conduzione|Trasmissione del calore|Legge di Fourier della conduzione
f-stazionarie|Onde stazionarie|Principio di sovrapposizione e condizioni ai nodi
f-gauss|Flusso del campo elettrico|Teorema di Gauss e simmetria sferica
f-rlc|Circuiti in corrente alternata|Legge di Ohm in regime sinusoidale e condizione di risonanza
f-compton|Fisica quantistica|Effetto Compton, relazione di de Broglie e principio di indeterminazione
f-semiconduttori|Giunzione p-n|Equazione del diodo di Shockley
f-particelle|Fisica delle particelle|Additività della carica e del numero barionico
f-relativita-generale|Gravitazione relativistica|Soluzione di Schwarzschild e dilatazione gravitazionale del tempo
f-cosmologia|Espansione cosmica|Legge di Hubble-Lemaître
f-decibel|Acustica e intensità sonora|Definizione logaritmica del livello e somma delle intensità incoerenti
mathematics-1|Insiemi e logica|Principio di inclusione-esclusione
mathematics-2 mathematics-3|Algebra dei polinomi|Proprietà distributiva e identità dei prodotti notevoli
mathematics-4|Equazioni e disequazioni|Principi di equivalenza
mathematics-5|Geometria euclidea|Teorema di Pitagora
mathematics-6 m-statistica|Statistica descrittiva|Definizioni di frequenza, media e dispersione
mathematics-7|Geometria analitica della retta|Condizioni di intersezione e parallelismo
mathematics-8 m-irrazionali|Radicali reali|Condizioni di esistenza e proprietà della radice principale
mathematics-9|Algebra di secondo grado|Formula risolutiva e criterio del discriminante
mathematics-10|Disequazioni|Regola dei segni e condizioni di esistenza
mathematics-11|Geometria del cerchio|Rapporti di similitudine fra lunghezze e aree
mathematics-12|Probabilità|Regola del prodotto e probabilità condizionata
mathematics-13|Funzioni reali|Dominio della radice e definizione di funzione inversa
mathematics-14|Geometria delle coniche|Definizioni focali ed equazioni canoniche
mathematics-15 mathematics-18|Goniometria e trigonometria|Identità fondamentale e relazioni sul cerchio goniometrico
mathematics-16|Successioni|Formule del termine generale e della somma di una progressione
mathematics-17|Esponenziali e logaritmi|Proprietà delle potenze e inversione tramite logaritmo
mathematics-19|Numeri complessi|Algebra dei complessi e modulo
mathematics-20|Geometria solida|Formule di superficie e volume
mathematics-21|Calcolo combinatorio|Principio fondamentale del conteggio
mathematics-22 mathematics-23|Limiti e continuità|Algebra dei limiti e condizioni di continuità
mathematics-24|Calcolo differenziale|Definizione di derivata come limite del rapporto incrementale
mathematics-25 m-tecniche-integrali|Calcolo integrale|Teorema fondamentale del calcolo e formula di Newton-Leibniz
mathematics-26|Equazioni differenziali|Separazione delle variabili
mathematics-27|Geometria analitica nello spazio|Equazione del piano e distanza punto-piano
mathematics-28|Distribuzioni discrete|Legge binomiale e legge di Poisson
m-ruffini|Divisione di polinomi|Teorema del resto, teorema di Ruffini e regola di Ruffini
m-trasformazioni|Trasformazioni del piano|Proprietà delle isometrie e delle omotetie
m-bayes|Probabilità condizionata|Teorema di Bayes e teorema della probabilità totale
m-normale|Distribuzione normale|Standardizzazione e funzione di ripartizione
m-ottimizzazione|Ottimizzazione|Teorema di Fermat e criterio della derivata seconda
m-quadratura|Integrazione numerica|Regola dei trapezi
m-newton|Metodi numerici|Metodo delle tangenti di Newton
m-matrici|Algebra lineare|Proprietà di traccia, determinante e simmetria`.split('\n')) {
  const [ids, area, principles] = row.split('|');
  for (const id of ids.split(' ')) libraryTopics.set(id, {area, principles});
}
function libraryTopic(lab, category, knowledge) {
  const topic = window.CurriculumUnits?.topics.get(lab.id);
  if (topic) return topic;
  return libraryTopics.get(lab.id) || {area:category, principles:[...new Set(knowledge.formulas.map(row => row[1]))].slice(0,3).join(' · ')};
}
function library(){return `<div class="heading-row"><div><span class="eyebrow">LA BIBLIOTECA DI ${(window.ScienceCatalogs?.[document.documentElement.dataset.subject]?.title||'ScienceLab').toUpperCase()}</span><h1>Teoria, curiosità e formulari</h1><p class="subtitle">${LABS.length} argomenti · ${Object.values(KNOWLEDGE).reduce((n,k)=>n+k.formulas.length,0)} relazioni, con unità e condizioni di validità.</p></div><button class="secondary" id="print-library">Stampa formulario</button></div><label class="search library-search"><span>⌕</span><input id="library-search" aria-label="Cerca nella teoria" placeholder="Cerca pressione, velocità, incertezza…"></label><div class="library-list">${CATEGORIES.map((cat,i)=>`<section class="library-category"><h2>${cat}</h2>${LABS.filter(l=>l.cat===i).map(l=>{const k=KNOWLEDGE[l.id],topic=libraryTopic(l,cat,k);return `<details class="knowledge-card" data-knowledge="${escape((l.title+' '+topic.area+' '+topic.principles+' '+k.explain+' '+k.formulas.flat().join(' ')).toLowerCase())}"><summary><strong class="library-title">${escape(l.title)}</strong> <span>${k.formulas.length} formule</span><br><small class="library-topic"><b>Macroarea:</b> ${escape(topic.area)}<br><b>${(libraryTopics.has(l.id)||window.CurriculumUnits?.topics.has(l.id))?'Teoremi, leggi e principi':'Relazioni e metodi'}:</b> ${escape(topic.principles)}</small></summary><div class="knowledge-body"><p>${escape(k.explain)}</p>${table(k.formulas)}${window.TheorySupport?.detail(l)?`<h3>Perché funziona</h3><p>${escape(TheorySupport.detail(l).why)}</p><h3>Esempio concreto</h3><p>${escape(TheorySupport.detail(l).example)}</p><h3>Casi limite</h3><p>${escape(TheorySupport.detail(l).limit)}</p>`:''}<button class="secondary" data-theory-lab="${l.id}">Teoria completa ed esempi ai limiti →</button><div class="curiosity"><strong>Curiosità</strong><p>${escape(k.curiosity)}</p></div><p class="assumptions">${escape(l.assumption)}</p><button class="secondary" data-lab="${l.id}">Apri il laboratorio →</button></div></details>`;}).join('')}</section>`).join('')}</div><section class="lesson"><h2>Fonti e riferimenti didattici</h2>${REFERENCES.map(r=>`<p><a href="${r.url}" target="_blank" rel="noopener">${escape(r.title)}</a><br>${escape(r.note)}</p>`).join('')}<p>Testi, casi e grafici della suite sono originali. Le formulazioni sono adattate al liceo; i modelli ideali e le estensioni solo teoriche sono sempre indicati.</p></section>`;}
return {lesson,library,libraryTopic,escape};
})();
