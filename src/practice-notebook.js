/* Quaderno collegato alle unità effettive del programma di fisica e matematica. */
window.PracticeNotebook = (() => {
  const escape = LearningContent.escape;
  const topics = [];
  function topic(ids, prompt, answer, unit, hint, steps) {
    topics.push({ids: ids.split(' '), prompt, answer, unit, hint, steps});
  }
  topic('rettilineo incontro viaggio', 'Una ciclista percorre 12 km a 12 km/h e torna per la stessa strada a 6 km/h. Qual è la rapidità media su tutto il tragitto?', 8, 'km/h', 'Somma i tempi prima di dividere.', ['Andata: 12/12 = 1 h. Ritorno: 12/6 = 2 h.', 'La distanza totale è 24 km in 3 h. La rapidità media è 24/3 = 8 km/h.', 'Lo spostamento totale è zero: la velocità media vettoriale è quindi nulla.']);
  topic('frenata inseguimento rettilineo', 'Un’auto viaggia a 20 m/s. Dopo 0,5 s di reazione frena con accelerazione costante −5 m/s². Quanti metri percorre prima di fermarsi?', 50, 'm', 'Dividi il moto in due intervalli.', ['Durante la reazione percorre 20 × 0,5 = 10 m.', 'In frenata usa v² − v₀² = 2aΔx. Ottieni Δx = (0 − 400)/(−10) = 40 m.', 'Somma i due tratti: 10 + 40 = 50 m.']);
  topic('caduta verticale pozzo proiettile', 'Una pallina viene lanciata verso l’alto a 20 m/s. Con g = 10 m/s² e attrito trascurabile, di quanto sale rispetto al punto di lancio?', 20, 'm', 'Al culmine la componente verticale della velocità è nulla.', ['Il tempo di salita vale 20/10 = 2 s.', 'La quota aumenta di 20 × 2 − ½ × 10 × 2² = 20 m.', 'Al culmine la velocità si annulla per un istante, ma l’accelerazione resta diretta verso il basso.']);
  topic('circolare armonico f-pendolo', 'Una massa compie 15 oscillazioni complete in 30 s. Quanto vale il periodo?', 2, 's', 'Il periodo misura il tempo di un ciclo completo.', ['Dividi il tempo per il numero di cicli: T = 30/15 = 2 s.', 'Controllo: la frequenza è 15/30 = 0,5 Hz e fT = 1.', 'Da un estremo all’altro passa solo mezzo periodo, cioè 1 s.']);
  topic('newton razzo energia', 'Un carrello di 4 kg parte da fermo. Lo spingono per 3 m con 10 N, contro un attrito costante di 4 N. Quanta energia cinetica acquista?', 18, 'J', 'Usa il lavoro della risultante.', ['La risultante lungo il moto vale 10 − 4 = 6 N.', 'Il lavoro totale è 6 × 3 = 18 J. Per il teorema dell’energia cinetica ΔK = 18 J.', 'Se la forza applicata uguagliasse l’attrito durante lo scorrimento, la variazione di energia cinetica sarebbe zero.']);
  topic('temperatura calorimetria passaggi f-conduzione', 'Si mescolano 100 g di acqua a 80 °C e 300 g a 20 °C in un recipiente isolato di capacità termica trascurabile. A quale temperatura si arriva?', 35, '°C', 'Il calore ceduto è uguale a quello assorbito.', ['Con lo stesso calore specifico, 100(80 − T) = 300(T − 20).', 'Riordina: 14 000 = 400T, quindi T = 35 °C.', 'Il risultato cade tra 20 e 80 °C ed è più vicino alla temperatura della massa maggiore.']);
  topic('gas', 'Un gas ideale occupa 3 L a 300 K. A pressione e quantità di gas costanti viene portato a 450 K. Qual è il volume finale?', 4.5, 'L', 'Usa temperature assolute.', ['V/T resta costante a pressione fissata.', 'Il rapporto delle temperature è 450/300 = 1,5. Il volume finale è 3 × 1,5 = 4,5 L.']);
  topic('lenti rifrazione', 'Una lente sottile convergente ha focale 10 cm. Un oggetto è a 30 cm dalla lente. A quale distanza dalla lente si forma l’immagine reale?', 15, 'cm', 'Per oggetto e immagine reali usa 1/f = 1/p + 1/q.', ['1/q = 1/10 − 1/30 = 2/30 cm⁻¹.', 'Inverti il risultato: q = 15 cm. L’ingrandimento vale −15/30 = −0,5.', 'Se p tende alla focale da sopra, q cresce senza limite.']);
  topic('mathematics-7', 'Due tariffe costano 4 + 2x e 10 + 0,5x euro per x km. A quanti km hanno lo stesso costo?', 4, 'km', 'L’intersezione richiede lo stesso costo per lo stesso x.', ['Uguaglia le espressioni: 4 + 2x = 10 + 0,5x.', 'Sottrai 4 e 0,5x: 1,5x = 6, quindi x = 4.', 'Entrambe le tariffe danno 12 euro. Con pendenze uguali e quote iniziali diverse non si incontrerebbero.']);
  topic('mathematics-8', 'Per x = −5, quanto vale √(x²) + x?', 0, '', 'La radice quadrata principale è non negativa.', ['x² = 25. La radice principale di 25 vale 5.', 'Sommando x si ottiene 5 − 5 = 0.', 'In generale √(x²) = |x|. Sostituire direttamente x alla radice darebbe qui il segno sbagliato.']);
  topic('mathematics-9', 'Un rettangolo ha area 24 cm² e un lato supera l’altro di 2 cm. Quanto misura il lato minore?', 4, 'cm', 'Imposta l’area in funzione del lato minore x.', ['x(x + 2) = 24 diventa x² + 2x − 24 = 0.', 'Scomponi: (x − 4)(x + 6) = 0. Le radici sono 4 e −6.', 'Una lunghezza deve essere positiva. Il rettangolo misura 4 per 6 cm.']);
  topic('mathematics-10', 'Quanti interi soddisfano (x − 1)/(x + 2) ≤ 0?', 3, '', 'Distingui uno zero del numeratore da uno del denominatore.', ['Escludi −2 dal dominio. Il numeratore si annulla in 1.', 'Il rapporto è negativo fra −2 e 1, positivo all’esterno. Il valore 1 dà zero ed è ammesso.', 'Gli interi in (−2, 1] sono −1, 0 e 1: tre soluzioni.']);
  topic('mathematics-11', 'Due cerchi hanno raggi nel rapporto 3 a 2. Se il minore ha area 16π cm², quale numero moltiplica π nell’area del maggiore?', 36, '', 'Le aree scalano con il quadrato del rapporto lineare.', ['Il rapporto delle aree è (3/2)² = 9/4.', 'Moltiplica 16π per 9/4: ottieni 36π cm².', 'La circonferenza aumenta invece di un fattore 3/2.']);
  topic('mathematics-12', 'In un sacchetto ci sono 3 palline rosse e 2 blu. Estrai due palline senza reinserimento. Qual è la probabilità di averle entrambe rosse?', 0.3, '', 'Aggiorna composizione e totale dopo la prima estrazione.', ['Alla prima estrazione P(rossa) = 3/5.', 'Dopo una rossa restano 2 rosse su 4. Il prodotto è (3/5)(2/4) = 3/10 = 0,3.', 'Con reinserimento la seconda probabilità tornerebbe a 3/5.']);
  topic('m-ruffini', 'Quanto vale il resto della divisione di x³ − 4x + 1 per x + 2?', 1, '', 'Scrivi il divisore nella forma x − a.', ['Qui a = −2. Il teorema del resto dà R = P(−2).', 'Calcola (−2)³ − 4(−2) + 1 = −8 + 8 + 1 = 1.', 'Il resto diverso da zero esclude che x + 2 sia un fattore.']);
  topic('m-statistica', 'Tre verifiche hanno voti 6, 8, 10 e pesi rispettivamente 1, 2, 1. Se il primo voto sale a 8, quanto vale la nuova media ponderata?', 8.5, '', 'Il denominatore è la somma dei pesi.', ['Il nuovo totale ponderato è 8 × 1 + 8 × 2 + 10 × 1 = 34.', 'Dividi per 1 + 2 + 1 = 4. La media è 8,5.', 'La variazione di 2 punti nel primo voto incide per 2/4 = 0,5 sulla media.']);

  topic('urti impulso', 'Un carrello da 2 kg a 3 m/s si aggancia a uno da 1 kg fermo. Trascurando gli impulsi esterni, quanti joule di energia cinetica si perdono?', 3, 'J', 'Trova prima la velocità comune conservando la quantità di moto.', ['Prima dell’urto p = 2 × 3 = 6 kg m/s. Dopo, v = 6/3 = 2 m/s.', 'K iniziale = ½ × 2 × 3² = 9 J. K finale = ½ × 3 × 2² = 6 J.', 'La perdita è 9 − 6 = 3 J.']);
  topic('termodinamica carnot', 'Un gas assorbe 500 J e compie 180 J di lavoro. Di quanto varia la sua energia interna?', 320, 'J', 'Prendi positivo il lavoro compiuto dal gas.', ['Il primo principio dà ΔU = Q − L.', 'Sostituisci 500 − 180 = 320 J. Il segno positivo indica aumento.', 'In un ciclo completo ΔU sarebbe zero perché lo stato finale coinciderebbe con quello iniziale.']);
  topic('onde f-stazionarie', 'Una corda lunga 0,80 m è fissa ai due estremi. La velocità delle onde è 120 m/s. Qual è la frequenza fondamentale?', 75, 'Hz', 'Nel modo fondamentale entra mezza lunghezza d’onda.', ['I due estremi sono nodi. λ = 2L = 1,60 m.', 'f = v/λ = 120/1,60 = 75 Hz. Raddoppiando la lunghezza a pari velocità la frequenza si dimezza.']);
  topic('circuiti f-kirchhoff', 'Due resistori da 6 Ω e 3 Ω sono in parallelo su un generatore ideale da 12 V. Quanta corrente eroga il generatore?', 6, 'A', 'In parallelo i rami hanno la stessa tensione.', ['Nel primo ramo scorrono 12/6 = 2 A. Nel secondo 12/3 = 4 A.', 'Al nodo le correnti si sommano: 2 + 4 = 6 A.', 'Controllo: la resistenza equivalente vale 12/6 = 2 Ω, inferiore a entrambe.']);
  topic('induzione trasformatore', 'Una bobina ha 50 spire. Il flusso per spira passa da 0,020 Wb a zero in 0,10 s. Quanto vale il modulo della f.e.m. media?', 10, 'V', 'Conta il flusso concatenato con tutte le spire.', ['La variazione di flusso per spira ha modulo 0,020 Wb.', 'N |ΔΦ|/Δt = 50 × 0,020 / 0,10 = 10 V.', 'Il verso si ricava dalla legge di Lenz. Un flusso costante darebbe f.e.m. nulla.']);
  topic('fotoelettrico dualismo', 'Fotoni da 3,4 eV illuminano un metallo con lavoro di estrazione 2,1 eV. Quanto vale l’energia cinetica massima degli elettroni emessi?', 1.3, 'eV', 'Un fotone trasferisce la propria energia a un elettrone.', ['K massima = energia del fotone − lavoro di estrazione.', 'Entrambe le energie sono in eV: 3,4 − 2,1 = 1,3 eV.', 'Sotto soglia manca emissione nel modello a singolo fotone.']);
  topic('m-irrazionali', 'Quante soluzioni reali ha √(x + 2) = x?', 1, '', 'Prima di elevare al quadrato imponi il segno del secondo membro.', ['La radice è non negativa, dunque x ≥ 0.', 'Elevando al quadrato si ottiene x² − x − 2 = 0, con candidati 2 e −1.', 'Solo 2 rispetta la condizione e soddisfa √4 = 2.']);
  topic('m-matrici m-trasformazioni', 'Una trasformazione lineare del piano ha matrice con righe (2,1) e (0,3). Qual è l’area dell’immagine di un triangolo di area 4?', 24, 'u²', 'Il fattore di scala delle aree è il modulo del determinante.', ['det A = 2 × 3 − 1 × 0 = 6.', 'Area finale = |6| × 4 = 24. Un determinante nullo schiaccerebbe il triangolo su una retta o su un punto.']);
  topic('mathematics-21 m-bayes', 'Scegli una scatola a caso. A contiene 3 gettoni rossi e 1 blu, B ne contiene 1 rosso e 3 blu. Estrai un gettone a caso dalla scatola scelta ed è rosso. Qual è la probabilità che tu abbia scelto A?', 0.75, '', 'Confronta i due modi di osservare un rosso.', ['P(A e rosso) = ½ × ¾ = ⅜. P(B e rosso) = ½ × ¼ = ⅛.', 'P(rosso) = ⅜ + ⅛ = ½.', 'P(A dato rosso) = (⅜)/(½) = ¾.']);
  topic('mathematics-24 m-ottimizzazione', 'Con 20 m di recinzione si delimita un rettangolo. Qual è la massima area possibile?', 25, 'm²', 'Esprimi l’area in funzione di un solo lato.', ['Dal perimetro segue y = 10 − x, con 0 < x < 10.', 'A(x) = 10x − x². La derivata 10 − 2x si annulla a x = 5.', 'La derivata seconda vale −2 e ai bordi l’area tende a zero. Il massimo è 5 × 5 = 25 m².']);
  topic('m-quadratura m-tecniche-integrali', 'Per f(x) = x² su [0,2], di quanto l’integrale esatto supera la stima ottenuta con due rettangoli sinistri di uguale base?', 5/3, '', 'Separa il valore esatto dalla somma approssimata.', ['La base è 1. Le altezze sinistre sono 0² e 1², quindi la stima è 1.', 'La primitiva x³/3 dà integrale 8/3.', 'La differenza vale 8/3 − 1 = 5/3. La funzione crescente giustifica il segno.']);

  function yearOf(lab) {
    if (!['physics','mathematics'].includes(lab.subject || 'physics')) return;
    return ScienceCatalogs[lab.subject || 'physics'].years.find(year =>
      year.year >= 2 && year.units.some(unit => unit.labs.includes(lab.id)))?.year ?? lab.years?.[0];
  }
  function problemArticle([,prompt,data,method,calculation,check,level,kind], context = '') {
    const label = level ? '<p class="eyebrow">'+escape([level,kind].filter(Boolean).join(' · '))+'</p>' : '';
    return '<article class="worked-problem">'+label+'<h4>'+escape(prompt)+'</h4>'+context+'<p><strong>Dati e ipotesi</strong> '+escape(data)+'</p>'+
      '<details><summary>Mostra lo svolgimento</summary><ol><li>'+escape(method)+'</li><li>'+
      escape(calculation)+'</li></ol><p><strong>Controllo e altri casi</strong> '+escape(check)+'</p></details></article>';
  }
  function mountProblemSearch(container) {
    const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
    const index = WorkedProblems.map(row => {
      const labs = row[0].split(' ').map(id => ScienceCatalogs.byId[id]);
      const catalog = ScienceCatalogs[labs[0].subject || 'physics'];
      const topics = labs.map(lab => LearningContent.libraryTopic(lab, catalog.categories[lab.cat], catalog.knowledge[lab.id]));
      const areas = [...new Set(topics.map(topic => topic.area))].join(' · ');
      const keywords = [catalog.name, areas, ...labs.map(lab => lab.title), ...topics.map(topic => topic.principles), ...row.slice(1)];
      const context = '<p class="tiny-note">'+escape(catalog.name+' · '+areas)+'</p>';
      return {text:normalize(keywords.join(' ')), level:row[6], kind:row[7], html:problemArticle(row, context)};
    });
    container.innerHTML = '<h1>Problemi con svolgimento</h1><label class="search library-search">Parole chiave <input type="search" id="problem-search" placeholder="Es. moto parabolico, attrito, probabilità"></label><p role="status"></p><section class="lesson" id="problem-results"></section>';
    const input = container.querySelector('#problem-search');
    input.closest('label').insertAdjacentHTML('afterend',
      '<label>Livello <select id="problem-level"><option value="">Tutti i livelli</option><option>Base</option><option>Intermedio</option><option>Avanzato</option></select></label> '+
      '<label><input type="checkbox" id="problem-boundary"> Solo casi limite</label>');
    const level = container.querySelector('#problem-level');
    const boundary = container.querySelector('#problem-boundary');
    const results = container.querySelector('#problem-results');
    function filter() {
      const words = normalize(input.value).match(/[\p{L}\p{N}]+/gu) || [];
      const matches = index.filter(entry =>
        (!level.value || entry.level === level.value) &&
        (!boundary.checked || entry.kind === 'Caso limite') &&
        words.every(word => entry.text.includes(word)));
      results.innerHTML = matches.map(entry => entry.html).join('');
      results.hidden = !matches.length;
      container.querySelector('[role=status]').textContent = matches.length === 0 ? 'Nessun problema trovato. Modifica i filtri o le parole chiave.' :
        matches.length === 1 ? '1 problema trovato' : matches.length+' problemi trovati';
    }
    input.addEventListener('input', filter);
    level.addEventListener('change', filter);
    boundary.addEventListener('change', filter);
    filter();
    input.focus();
  }
  function solvedProblems(lab) {
    const problems = WorkedProblems.filter(([ids]) => ids.split(' ').includes(lab.id));
    if (!problems.length) return '';
    return '<section class="lesson"><h3>Problemi con svolgimento</h3>' +
      '<button class="secondary" data-problem-search>Cerca in tutti i problemi</button>'+
      problems.map(row => problemArticle(row)).join('')+'</section>';
  }
  function render(lab, reading = false, observe) {
    const year = yearOf(lab);
    if (!year) return '';
    const subject = lab.subject || 'physics';
    const cases = ScienceCatalogs[subject].cases[lab.id];
    const key = 'quaderno:' + lab.id + ':';
    const cards = [];
    function card(title, data, question, steps) {
      if (typeof question.answer === 'number') {
        // Anche per cariche ed energie microscopiche zero deve restare distinguibile.
        question = {...question, tolerance: Math.abs(question.answer) * 0.002};
      }
      observe?.(question, steps);
      const solution = [...new Set(steps)].map(step => '<li>' + escape(String(step)) + '</li>').join('');
      if (reading) {
        cards.push('<details><summary>' + escape(title) + '</summary>' + data +
          (title === question.text ? '' : '<p>' + escape(question.text) + '</p>') + '<ol>' + solution + '</ol></details>');
        return;
      }
      cards.push('<details><summary>' + escape(title) + '</summary>' + data +
        Study.quiz(key + cards.length, question, subject) +
        '<details><summary>Confronta il procedimento</summary><ol>' + solution + '</ol></details></details>');
    }
    for (const t of topics.filter(item => item.ids.includes(lab.id))) {
      card(t.prompt, '', {text:t.prompt, answer:t.answer, unit:t.unit, hint:t.hint, explain:t.steps.join(' ')}, t.steps);
    }
    // Per ogni obiettivo confronta due esperimenti legali variando un solo controllo.
    cases.forEach((scenario, level) => {
      const base = scenario.params;
      const controls = lab.controls.filter(c => c[3] > c[2]);
      const rounds = year === 2 ? 4 : 2;
      for (let i = 0; i < rounds; i++) {
        const c = controls[(i + level) % controls.length];
        if (!c) continue;
        const ticks = Math.floor((c[3] - c[2]) / c[4] + 1e-9);
        let tick = Math.round(ticks * [0,1,0.25,0.75][i]);
        if (Math.abs(c[2] + tick*c[4] - base[c[0]]) < c[4]/2) tick = tick === 0 ? ticks : 0;
        const p = {...base,[c[0]]: Number((c[2] + tick*c[4]).toPrecision(12))};
        const q = scenario.question(p), before = scenario.question(base);
        const data = '<p>' + escape(TheorySupport.parameters(lab,p)) + '</p>';
        const steps = [q.hint, q.explain || q.hint, 'Risposta: ' + String(q.answer) + ' ' + (q.unit || '')];
        const title = scenario.level + ' · ' + c[1] + ' = ' + (c[7]?.[p[c[0]]-c[2]] ?? p[c[0]]) + ' ' + (c[6] || '');
        if (i % 2 && typeof q.answer === 'number' && typeof before.answer === 'number' && before.text === q.text && before.unit === q.unit) {
          const delta = q.answer - before.answer;
          const answer = Math.abs(delta) <= 1e-12*Math.max(Math.abs(q.answer),Math.abs(before.answer)) ? 'Resta uguale' : delta > 0 ? 'Aumenta' : 'Diminuisce';
          card(title, '<p>Prima prova: '+escape(TheorySupport.parameters(lab,base))+'</p><p>Seconda prova</p>'+data,
            {type:'choice',text:q.text+' Come cambia la risposta dalla prima alla seconda prova?',options:['Aumenta','Diminuisce','Resta uguale'],answer,hint:q.hint,explain:before.explain+' '+q.explain},
            [before.explain || before.hint, ...steps, answer + ' rispetto alla prima prova.']);
        } else card(title,data,q,steps);
      }
    });
    if (reading) return solvedProblems(lab)+'<h3>Altri casi risolti</h3>' + cards.join('');
    return '<section class="lesson"><h2>Quaderno di esercizi · '+year+'ª</h2><p>Prova a rispondere, poi apri il procedimento per confrontare i passaggi.</p>'+cards.join('')+'</section>'+solvedProblems(lab);
  }
  function readingIndex(subject) {
    if (!['physics','mathematics'].includes(subject)) return '';
    const catalog = ScienceCatalogs[subject];
    const groups = [...catalog.years.slice(1),catalog.years[0]].map(year => {
      const ids = [...new Set([...year.units.flatMap(unit => unit.labs),...catalog.labs.filter(lab=>lab.years?.includes(year.year)).map(lab=>lab.id)])];
      return '<optgroup label="'+year.year+'ª classe">'+ids.map(id =>
        '<option value="'+id+'">'+escape(ScienceCatalogs.byId[id].title)+'</option>').join('')+'</optgroup>';
    });
    return '<section class="lesson"><h2>Studia per anno e argomento</h2><label>Teoria e problemi svolti <select id="reading-topic"><option value="">Scegli un argomento</option>'+groups.join('')+'</select></label><div id="reading-chapter"></div></section>';
  }
  function chapter(lab) {
    const k = ScienceCatalogs[lab.subject || 'physics'].knowledge[lab.id];
    return '<h2>'+escape(lab.title)+'</h2><p>'+escape(k.explain)+'</p><h3>Formule e condizioni</h3><ul>'+
      k.formulas.map(row => '<li>'+row.map(escape).join(' · ')+'</li>').join('')+'</ul><p>'+escape(lab.assumption)+'</p>'+render(lab,true);
  }
  return {render,yearOf,readingIndex,chapter,mountProblemSearch};
})();
