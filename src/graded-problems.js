/* Ogni serie parte dalla traccia del laboratorio e propone cinque problemi complementari. */
window.GradedProblems = (() => {
  const {format} = CurriculumUnits;
  const originals = new Map(CurriculumUnits.problems.map(row => [row[0], row]));
  const problems = [];
  const quantity = (value,unit) => format(value)+(unit && unit !== '°' ? ' '+unit : unit);

  function series(id, direct, comparison, basic, advanced, boundary) {
    const model = CourseEngine.models[id];
    const original = originals.get(id);
    const defaults = Object.fromEntries(model.controls.map(control => [control[0], control[5]]));
    const describe = params => model.controls.map(([key,label,,,,,unit]) =>
      label+' = '+quantity(params[key],unit)).join(', ');

    const [target, change, question, check] = direct;
    const params = {...defaults,...change};
    const example = model.solve(params);
    problems.push([id, ...basic, 'Base']);
    problems.push([id, question, describe(params)+'. '+model.limits,
      original[3], example.work[target], check, 'Base']);
    problems.push([...original, 'Intermedio']);

    const [index, variation, prompt, interpretation] = comparison;
    const second = {...defaults,...variation};
    const firstResult = model.solve(defaults);
    const secondResult = model.solve(second);
    const [label, start, unit] = firstResult.values[index];
    const end = secondResult.values[index][1];
    const difference = end - start;
    const outcome = difference === 0 ? 'Il valore resta invariato.'
      : (difference > 0 ? 'Aumenta' : 'Diminuisce')+' di '+quantity(Math.abs(difference),unit)+'.';
    problems.push([id, prompt, model.limits+' Prima prova — '+describe(defaults)+'. Seconda prova — '+describe(second)+'.',
      label+' nella prima prova. '+firstResult.work[index],
      'Seconda prova. '+secondResult.work[index]+' '+outcome, interpretation, 'Intermedio']);
    problems.push([id, ...advanced, 'Avanzato']);
    problems.push([id, ...boundary, 'Avanzato', 'Caso limite']);
  }

  series('f-rampa',
    [1, {a: 60}, 'Quanto preme la cassa su una rampa di 60°?', 'La reazione è metà del peso perché cos 60° = 1/2.'],
    [2, {k: 40}, 'Se raddoppia il coefficiente dinamico, di quanto cambia l’accelerazione?', 'La normale resta costante. Raddoppia soltanto la forza di attrito.'],
    [
      "Quanto impiega una slitta a scendere da ferma?",
      "Rampa liscia lunga 10 m, inclinata di 30°, g = 10 m/s².",
      "Proietta g lungo la discesa. Ottieni 10 sin 30° = 5 m/s².",
      "Da s = at²/2 ricava t = √(20/5) = 2 s.",
      "La velocità finale è 10 m/s. La velocità media di 5 m/s conferma i 10 m."
    ],
    [
      "Una slitta sale una rampa ruvida. Dove si ferma?",
      "v₀ = 8 m/s, sin θ = 0,6, cos θ = 0,8, μ dinamico = 0,25, g = 10 m/s².",
      "In salita sia gravità sia attrito frenano. Il modulo della decelerazione è 10(0,6 + 0,25 × 0,8) = 8 m/s².",
      "Da 0 = 8² − 2 × 8s si ricava s = 4 m, con dislivello 2,4 m.",
      "La slitta si ferma dopo 8/8 = 1 s. Per stabilire se riparte serve il coefficiente di attrito statico."
    ],
    [
      "Si può scendere a velocità costante senza motore?",
      "Corpo già in discesa a 2 m/s, tan θ = 0,4 e μ dinamico = 0,4.",
      "Scomponi la risultante come mg cos θ (tan θ − μ).",
      "La parentesi vale zero. La velocità resta 2 m/s e in 5 s il corpo avanza di 10 m.",
      "La velocità iniziale conta. Con partenza da fermo va verificata l’aderenza."
    ]
  );

  series('f-attrito-statico',
    [0, {m: 8}, 'Quale forza serve a impedire lo scivolamento di un pacco di 8 kg?', 'Confronta il risultato con il limite μₛmg cos θ prima di concludere che il pacco resta fermo.'],
    [1, {a: 60}, 'Passando da 30° a 60°, come varia il massimo attrito disponibile?', 'Aumentando la pendenza diminuisce la normale, anche se il peso non cambia.'],
    [
      "Un libro fermo su un tavolo viene spinto debolmente. Quanto vale l’attrito?",
      "Massa 2 kg, spinta orizzontale 3 N, μₛ = 0,5 e g = 10 m/s².",
      "Il massimo attrito è 0,5 × 20 = 10 N.",
      "Poiché 3 < 10, l’attrito vale 3 N nel verso opposto alla spinta.",
      "Togliendo la spinta anche l’attrito si annulla."
    ],
    [
      "Quali trazioni mantengono in equilibrio un carico sul pendio?",
      "Peso 100 N, sin θ = 0,6, cos θ = 0,8, μₛ = 0,25. Trazione T parallela verso monte.",
      "La componente lungo il piano vale 60 N e l’attrito può valere fino a 0,25 × 80 = 20 N in entrambi i versi.",
      "Serve −20 ≤ T − 60 ≤ 20. Quindi 40 N ≤ T ≤ 80 N.",
      "A 60 N l’attrito è nullo. Oltre 80 N il carico parte in salita."
    ],
    [
      "Se la rampa è inclinata di 45°, il blocco scivola necessariamente?",
      "Corpo inizialmente fermo, μₛ = 1, nessun’altra forza oltre a peso e contatto.",
      "Confronta tan θ con μₛ. A 45° seno e coseno coincidono.",
      "La forza richiesta coincide con il massimo statico. L’equilibrio è possibile al limite.",
      "Un aumento anche minimo dell’angolo supera la soglia."
    ]
  );

  series('f-atwood',
    [0, {a: 7}, 'Se la massa a diventa più pesante di b, quale accelerazione ha b?', 'Il segno negativo indica salita di b.'],
    [1, {b: 9}, 'Quanto cambia la tensione se la seconda massa passa da 5 a 9 kg?', 'La tensione si trova tra i due pesi per entrambe le configurazioni.'],
    [
      "Quanto tempo serve al peso maggiore per scendere di 4 m?",
      "Masse 1 e 3 kg, partenza da fermo, fune e carrucola ideali, g = 10 m/s².",
      "La forza motrice è 20 N sulla massa totale di 4 kg. L’accelerazione è 5 m/s².",
      "Da 4 = 5t²/2 si ricava t = √1,6 ≈ 1,265 s.",
      "L’altro peso sale della stessa distanza."
    ],
    [
      "Ricostruisci la massa ignota osservando il moto della fune.",
      "Massa nota 4 kg in salita con accelerazione 2 m/s². Sistema ideale, g = 10 m/s².",
      "Sulla massa nota T − 40 = 4 × 2, quindi T = 48 N.",
      "Per la massa in discesa 10m − 48 = 2m. Si ricava m = 6 kg.",
      "La risultante sul sistema è 20 N e la massa complessiva 10 kg."
    ],
    [
      "Che cosa accade con due pesi uguali già in movimento?",
      "Due masse di 3 kg, una scende a 1,2 m/s. Corsa libera per 2 s, sistema ideale, g = 10 m/s².",
      "I pesi si bilanciano lungo il vincolo, quindi a = 0 e T = 30 N.",
      "La velocità resta costante. Ogni massa percorre 1,2 × 2 = 2,4 m.",
      "A masse uguali il sistema resta fermo solo se parte da fermo."
    ]
  );

  series('f-grafici',
    [0, {t: 3}, 'Qual è la pendenza se la variazione di velocità dura tre secondi?', 'La pendenza è negativa anche durante il tratto in cui il corpo avanza.'],
    [2, {v: 4}, 'Quanto cambia l’area con segno se la velocità finale passa da −4 a +4 m/s?', 'La differenza fra i grafici è un triangolo di base 6 s e altezza 8 m/s.'],
    [
      "Leggi la velocità da due punti di un grafico posizione-tempo.",
      "Il segmento unisce (2 s, 9 m) e (5 s, 3 m).",
      "La pendenza è il rapporto fra variazione di posizione e intervallo temporale.",
      "v = (3 − 9)/(5 − 2) = −2 m/s.",
      "Il corpo percorre 6 m nel verso negativo. La rapidità è positiva."
    ],
    [
      "Una navetta cambia verso e poi viaggia a velocità costante. Quanta strada percorre?",
      "v passa linearmente da +6 a −2 m/s in 4 s e resta a −2 m/s per altri 3 s.",
      "Lo zero è a 3 s. Prima dell’inversione l’area vale 6 × 3/2 = 9 m. Dopo, il triangolo misura 2 × 1/2 = 1 m.",
      "Somma i moduli e aggiungi il rettangolo finale. La strada è 9 + 1 + 6 = 16 m.",
      "Lo spostamento è invece 9 − 1 − 6 = 2 m."
    ],
    [
      "Un grafico velocità-tempo con area totale nulla indica riposo?",
      "Velocità lineare da +5 a −5 m/s in 10 s.",
      "I due triangoli hanno aree opposte. L’istante di inversione è 5 s.",
      "Lo spostamento è zero, la distanza percorsa è 2 × 5 × 5/2 = 25 m.",
      "Il corpo è fermo solo all’istante di inversione."
    ]
  );

  series('f-specchi',
    [0, {R: 40}, 'Dove si trova il fuoco di uno specchio con raggio 40 cm?', 'Il fuoco è a metà strada fra vertice e centro di curvatura.'],
    [2, {d: 12}, 'Allontanando l’oggetto dal fuoco di altri 6 cm, come cambia l’ingrandimento con segno?', 'L’immagine resta capovolta ma il suo modulo di ingrandimento si dimezza.'],
    [
      "Un bambino si avvicina di mezzo metro a uno specchio piano. Quanto si riduce la distanza dalla sua immagine?",
      "Distanza iniziale 2 m, avanzamento perpendicolare di 0,5 m.",
      "L’immagine virtuale è dietro lo specchio alla stessa distanza del bambino davanti.",
      "La separazione passa da 2 × 2 = 4 m a 2 × 1,5 = 3 m. Diminuisce di 1 m.",
      "Lo specchio conserva le dimensioni dell’immagine."
    ],
    [
      "Uno specchio concavo dà un’immagine diritta e tripla. Dove si trova l’oggetto?",
      "Focale 12 cm, oggetto reale, approssimazione parassiale.",
      "M = −q/p = 3 implica q = −3p. Sostituisci in 1/f = 1/p + 1/q.",
      "1/12 = 2/(3p), quindi p = 8 cm e q = −24 cm.",
      "L’oggetto è fra vertice e fuoco. L’immagine è virtuale."
    ],
    [
      "Si può mettere a fuoco su uno schermo la luce di un punto nel fuoco?",
      "Specchio concavo parassiale, R = 30 cm, p = 15 cm.",
      "La focale vale R/2 = 15 cm. Calcola 1/q prima di invertire.",
      "1/q = 1/15 − 1/15 = 0. I raggi emergono paralleli e manca una distanza finita di proiezione.",
      "Avvicinandosi al fuoco da fuori, q cresce senza limite."
    ]
  );

  series('f-potenza',
    [1, {t: 20}, 'Quale potenza utile richiede il sollevamento in venti secondi?', 'A parità di dislivello il lavoro utile non cambia.'],
    [2, {r: 100}, 'Quanto consumo si risparmierebbe passando dal 75% al rendimento ideale?', 'Il risparmio coincide con le perdite iniziali.'],
    [
      "Quanta energia utile fornisce un motore in tre minuti?",
      "Potenza utile costante 250 W.",
      "Converti i minuti in secondi. Il lavoro è potenza per tempo.",
      "L = 250 × 180 = 45000 J = 45 kJ.",
      "La stessa energia corrisponde a 12,5 Wh."
    ],
    [
      "Quanto carico può sollevare una macchina alimentata a potenza costante?",
      "Potenza assorbita 2 kW, rendimento 80%, salita uniforme di 8 m in 5 s, g = 10 m/s².",
      "Il lavoro utile è 0,8 × 2000 × 5 = 8000 J.",
      "Da mgh = 8000 ricava m = 8000/(10 × 8) = 100 kg.",
      "La velocità è 1,6 m/s e il prodotto peso per velocità dà 1600 W."
    ],
    [
      "Un argano tiene sospeso un carico immobile. Il rendimento è sempre definito?",
      "Forza 500 N, spostamento nullo, intervallo 10 s.",
      "Il lavoro meccanico utile è zero. Confrontalo con l’energia in ingresso.",
      "Se il motore assorbe 200 J il rendimento è 0/200 = 0. Se un freno passivo non assorbe energia si avrebbe 0/0, indefinito.",
      "Una forza costante può essere presente anche a potenza meccanica nulla."
    ]
  );

  series('m-euclide',
    [2, {p: 4}, 'Quanto misura l’altezza se le proiezioni sono 4 e 16 cm?', 'L’altezza è la media geometrica delle proiezioni.'],
    [0, {q: 7}, 'Come varia il primo cateto se la seconda proiezione scende a 7 cm?', 'Con p fisso diminuisce anche l’ipotenusa.'],
    [
      "Quanto misura la proiezione di un cateto noto?",
      "Cateto 6 cm, ipotenusa 10 cm.",
      "Il primo teorema di Euclide dà 6² = 10p.",
      "p = 3,6 cm. La proiezione restante è 6,4 cm.",
      "L’altro cateto è √64 = 8 cm."
    ],
    [
      "Ricostruisci le proiezioni conoscendo ipotenusa e altezza.",
      "Ipotenusa 25 cm, altezza relativa 12 cm.",
      "Le proiezioni hanno somma 25 e prodotto 144.",
      "Risolvi z² − 25z + 144 = 0. Le radici sono (25 ± 7)/2, cioè 9 e 16 cm.",
      "Invertirle scambia soltanto i cateti."
    ],
    [
      "Può l’altezza superare metà dell’ipotenusa?",
      "Ipotenusa 20 cm, proiezioni p e 20 − p.",
      "Completa il quadrato in h² = p(20 − p).",
      "h² = 100 − (p − 10)² ≤ 100. Dunque h ≤ 10 cm.",
      "Il massimo si ottiene nel triangolo rettangolo isoscele."
    ]
  );

  series('m-talete',
    [1, {c: 15}, 'Quanto misura il segmento parallelo se la base vale 15 cm?', 'Il rapporto fra le basi resta 3/5.'],
    [2, {b: 3}, 'Se D diventa il punto medio, quanto cambia la frazione di area della punta?', 'Con rapporto lineare 1/2 la punta occupa un quarto dell’area.'],
    [
      "Trova l’altezza di un palo dalle ombre simultanee.",
      "Asta alta 2 m con ombra 3 m, ombra del palo 12 m. Terreno piano e aste verticali.",
      "I triangoli sono simili perché i raggi solari sono paralleli.",
      "h/12 = 2/3 dà h = 8 m.",
      "Il rapporto fra le ombre è 4, come quello fra le altezze."
    ],
    [
      "Dove tagliare un triangolo per dimezzarne l’area?",
      "Taglio parallelo alla base, lato AB = 12 cm, D su AB.",
      "L’area della punta è proporzionale al quadrato di AD/AB.",
      "(AD/12)² = 1/2 dà AD = 6√2 cm.",
      "Tagliando a 6 cm si otterrebbe solo un quarto dell’area."
    ],
    [
      "Che cosa accade se la parallela passa per il vertice A?",
      "Base 18 cm, rapporto AD/AB che tende a zero.",
      "La lunghezza intercettata vale 18 × AD/AB.",
      "La lunghezza e l’area della punta tendono a zero.",
      "Nel limite i punti D ed E coincidono e il triangolo piccolo degenera."
    ]
  );

  series('m-corde',
    [0, {a: 130}, 'Quale angolo alla circonferenza insiste su un arco di 130°?', 'Il vertice deve trovarsi sull’altro arco.'],
    [2, {d: 5}, 'Come cambia la tangente spostando P di altri 3 cm verso l’esterno lungo il raggio?', 'La lunghezza cresce con la distanza dal centro, ma non in proporzione diretta.'],
    [
      "Una corda passa per il centro. Quanto misura l’angolo che la sottende?",
      "Vertice sulla circonferenza distinto dagli estremi.",
      "Il diametro sottende un arco di 180°.",
      "L’angolo è 180°/2 = 90°.",
      "La conclusione vale su entrambe le semicirconferenze."
    ],
    [
      "Trova il raggio conoscendo una tangente e il tratto esterno del raggio prolungato.",
      "PT = 12 cm, OP = r + 4 cm, T punto di tangenza.",
      "OT è perpendicolare a PT, quindi (r + 4)² = r² + 144.",
      "8r + 16 = 144 dà r = 16 cm.",
      "Si ritrova il triangolo rettangolo 12, 16, 20."
    ],
    [
      "Quante tangenti si possono tracciare da un punto mobile?",
      "Cerchio di raggio 5 cm, OP pari a 6, 5 o 4 cm.",
      "Esamina il segno di OP² − 25.",
      "A 6 cm esistono due tangenti con segmenti lunghi √11 cm. A 5 cm ne esiste una e a 4 cm nessuna.",
      "Nel punto di contatto il segmento ha lunghezza nulla, ma la retta tangente esiste."
    ]
  );

  series('m-cramer',
    [0, {b: 7}, 'Quanto vale il determinante con secondo coefficiente 7?', 'Un determinante diverso da zero garantisce unicità.'],
    [1, {t: 48}, 'A parità di gettoni, quanti gettoni di tipo x si perdono passando da 42 a 48 punti?', 'Scambiare un gettone da 2 con uno da 5 aumenta il totale di 3.'],
    [
      "Quanto valgono due numeri di cui conosci somma e differenza?",
      "x + y = 16, x − y = 4.",
      "Somma le equazioni per eliminare y.",
      "2x = 20 dà x = 10 e y = 6.",
      "Il determinante della matrice dei coefficienti è −2."
    ],
    [
      "Quando una soluzione reale non può rappresentare biglietti?",
      "10 biglietti da 4 o 7 euro, incasso dichiarato 53 euro.",
      "Poni y uguale al numero di biglietti da 7. Allora 40 + 3y = 53.",
      "Si ricava y = 13/3. L’incasso è impossibile con biglietti interi.",
      "Gli incassi vicini ammissibili sono 52 e 55 euro."
    ],
    [
      "Cosa decide la compatibilità quando il determinante è zero?",
      "x + 2y = 3, 2x + 4y = k.",
      "Raddoppia la prima equazione e confronta i secondi membri.",
      "Se k = 6 ogni coppia (3 − 2t, t) è soluzione. Altrimenti il sistema è impossibile.",
      "Dividere per il determinante nullo non è consentito."
    ]
  );

  series('m-sistemi-quadratici',
    [0, {b: 0}, 'Quante intersezioni ci sono se la retta passa per l’origine? Calcola il discriminante.', 'Con Δ positivo i punti sono due, uno dei quali è l’origine.'],
    [2, {a: 0}, 'Come varia l’ascissa maggiore se la retta diventa orizzontale?', 'Con pendenza nulla le ascisse sono opposte.'],
    [
      "Trova i punti della parabola a quota 16.",
      "y = x² e y = 16.",
      "Uguaglia le ordinate e ricorda entrambi i segni della radice.",
      "x² = 16 dà (−4, 16) e (4, 16).",
      "La simmetria è rispetto all’asse y."
    ],
    [
      "Quale retta di pendenza 6 è tangente alla parabola?",
      "y = x² e y = 6x + q.",
      "Imponi che x² − 6x − q abbia radice doppia.",
      "Δ = 36 + 4q = 0 dà q = −9. Il contatto è in (3, 9).",
      "Sostituendo ottieni (x − 3)² = 0."
    ],
    [
      "Quando scompaiono le intersezioni al variare della quota?",
      "y = x² e y = −2x + k.",
      "Riscrivi il sistema come (x + 1)² = k + 1.",
      "Per k < −1 non esistono soluzioni reali. Per k = −1 rimane (−1, 1). Sopra la soglia ci sono due punti.",
      "La transizione avviene quando il quadrato deve valere zero."
    ]
  );

  series('m-segno',
    [0, {c: -6}, 'Il vincolo x ≥ −6 restringe l’intervallo fra le radici?', 'Il limite inferiore effettivo è il maggiore fra −6 e −3.'],
    [2, {c: 1}, 'Quanto si accorcia l’intervallo spostando il vincolo da −1 a 1?', 'Il limite superiore resta 5.'],
    [
      "Dove è positivo il prodotto di due fattori lineari?",
      "(x − 1)(x + 4) > 0, x reale.",
      "Le radici sono −4 e 1. I fattori hanno lo stesso segno negli intervalli esterni.",
      "La soluzione è x < −4 oppure x > 1.",
      "Le due radici sono escluse per il segno stretto."
    ],
    [
      "Trova gli interi che verificano due disequazioni simultanee.",
      "x² − 5x + 4 ≤ 0 e x² > 4.",
      "Il primo vincolo dà [1, 4], il secondo x < −2 oppure x > 2.",
      "L’intersezione è (2, 4]. Gli interi ammessi sono 3 e 4.",
      "Il valore 2 è escluso dal secondo vincolo."
    ],
    [
      "Quanto cambia la soluzione se una radice è doppia?",
      "Confronta (x − 3)² ≤ 0 e (x − 3)² < 0.",
      "Un quadrato reale non assume valori negativi.",
      "Con ≤ resta soltanto x = 3. Con < l’insieme è vuoto.",
      "La parabola tocca l’asse senza attraversarlo."
    ]
  );

  series('m-biquadratiche',
    [1, {b: 16}, 'Qual è la maggiore radice positiva con b = 16?', 'A z = 16 corrispondono due valori opposti di x.'],
    [2, {a: 1}, 'Come varia il prodotto delle radici riducendo a da 4 a 1?', 'Le due coppie di radici opposte danno un prodotto positivo.'],
    [
      "Risolvi una quarta potenza senza termine quadratico.",
      "x⁴ = 81 nel campo reale.",
      "Poni z = x². Da z² = 81 conserva solo z = 9.",
      "Le soluzioni sono x = ±3.",
      "Il valore −9 è incompatibile con x²."
    ],
    [
      "Quali radici restano dopo aver imposto il dominio?",
      "x⁴ + 5x² − 36 = 0, x reale.",
      "Con z = x² ottieni (z + 9)(z − 4) = 0.",
      "Scarta z = −9. Da z = 4 ottieni x = −2 oppure 2.",
      "Per entrambi 16 + 20 − 36 = 0."
    ],
    [
      "Quante radici distinte ha un’equazione con termine noto nullo?",
      "x⁴ − 9x² = 0.",
      "Raccogli x² senza dividere per x.",
      "x²(x − 3)(x + 3) = 0 dà −3, 0 e 3. Lo zero ha molteplicità due.",
      "Dividere per x² perderebbe una soluzione."
    ]
  );

  series('m-fratte',
    [0, {a: -4}, 'Quale valore rende nullo il denominatore x + 4?', 'Il divieto si mantiene dopo qualsiasi semplificazione.'],
    [2, {b: 6}, 'Che cosa succede alla distanza dal punto escluso se il secondo membro scende a 6?', 'Una distanza nulla segnala un candidato inammissibile.'],
    [
      "Risolvi una frazione con numeratore costante.",
      "6/(x − 2) = 3.",
      "Escludi 2 e moltiplica entrambi i membri per x − 2.",
      "6 = 3x − 6 dà x = 4.",
      "Sostituendo ritrovi 6/2 = 3."
    ],
    [
      "Quale radice è estranea dopo aver eliminato i denominatori?",
      "(x² − 1)/(x − 1) = 3.",
      "Escludi x = 1. Moltiplica per x − 1 e porta tutto a sinistra.",
      "x² − 3x + 2 = 0 dà 1 e 2. Solo x = 2 appartiene al dominio.",
      "La verifica diretta dà (4 − 1)/(2 − 1) = 3."
    ],
    [
      "Un’identità fra frazioni vale per tutti i reali?",
      "(x² − 4)/(x − 2) = x + 2.",
      "Scomponi il numeratore e semplifica sul dominio x ≠ 2.",
      "Resta x + 2 = x + 2. Sono soluzioni tutti i reali tranne 2.",
      "Anche se il limite in 2 esiste, la frazione originale resta indefinita."
    ]
  );

  series('f-torricelli',
    [0, {h: 2}, 'A quale velocità esce l’acqua da un foro profondo 2 m?', 'La velocità dipende dal livello dell’acqua sopra il foro.'],
    [2, {y: 0}, 'Se il terreno arriva alla quota del foro, quanto si riduce la gittata ideale?', 'A quota nulla manca il tempo di volo, anche con velocità di uscita positiva.'],
    [
      "Come cambia la velocità se la profondità quadruplica?",
      "Serbatoio aperto, foro piccolo, acqua ideale. Profondità iniziale 0,8 m e finale 3,2 m, g = 10 m/s².",
      "Usa v = √(2gh) nei due stati.",
      "Si passa da √16 = 4 m/s a √64 = 8 m/s.",
      "Il rapporto è la radice del rapporto delle profondità."
    ],
    [
      "Dove praticare il foro per raggiungere 8 m di gittata?",
      "Superficie a 10 m dal terreno, uscita orizzontale ideale, y quota del foro.",
      "Poni h = 10 − y in R = 2√(hy).",
      "y(10 − y) = 16 dà y = 2 m oppure 8 m.",
      "Il foro più basso dà più velocità ma meno tempo di volo."
    ],
    [
      "Qual è la massima gittata possibile a livello totale fissato?",
      "Superficie a 6 m, piccolo foro laterale, getto ideale.",
      "R² = 4y(6 − y) = 36 − 4(y − 3)².",
      "Il massimo è R = 6 m per y = 3 m.",
      "Alla superficie la velocità si annulla, alla base si annulla il tempo di caduta."
    ]
  );

  series('f-fuga',
    [0, {r: 20}, 'Qual è il campo gravitazionale a 20000 km dal centro?', 'Converti l’accelerazione in m/s².'],
    [2, {r: 40}, 'Quanto diminuisce la velocità di fuga quadruplicando il raggio iniziale?', 'La distanza quadruplica e la velocità di fuga si dimezza.'],
    [
      "Ricava la velocità di fuga dalla velocità circolare locale.",
      "Orbita circolare esterna, v = 6 km/s, pianeta sferico isolato.",
      "Confronta v² = GM/r e u² = 2GM/r.",
      "u = 6√2 ≈ 8,49 km/s.",
      "La massa della sonda si semplifica."
    ],
    [
      "Quale velocità resta lontano dal pianeta?",
      "Velocità iniziale 13 km/s verso l’esterno, velocità di fuga locale 12 km/s. Nessuna dissipazione.",
      "Conserva l’energia specifica. All’infinito il potenziale tende a zero.",
      "v∞ = √(13² − 12²) = 5 km/s.",
      "La differenza semplice fra le velocità darebbe un valore errato."
    ],
    [
      "Quale orbita si ottiene esattamente alla soglia di fuga?",
      "Lancio tangenziale alla velocità di fuga in un campo newtoniano isolato.",
      "L’energia specifica è u²/2 − GM/r.",
      "Sostituendo u² = 2GM/r risulta zero. La traiettoria è parabolica e la velocità tende a zero all’infinito.",
      "Un piccolo aumento di velocità dà energia positiva e orbita iperbolica."
    ]
  );

  series('f-clausius',
    [1, {Q: 900}, 'Quanto aumenta l’entropia della sorgente fredda che riceve 900 J?', 'Il calore ricevuto ha segno positivo.'],
    [2, {C: 400}, 'Come cambia l’entropia prodotta portando la sorgente fredda a 400 K?', 'La differenza fra i reciproci delle temperature diminuisce.'],
    [
      "Quale calore ha ceduto una sorgente?",
      "Temperatura costante 500 K, variazione di entropia −4 J/K.",
      "Usa Q = TΔS con segno positivo per il calore ricevuto.",
      "Q = −2000 J. La sorgente ha ceduto 2 kJ.",
      "Il segno distingue cessione e assorbimento."
    ],
    [
      "Ricava la temperatura della sorgente fredda dalla produzione di entropia.",
      "Scambio diretto di 1200 J, sorgente calda a 600 K, produzione 1 J/K.",
      "La sorgente calda perde 1200/600 = 2 J/K. Quella fredda deve guadagnarne 3.",
      "C = 1200/3 = 400 K.",
      "Il valore è inferiore a 600 K, come richiesto dal verso spontaneo."
    ],
    [
      "Cosa accadrebbe invertendo spontaneamente il flusso di calore?",
      "Sistema isolato, 300 J trasferiti da 300 a 600 K senza lavoro esterno.",
      "Somma l’entropia persa dal freddo e quella guadagnata dal caldo.",
      "ΔS = −300/300 + 300/600 = −0,5 J/K. Il processo ipotizzato è impossibile.",
      "Al limite di temperature uguali la variazione totale tende a zero."
    ]
  );

  series('m-circonferenza',
    [0, {a: 6}, 'Qual è il raggio se il centro è (6, 4)?', 'La distanza del centro dall’origine deve coincidere con il raggio.'],
    [1, {b: 0}, 'Come si sposta la tangente sinistra se il centro scende sull’asse x?', 'Nel secondo caso la tangente sinistra è l’asse y.'],
    [
      "Trova il centro completando i quadrati.",
      "x² + y² − 8x + 6y = 0.",
      "Aggiungi 16 e 9 ai due membri.",
      "(x − 4)² + (y + 3)² = 25. Centro (4, −3), raggio 5.",
      "Il punto (0, 0) soddisfa l’equazione iniziale."
    ],
    [
      "Quali rette di pendenza 3/4 sono tangenti al cerchio?",
      "Centro nell’origine, raggio 5, famiglia 3x − 4y + k = 0.",
      "La distanza del centro dalla retta deve essere 5.",
      "Il valore assoluto di k diviso per √(9 + 16) è 5. Dunque k = ±25.",
      "Le rette sono parallele e distano un diametro."
    ],
    [
      "Quando la circonferenza si riduce a un punto?",
      "x² + y² − 4x + 2y + k = 0.",
      "Completa i quadrati e ottieni (x − 2)² + (y + 1)² = 5 − k.",
      "Per k = 5 resta soltanto (2, −1). Per k > 5 il luogo reale è vuoto.",
      "Per k < 5 il raggio è √(5 − k)."
    ]
  );

  series('m-fuochi',
    [0, {a: 8}, 'Dove sono i fuochi dell’ellisse con semiassi 8 e 3?', 'I due fuochi hanno ascisse ±√55 e ordinata zero.'],
    [1, {b: 5}, 'Quanto varia l’eccentricità portando il semiasse minore a 5?', 'Con semiassi uguali i fuochi coincidono.'],
    [
      "Ricava il semiasse minore dell’ellisse.",
      "Semiasse maggiore 13, distanza fra i fuochi 10.",
      "Dimezza la distanza focale per ottenere c = 5.",
      "b = √(13² − 5²) = 12.",
      "Il semiasse minore è inferiore a 13."
    ],
    [
      "Un’iperbole ha eccentricità 5/3 e vertici in (±6, 0). Trova l’equazione.",
      "Centro nell’origine, asse trasverso orizzontale.",
      "Da e = c/a segue c = 10. Poi b² = c² − a².",
      "b² = 64. L’equazione è x²/36 − y²/64 = 1.",
      "Gli asintoti sono y = ±4x/3."
    ],
    [
      "L’ellisse con b tendente a zero diventa una parabola?",
      "Semiasse maggiore a fisso positivo, centro fisso.",
      "Nella parametrizzazione x = a cos t e y = b sin t la seconda coordinata tende a zero.",
      "Il limite geometrico è il segmento da (−a, 0) ad (a, 0). L’eccentricità tende a 1.",
      "Sostituire b = 0 nell’equazione con denominatore b² sarebbe illecito."
    ]
  );

  series('m-logaritmi',
    [0, {n: -2}, 'Dove il logaritmo in base 2 di x − 1 vale −2?', 'Una potenza negativa produce un argomento fra zero e uno.'],
    [2, {b: 3}, 'Quanto cambia la lunghezza dell’intervallo passando dalla base 2 alla base 3?', 'La traslazione modifica gli estremi ma non la lunghezza.'],
    [
      "Trova il dominio di un logaritmo con argomento lineare.",
      "f(x) = ln(7 − 2x).",
      "L’argomento deve essere strettamente positivo.",
      "7 − 2x > 0 equivale a x < 7/2.",
      "All’estremo il logaritmo non è definito."
    ],
    [
      "Risolvi una somma di logaritmi con argomenti diversi.",
      "ln(x − 1) + ln(x + 1) = ln 8.",
      "Imponi x > 1 e unisci i logaritmi in ln(x² − 1).",
      "x² − 1 = 8 dà ±3. Solo x = 3 è ammesso.",
      "Verifica che 2 × 4 = 8."
    ],
    [
      "Perché la base uno è esclusa?",
      "Si vorrebbe risolvere log in base 1 di x = y.",
      "La definizione richiederebbe 1ʸ = x.",
      "Se x ≠ 1 non esiste y. Se x = 1 ogni y reale è possibile.",
      "Manca una funzione inversa univoca."
    ]
  );

  series('m-induzione',
    [0, {n: 12}, 'Quante tessere formano i primi dodici strati dispari?', 'Il quadrato finale ha lato 12.'],
    [1, {n: 15}, 'Come cambia il numero di tessere dello strato successivo passando da 8 a 15 strati?', 'Ogni incremento di un livello aggiunge due tessere alla cornice successiva.'],
    [
      "Controlla il passo da 4 a 5 nella somma dei dispari.",
      "S₄ = 16.",
      "Il quinto dispari è 2 × 5 − 1 = 9.",
      "S₅ = 16 + 9 = 25 = 5².",
      "Un singolo passaggio verifica il caso scelto."
    ],
    [
      "Dimostra per induzione la somma dei primi n interi positivi.",
      "Obiettivo Sₙ = n(n + 1)/2 per n ≥ 1.",
      "Per n = 1 ottieni 1. Supponi vera la formula per n.",
      "Sₙ₊₁ = n(n + 1)/2 + n + 1 = (n + 1)(n + 2)/2.",
      "La conclusione vale per ogni intero positivo grazie a base e passo."
    ],
    [
      "Può essere corretto il passo induttivo di una formula falsa?",
      "Ipotesi errata Sₙ = n² + 1 per la somma dei primi n dispari.",
      "Aggiungi il dispari successivo all’espressione proposta.",
      "n² + 1 + 2n + 1 = (n + 1)² + 1. Il passo funziona, ma per n = 1 si ottiene 2 anziché 1.",
      "Senza un caso base vero la dimostrazione fallisce."
    ]
  );

  series('m-esponenziali',
    [0, {n: 16}, 'Quale esponente della base 2 produce 16?', 'Il logaritmo indica l’esponente cercato.'],
    [1, {a: -2}, 'Come si sposta la soluzione se la traslazione passa da 1 a −2?', 'La soluzione si sposta in verso opposto alla traslazione.'],
    [
      "Risolvi un’equazione fra potenze della stessa base.",
      "3^(2x − 1) = 81.",
      "Scrivi 81 = 3⁴ e uguaglia gli esponenti.",
      "2x − 1 = 4 dà x = 5/2.",
      "La sostituzione restituisce l’esponente 4."
    ],
    [
      "Risolvi un’equazione quadratica nell’esponenziale.",
      "4ˣ − 5·2ˣ + 4 = 0.",
      "Poni z = 2ˣ > 0. Si ottiene (z − 1)(z − 4) = 0.",
      "Da 2ˣ = 1 oppure 4 ricava x = 0 oppure 2.",
      "Entrambe le radici ausiliarie sono positive."
    ],
    [
      "Una potenza di base positiva può annullarsi?",
      "2ˣ = 0, x reale.",
      "Per ogni x finito il valore è strettamente positivo.",
      "L’equazione è impossibile. Per x che tende a −∞ il valore tende a zero.",
      "L’asintoto orizzontale non è raggiunto."
    ]
  );

  series('f-battimenti',
    [1, {b: 437}, 'Quanti battimenti al secondo producono 440 e 437 Hz?', 'Conta il modulo della differenza, indipendentemente dall’ordine.'],
    [2, {t: 10}, 'Quanti cicli di modulazione si aggiungono raddoppiando il tempo di ascolto?', 'La frequenza di modulazione resta costante.'],
    [
      "Quanto tempo separa due massimi consecutivi?",
      "Due suoni puri di 442 e 446 Hz.",
      "Calcola la frequenza dei battimenti come differenza assoluta.",
      "B = 4 Hz, quindi T = 1/4 = 0,25 s.",
      "In un secondo si completano quattro periodi."
    ],
    [
      "Come identificare la frequenza ignota con due confronti?",
      "Con 440 Hz si misurano 5 battimenti al secondo e con 442 Hz se ne misurano 3.",
      "Dal primo confronto i candidati sono 435 e 445 Hz.",
      "Il secondo dà 7 Hz per 435 e 3 Hz per 445. La frequenza è 445 Hz.",
      "Una sola misura avrebbe lasciato due possibilità."
    ],
    [
      "Due onde della stessa frequenza possono dare silenzio in un punto?",
      "Ampiezze uguali, stessa frequenza e sfasamento di π radianti nel punto.",
      "Usa sin(θ + π) = −sin θ.",
      "La somma è nulla in ogni istante nel punto scelto.",
      "Con fase uguale l’ampiezza raddoppia. In entrambi i casi mancano battimenti."
    ]
  );

  series('f-condensatori',
    [0, {b: 9}, 'Qual è la capacità equivalente di 6 e 9 µF in parallelo?', 'La tensione è comune e le cariche si sommano.'],
    [1, {a: 12}, 'Se raddoppia la prima capacità, quanto aumenta quella equivalente in serie?', 'La capacità equivalente in serie rimane inferiore a 3 µF.'],
    [
      "Quale carica accumula un condensatore ideale?",
      "C = 8 µF, tensione 5 V.",
      "Applica Q = CV mantenendo il prefisso micro.",
      "Q = 8 × 5 = 40 µC.",
      "Raddoppiando la tensione raddoppia anche la carica."
    ],
    [
      "Quanto si perde collegando due condensatori in parallelo?",
      "Capacità 2 e 4 µF, tensioni iniziali 12 e 0 V, generatore scollegato, collegamento resistivo.",
      "La carica totale è 24 µC. A regime V = 24/6 = 4 V.",
      "L’energia iniziale è ½ × 2 × 12² = 144 µJ. Quella finale è ½ × 6 × 4² = 48 µJ. Si dissipano 96 µJ.",
      "La carica totale resta 24 µC."
    ],
    [
      "Cosa accade in serie se una capacità cresce senza limite?",
      "C₁ = 5 µF, C₂ positiva e crescente.",
      "Usa 1/Ceq = 1/5 + 1/C₂ in µF⁻¹.",
      "Il secondo termine tende a zero e Ceq tende a 5 µF dal basso.",
      "Se C₂ tende invece a zero anche Ceq tende a zero."
    ]
  );

  series('f-joule',
    [0, {A: 4}, 'Quanto vale la resistenza con sezione di 4 mm²?', 'Raddoppiare la sezione dimezza la resistenza.'],
    [2, {V: 6}, 'Come cambia il calore raddoppiando la tensione a resistenza costante?', 'La potenza dipende dal quadrato della tensione.'],
    [
      "Quanto calore sviluppa una resistenza in due minuti?",
      "R = 5 Ω, I = 2 A costante, t = 120 s.",
      "Calcola prima P = I²R.",
      "P = 20 W e Q = 20 × 120 = 2400 J.",
      "La tensione è 10 V e VI conferma la potenza."
    ],
    [
      "Come varia la potenza se un filo viene allungato a volume costante?",
      "Lunghezza finale tripla, stessa resistività e tensione.",
      "Il volume AL resta costante. La sezione diventa un terzo.",
      "R = ρL/A cresce di nove volte. P = V²/R diventa un nono.",
      "Con corrente imposta la potenza diventerebbe invece nove volte maggiore."
    ],
    [
      "Una resistenza quasi nulla dissipa sempre poca energia?",
      "Confronta corrente costante e tensione costante non nulla per R che tende a zero da destra.",
      "A corrente costante usa I²R. A tensione costante usa V²/R.",
      "Nel primo caso la potenza tende a zero. Nel secondo cresce senza limite nel modello ideale.",
      "Un generatore reale ha resistenza interna che limita la corrente."
    ]
  );

  series('f-fili',
    [0, {d: 4}, 'Quanto vale il campo del primo filo a 4 cm?', 'Il campo è inversamente proporzionale alla distanza.'],
    [2, {b: 5}, 'Invertendo solo la seconda corrente, come cambia la forza con segno?', 'Il modulo resta uguale ma la repulsione diventa attrazione.'],
    [
      "Due fili percorsi da correnti concordi si attraggono con quale forza per metro?",
      "Correnti 2 e 3 A, distanza 0,1 m, fili lunghi nel vuoto.",
      "Usa F/L = 2 × 10⁻⁷ I₁I₂/d in unità SI.",
      "F/L = 1,2 × 10⁻⁵ N/m = 12 µN/m.",
      "Ogni filo sente una forza di uguale modulo verso l’altro."
    ],
    [
      "Dove si annulla il campo tra due fili paralleli?",
      "Correnti concordi 2 e 6 A, distanza 12 cm, fili molto lunghi.",
      "Fra i fili i campi sono opposti. A distanza x dal primo imponi 2/x = 6/(12 − x).",
      "24 − 2x = 6x dà x = 3 cm dal primo filo.",
      "Il punto è più vicino al filo con corrente minore."
    ],
    [
      "Un filo senza corrente sente la forza magnetica dell’altro?",
      "Primo filo 8 A, secondo filo neutro con corrente nulla, materiali non magnetici.",
      "Il campo del primo esiste, ma la forza sul secondo è proporzionale a I₂.",
      "F = I₂LB = 0 N nel modello di fili ideali.",
      "La presenza del campo da sola non determina una forza su un filo fermo e privo di corrente."
    ]
  );

  series('f-campo-uniforme',
    [0, {d: 6}, 'Quanto vale il campo se la distanza fra le armature diventa 6 cm?', 'A tensione fissata il campo si dimezza rispetto al varco di 3 cm.'],
    [1, {q: -2}, 'Come varia l’accelerazione con segno invertendo la carica?', 'Il campo esterno rimane invariato e la forza cambia verso.'],
    [
      "Quale forza subisce una carica negativa?",
      "E = 300 N/C verso destra, q = −4 µC.",
      "Converti la carica in coulomb e applica F = qE.",
      "F = −0,0012 N, cioè 1,2 mN verso sinistra.",
      "Una carica positiva dello stesso modulo accelererebbe a destra."
    ],
    [
      "Quanto spazio impiega una particella per fermarsi in un campo contrario?",
      "Massa 2 g, velocità iniziale 3 m/s, carica +3 µC, campo opposto al moto di 10000 V/m, solo forza elettrica.",
      "L’energia iniziale è 0,009 J. La forza frenante ha modulo 0,03 N.",
      "Da 0,03s = 0,009 si ottiene s = 0,30 m.",
      "Se il campo prosegue, la particella inverte il moto."
    ],
    [
      "Il lavoro elettrico può essere nullo anche se la forza è diversa da zero?",
      "Carica puntiforme vincolata a spostarsi lungo una superficie equipotenziale in un campo uniforme non nullo.",
      "Lo spostamento è perpendicolare alla forza elettrica.",
      "W = qEs cos 90° = 0, mentre il modulo della forza vale il modulo di q per E.",
      "La differenza di potenziale fra gli estremi è nulla."
    ]
  );

  series('m-triangoli',
    [1, {g: 90}, 'Che area racchiudono i due lati quando diventano perpendicolari?', 'A lati fissati l’area è massima per angolo retto.'],
    [0, {g: 120}, 'Di quanto si allunga il terzo lato passando da 60° a 120°?', 'Gli angoli supplementari hanno uguale seno e coseno opposto.'],
    [
      "Trova il lato opposto a 30° usando il teorema dei seni.",
      "Il lato opposto a 90° misura 14 cm.",
      "Imposta a/sin 30° = 14/sin 90°.",
      "a = 14 × 0,5 = 7 cm.",
      "Il cateto minore è metà ipotenusa."
    ],
    [
      "Quanti triangoli soddisfano i dati assegnati?",
      "A = 30°, lato opposto a = 5 cm, b = 8 cm.",
      "Dal teorema dei seni sin B = 8 × 0,5/5 = 0,8.",
      "B vale circa 53,13° oppure 126,87°. Gli angoli C corrispondenti sono 96,87° e 23,13°.",
      "Entrambi i valori di C sono positivi, quindi esistono due triangoli."
    ],
    [
      "Quando due lati non racchiudono più un triangolo?",
      "Lati 4 e 7 cm, angolo compreso tendente a 180°.",
      "Nella formula del coseno cos γ tende a −1.",
      "Il terzo lato tende a √(16 + 49 + 56) = 11 cm. L’area tende a zero.",
      "A 180° i tre vertici sono allineati."
    ]
  );

  series('m-goniometriche',
    [0, {k: 7}, 'Dove inizia il primo arco con seno almeno 0,7?', 'Il primo estremo è nel primo quadrante.'],
    [2, {k: 10}, 'Quanto si restringe l’arco se la soglia sale da 0,5 a 1?', 'Un singolo punto ha ampiezza nulla.'],
    [
      "Trova le soluzioni del coseno nullo in un giro.",
      "0° ≤ x < 360°.",
      "Il coseno è l’ascissa sul cerchio unitario.",
      "L’ascissa si annulla a 90° e 270°.",
      "Le due soluzioni differiscono di 180°."
    ],
    [
      "Risolvi una disequazione con angolo doppio.",
      "sin(2x) > 1/2 per 0° ≤ x < 360°.",
      "L’angolo 2x percorre due giri. Gli archi ammessi sono (30°, 150°) e (390°, 510°).",
      "Dividi tutti gli estremi per due. Ottieni (15°, 75°) e (195°, 255°).",
      "Gli estremi sono esclusi perché il segno è stretto."
    ],
    [
      "Quando è impossibile superare una soglia?",
      "sin x > k con k = 1 oppure k = −1, x reale in gradi.",
      "Il seno assume valori nell’intervallo chiuso [−1, 1].",
      "Per k = 1 nessun angolo è ammesso. Per k = −1 sono esclusi solo 270° + 360°n con n intero.",
      "Sostituendo > con ≥ nel secondo caso si accettano tutti gli angoli."
    ]
  );

  series('m-regressione',
    [0, {c: 9}, 'Qual è la pendenza con ultima ordinata 9?', 'L’ordinata centrale non entra nella pendenza per queste ascisse simmetriche.'],
    [2, {b: 3}, 'Quanto cresce la correlazione portando il punto centrale sulla retta degli estremi?', 'Quando tutti i punti sono allineati in senso crescente la correlazione vale 1.'],
    [
      "Calcola il residuo di una previsione.",
      "Modello y = 2x + 1, osservazione (3, 9).",
      "Il residuo è il dato osservato meno il valore stimato.",
      "La previsione è 7, quindi il residuo è 9 − 7 = 2.",
      "Il punto si trova sopra la retta."
    ],
    [
      "Trova una relazione deterministica con correlazione nulla.",
      "Punti (−1, 1), (0, 0), (1, 1).",
      "La media di x è 0 e quella di y è 2/3. I prodotti degli scarti sommano −1/3 + 0 + 1/3.",
      "La covarianza è zero. Le varianze sono positive, quindi r = 0.",
      "Tutti i punti rispettano y = x². La relazione è quadratica."
    ],
    [
      "Perché la correlazione è indefinita con dati costanti?",
      "Punti (−1, 4), (0, 4), (1, 4).",
      "Ogni scarto di y dalla media è nullo.",
      "La deviazione standard di y è zero. Il coefficiente di Pearson richiederebbe 0/0.",
      "La regressione è comunque definita ed è la retta y = 4."
    ]
  );

  series('m-demoivre',
    [1, {r: 1}, 'Quale modulo hanno le radici cubiche di un numero sul cerchio unitario?', 'Elevando al cubo un modulo unitario si ottiene ancora uno.'],
    [2, {n: 4}, 'Come cambia il primo argomento passando dalle radici cubiche alle quarte?', 'Con k = 0 l’angolo si divide per l’indice della radice.'],
    [
      "Calcola il quadrato di un numero immaginario puro.",
      "z = 3i.",
      "Usa i² = −1.",
      "z² = 9i² = −9.",
      "Il modulo passa da 3 a 9 e l’argomento da 90° a 180°."
    ],
    [
      "Trova tutte le radici quarte di −16.",
      "Modulo 16, argomento 180°.",
      "Il modulo cercato è 2 e gli angoli sono (180° + 360°k)/4.",
      "Per k da 0 a 3 ottieni 45°, 135°, 225° e 315°. Le radici sono ±√2 ± i√2 con segni indipendenti.",
      "Ogni radice elevata alla quarta ha modulo 16 e argomento 180° modulo 360°."
    ],
    [
      "Quante radici cubiche distinte ha lo zero?",
      "z³ = 0 nel piano complesso.",
      "Il modulo deve soddisfare r³ = 0.",
      "L’unica soluzione distinta è z = 0, con molteplicità tre.",
      "All’origine l’argomento non è definito."
    ]
  );

  series('m-sfera',
    [0, {h: 1}, 'Quanto dista dal centro un piano che passa per il centro stesso?', 'La distanza nulla corrisponde al cerchio massimo.'],
    [2, {h: 5}, 'Quanto si riduce l’area sezionata alzando il piano da 4 a 5 cm?', 'L’area dipende dal quadrato della distanza dal centro.'],
    [
      "Trova il raggio di una sfera dalla sua sezione.",
      "Raggio della sezione 12 cm, distanza del piano dal centro 5 cm.",
      "I due segmenti sono cateti di un triangolo rettangolo.",
      "R = √(144 + 25) = 13 cm.",
      "Il raggio della sezione è minore di quello della sfera."
    ],
    [
      "Quali piani orizzontali tagliano dischi di area 16π?",
      "Centro (2, −1, 7), raggio 5, piano z = h.",
      "Il disco ha raggio 4. La distanza del piano dal centro è √(25 − 16) = 3.",
      "Le quote possibili sono 7 − 3 = 4 e 7 + 3 = 10.",
      "I due piani sono simmetrici rispetto al piano equatoriale."
    ],
    [
      "Una sezione di area nulla può contenere un punto?",
      "Sfera di centro nell’origine e raggio 3, piano z = 3.",
      "Sostituisci la quota in x² + y² + z² = 9.",
      "Resta x² + y² = 0. La sezione è il punto (0, 0, 3).",
      "Spostando il piano a z > 3 la sezione diventa vuota."
    ]
  );

  series('f-somma-relativistica',
    [0, {b: 5}, 'Quanto prevede la somma classica per un veicolo a 0,6c e un segnale a 0,5c?', 'La previsione classica supera c e mostra perché occorre la trasformazione relativistica.'],
    [2, {b: -8}, 'Quanto cambia la velocità al suolo invertendo il segnale nel veicolo?', 'Il segnale invertito si muove all’indietro anche per l’osservatore esterno.'],
    [
      "Un oggetto fermo nel veicolo a che velocità si muove rispetto a terra?",
      "Veicolo a 0,7c, velocità relativa nulla.",
      "Sostituisci w = 0 in u = (v + w)/(1 + vw/c²).",
      "Il denominatore è 1 e u = 0,7c.",
      "In questo caso il risultato coincide con quello classico."
    ],
    [
      "Quale velocità vede il passeggero per una sonda che lo supera?",
      "Velocità al suolo 0,8c per la sonda e 0,5c per il veicolo, stesso verso.",
      "Inverti la trasformazione con w = (u − v)/(1 − uv/c²).",
      "w/c = (0,8 − 0,5)/(1 − 0,4) = 0,5.",
      "Ricombinando 0,5c e 0,5c ottieni 0,8c."
    ],
    [
      "Un raggio luminoso emesso all’indietro può apparire fermo?",
      "Veicolo a 0,99c, luce a −c nel veicolo, vuoto.",
      "Poni β = v/c. Allora u/c = (β − 1)/(1 − β).",
      "Il rapporto è −1 per ogni β inferiore a 1 e maggiore di −1. La luce viaggia a −c.",
      "Per β = 1 il veicolo non definirebbe un riferimento inerziale valido."
    ]
  );

  series('f-spostamento',
    [0, {C: 8}, 'Quanta carica aggiunge una rampa di 6 V su 8 µF?', 'Il tempo non determina la carica finale a tensione assegnata.'],
    [1, {t: 6}, 'Come cambia la corrente se il tempo di carica raddoppia?', 'La stessa carica viene trasferita in un tempo doppio.'],
    [
      "Ricava la carica dalla corrente di spostamento.",
      "Corrente costante 5 µA per 4 s, condensatore ideale.",
      "Integra la corrente costante moltiplicandola per il tempo.",
      "ΔQ = 5 × 4 = 20 µC.",
      "La corrente nei fili trasferisce la stessa carica alle armature."
    ],
    [
      "Quanta corrente di spostamento attraversa una parte del disco?",
      "Campo uniforme fra armature circolari di raggio 6 cm, corrente totale 18 mA. Disco concentrico di raggio 2 cm.",
      "A densità uniforme la corrente è proporzionale all’area attraversata.",
      "La frazione è (2/6)² = 1/9. La corrente racchiusa è 2 mA.",
      "Al raggio dell’armatura si recuperano tutti i 18 mA."
    ],
    [
      "Un campo elettrico intenso produce sempre corrente di spostamento?",
      "Condensatore nel vuoto a tensione costante, armature immobili.",
      "La corrente dipende dalla derivata del flusso elettrico.",
      "Se il flusso è costante, ε₀ dΦ/dt = 0 A.",
      "Il campo può essere diverso da zero anche quando la sua variazione è nulla."
    ]
  );

  series('f-legame',
    [1, {d: 20}, 'Quanta energia corrisponde a un difetto di 0,020 u?', 'Moltiplica il difetto in u per 931,5 MeV/u.'],
    [2, {A: 6}, 'A parità di difetto di massa, quanto cambia l’energia media passando da 4 a 6 nucleoni?', 'L’energia totale resta costante e quella media si riduce a due terzi.'],
    [
      "Ricava il difetto di massa dall’energia di legame.",
      "E = 9,315 MeV e 1 u·c² ≈ 931,5 MeV.",
      "Inverti E = Δm c² usando le unità fornite.",
      "Δm = 9,315/931,5 = 0,010 u.",
      "Sono dieci millesimi di unità di massa atomica."
    ],
    [
      "Quale dei due nuclei ha maggiore legame medio?",
      "Dati illustrativi. A ha 12 nucleoni e 90 MeV totali. B ha 16 nucleoni e 112 MeV totali.",
      "Confronta l’energia per nucleone e non solo i totali.",
      "A dà 90/12 = 7,5 MeV per nucleone. B dà 112/16 = 7 MeV per nucleone. Prevale A.",
      "Il solo legame medio non determina tutti i possibili canali di decadimento."
    ],
    [
      "Come si interpreta un bilancio di masse esattamente nullo?",
      "Massa complessiva iniziale e finale uguali, stati energetici inclusi nelle masse.",
      "Usa Q = (Mᵢ − M𝒻)c².",
      "Q = 0. La trasformazione non libera energia di massa netta.",
      "Questo bilancio da solo non dimostra che la trasformazione sia consentita dalle altre leggi di conservazione."
    ]
  );

  series('f-barra',
    [0, {v: 5}, 'Quale forza elettromotrice si genera a 5 m/s?', 'La forza elettromotrice dipende dalla velocità anche a circuito aperto.'],
    [2, {R: 8}, 'Se la resistenza raddoppia, di quanto diminuisce la forza frenante?', 'A parità di moto si dimezzano corrente e forza.'],
    [
      "Ricava la velocità dalla tensione ai capi della barra.",
      "Campo normale 0,5 T, lunghezza 0,4 m, f.e.m. 1 V. Moto perpendicolare alla barra.",
      "Isola v nella legge ε = BLv.",
      "v = 1/(0,5 × 0,4) = 5 m/s.",
      "Il prodotto BL vale 0,2 V per ogni m/s."
    ],
    [
      "Quanta energia deve fornire il traino in dieci secondi?",
      "B = 2 T, L = 0,5 m, v = 4 m/s, R = 2 Ω. Geometria ortogonale e attrito nullo.",
      "La f.e.m. è 4 V e la corrente è 2 A. La forza frenante è BIL = 2 N.",
      "La barra percorre 40 m. Il traino compie 2 × 40 = 80 J.",
      "La dissipazione vale I²Rt = 4 × 2 × 10 = 80 J."
    ],
    [
      "Cosa succede quando la barra scorre parallelamente al campo?",
      "Campo uniforme, sola induzione di movimento.",
      "La forza magnetica su una carica in moto contiene il fattore sin θ.",
      "Con θ = 0 il prodotto vettoriale è nullo e la f.e.m. di movimento vale zero.",
      "La formula BLv richiede la geometria perpendicolare."
    ]
  );

  series('m-notevoli',
    [0, {a: 7}, 'Quanto vale il limite di sin(7x)/x in zero?', 'Usa 7 come fattore per ottenere il limite fondamentale.'],
    [2, {b: 6}, 'Come cambia il limite del rapporto fra seno ed esponenziale se b passa da 2 a 6?', 'Il coefficiente del denominatore triplica, quindi il limite si riduce a un terzo.'],
    [
      "Calcola il limite di (e^(4x) − 1)/x.",
      "x tende a zero.",
      "Moltiplica e dividi per 4, poi poni t = 4x.",
      "Il limite è 4 volte quello di (eᵗ − 1)/t, cioè 4.",
      "Il valore della frazione in zero resta indefinito."
    ],
    [
      "Trova il limite di (1 − cos 3x)/x².",
      "x tende a zero, angoli in radianti.",
      "Usa 1 − cos 3x = 2 sin²(3x/2).",
      "Ottieni 2 × (3/2)² × [sin(3x/2)/(3x/2)]². Il limite è 9/2.",
      "La funzione è pari e i limiti laterali coincidono."
    ],
    [
      "Il limite di sin x diviso per il valore assoluto di x esiste in zero?",
      "x reale, angoli in radianti.",
      "Per x positivo il rapporto è sin x/x. Per x negativo è −sin x/x.",
      "A destra il limite è 1, a sinistra −1. Il limite bilatero non esiste.",
      "Il numeratore e il denominatore tendono entrambi a zero, ma il segno è decisivo."
    ]
  );

  series('m-lagrange',
    [1, {a: -6}, 'Quanto vale la pendenza della secante fra −6 e 6 sulla parabola?', 'Gli estremi hanno la stessa ordinata, quindi si applica Rolle.'],
    [2, {b: 2}, 'Dove si sposta il punto di Lagrange se l’estremo destro passa da 6 a 2?', 'Sull’intervallo simmetrico la tangente orizzontale passa per il vertice.'],
    [
      "Trova il punto di Rolle per una parabola traslata.",
      "f(x) = (x − 2)² su [0, 4].",
      "Il polinomio è continuo e derivabile, con f(0) = f(4) = 4.",
      "f′(x) = 2(x − 2) si annulla in c = 2.",
      "Il punto è interno all’intervallo."
    ],
    [
      "Applica il teorema di Cauchy a una coppia di potenze.",
      "f(x) = x² e g(x) = x³ su [1, 2].",
      "Le funzioni sono regolari. Gli incrementi valgono 3 e 7. Imposta 3g′(c) = 7f′(c).",
      "9c² = 14c dà 0 e 14/9. Solo c = 14/9 è interno.",
      "La derivata di g non si annulla in (1, 2), quindi si può verificare anche il rapporto."
    ],
    [
      "Rolle si applica se manca la continuità in un estremo?",
      "f(0) = 1 e f(x) = x per 0 < x ≤ 1.",
      "Gli estremi hanno entrambi valore 1. Il limite destro in zero è però 0.",
      "La funzione è discontinua in zero e la derivata interna vale sempre 1. Non esiste un punto con derivata nulla.",
      "L’uguaglianza dei valori agli estremi da sola è insufficiente."
    ]
  );

  series('m-catena',
    [1, {x: 0}, 'Quanto vale la derivata del fattore quadratico nell’origine?', 'In x = 0 la derivata del quadrato è 2ab.'],
    [2, {b: -4}, 'Come varia la derivata del prodotto quando b passa da 1 a −4?', 'Nel secondo caso il fattore quadratico e la sua derivata si annullano.'],
    [
      "Deriva una potenza di una funzione lineare.",
      "y = (3x − 2)⁴, x = 1.",
      "Moltiplica la derivata della potenza per la derivata interna 3.",
      "y′ = 12(3x − 2)³, quindi y′(1) = 12.",
      "Dimenticare il fattore interno darebbe 4."
    ],
    [
      "Trova tutti i punti stazionari di x(x − 3)² e classificali.",
      "Dominio reale.",
      "La derivata è (x − 3)(3x − 3). Studia il segno ai lati di 1 e 3.",
      "Il segno passa da positivo a negativo in 1, massimo locale (1, 4). In 3 passa a positivo, minimo locale (3, 0).",
      "Il polinomio cubico non ha estremi assoluti su ℝ."
    ],
    [
      "Una funzione con valore assoluto può diventare derivabile in zero dopo una composizione?",
      "f(x) è il valore assoluto di x².",
      "Il quadrato è non negativo per ogni reale, quindi f(x) = x².",
      "Il rapporto incrementale in zero è h²/h = h e tende a 0.",
      "La funzione esterna da sola non è derivabile in zero. Qui conviene semplificare prima."
    ]
  );

  series('m-volumi',
    [0, {h: 5}, 'Qual è il raggio finale per un’altezza di 5 cm?', 'Il raggio dipende linearmente dall’altezza.'],
    [2, {k: 4}, 'Di quanto cresce il volume raddoppiando la pendenza?', 'Raddoppiare il raggio a ogni quota quadruplica il volume.'],
    [
      "Calcola il volume di un cilindro con il metodo dei dischi.",
      "Ruota il rettangolo 0 ≤ x ≤ 5, 0 ≤ y ≤ 2 attorno all’asse x, misure in cm.",
      "Ogni sezione perpendicolare ha area π × 2² = 4π cm².",
      "Integra la costante fra 0 e 5. Il volume è 20π cm³.",
      "La formula coincide con base per altezza."
    ],
    [
      "Quale volume si ottiene ruotando la regione fra y = x e y = x²?",
      "0 ≤ x ≤ 1, rotazione intorno all’asse x.",
      "Il raggio esterno è x e quello interno x². Sottrai le aree dei dischi.",
      "V = π∫₀¹(x² − x⁴)dx = π(1/3 − 1/5) = 2π/15 unità cubiche.",
      "Il risultato è inferiore al volume π/3 del cono pieno."
    ],
    [
      "Quanto volume rimane se il foro raggiunge il bordo esterno?",
      "Cilindro cavo alto 10 cm, raggio esterno 4 cm e interno r crescente fino a 4 cm.",
      "L’area anulare vale π(16 − r²).",
      "V = 10π(16 − r²) tende a zero per r che tende a 4 da sinistra.",
      "La superficie cilindrica limite ha spessore nullo."
    ]
  );

  series('m-impropri',
    [1, {p: 4}, 'Quanto vale l’area totale sotto 1/x⁴ a partire da 1?', 'Valuta la primitiva −1/(3x³) agli estremi tramite limite.'],
    [2, {R: 8}, 'Quanto si riduce la coda di 1/x² raddoppiando il taglio da 4 a 8?', 'La coda è inversamente proporzionale al taglio per p = 2.'],
    [
      "Calcola l’area sotto 1/x² da 2 a infinito.",
      "Estremo inferiore 2, superiore non limitato.",
      "Integra fino a R con primitiva −1/x.",
      "L’area è il limite di 1/2 − 1/R, quindi 1/2.",
      "È metà dell’area da 1 a infinito."
    ],
    [
      "Quanto lontano bisogna integrare per contenere l’errore sotto 0,005?",
      "Integrale di 1/x³ da 1 a infinito, taglio R intero positivo.",
      "La coda vale 1/(2R²). Imponi 1/(2R²) < 0,005.",
      "Serve R² > 100. Il minimo intero ammesso è 11.",
      "A R = 10 l’errore è esattamente la soglia e non soddisfa il vincolo stretto."
    ],
    [
      "L’integrale di 1/x da 1 a infinito converge?",
      "Esponente critico p = 1.",
      "La primitiva è ln x. Integra prima su [1, R].",
      "L’area è ln R e cresce senza limite. L’integrale diverge.",
      "Che la funzione tenda a zero non garantisce area finita."
    ]
  );

  series('m-lineari',
    [0, {B: 5}, 'Qual è lo scarto iniziale di una bevanda fredda rispetto alla stanza?', 'Uno scarto negativo indica che il corpo si riscalderà.'],
    [1, {t: 0}, 'Quanto cambia la temperatura confrontando la lettura al minuto 10 con quella iniziale?', 'Il fattore esponenziale vale 1 all’istante iniziale.'],
    [
      "Calcola la velocità iniziale di raffreddamento.",
      "Ambiente 18 °C, corpo a 58 °C e k = 0,05 min⁻¹.",
      "Applica y′ = k(A − y) all’istante iniziale.",
      "y′(0) = 0,05 × (18 − 58) = −2 °C/min.",
      "La velocità in modulo diminuisce avvicinandosi all’equilibrio."
    ],
    [
      "Quando si dimezza lo scarto rispetto all’ambiente?",
      "Temperatura iniziale 90 °C, ambiente a 30 °C e k = 0,2 min⁻¹.",
      "Lo scarto parte da 60 °C. Imposta 60 exp(−0,2t) = 30.",
      "Prendendo i logaritmi ottieni t = ln 2/0,2 ≈ 3,47 min. La temperatura è 60 °C.",
      "Si dimezza lo scarto, non la temperatura letta in gradi Celsius."
    ],
    [
      "Si raggiunge esattamente l’equilibrio in tempo finito?",
      "Temperatura iniziale B diversa da A, k positivo costante.",
      "Lo scarto è (B − A)exp(−kt).",
      "L’esponenziale è positivo per ogni tempo finito. Lo scarto tende a zero solo per t che tende a infinito.",
      "Se B = A la soluzione è costante fin dall’inizio."
    ]
  );

  return problems;
})();
