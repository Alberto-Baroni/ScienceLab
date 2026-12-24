/* Teoria contestuale: nessuna modifica ai parametri o ai progressi del laboratorio. */
window.TheorySupport=(()=>{
'use strict';
const e=LearningContent.escape;
const fmt=v=>typeof v==='number'?v.toLocaleString('it-IT',{maximumSignificantDigits:8}):String(v);
const list=items=>`<ol class="study-steps">${items.map(x=>`<li>${e(x)}</li>`).join('')}</ol>`;
const topics={};
function topic(ids,why,example,limit,mistake){for(const id of ids.split(' '))topics[id]={why,example,limit,mistake};}
topic('vettori prodotti','Le componenti sono proiezioni sugli assi: sommare per componenti conserva direzione e verso. Il modulo si calcola soltanto dopo la somma.',
 'A=(3,0), B=(0,4): R=(3,4), |R|=5. A·B=0 e (A×B)z=12. Il valore 7 è la somma dei moduli, non il modulo della somma.',
 'A=(3,0), B=(−3,0): R=0. Il vettore nullo non ha direzione né versore. Per vettori paralleli il prodotto vettoriale è zero; per vettori perpendicolari è zero quello scalare.',
 'Il prodotto vettoriale cambia segno scambiando i fattori; quello scalare no.');
topic('rettilineo','L’area con segno sotto v(t) dà lo spostamento; la pendenza di x(t) dà la velocità. Accelerazione negativa significa variazione verso −x, non sempre rallentamento.',
 'Con x₀=0, v₀=4 m/s, a=−2 m/s²: a 2 s il corpo è a 4 m e si ferma istantaneamente. A 4 s torna a 0 m con v=−4 m/s: spostamento nullo, distanza percorsa 8 m.',
 'Se a=0 si ottiene x=x₀+v₀t. Se anche v₀=0, la posizione resta costante. La formula del tempo di arresto −v₀/a non si usa con a=0.',
 'Non confondere spazio percorso, spostamento e posizione; dopo l’arresto il modello ad accelerazione costante può invertire il moto.');
topic('proiettile lancio-quota','Si risolvono separatamente le componenti orizzontale e verticale usando lo stesso tempo; il terreno stabilisce quando termina la traiettoria.',
 'Da terra con v₀=10 m/s, θ=30°, g=10 m/s²: T=1 s, R=5√3≈8,66 m, altezza massima 1,25 m. Al vertice vy=0, ma vx=5√3 m/s.',
 'Un lancio verticale ha gittata zero. Un lancio orizzontale da quota h>0 cade in √(2h/g); con h=0 incontra subito il terreno. A gravità nulla le formule che dividono per g non valgono.',
 'Gli angoli complementari danno la stessa gittata solo per quota iniziale e finale uguali, senza resistenza dell’aria.');
topic('newton','Prima si sceglie il corpo e si disegnano le forze che agiscono su di esso. L’attrito statico assume il valore necessario all’equilibrio fino alla soglia.',
 'Con m=2 kg, g=10 m/s² e μ=0,3 la soglia è 6 N: una spinta di 4 N è bilanciata da 4 N di attrito. Con 10 N, nel modello che usa lo stesso μ in scorrimento, a=(10−6)/2=2 m/s².',
 'Alla soglia F=μmg l’equilibrio limite è ancora possibile. Con μ=0 e F=0 il corpo conserva la velocità iniziale: non deve necessariamente essere fermo.',
 'Azione e reazione agiscono su corpi diversi. Non si cancellano nel diagramma delle forze di un solo corpo.');
topic('energia','Il lavoro della risultante cambia l’energia cinetica. Una forza conservativa permette di sostituire il suo lavoro con −ΔU.',
 'Una massa di 2 kg cade da 5 m, con g=10 m/s²: U iniziale=100 J, K finale=100 J e v=10 m/s. La velocità non dipende dalla massa in questo modello.',
 'Una forza perpendicolare allo spostamento compie lavoro nullo. A quota zero U può essere zero senza che sia zero anche K. Con dissipazione si conserva l’energia totale, non necessariamente K+U.',
 'Scegli una quota zero e mantienila in tutto il bilancio. Il lavoro di una singola forza non coincide sempre con ΔK.');
topic('urti','Si conserva la quantità di moto se l’impulso esterno è trascurabile; la restituzione descrive quanto velocemente i corpi si separano.',
 '2 kg a 3 m/s urtano 1 kg fermo e restano uniti: v=6/3=2 m/s. K passa da 9 J a 6 J: i 3 J diventano energia interna e deformazione.',
 'Con e=1 e masse uguali le velocità si scambiano. Con e=0 le velocità finali coincidono. Quantità di moto iniziale nulla non implica energia cinetica nulla.',
 'Non imporre la conservazione dell’energia cinetica a un urto anelastico.');
topic('leva leva-primo leva-secondo leva-terzo','Il momento è forza per braccio perpendicolare. L’equilibrio richiede anche che il fulcro fornisca la reazione necessaria.',
 '30 N con braccio di 2 m producono 60 N·m: bastano 20 N con braccio opposto di 3 m per equilibrare i momenti.',
 'Una forza la cui retta d’azione attraversa il fulcro ha braccio zero e momento nullo. Non può equilibrare un momento non nullo, qualunque sia il suo modulo.',
 'Il braccio non è sempre la distanza fulcro-punto di applicazione: per una forza inclinata serve il fattore sin θ.');
topic('carrucola-fissa carrucola-mobile paranco','Una fune ideale ha tensione uniforme; il carico è sostenuto dalla somma delle tensioni dei tratti portanti.',
 'Carico di 120 N, quattro tratti verticali portanti: F=30 N. Per alzarlo di 0,5 m si tirano 2 m di fune e si compiono 60 J di lavoro.',
 'Con un solo tratto portante F=mg: si cambia direzione senza ridurre la forza. Più tratti riducono la forza ma aumentano la fune da tirare; non si crea energia.',
 'Conta i tratti che sostengono il blocco mobile, non le ruote.');
topic('stevino pressione','La pressione è forza normale per unità di area; in un fluido fermo l’incremento con la profondità è ρgh.',
 'Acqua con ρ=1000 kg/m³, g=10 m/s², h=2 m: pressione relativa 20000 Pa. Con pressione superficiale 100000 Pa, quella assoluta è 120000 Pa.',
 'A profondità zero la pressione relativa è zero, ma quella assoluta coincide con la pressione in superficie.',
 'Non sommare due volte la pressione atmosferica e non confondere Pa con kPa.');
topic('temperatura calorimetria','Il calore è energia trasferita; la temperatura descrive lo stato termico. Una media pesata deriva dal bilancio energetico, non dalla sola media dei termometri.',
 '1 kg d’acqua a 20 °C e 3 kg a 60 °C, senza perdite: Tf=(20+180)/4=50 °C. Il campione freddo assorbe 1·4186·30=125580 J.',
 'Con temperature iniziali uguali non c’è scambio netto. Nella dilatazione, ΔT=0 dà ΔL=0; per raffreddamento ΔL è negativa.',
 'Nelle leggi dei gas usa kelvin. Una differenza di 1 °C equivale a 1 K, ma 0 °C non equivale a 0 K.');
topic('sets','La sottrazione dell’intersezione corregge gli elementi contati due volte nell’unione.',
 'A={1,2,3}, B={3,4}: |A∪B|=3+2−1=4, |A∩B|=1 e |A×B|=6.',
 'Se A e B sono disgiunti l’intersezione è vuota. Se A=B, l’unione ha la stessa numerosità di A. Deve sempre valere 0≤|A∩B|≤min(|A|,|B|).',
 'Appartenenza riguarda un elemento; inclusione riguarda un insieme.');
topic('linear','Le operazioni sui due membri conservano le soluzioni solo quando sono lecite; la divisione richiede un divisore non nullo.',
 '2x+3=11: sottrai 3, ottieni 2x=8 e quindi x=4. Sostituendo: 2·4+3=11.',
 'Con a=0, ax+b=c non ammette soluzioni se b≠c; se b=c ogni reale è soluzione. Questi casi sono teorici quando il cursore impone a>0.',
 'In una disequazione dividere per un numero negativo inverte il verso.');
topic('factor radicals irrational','Una trasformazione algebrica va accompagnata dal dominio: semplificare non rende ammissibili valori esclusi nella formula iniziale.',
 '(x²−9)/(x−3)=x+3 per x≠3. A x=4 entrambe le forme danno 7. Invece √(x²)=|x|: con x=−3 il risultato è 3.',
 'A x=3 la frazione è indefinita, mentre il limite vale 6. L’equazione √(x+2)=−1 non ha soluzioni reali, anche se il quadrato suggerisce x=−1.',
 'Elevare al quadrato può introdurre soluzioni estranee: verifica nell’espressione originale.');
topic('ruffini','Il resto della divisione per x−a è P(a): questo controllo è indipendente dallo schema di Ruffini.',
 'P(x)=x³−2x²+x−3, a=2: Q(x)=x²+1 e R=−1. Infatti (x−2)(x²+1)−1 ricostruisce P(x).',
 'Un resto zero significa che x−a è un fattore. Se a=0 il resto è il termine noto. I coefficienti delle potenze assenti devono comparire come zeri nello schema.',
 'Il coefficiente di x del quoziente non si calcola con la formula del resto: sono risultati distinti.');
topic('statistics','La media usa tutti i valori, la mediana la posizione nell’elenco ordinato; la dispersione misura quanto i valori differiscono.',
 'Dati 2,3,3,12: media 5, mediana 3. Varianza della popolazione=(9+4+4+49)/4=16,5; deviazione standard √16,5≈4,062.',
 'Se tutti i dati valgono 3, media e mediana valgono 3 e deviazione standard zero. Con un solo dato la varianza descrittiva è zero, quella campionaria con divisore n−1 non è definita.',
 'Dichiara se descrivi la popolazione o stimi una varianza campionaria.');
topic('normal bayes probability','Una probabilità riguarda un evento e il suo insieme di riferimento. La probabilità condizionata richiede di aggiornare il denominatore.',
 'Su 1000 messaggi, 100 sono spam. Un filtro segnala il 90% degli spam e il 5% dei 900 non spam: 90 veri positivi e 45 falsi positivi. Tra i segnalati, P(spam)=90/135=2/3.',
 'Se l’evento condizionante ha probabilità zero, il rapporto per la probabilità condizionata non è definito. In una distribuzione continua P(X=x)=0, anche dove la densità è alta.',
 'Non scambiare P(A|B) con P(B|A), né una densità con una probabilità.');
topic('mendel','La tabella di Punnett combina i gameti possibili; le sue frazioni sono probabilità, non quote garantite in ogni famiglia.',
 'Aa×Aa: quattro combinazioni equiprobabili, AA, Aa, aA, aa. P(aa)=1/4, P(eterozigote)=1/2 e P(fenotipo dominante)=3/4 con dominanza completa.',
 'AA×aa dà tutti Aa; aa×aa dà tutti aa. In quattro discendenti da Aa×Aa possono esserci zero recessivi: la probabilità è (3/4)^4=81/256.',
 'Dominante non significa necessariamente più comune né più vantaggioso.');
topic('mitosis meiosis','Conta i cromosomi mediante i centromeri e distingui quantità di DNA, cromatidi e numero di corredi.',
 'Una cellula 2n=4 dopo la replica ha 4 cromosomi duplicati e 8 cromatidi. Dopo meiosi I ogni cellula ha 2 cromosomi duplicati; dopo meiosi II ogni gamete ne ha 2 non duplicati.',
 'La replica raddoppia il DNA senza cambiare la ploidia. In anafase mitotica i cromatidi separati si contano come cromosomi: specifica sempre fase e cellula osservata.',
 'Non confondere un cromosoma duplicato con una coppia di cromosomi omologhi.');
topic('pcr enzyme','Una legge quantitativa descrive un processo solo nelle sue ipotesi: l’amplificazione esponenziale e la saturazione enzimatica sono modelli diversi.',
 'PCR ideale: 1 copia dopo 10 cicli dà 2^10=1024 copie. Michaelis–Menten: con Vmax=6 µmol/min e S=Km, v=3 µmol/min.',
 'PCR a zero cicli: N=N₀. Con efficienza zero non c’è amplificazione. Per un enzima S=0 dà v=0; per S molto maggiore di Km, v tende a Vmax senza superarla nel modello.',
 'La PCR reale non raddoppia indefinitamente; reagenti ed efficienza limitano la crescita.');
topic('c-mole c-soluzioni c-concentrazioni','La mole conta entità tramite la costante di Avogadro; una concentrazione è quantità di sostanza per volume di soluzione.',
 '18 g di una sostanza con M=18 g/mol sono 1 mol. Diluendo 100 mL di soluzione 2 mol/L fino a 500 mL: C₂=2·100/500=0,4 mol/L.',
 'Aggiungere solvente conserva le moli del soluto, non la concentrazione. Il rapporto n/V non è definito a volume zero.',
 'Usa il volume finale della soluzione, non il volume di solvente aggiunto.');
topic('c-ph c-acidi weak-titration','Il pH dipende dalla concentrazione degli ioni idronio nel modello ideale; dissociazione e autoprotolisi dell’acqua determinano quali approssimazioni usare.',
 'Se [H₃O⁺]=10⁻³ mol/L, pH=3. Un tampone con concentrazioni uguali di acido debole e base coniugata ha pH≈pKa nelle condizioni della formula di Henderson–Hasselbalch.',
 'Diluendo un acido forte verso concentrazione zero, il pH tende a quello dell’acqua pura, 7 a 25 °C. La formula −log C da sola fallisce quando l’autoprotolisi non è trascurabile.',
 'All’equivalenza di un acido debole con base forte il pH non è in generale 7.');
topic('fin-compound','Ogni periodo applica il tasso al saldo già comprensivo degli interessi precedenti; un versamento a fine periodo comincia a maturare dal periodo successivo.',
 '1000 € al 5% annuo per due anni diventano 1000·1,05²=1102,50 €. Gli interessi sono 102,50 €, contro 100 € con interesse semplice.',
 'A tasso zero, con N versamenti V a fine mese, M=C+NV: non si divide per zero. A durata zero M=C. +20% e −20% consecutivi danno 1,2·0,8=0,96, una perdita del 4%.',
 'Un rendimento ipotetico costante non descrive le oscillazioni reali; confronta anche versamenti, costi e potere d’acquisto.');
topic('algorithm selection-code cpp-control','Un algoritmo deve specificare cosa accade per ciascun ingresso ammesso; la soglia appartiene a uno dei rami secondo l’operatore scelto.',
 'Sconto del 10% da 100 € inclusi: con 99 € il totale resta 99 €, con 100 € è 90 €, con 101 € è 90,90 €. La prova sul valore 100 distingue >= da >.',
 'Per il massimo di due numeri uguali il risultato è quel numero. Un ciclo con zero iterazioni deve comunque avere un risultato definito, se l’ingresso è ammesso.',
 'Provare soltanto valori lontani dalla soglia può nascondere un errore nel confronto.');
topic('loop recursion cpp-functions','Un ciclo mantiene uno stato e una ricorsione crea chiamate con stati distinti. La terminazione richiede un avanzamento verso un caso base.',
 'Per sommare da 1 a 4 parti da s=0 e aggiungi 1,2,3,4: i saldi sono 1,3,6,10. La formula 4·5/2=10 verifica il risultato.',
 'La somma da 1 a 0 è una somma vuota e vale 0; 0! vale 1. Per una ricorsione del fattoriale, n=0 deve fermarsi senza chiamare n−1.',
 'Non confondere il valore restituito da una funzione con una modifica di una variabile del chiamante.');
topic('array search sorting cpp-memory cpp-strings','Indici, lunghezza e precondizioni stabiliscono quali operazioni sono lecite. La ricerca binaria funziona perché l’ordinamento consente di escludere metà intervallo.',
 'In [1,3,5,7,9,11,13], cercando 9 con indici da zero: esamina indice 3 (7), poi 5 (11), infine 4 (9). Un array di 5 elementi ha ultimo indice 4.',
 'Su un array vuoto una ricerca risponde assente senza leggere elementi. Con un solo elemento basta un confronto. La media di un array vuoto è indefinita: occorre gestire l’assenza di dati.',
 'Non applicare la ricerca binaria a dati non ordinati. In C una stringa richiede anche spazio per il terminatore nullo.');
topic('bits cpp-operators','Una rappresentazione posizionale somma ogni cifra moltiplicata per la potenza della base; il tipo di dato stabilisce intervallo e regole delle operazioni.',
 '101101₂=32+8+4+1=45₁₀=2D₁₆. Otto bit senza segno rappresentano 256 valori, da 0 a 255 inclusi.',
 'In aritmetica intera C/C++, 5/2 dà 2; usando 5.0/2 si ottiene 2,5. Una divisione per zero non è ammessa. Il valore massimo dipende dal tipo, non solo dal numero scritto.',
 'Numero di valori rappresentabili e massimo valore sono quantità diverse.');
topic('bisection newton','Un metodo numerico deve dichiarare ipotesi, errore e criterio di arresto: un risultato approssimato richiede un controllo del residuo.',
 'Per f(x)=x²−2 su [1,2], il punto medio è 1,5 con f=0,25; resta [1,1,5]. Il punto medio successivo è 1,25 con f=−0,4375; resta [1,25,1,5].',
 'Se il punto medio è una radice esatta si può terminare subito. Newton non può usare x−f(x)/f′(x) con derivata nulla. Segni opposti senza continuità non garantiscono una radice.',
 'Un passo piccolo non dimostra da solo che il residuo sia piccolo; verifica f(x) e le ipotesi del metodo.');
topic('quadrature','L’integrale è un’area con segno; rettangoli e trapezi ne approssimano il valore sommando contributi su intervalli piccoli.',
 'Per x² in [0,2] e due intervalli, i trapezi danno (1/2)(0+2·1+4)=3; l’integrale esatto è 8/3. L’errore è 1/3.',
 'L’integrale su un intervallo di ampiezza zero è zero. Una funzione negativa può dare integrale negativo, mentre l’area geometrica resta non negativa.',
 'Aumentare i sottointervalli può migliorare l’approssimazione nelle ipotesi del metodo; non rende ogni risultato esatto.');
topic('oop cpp-oop','L’incapsulamento concentra le regole che mantengono valido lo stato; ogni operazione pubblica deve rispettare il contratto.',
 'Un conto senza scoperto con saldo 100 accetta un deposito di 20 e raggiunge 120. Un prelievo di 150 viene rifiutato e lascia il saldo a 120.',
 'Un prelievo uguale al saldo porta a zero ed è ammesso dal contratto senza scoperto. Importi negativi devono essere gestiti esplicitamente: sottrarli aumenterebbe il saldo.',
 'Un campo pubblico modificabile può aggirare le verifiche dei metodi.');
topic('logic','Una tavola di verità considera tutte le combinazioni degli ingressi; una trasformazione booleana è corretta se conserva ogni uscita.',
 'XOR vale 1 per (0,1) e (1,0), ma vale 0 per (0,0) e (1,1). OR invece vale 1 anche per (1,1).',
 'A AND 0=0, A OR 1=1, A XOR A=0. Sono casi utili per verificare rapidamente una formula e capire le funzioni costanti.',
 'Non scambiare OR inclusivo con XOR esclusivo.');

function catalog(lab){return ScienceCatalogs[lab.subject||'physics'];}
function detail(lab){const model=window.CourseEngine?.registry[lab.id]?.model;return window.PythonCourse?.details[model]||topics[lab.id]||topics[model];}
function parameters(lab,p){return lab.controls.map(c=>`${c[1]}: ${c[7]?c[7][p[c[0]]-c[2]]:fmt(p[c[0]])}${c[6]?' '+c[6]:''}`).join('; ');}
function worked(lab,p,scenario){
 const entry=window.CourseEngine?.registry[lab.id];
 if(entry){const r=CourseEngine.evaluate(entry.model,p);return list(r.work)+`<ul>${r.values.map(v=>`<li><strong>${e(v[0])}:</strong> ${e(lab.visual==='course-relation-table'?CurriculumUnits.format(v[1]):fmt(v[1]))} ${e(v[2])}</li>`).join('')}</ul>`;}
 const q=(scenario||catalog(lab).cases[lab.id]?.[0]||lab).question(p);
 return `<p>${e(q.text)}</p>${list([q.hint,q.explain||q.hint])}<p><strong>Risultato: ${e(fmt(q.answer))} ${e(q.unit||'')}</strong></p>`;
}
function boundaries(lab,p){return lab.controls.filter(c=>c[2]!==c[3]).map(c=>({control:c,cases:[c[2],c[3]].map(value=>({p:{...p,[c[0]]:value},label:c[7]?c[7][value-c[2]]:fmt(value)+(c[6]?' '+c[6]:'')}))}));}
function enrich(lab,p){const d=detail(lab);return `<section class="lesson theory-extension"><h2>Dal concetto alla verifica</h2>${d?`<h3>Perché funziona</h3><p>${e(d.why)}</p><h3>Un esempio concreto</h3><p>${e(d.example)}</p><h3>Casi limite e casi degeneri</h3><p>${e(d.limit)}</p><h3>Un errore da evitare</h3><p>${e(d.mistake)}</p>`:''}<h3>Leggere le formule con i dati giusti</h3><p>Ogni relazione va letta insieme al suo significato e alle condizioni di validità. I dati correnti sono: ${e(parameters(lab,p))}.</p><p>Parti dalla quantità richiesta, individua la relazione che la contiene e controlla le ipotesi. Converti le unità prima di sostituire i numeri; conserva le cifre interne e arrotonda alla fine. Un risultato nullo può indicare equilibrio, simmetria o annullamento di un fattore: va interpretato nel contesto.</p><h3>Esplorare gli estremi, un parametro alla volta</h3><p>Questi sono gli estremi ammessi dai controlli, oppure le prime e ultime opzioni discrete. Gli altri dati restano quelli correnti, riportati sopra. Non rappresentano necessariamente i limiti matematici del fenomeno. Gli esempi qui sotto non modificano l’esperimento.</p>${boundaries(lab,p).map(({control:c,cases})=>`<details class="theory-boundary"><summary>${e(c[1])}: ${e(cases[0].label)} / ${e(cases[1].label)}</summary>${cases.map(x=>`<article><h4>${e(c[1])} = ${e(x.label)}</h4>${worked(lab,x.p)}</article>`).join('')}</details>`).join('')}<p class="tiny-note">Le grandezze sono calcolate con il modello del laboratorio; le ipotesi restano: ${e(lab.assumption)}</p></section>`;}
function formulas(lab){return `<div class="formula-table-wrap"><table class="formula-table"><thead><tr><th>Formula</th><th>Significato</th><th>Unità</th><th>Quando vale</th></tr></thead><tbody>${catalog(lab).knowledge[lab.id].formulas.map(r=>`<tr>${[r[0],r[1],r[2]||'Vedi dati e controlli',r[3]||lab.assumption].map(x=>`<td>${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function open(lab,p,scenario,key){
 let dialog=document.getElementById('theory-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='theory-dialog';dialog.className='theory-dialog';document.body.append(dialog);}
 const k=catalog(lab).knowledge[lab.id],control=lab.controls.find(c=>c[0]===key);
 dialog.innerHTML=`<div class="theory-dialog-bar"><h2 id="theory-dialog-title">${e(lab.title)}</h2><button class="secondary" data-close-theory autofocus>Chiudi teoria</button></div><div class="theory-dialog-body">${control?`<section class="lesson"><h3>Capire il controllo: ${e(control[1])}</h3><p>Valore corrente: ${e(parameters({controls:[control]},p))}. ${control[7]?'Le opzioni rappresentano configurazioni distinte: i codici numerici delle opzioni non sono grandezze fisiche.':'Intervallo del simulatore: '+e(fmt(control[2]))+' – '+e(fmt(control[3]))+' '+e(control[6])+'.'}</p><p>Le relazioni e le ipotesi qui sotto spiegano il ruolo del parametro nel modello. Negli esempi agli estremi trovi il confronto variando soltanto questo controllo.</p></section>`:''}<section class="lesson"><h3>Teoria e formule</h3><p>${e(k.explain)}</p>${formulas(lab)}<h3>Procedimento con i tuoi dati</h3><p>${e(parameters(lab,p))}</p>${worked(lab,p,scenario)}<h3>Ipotesi del modello</h3><p>${e(lab.assumption)}</p></section>${enrich(lab,p)}</div>`;
 dialog.setAttribute('aria-labelledby','theory-dialog-title');dialog.querySelector('[data-close-theory]').onclick=()=>dialog.close();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
const priorLesson=LearningContent.lesson;
LearningContent.lesson=(lab,p,scenario)=>priorLesson(lab,p,scenario)+enrich(lab,p);
return {open,enrich,worked,boundaries,parameters,detail};
})();
