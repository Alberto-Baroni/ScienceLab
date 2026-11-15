(()=>{
const S=ScienceCatalogs,phys=S.physics;
const additions={misurazione:['strumenti'],matematica:['proporzioni'],statica:['equilibrio-funi'],termologia:['temperatura','calorimetria','passaggi','gas'],'ottica-geometrica':['rifrazione','lenti'],rotazioni:['rotazione'],urti:['impulso','urti-obliqui'],gravitazione:['orbite'],riferimenti:['rotante'],termodinamica:['cinetica-gas','termodinamica','carnot'],onde:['onde','doppler'],'ottica-fisica':['interferenza','diffrazione'],elettrostatica:['coulomb','condensatori'],circuiti:['circuiti','rc'],magnetismo:['magnetismo','lorentz','conduttore'],induzione:['induzione','induttanza','trasformatore'],maxwell:['maxwell'],relativita:['relativita'],moderna:['corpo-nero','fotoelettrico','dualismo','bohr','nucleare']};
for(const year of phys.years)for(const unit of year.units){unit.labs=[...new Set([...unit.labs,...(additions[unit.id]||[])])];unit.theory=[...new Set([...unit.theory,...(additions[unit.id]||[])])];unit.missing=[];}
const u=(id,title,topics,labs)=>({id,title,topics,labs,theory:labs,missing:[]});
S.chemistry.years=[
 {year:1,title:'Materia, misure e fondamenti',units:[
  u('materia','Materia e classificazioni',['Proprietà della materia','Sostanze pure, elementi e composti','Miscugli omogenei ed eterogenei'],['c-materia']),
  u('separazioni','Separare un miscuglio',['Filtrazione e decantazione','Distillazione e cromatografia','Scelta della tecnica e recupero'],['c-separazione']),
  u('fasi','Stati e passaggi di stato',['Modello particellare','Calore sensibile e latente','Curva di riscaldamento'],['c-fasi']),
  u('leggi','Leggi ponderali e Dalton',['Lavoisier e Proust','Proporzioni multiple','Teoria atomica e limiti storici'],['c-leggi','c-dalton']),
  u('mole','Mole, massa molare e soluzioni',['Quantità di sostanza e numero di entità','Massa molare','Concentrazione e diluizione'],['c-mole','c-soluzioni']),
  u('atomo','Atomo e primo incontro con la tavola',['Protoni, neutroni ed elettroni','Isotopi e ioni','Numero atomico e periodicità'],['c-atomo','c-periodica'])
 ]},
 {year:2,title:'Periodicità, legami e biomolecole',units:[
  u('periodica','Leggere la tavola periodica',['Famiglie e periodi','Raggio atomico','Elettronegatività ed energia di ionizzazione'],['c-periodica']),
  u('legami','Legame chimico',['Ionico','Covalente polare e apolare','Metallico'],['c-legami']),
  u('acqua','Forze intermolecolari e acqua',['London e dipolo-dipolo','Legame a idrogeno','Geometria, polarità e densità dell’acqua'],['c-acqua','c-vsepr']),
  u('nomenclatura','Composti e nomenclatura inorganica',['Ossidi, idrossidi, acidi e sali','Numeri di ossidazione','Nomi Stock e tradizionali'],['c-nomenclatura']),
  u('biomolecole','Introduzione alle biomolecole',['Carboidrati','Lipidi','Proteine e acidi nucleici'],['c-biomolecole'])
 ]},
 {year:3,title:'Modelli atomici e struttura molecolare',units:[
  u('modelli','Dalla luce ai modelli atomici',['Fotoni e doppia natura','Bohr e spettri dell’idrogeno','Limiti delle orbite classiche'],['c-bohr']),
  u('orbitali','Meccanica quantistica e configurazioni',['Numeri quantici','Orbitali e spin','Pauli, Hund, Aufbau ed eccezioni'],['c-orbitali','c-configurazioni']),
  u('periodicita','Proprietà periodiche e famiglie',['Relazione con la configurazione','Tendenze ed eccezioni','Dati degli elementi'],['c-periodica','c-configurazioni']),
  u('geometria','Geometria molecolare e ibridazione',['VSEPR','Geometria elettronica e molecolare','Ibridazione descrittiva e limiti'],['c-vsepr','c-legami'])
 ]},
 {year:4,title:'Reazioni, equilibri ed elettrochimica',units:[
  u('stechiometria','Reazioni e stechiometria',['Bilanciamento','Reagente limitante','Resa teorica ed effettiva'],['c-bilanciamento','c-stechiometria']),
  u('termodinamica','Termodinamica chimica',['Calore ed entalpia','Entropia ed energia libera','Spontaneità e cinetica'],['c-termochimica']),
  u('cinetica','Cinetica chimica',['Concentrazione e velocità','Temperatura e Arrhenius','Catalisi e tempo di dimezzamento'],['c-cinetica']),
  u('equilibrio','Equilibrio e Le Chatelier',['Costante e quoziente di reazione','Perturbazioni','Effetto della temperatura'],['c-equilibrio']),
  u('acidi','Acidi, basi e analisi delle soluzioni',['Arrhenius, Brønsted-Lowry e Lewis','pH e autoionizzazione','Tamponi e titolazioni'],['c-ph','c-tampone','c-titolazione','c-soluzioni']),
  u('elettrochimica','Redox, pile ed elettrolisi',['Ossidazione e riduzione','Anodo, catodo e Nernst','Leggi di Faraday'],['c-redox','c-elettrolisi'])
 ]},
 {year:5,title:'Organica, stereochimica e biochimica',units:[
  u('carbonio','Il carbonio e gli idrocarburi',['Legami e tetravalenza','Alcani, alcheni e alchini','Benzene e aromaticità'],['c-idrocarburi']),
  u('funzioni','Gruppi funzionali e nomenclatura',['Alcoli ed eteri','Aldeidi e chetoni','Acidi, esteri e ammine'],['c-funzionali']),
  u('isomeria','Isomeria costituzionale e stereoisomeria',['Catena e funzione','Isomeria geometrica','Chiralità ed enantiomeri'],['c-isomeria']),
  u('biochimica','Struttura e funzione delle biomolecole',['Zuccheri e polisaccaridi','Triacilgliceroli, membrane e lipidi','Peptidi e proteine','Nucleotidi, DNA e RNA'],['c-carboidrati','c-lipidi','c-proteine','c-nucleici']),
  u('metabolismo','Metabolismo energetico',['Glicolisi','Ossidazione del piruvato e ciclo di Krebs','Fosforilazione ossidativa e bilanci convenzionali'],['c-metabolismo'])
 ]}
];
function make(subject){const years=subject.years,e=LearningContent.escape,available=y=>[...new Set(y.units.flatMap(u=>u.labs))];for(const lab of subject.labs)lab.years=years.filter(y=>y.units.some(u=>u.labs.includes(lab.id)||u.theory.includes(lab.id))).map(y=>y.year);
 const render=(year,progress={})=>{const grade=years.find(y=>y.year===year)||years[0],ids=available(grade),done=ids.filter(id=>progress[id]).length,labById=id=>subject.labs.find(l=>l.id===id);return `<div class="heading-row"><div><span class="eyebrow">${subject.title.toUpperCase()} · ${subject.id==='finance'?'EDUCAZIONE FINANZIARIA':'PROGRAMMA DEL LICEO'}</span><h1>Il tuo percorso di ${subject.name.toLowerCase()}</h1><p class="subtitle">${subject.id==='finance'?'Cinque moduli progressivi, dalle spese quotidiane agli strumenti finanziari.':'Cinque anni di esperimenti, teoria, curiosità ed esercizi. La scansione segue il programma scelto per la suite.'}</p></div></div><div class="grade-picker" role="group" aria-label="${subject.id==='finance'?'Modulo del corso':'Classe del liceo'}">${years.map(y=>`<button class="grade-card ${y.year===grade.year?'selected':''}" data-grade="${y.year}" aria-pressed="${y.year===grade.year}"><strong>${subject.id==='finance'?'Modulo '+y.year:y.year+'ª classe'}</strong><span>${e(y.title)}</span><small>${available(y).length} laboratori</small></button>`).join('')}</div><section class="grade-intro"><div><span class="eyebrow">${subject.id==='finance'?'MODULO '+grade.year:'CLASSE '+grade.year+'ª'}</span><h2>${e(grade.title)}</h2></div><p>${done} di ${ids.length} laboratori con almeno un’attività completata.<br><span>Gli argomenti sono collegati a modelli interattivi. Le ipotesi e i limiti sono visibili in ogni laboratorio.</span></p></section><section class="curriculum-units" aria-label="Argomenti della classe ${grade.year}">${grade.units.map((unit,i)=>`<article class="curriculum-unit" data-unit="${unit.id}"><div class="unit-heading"><span class="unit-index">${String(i+1).padStart(2,'0')}</span><h3>${e(unit.title)}</h3><span class="coverage interactive">Laboratori disponibili</span></div><ul class="unit-topics">${unit.topics.map(t=>`<li>${e(t)}</li>`).join('')}</ul><div class="unit-links"><h4>Esperimenti e simulazioni</h4>${unit.labs.map(id=>`<button class="secondary" data-lab="${id}">${e(labById(id).title)} →</button>`).join('')}</div><div class="unit-theory"><span>Teoria e formulario:</span> ${unit.theory.map(id=>`<button data-theory-lab="${id}">${e(labById(id).title)}</button>`).join('')}</div></article>`).join('')}</section><section class="lesson"><h2>Usare il percorso</h2><p>Per ogni argomento puoi esplorare i parametri, formulare una previsione, risolvere casi facile/medio/difficile e consultare il modello teorico. I modelli didattici rappresentano fenomeni selezionati: le semplificazioni sono indicate, e una rappresentazione molecolare o quantistica non è una fotografia del sistema reale.</p><p>I progressi restano in questo browser e sono separati per materia.</p></section>`;};return {years,available,render,state:()=> 'interactive'};
}
S.makeCurriculum=make;S.physics.curriculum=make(S.physics);S.chemistry.curriculum=make(S.chemistry);S.finish();
})();
