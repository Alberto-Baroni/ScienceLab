/* Ogni unità condivide dati e relazioni fra laboratorio, quaderno e problema svolto. */
window.CurriculumUnits = (() => {
  const {define, result, c} = CourseEngine;
  const labs = {physics:[], mathematics:[]};
  const problems = [];
  const topics = new Map();
  const format = new Intl.NumberFormat('it-IT',{maximumSignificantDigits:7,useGrouping:false}).format;
  const rad = degrees => degrees*Math.PI/180;
  const {sin,cos,sqrt,log,abs,hypot,PI} = Math;
  const normalFactor = angle => angle === 90 ? 0 : cos(rad(angle));

  function exponent(base, value) {
    const power = log(value)/log(base);
    const integer = Math.round(power);
    // Per potenze esatte, ad esempio 3³, conserva anche gli zeri dopo la traslazione.
    return base**integer === value ? integer : power;
  }

  // La verifica finale dipende dai parametri correnti anche quando la formula è regolare.
  const conclusions = {
    'm-fratte': ([,x,d]) => d === 0
      ? 'Il candidato annulla il denominatore. Nessuna soluzione.'
      : 'Il candidato appartiene al dominio. La soluzione è x = '+format(x)+'.',
    'm-cramer': ([,x,y]) => [x,y].every(v => Number.isInteger(v) && v >= 0)
      ? 'Entrambi i valori sono ammissibili anche come conteggi.'
      : 'La soluzione reale non è utilizzabile come conteggio di oggetti interi.',
    'm-segno': ([left,right]) => left === right
      ? 'L’unica soluzione è x = '+format(left)+'.'
      : 'L’intervallo soluzione è ['+format(left)+', '+format(right)+'].',
    'm-sistemi-quadratici': ([delta,x,y]) => delta === 0
      ? 'Retta tangente in ('+format(x)+', '+format(x*x)+').'
      : 'Le ordinate dei due punti sono '+format(x*x)+' e '+format(y*y)+', nello stesso ordine delle ascisse.',
    'm-goniometriche': ([a,b]) => a === b
      ? 'Resta solo 90° in ogni giro.'
      : 'In un giro sono ammessi tutti gli angoli fra '+format(a)+'° e '+format(b)+'°, estremi inclusi.',
    'f-attrito-statico': ([required,maximum]) => {
      if (Math.abs(required-maximum)<1e-12) return 'Equilibrio al limite di aderenza.';
      return required < maximum ? 'Il blocco resta fermo. L’attrito effettivo è '+format(required)+' N.'
        : 'Il blocco scivola. Per calcolare l’accelerazione serve il coefficiente dinamico.';
    },
    'f-fili': ([,,force]) => force === 0 ? 'Nessuna forza reciproca.'
      : force > 0 ? 'Le correnti si attraggono.' : 'Le correnti si respingono.',
    'f-clausius': ([,,entropy],p) => {
      if (p.Q === 0) return 'Non è stato trasferito calore.';
      return entropy === 0 ? 'Limite reversibile. A temperature uguali il trasferimento indicato non avviene spontaneamente.'
        : 'La produzione di entropia è positiva. Il trasferimento è irreversibile.';
    }
  };

  function unit(id, year, category, title, principles, theory, limits, controls, relations, calculate, prompt, check) {
    const subject = id.startsWith('f-') ? 'physics' : 'mathematics';
    const inputs = controls.map(([key,label,min,max,value,unit]) => c(key,label,min,max,1,value,unit));
    const data = p => inputs.map(([key,label,,,,,u]) => label+' = '+format(p[key])+(u?' '+u:'')).join(', ');
    const formulas = relations.map(([label,formula,u]) => [formula,label,u || '—',limits]);
    function solve(p) {
      const answers = calculate(p).map(value => value === 0 ? 0 : value);
      const values = relations.map(([label,,u],i) => [label,answers[i],u]);
      const work = relations.map(([label,formula,u],i) => {
        const expression = formula.slice(formula.indexOf('=')+1).trim().replaceAll('ⁿ','^n');
        const substitution = expression.replace(/[a-zA-Z]+/g, symbol => {
          if (!Object.hasOwn(p,symbol)) return symbol;
          const value = format(p[symbol]);
          return p[symbol] < 0 ? '('+value+')' : value;
        });
        const sign = Number(answers[i].toPrecision(7)) === answers[i] ? ' = ' : ' ≈ ';
        const unit = u && u !== '°' ? ' '+u : u;
        return formula+' → '+substitution+sign+format(answers[i])+unit+'.';
      });
      if (conclusions[id]) work[2] += ' '+conclusions[id](answers,p);
      return result(values,work);
    }
    const base = Object.fromEntries(inputs.map(control => [control[0],control[5]]));
    const example = solve(base);
    const explanation = theory+' '+limits+' Esempio di calcolo. '+data(base)+'. '+
      relations[0][0]+'. '+example.work[0];
    const method = relations.map(([label,formula]) => label+' · '+formula);
    const prompts = relations.map(([label]) => limits+' Calcola '+label[0].toLowerCase()+label.slice(1));
    define(id,{title,visual:'relation-table',controls:inputs,theory:explanation,prompts,
      limits,formulas,method,solve});
    labs[subject].push([id,title,year,id,category]);
    topics.set(id,{area:title,principles});
    problems.push([id,prompt,data(base)+'. '+limits,theory,example.work.join(' '),check]);
  }

  unit('f-rampa', 2, 2, 'Piano inclinato e attrito',
    'Secondo principio di Newton e attrito radente',
    'Scegli un asse lungo la discesa e uno perpendicolare alla rampa. La componente normale del peso è bilanciata dal vincolo. Quella parallela accelera il blocco, mentre l’attrito dinamico si oppone allo scorrimento. Dividi la risultante per la massa per ricavare l’accelerazione.',
    'Blocco in scorrimento verso il basso, verso positivo lungo la discesa. Angolo a rispetto all’orizzontale, g = 10 m/s², coefficiente dinamico μ = k/100. A 90° considera il limite di caduta libera.',
    [
      ["m","Massa m",1,12,5,"kg"],
      ["a","Angolo a",0,90,30,"°"],
      ["k","Attrito in centesimi k",0,80,20,""]
    ],
    [
      ["Componente parallela","P∥ = 10·m·sin(a°)","N"],
      ["Reazione normale","N = 10·m·cos(a°)","N"],
      ["Accelerazione lungo la rampa","A = 10·(sin(a°) − k·cos(a°)/100)","m/s²"]
    ],
    ({m, a, k}) => [10*m*sin(rad(a)),10*m*normalFactor(a),10*(sin(rad(a))-k*normalFactor(a)/100)],
    'Una cassa scivola su una rampa. Calcola la componente del peso lungo il piano, la reazione normale e l’accelerazione.',
    'Sul piano orizzontale con attrito la cassa rallenta fino all’arresto. Se anche k = 0 conserva la velocità. A 90° la normale è nulla e il blocco cade con accelerazione g.');

  unit('f-atwood', 2, 2, 'Corpi collegati e macchina di Atwood',
    'Secondo e terzo principio della dinamica, vincolo della fune',
    'Le masse sospese hanno accelerazioni di uguale modulo per la lunghezza costante della fune. Prendi positivo il moto verso il basso di b e verso l’alto di a. Scrivi T − ag = aA e bg − T = bA. Sommando le due equazioni elimini la tensione, poi la recuperi dalla prima.',
    'Masse a e b sospese ai capi di una fune ideale su carrucola fissa ideale. Partenza da fermo, verso positivo di b in basso, g = 10 m/s² e corsa libera.',
    [
      ["a","Massa a",1,10,3,"kg"],
      ["b","Massa b",1,10,5,"kg"],
      ["t","Tempo t",0,4,2,"s"]
    ],
    [
      ["Accelerazione di b verso il basso","A = 10·(b − a)/(a + b)","m/s²"],
      ["Tensione della fune","T = 20·a·b/(a + b)","N"],
      ["Spostamento di b verso il basso","s = 5·(b − a)·t²/(a + b)","m"]
    ],
    ({a, b, t}) => [10*(b-a)/(a+b),20*a*b/(a+b),5*(b-a)*t*t/(a+b)],
    'Due pesi sono collegati sopra una carrucola. Trova accelerazione, tensione e spostamento del secondo peso.',
    'Con masse uguali la tensione bilancia ciascun peso e il sistema resta fermo. Scambiando le masse cambia il verso del moto, mentre la tensione resta la stessa.');

  unit('f-grafici', 2, 1, 'Grafici spazio-tempo e velocità-tempo',
    'Pendenza della secante e area algebrica sotto il grafico',
    'In un grafico posizione-tempo la pendenza della secante dà la velocità media. Nel grafico velocità-tempo la pendenza è invece l’accelerazione. Se il segmento passa sotto l’asse dei tempi, la sua area contribuisce con segno negativo allo spostamento. L’area del trapezio si ricava dalla media delle ordinate moltiplicata per la durata.',
    'La velocità varia linearmente fra u e v durante un intervallo t positivo.',
    [
      ["u","Velocità iniziale u",-10,10,8,"m/s"],
      ["v","Velocità finale v",-10,10,-4,"m/s"],
      ["t","Durata t",1,12,6,"s"]
    ],
    [
      ["Pendenza del grafico v-t","a = (v − u)/t","m/s²"],
      ["Velocità media","V = (u + v)/2","m/s"],
      ["Spostamento con segno","Δx = (u + v)·t/2","m"]
    ],
    ({u, v, t}) => [(v-u)/t,(u+v)/2,(u+v)*t/2],
    'Il grafico della velocità di una navetta è un segmento. Trova pendenza, velocità media e spostamento.',
    'Con i dati iniziali il segmento attraversa lo zero a 4 s. Le aree dei triangoli sono 16 e 4 m. La strada è 20 m, lo spostamento 12 m.');

  unit('f-specchi', 2, 6, 'Riflessione e specchi sferici',
    'Legge della riflessione ed equazione dei punti coniugati',
    'Ogni raggio si riflette con angolo uguale all’incidenza rispetto alla normale locale. Uno specchio concavo fa convergere i raggi paralleli vicini all’asse nel fuoco a metà del raggio di curvatura. Dalla relazione 1/p + 1/q = 1/f ricava la distanza dell’immagine. Il segno dell’ingrandimento indica se è diritta o capovolta.',
    'Specchio sferico concavo, raggi parassiali. Oggetto reale a distanza d oltre il fuoco, p = R/2 + d. Ingrandimento negativo per immagini capovolte.',
    [
      ["R","Raggio R",2,60,24,"cm"],
      ["d","Distanza dal fuoco d",1,40,6,"cm"]
    ],
    [
      ["Distanza focale","f = R/2","cm"],
      ["Distanza immagine","q = R·(R + 2·d)/(4·d)","cm"],
      ["Ingrandimento trasversale","M = −R/(2·d)",""]
    ],
    ({R, d}) => [R/2,R*(R+2*d)/(4*d),-R/(2*d)],
    'Uno specchio da laboratorio proietta una freccia su uno schermo. Trova fuoco, posizione dello schermo e ingrandimento.',
    'Con l’oggetto al centro di curvatura d = R/2, l’immagine ha uguale dimensione ed è capovolta. Al fuoco i raggi riflessi sono paralleli.');

  unit('f-potenza', 2, 2, 'Lavoro, potenza e rendimento',
    'Conservazione dell’energia e definizione di potenza media',
    'Un motore solleva una massa a velocità costante. Il lavoro utile coincide con l’aumento dell’energia potenziale gravitazionale. Dividi il lavoro per la durata per trovare la potenza utile. Il rendimento è il rapporto fra energia utile e assorbita, quindi per risalire al consumo devi dividere per il rendimento espresso come frazione.',
    'Sollevamento verticale a velocità costante, g = 10 m/s² e rendimento r in percentuale.',
    [
      ["m","Massa m",1,100,60,"kg"],
      ["h","Dislivello h",1,20,5,"m"],
      ["t","Tempo t",1,30,10,"s"],
      ["r","Rendimento r",10,100,75,"%"]
    ],
    [
      ["Lavoro utile","L = 10·m·h","J"],
      ["Potenza utile","P = 10·m·h/t","W"],
      ["Energia assorbita","E = 1000·m·h/r","J"]
    ],
    ({m, h, t, r}) => [10*m*h,10*m*h/t,1000*m*h/r],
    'Un montacarichi solleva un pacco. Calcola lavoro utile, potenza utile e consumo di energia.',
    'Al 100% tutta l’energia assorbita diventa utile. Se raddoppi il tempo a rendimento fissato la potenza si dimezza e il lavoro rimane uguale.');

  unit('m-euclide', 2, 1, 'Teoremi di Euclide e Pitagora',
    'Similitudine dei triangoli rettangoli e teoremi di Euclide',
    'L’altezza relativa all’ipotenusa divide il triangolo rettangolo in due triangoli simili fra loro e al triangolo di partenza. Ogni cateto è medio proporzionale fra l’ipotenusa e la propria proiezione. L’altezza è media proporzionale fra le due proiezioni. Somma prima le proiezioni per ottenere l’ipotenusa.',
    'Triangolo rettangolo con proiezioni p e q dei due cateti sull’ipotenusa, nello stesso ordine.',
    [
      ["p","Prima proiezione p",1,25,9,"cm"],
      ["q","Seconda proiezione q",1,25,16,"cm"]
    ],
    [
      ["Primo cateto","a = √(p·(p + q))","cm"],
      ["Secondo cateto","b = √(q·(p + q))","cm"],
      ["Altezza relativa all’ipotenusa","h = √(p·q)","cm"]
    ],
    ({p, q}) => [sqrt(p*(p+q)),sqrt(q*(p+q)),sqrt(p*q)],
    'Un triangolo rettangolo ha l’ipotenusa divisa in due segmenti dall’altezza. Ricostruisci i cateti e l’altezza.',
    'Verifica con Pitagora che 15² + 20² = 25². Se le proiezioni coincidono i cateti sono uguali e l’altezza misura metà ipotenusa.');

  unit('m-talete', 2, 1, 'Talete e criteri di similitudine',
    'Teorema di Talete e similitudine per due angoli uguali',
    'Una parallela alla base BC di un triangolo ABC taglia AB in D e AC in E. Gli angoli corrispondenti sono uguali, quindi ADE e ABC sono simili. Il rapporto fra i lati corrispondenti vale anche per le altezze. Per l’area il fattore compare due volte, una per la base e una per l’altezza.',
    'Nel triangolo ABC, D è interno ad AB ed E ad AC, con DE parallelo a BC. AD = a, DB = b e BC = c. Rapporti riferiti ad ADE rispetto ad ABC.',
    [
      ["a","Segmento AD, a",1,12,3,"cm"],
      ["b","Segmento DB, b",1,12,2,"cm"],
      ["c","Base BC, c",2,20,10,"cm"]
    ],
    [
      ["Rapporto di similitudine","k = a/(a + b)",""],
      ["Base del triangolo piccolo","DE = c·a/(a + b)","cm"],
      ["Rapporto fra le aree","r = (a/(a + b))²",""]
    ],
    ({a, b, c}) => [a/(a+b),c*a/(a+b),(a/(a+b))**2],
    'Un taglio parallelo alla base separa la punta di un triangolo. Quanto misura il taglio e quale frazione di area si stacca?',
    'Se D è il punto medio, il segmento misura metà della base ma la punta occupa solo un quarto dell’area. Il resto è un trapezio.');

  unit('m-corde', 2, 1, 'Angoli alla circonferenza, corde e tangenti',
    'Teorema dell’angolo al centro, Pitagora e tangente perpendicolare al raggio',
    'L’angolo alla circonferenza misura metà dell’angolo al centro che insiste sullo stesso arco. La perpendicolare dal centro alla corda la divide in due parti uguali. Per una tangente condotta da P il raggio al punto di contatto è perpendicolare alla tangente. Applica Pitagora ai due triangoli così ottenuti.',
    'Arco di ampiezza a in gradi, raggio r. Il punto P dista r + d dal centro. Angolo alla circonferenza con vertice sull’arco complementare.',
    [
      ["r","Raggio r",1,20,3,"cm"],
      ["a","Angolo al centro a",1,180,60,"°"],
      ["d","Distanza esterna d",1,20,2,"cm"]
    ],
    [
      ["Angolo alla circonferenza","β = a/2","°"],
      ["Corda","C = 2·r·sin(a°/2)","cm"],
      ["Segmento tangente","PT = √((r + d)² − r²)","cm"]
    ],
    ({r, a, d}) => [a/2,2*r*sin(rad(a/2)),sqrt(d*(2*r+d))],
    'In un disegno circolare ricava l’angolo alla circonferenza, la corda dell’arco e la lunghezza della tangente da P.',
    'Su una semicirconferenza l’angolo è retto e la corda è un diametro. Se P arriva sulla circonferenza il segmento tangente si riduce a zero.');

  unit('m-cramer', 2, 1, 'Sistemi lineari e metodo di Cramer',
    'Regola di Cramer e principio di riduzione',
    'Nel sistema x + y = s e ax + by = t la prima equazione conta gli oggetti e la seconda ne somma i valori. Sottrai a volte la prima dalla seconda per isolare y, poi ricava x per sostituzione. Con Cramer ottieni gli stessi risultati dividendo i determinanti delle colonne sostituite per quello dei coefficienti.',
    'Risolvi in ℝ il sistema x + y = s, ax + by = t con a ≠ b. Prima incognita x, seconda y. Nei conteggi ammetti solo interi non negativi.',
    [
      ["s","Totale s",1,30,12,""],
      ["t","Valore totale t",1,100,42,""],
      ["a","Valore a",1,3,2,""],
      ["b","Valore b",4,8,5,""]
    ],
    [
      ["Determinante","D = b − a",""],
      ["Prima incognita","x = (b·s − t)/(b − a)",""],
      ["Seconda incognita","y = (t − a·s)/(b − a)",""]
    ],
    ({s, t, a, b}) => [b-a,(b*s-t)/(b-a),(t-a*s)/(b-a)],
    'In una scatola ci sono gettoni da due e cinque punti. Quanti sono per ciascun valore? Calcola anche il determinante.',
    'Controlla che 6 + 6 = 12 e 12 + 30 = 42. Se a = b il sistema ha infinite soluzioni reali per t = as, altrimenti è impossibile.');

  unit('m-sistemi-quadratici', 2, 1, 'Sistemi di secondo grado e intersezioni',
    'Sostituzione, formula risolutiva e discriminante',
    'Per intersecare la parabola y = x² e la retta y = 2ax + b uguaglia le ordinate. Completa il quadrato e ottieni (x − a)² = a² + b. Ogni radice reale determina un solo punto tramite y = x². Se il secondo membro è nullo le due soluzioni coincidono e la retta è tangente.',
    'Interseca y = x² e y = 2ax + b. Usa il discriminante completo di x² − 2ax − b = 0. Per a² + b = 0 le ascisse coincidono.',
    [
      ["a","Parametro a",-6,6,2,""],
      ["b","Intercetta b",0,12,5,""]
    ],
    [
      ["Discriminante","Δ = 4·(a² + b)",""],
      ["Ascissa minore","x₁ = a − √(a² + b)",""],
      ["Ascissa maggiore","x₂ = a + √(a² + b)",""]
    ],
    ({a, b}) => [4*(a*a+b),a-sqrt(a*a+b),a+sqrt(a*a+b)],
    'Trova i punti comuni a y = x² e y = 4x + 5. Che cosa dice il discriminante?',
    'I punti (−1, 1) e (5, 25) appartengono a entrambe le curve. Per b < −a² non esistono punti comuni reali.');

  unit('m-segno', 2, 1, 'Disequazioni di secondo grado e sistemi di disequazioni',
    'Studio del segno del trinomio e intersezione di intervalli',
    'Per risolvere (x − a)(x − b) ≤ 0 ordina le radici. Fra le radici i fattori hanno segni opposti, fuori hanno lo stesso segno. Lo zero è ammesso perché la disuguaglianza è larga. Se imponi anche x ≥ c devi prendere solo la parte comune ai due insiemi, scegliendo il maggiore fra i limiti inferiori.',
    'Risolvi insieme (x − a)(x − b) ≤ 0 e x ≥ c, con a ≤ b e c ≤ b.',
    [
      ["a","Radice a",-8,0,-3,""],
      ["b","Radice b",1,9,5,""],
      ["c","Vincolo inferiore c",-8,1,-1,""]
    ],
    [
      ["Estremo sinistro","L = max(a,c)",""],
      ["Estremo destro","U = b",""],
      ["Lunghezza dell’intervallo","d = b − max(a,c)",""]
    ],
    ({a, b, c}) => [Math.max(a,c),b,b-Math.max(a,c)],
    'Risolvi il sistema (x + 3)(x − 5) ≤ 0 e x ≥ −1. Quanto è lungo l’intervallo ottenuto?',
    'Se c = b rimane un solo punto. Se c supera b il sistema diventa impossibile. Con il segno stretto le radici vanno escluse.');

  unit('m-biquadratiche', 2, 1, 'Equazioni di grado superiore al secondo',
    'Sostituzione nelle biquadratiche e legge di annullamento del prodotto',
    'Un’equazione biquadratica contiene solo le potenze quarta e seconda e il termine noto. Sostituisci z = x² e imponi z ≥ 0. Per x⁴ − (a + b)x² + ab = 0 ottieni (z − a)(z − b) = 0. Ogni z positivo restituisce due radici opposte. Un valore nullo ne restituisce una sola distinta. Per z negativo non ci sono radici reali. Se a = b > 0, le soluzioni distinte sono due, ciascuna con molteplicità due.',
    'Risolvi in ℝ l’equazione x⁴ − (a + b)x² + ab = 0 con 0 < a < b.',
    [
      ["a","Valore a",1,4,4,""],
      ["b","Valore b",5,25,9,""]
    ],
    [
      ["Radice positiva minore","x₁ = √a",""],
      ["Radice positiva maggiore","x₂ = √b",""],
      ["Prodotto delle quattro radici","P = a·b",""]
    ],
    ({a, b}) => [sqrt(a),sqrt(b),a*b],
    'Risolvi x⁴ − 13x² + 36 = 0 e verifica il prodotto delle soluzioni.',
    'Le soluzioni sono −3, −2, 2 e 3. Se a fosse negativo, la coppia associata ad a andrebbe scartata nel campo reale.');

  unit('f-torricelli', 3, 4, 'Efflusso e teorema di Torricelli',
    'Bernoulli e indipendenza dei moti',
    'Applica Bernoulli tra la superficie libera di un serbatoio e un piccolo foro laterale. Le pressioni atmosferiche si elidono. La velocità della superficie è trascurabile e la perdita di quota si converte in energia cinetica. Dopo il foro, il getto orizzontale si comporta come un proiettile. La caduta verticale determina la durata del volo.',
    'Piccolo foro orizzontale in un grande serbatoio aperto, pressione atmosferica anche all’uscita, fluido ideale, livello costante, g = 10 m/s². h è la profondità e y la quota del foro.',
    [
      ["h","Profondità h",1,12,5,"m"],
      ["y","Quota y",0,12,5,"m"]
    ],
    [
      ["Velocità di efflusso","v = √(20·h)","m/s"],
      ["Tempo di caduta","t = √(y/5)","s"],
      ["Gittata orizzontale","R = 2·√(h·y)","m"]
    ],
    ({h, y}) => [sqrt(20*h),sqrt(y/5),2*sqrt(h*y)],
    'A quale velocità esce il getto, quanto dura la caduta e dove tocca il terreno?',
    'Scambiando h e y cambia il tempo di volo ma la gittata rimane identica. A livello totale fissato il prodotto hy è massimo quando h = y.');

  unit('f-fuga', 3, 3, 'Campo gravitazionale e velocità di fuga',
    'Gravitazione universale e conservazione dell’energia',
    'Il campo esterno di una sfera a simmetria radiale equivale a quello di una massa puntiforme nel centro. A distanza r l’accelerazione gravitazionale fornisce l’accelerazione centripeta di un satellite circolare. Per sfuggire all’attrazione con velocità finale nulla imponi invece energia meccanica totale nulla, scegliendo lo zero del potenziale all’infinito.',
    'Orbita esterna a un pianeta sferico con GM ≈ 400000 km³/s². Il numero r esprime la distanza dal centro in migliaia di km. Attriti e rotazione trascurati.',
    [
      ["r","Raggio orbitale r",7,42,10,"migliaia di km"]
    ],
    [
      ["Intensità del campo","g = 400/r²","m/s²"],
      ["Velocità circolare","v = √(400/r)","km/s"],
      ["Velocità di fuga","u = √(800/r)","km/s"]
    ],
    ({r}) => [400/r**2,sqrt(400/r),sqrt(800/r)],
    'Una sonda si trova a diecimila chilometri dal centro di un pianeta. Confronta campo, velocità orbitale e velocità di fuga.',
    'Raddoppiando la distanza il campo si riduce a un quarto. La velocità di fuga resta √2 volte quella circolare e non dipende dalla massa della sonda.');

  unit('f-clausius', 3, 5, 'Entropia e irreversibilità degli scambi termici',
    'Secondo principio e definizione di Clausius',
    'Per calcolare la variazione di entropia di ciascuna sorgente usa un cammino reversibile fra gli stessi stati. Dividi il calore ricevuto con segno per la temperatura assoluta. Per Q > 0 e H > C la sorgente calda perde entropia e quella fredda ne guadagna di più. La somma misura l’entropia prodotta nel sistema isolato.',
    'Due sorgenti a temperatura costante scambiano Q da H a C, in kelvin, senza scambi esterni. H = C descrive il limite reversibile. A parità di temperatura il flusso spontaneo netto è nullo.',
    [
      ["Q","Calore Q",0,1200,600,"J"],
      ["H","Temperatura H",400,800,600,"K"],
      ["C","Temperatura C",200,400,300,"K"]
    ],
    [
      ["Variazione sorgente calda","ΔS₁ = −Q/H","J/K"],
      ["Variazione sorgente fredda","ΔS₂ = Q/C","J/K"],
      ["Entropia prodotta","ΔS = Q·(1/C − 1/H)","J/K"]
    ],
    ({Q, H, C}) => [-Q/H,Q/C,Q*(1/C-1/H)],
    'Due serbatoi scambiano calore. Calcola le variazioni di entropia e stabilisci se il processo è reversibile.',
    'Per temperature uguali la differenza dei reciproci si annulla e manca una spinta termica al flusso spontaneo.');

  unit('m-circonferenza', 3, 2, 'Circonferenza nel piano e retta tangente',
    'Completamento del quadrato e distanza centro-retta',
    'Completa i quadrati in x² + y² − 2ax − 2by = 0. Si ricava (x − a)² + (y − b)² = a² + b². Il centro è (a,b) e l’origine appartiene alla circonferenza. Una retta è tangente se la sua distanza dal centro è il raggio. Per le verticali questo significa spostarsi dal centro di un raggio a sinistra o a destra.',
    'Per x² + y² − 2ax − 2by = 0 con a > 0, determina raggio e ascisse delle tangenti verticali.',
    [
      ["a","Ascissa del centro a",1,10,3,""],
      ["b","Ordinata del centro b",-10,10,4,""]
    ],
    [
      ["Raggio","r = √(a² + b²)",""],
      ["Tangente sinistra","x₁ = a − √(a² + b²)",""],
      ["Tangente destra","x₂ = a + √(a² + b²)",""]
    ],
    ({a, b}) => [hypot(a,b),a-hypot(a,b),a+hypot(a,b)],
    'Trova il raggio e le due tangenti verticali a x² + y² − 6x − 8y = 0.',
    'I punti di contatto sono (−2, 4) e (8, 4). Una verticale fra le due tangenti è secante, una verticale esterna non incontra la curva.');

  unit('m-fuochi', 3, 2, 'Ellisse e iperbole, fuochi ed eccentricità',
    'Definizioni focali delle coniche e teorema di Pitagora',
    'Per l’ellisse x²/a² + y²/b² = 1 la somma delle distanze dai fuochi è 2a. Nel vertice sull’asse minore si ricava c² = a² − b². Per l’iperbole x²/a² − y²/b² = 1 è costante il valore assoluto della differenza delle distanze e si ha c² = a² + b². L’eccentricità è il rapporto c/a.',
    'Assi coincidenti con quelli cartesiani, centro nell’origine e a ≥ b > 0. c indica la distanza di un fuoco dal centro.',
    [
      ["a","Semiasse a",5,12,5,""],
      ["b","Semiasse b",1,5,3,""]
    ],
    [
      ["Semidistanza focale ellisse","c₁ = √(a² − b²)",""],
      ["Eccentricità ellisse","e = √(a² − b²)/a",""],
      ["Semidistanza focale iperbole","c₂ = √(a² + b²)",""]
    ],
    ({a, b}) => [sqrt(a*a-b*b),sqrt(a*a-b*b)/a,hypot(a,b)],
    'Confronta le posizioni dei fuochi di due coniche con denominatori 25 e 9. Trova anche l’eccentricità dell’ellisse.',
    'Con a = b l’ellisse è una circonferenza e i fuochi coincidono. L’iperbole diventa equilatera con asintoti y = ±x.');

  unit('m-logaritmi', 3, 2, 'Equazioni e disequazioni logaritmiche',
    'Monotonia del logaritmo e condizioni di esistenza',
    'Per risolvere log in base b di (x − a) imponi prima x > a. L’equazione con secondo membro n equivale a x − a = bⁿ. Per la disequazione con segno minore, una base maggiore di uno conserva il verso, mentre una base fra zero e uno lo inverte. Incrocia sempre il risultato con il dominio.',
    'Con b > 1 e x > a, confronta log in base b e in base 1/b di (x − a) con n. La soglia è il valore di x che dà uguaglianza.',
    [
      ["a","Traslazione a",-5,5,1,""],
      ["b","Base b",2,5,2,""],
      ["n","Livello n",-3,4,3,""]
    ],
    [
      ["Soglia con base b","x₁ = a + bⁿ",""],
      ["Soglia con base reciproca","x₂ = a + (1/b)ⁿ",""],
      ["Ampiezza per log in base b minore di n","L = bⁿ",""]
    ],
    ({a, b, n}) => [a+b**n,a+b**(-n),b**n],
    'Risolvi log₂(x − 1) < 3 e log in base 1/2 di (x − 1) < 3. Calcola l’ampiezza del primo intervallo.',
    'Le soluzioni sono rispettivamente 1 < x < 9 e x > 1,125. Con n = 0 le soglie coincidono, ma i due versi restano opposti.');

  unit('m-induzione', 3, 2, 'Dimostrazione per induzione e somme finite',
    'Principio di induzione matematica',
    'Per provare che la somma dei primi n dispari vale n² controlla il caso n = 1. Supponi poi vera la formula per un intero n > 0. Il dispari successivo è 2n + 1. Aggiungendolo alla somma ipotizzata trovi n² + 2n + 1 = (n + 1)². La base e il passo insieme estendono la proprietà a ogni intero positivo.',
    'n intero positivo. Si considerano i dispari positivi in ordine crescente, a partire da 1.',
    [
      ["n","Numero di termini n",1,30,8,""]
    ],
    [
      ["Somma dei primi n dispari","S = n²",""],
      ["Termine successivo","d = 2·n + 1",""],
      ["Somma estesa","S′ = (n + 1)²",""]
    ],
    ({n}) => [n*n,2*n+1,(n+1)**2],
    'Quante tessere servono per un quadrato di lato 8? Quante ne aggiungi per ottenere quello di lato 9 e quante sono in totale?',
    'La cornice aggiunge una riga di 9 e una colonna di 8 tessere. Il vertice comune va contato una volta sola. Verificare singoli numeri da solo non prova la formula generale.');

  unit('f-battimenti', 4, 7, 'Sovrapposizione delle onde e battimenti',
    'Principio di sovrapposizione e formule di prostaferesi',
    'Due onde sinusoidali di ampiezza uguale e frequenze vicine producono un suono di intensità variabile. Sommando le oscillazioni si ottiene un’oscillazione alla frequenza media moltiplicata per un inviluppo lento. L’orecchio percepisce i massimi del modulo dell’inviluppo. Il numero di battimenti al secondo coincide con la differenza assoluta delle frequenze. A frequenze uguali l’intensità è costante e dipende dallo sfasamento.',
    'Due suoni puri di uguale ampiezza e frequenze vicine si sovrappongono nello stesso punto. Conta i cicli di variazione dell’intensità in t secondi.',
    [
      ["a","Frequenza a",430,450,440,"Hz"],
      ["b","Frequenza b",430,450,443,"Hz"],
      ["t","Tempo t",1,10,5,"s"]
    ],
    [
      ["Frequenza media","f = (a + b)/2","Hz"],
      ["Frequenza dei battimenti","B = |a − b|","Hz"],
      ["Cicli di modulazione","N = t·|a − b|",""]
    ],
    ({a, b, t}) => [(a+b)/2,abs(a-b),t*abs(a-b)],
    'Un accordatore confronta due suoni. Trova la frequenza media e conta i battimenti in cinque secondi.',
    'Quando le frequenze coincidono il battimento scompare. Scambiare i due suoni conserva la frequenza dei battimenti e non rivela quale sia più acuto.');

  unit('f-condensatori', 4, 8, 'Condensatori in serie e in parallelo',
    'Conservazione della carica e additività delle differenze di potenziale',
    'In parallelo ogni condensatore ha la stessa tensione e le cariche si sommano. In serie, con nodo intermedio inizialmente neutro e isolato, i moduli delle cariche sono uguali e si sommano le tensioni. Da Q = CV segue che in serie si sommano i reciproci delle capacità. Una capacità in microfarad moltiplicata per volt restituisce microcoulomb.',
    'Confronta due condensatori ideali, scarichi prima di ogni collegamento, a regime con tensione totale V. In serie il nodo intermedio è isolato e neutro.',
    [
      ["a","Capacità a",1,20,6,"µF"],
      ["b","Capacità b",1,20,3,"µF"],
      ["V","Tensione V",0,24,12,"V"]
    ],
    [
      ["Capacità in parallelo","Cp = a + b","µF"],
      ["Capacità in serie","Cs = a·b/(a + b)","µF"],
      ["Carica di ciascuno in serie","Q = V·a·b/(a + b)","µC"]
    ],
    ({a, b, V}) => [a+b,a*b/(a+b),V*a*b/(a+b)],
    'Due condensatori sono collegati prima in parallelo e poi in serie. Calcola le capacità equivalenti e la carica in serie.',
    'Con 24 µC le tensioni sono 4 V e 8 V, per un totale di 12 V. La capacità in serie è sempre inferiore alla più piccola delle due.');

  unit('f-joule', 4, 8, 'Effetto Joule e seconda legge di Ohm',
    'Resistività, legge di Ohm e bilancio energetico',
    'La resistenza di un filo omogeneo aumenta con la lunghezza e diminuisce con la sezione. La resistività descrive il materiale alla temperatura considerata. Con tensione imposta ricava la corrente dalla legge di Ohm e usa la potenza VI per ottenere il calore prodotto durante il tempo di funzionamento.',
    'Filo ohmico, resistività costante 0,02 Ω·mm²/m, tensione continua. Tutta l’energia elettrica assorbita si trasforma in calore.',
    [
      ["L","Lunghezza L",1,100,50,"m"],
      ["A","Sezione A",1,8,2,"mm²"],
      ["V","Tensione V",0,12,3,"V"],
      ["t","Durata t",1,60,10,"s"]
    ],
    [
      ["Resistenza","R = 0,02·L/A","Ω"],
      ["Corrente","I = V·A/(0,02·L)","A"],
      ["Calore dissipato","Q = V²·A·t/(0,02·L)","J"]
    ],
    ({L, A, V, t}) => [.02*L/A,V*A/(.02*L),V*V*A*t/(.02*L)],
    'Un filo viene alimentato per dieci secondi. Determina resistenza, corrente ed energia dissipata.',
    'A tensione fissata raddoppiare la resistenza dimezza la potenza. A corrente fissata la potenza aumenta invece in proporzione alla resistenza.');

  unit('f-fili', 4, 8, 'Forza tra correnti parallele',
    'Campo di un filo rettilineo e forza di Laplace',
    'Un filo lungo genera un campo circolare il cui verso si determina con la mano destra. Sul secondo filo il campo è perpendicolare alla corrente. Applica la forza magnetica al tratto di lunghezza L. Correnti concordi producono attrazione, correnti discordi producono repulsione. Ogni filo esercita sull’altro una forza opposta.',
    'Fili paralleli molto lunghi nel vuoto, μ₀ ≈ 4π·10⁻⁷ T·m/A. Corrente a positiva, b con segno e distanza d in cm. Forza positiva per attrazione.',
    [
      ["a","Corrente a",1,20,4,"A"],
      ["b","Corrente b",-20,20,-5,"A"],
      ["d","Distanza d",1,20,2,"cm"],
      ["L","Lunghezza L",1,10,3,"m"]
    ],
    [
      ["Campo del primo filo","B = 20·a/d","µT"],
      ["Forza per metro","f = 20·a·b/d","µN/m"],
      ["Forza sul tratto","F = 20·a·b·L/d","µN"]
    ],
    ({a, b, d, L}) => [20*a/d,20*a*b/d,20*a*b*L/d],
    'Due fili portano correnti in versi opposti. Trova il campo sul secondo filo, la forza per metro e la forza sul tratto considerato.',
    'Invertendo entrambe le correnti il prodotto conserva il segno. Raddoppiando la distanza la forza si dimezza.');

  unit('m-triangoli', 4, 3, 'Risoluzione dei triangoli obliquangoli',
    'Teorema dei seni, teorema del coseno di Carnot e formula dell’area',
    'Dati due lati e l’angolo compreso, proietta un lato sull’altro. Pitagora fornisce il teorema del coseno per il terzo lato. La componente perpendicolare è l’altezza e permette di calcolare l’area. Infine il teorema dei seni afferma che ciascun lato diviso per il seno dell’angolo opposto è uguale al diametro del cerchio circoscritto.',
    'Lati a e b positivi, angolo compreso g fra 0° e 180° esclusi.',
    [
      ["a","Lato a",1,20,3,"cm"],
      ["b","Lato b",1,20,4,"cm"],
      ["g","Angolo g",10,170,60,"°"]
    ],
    [
      ["Terzo lato","c = √(a² + b² − 2·a·b·cos(g°))","cm"],
      ["Area","A = a·b·sin(g°)/2","cm²"],
      ["Diametro circoscritto","D = √(a² + b² − 2·a·b·cos(g°))/sin(g°)","cm"]
    ],
    ({a, b, g}) => [sqrt(a*a+b*b-2*a*b*cos(rad(g))),a*b*sin(rad(g))/2,sqrt(a*a+b*b-2*a*b*cos(rad(g)))/sin(rad(g))],
    'Due aste delimitano un angolo di 60°. Trova la distanza fra le estremità libere, l’area del triangolo e il diametro circoscritto.',
    'Per 90° il coseno si annulla, si ritrova Pitagora e il diametro coincide con l’ipotenusa. A 180° il triangolo degenera.');

  unit('m-goniometriche', 4, 3, 'Equazioni e disequazioni goniometriche',
    'Simmetria e periodicità del seno',
    'Sul cerchio goniometrico il seno è l’ordinata del punto associato all’angolo. Per una soglia positiva minore di uno la retta orizzontale taglia il cerchio in due punti simmetrici rispetto all’asse verticale. Fra le due intersezioni il seno supera la soglia. Aggiungi un multiplo intero di 360° per descrivere tutti i periodi.',
    'Nel periodo [0°, 360°) risolvi sin x ≥ k/10. La funzione arcsin restituisce qui angoli in gradi.',
    [
      ["k","Soglia in decimi k",1,10,5,""]
    ],
    [
      ["Primo estremo","α = arcsin(k/10)","°"],
      ["Secondo estremo","β = 180 − arcsin(k/10)","°"],
      ["Ampiezza della soluzione","d = 180 − 2·arcsin(k/10)","°"]
    ],
    ({k}) => [Math.asin(k/10)*180/PI,180-Math.asin(k/10)*180/PI,360*Math.acos(k/10)/PI],
    'Per quale intervallo di angoli il seno è almeno un mezzo? Trova estremi e ampiezza in un giro.',
    'Con soglia uno rimane soltanto 90°. Con una disuguaglianza stretta e soglia uno la soluzione è vuota.');

  unit('m-regressione', 4, 3, 'Correlazione e regressione lineare',
    'Metodo dei minimi quadrati e coefficiente di Pearson',
    'Per i punti (−1,a), (0,b), (1,c) la media delle ascisse è zero. La retta che minimizza la somma dei quadrati degli scarti verticali passa per il baricentro. La correlazione è definita solo con varianze positive e da sola non dimostra causalità. La pendenza è il rapporto tra covarianza e varianza delle ascisse. Il coefficiente di correlazione normalizza la covarianza e misura quanto i punti seguono una relazione lineare.',
    'Retta y = mx + q ai minimi quadrati per (−1,a), (0,b), (1,c) con a < c. Calcola la correlazione lineare di Pearson.',
    [
      ["a","Ordinata a",0,4,1,""],
      ["b","Ordinata b",0,12,4,""],
      ["c","Ordinata c",5,12,5,""]
    ],
    [
      ["Pendenza","m = (c − a)/2",""],
      ["Intercetta","q = (a + b + c)/3",""],
      ["Correlazione","r = (c − a)/√(2·(a² + b² + c² − (a + b + c)²/3))",""]
    ],
    ({a, b, c}) => [(c-a)/2,(a+b+c)/3,(c-a)/sqrt(2*(a*a+b*b+c*c-(a+b+c)**2/3))],
    'Tre misure danno i punti (−1, 1), (0, 4), (1, 5). Trova la retta di regressione e il coefficiente di correlazione.',
    'Se b è la media di a e c i tre punti sono allineati e r = 1. Con ordinate tutte uguali la correlazione sarebbe indefinita.');

  unit('m-demoivre', 4, 3, 'Forma polare e radici dei numeri complessi',
    'Formula di De Moivre e radici n-esime',
    'Scrivi il complesso come r(cos θ + i sin θ). Nel prodotto i moduli si moltiplicano e gli argomenti si sommano. Per una potenza intera moltiplica dunque l’angolo per l’esponente. Per le radici dividi per n tutti gli angoli equivalenti θ + 360°k. Le n radici sono equidistanti sulla circonferenza di raggio r^(1/n). Per n = 2 sono diametralmente opposte, per n ≥ 3 formano un poligono regolare.',
    'Modulo r positivo, argomento a in gradi ed esponente intero n ≥ 2. Per la prima radice scegli k = 0.',
    [
      ["r","Modulo r",1,16,8,""],
      ["a","Argomento a",0,360,90,"°"],
      ["n","Indice n",2,5,3,""]
    ],
    [
      ["Modulo della potenza","M = rⁿ",""],
      ["Modulo delle radici","ρ = r^(1/n)",""],
      ["Angolo della prima radice","α = a/n","°"]
    ],
    ({r, a, n}) => [r**n,r**(1/n),a/n],
    'Per il numero 8i determina il modulo del cubo e tutte le radici cubiche in forma polare.',
    'Le radici hanno modulo 2 e angoli 30°, 150° e 270°. Cubando ciascuna ritrovi 8i. Per il numero zero esiste soltanto la radice zero.');

  unit('f-somma-relativistica', 5, 9, 'Composizione relativistica delle velocità',
    'Trasformazioni di Lorentz e invarianza della velocità della luce',
    'La legge galileiana somma direttamente le velocità. Nella relatività ristretta anche l’intervallo di tempo dipende dal sistema di riferimento. Dividendo la trasformazione dello spostamento per quella del tempo si ottiene u = (v + w)/(1 + vw/c²). Alle basse velocità il termine vw/c² diventa trascurabile.',
    'Moti lungo lo stesso asse. v = a·c/10 è la velocità del veicolo, w = b·c/10 quella del segnale rispetto al veicolo. Risultati in multipli di c.',
    [
      ["a","Velocità del veicolo a",-9,9,6,"decimi di c"],
      ["b","Velocità relativa b",-10,10,8,"decimi di c"]
    ],
    [
      ["Previsione galileiana","G = (a + b)/10","c"],
      ["Denominatore relativistico","D = 1 + a·b/100",""],
      ["Velocità nel laboratorio","u = (a + b)/(10 + a·b/10)","c"]
    ],
    ({a, b}) => [(a+b)/10,1+a*b/100,(a+b)/(10+a*b/10)],
    'Una sonda emette un segnale in avanti. Quanto prevedono le leggi di Galileo e di Einstein per la sua velocità al suolo?',
    'Con b = 10 un raggio luminoso si propaga sempre a c. Se le due velocità sono opposte e di uguale modulo, il risultato è zero.');

  unit('f-spostamento', 5, 8, 'Corrente di spostamento e condensatore in carica',
    'Legge di Ampère-Maxwell e continuità della corrente',
    'Tra le armature di un condensatore ideale nel vuoto le cariche non attraversano lo spazio. Durante la carica cambia il flusso del campo elettrico. Maxwell associa a questa variazione la corrente di spostamento ε₀ dΦE/dt. Per Gauss il flusso attraverso una sezione che intercetta tutto il campo è Q/ε₀ e la corrente di spostamento uguaglia quella nei fili.',
    'Capacità costante C in µF, tensione che aumenta linearmente di V in t secondi. Bordi trascurati, ε₀ ≈ 8,854·10⁻¹² F/m.',
    [
      ["C","Capacità C",1,20,4,"µF"],
      ["V","Incremento V",0,20,6,"V"],
      ["t","Tempo t",1,10,3,"s"]
    ],
    [
      ["Carica aggiunta","ΔQ = C·V","µC"],
      ["Corrente di spostamento","I = C·V/t","µA"],
      ["Variazione del flusso elettrico","ΔΦ = C·V·10⁶/8,854","V·m"]
    ],
    ({C, V, t}) => [C*V,C*V/t,C*V*1e6/8.854],
    'Durante una carica lineare calcola la carica aggiunta, la corrente fra le armature e la variazione di flusso elettrico.',
    'Quando la tensione diventa costante il campo può essere diverso da zero, ma la sua variazione e la corrente di spostamento sono nulle.');

  unit('f-legame', 5, 9, 'Difetto di massa ed energia di legame nucleare',
    'Equivalenza massa-energia e conservazione dell’energia',
    'La massa di un nucleo legato è inferiore alla somma delle masse dei protoni e neutroni liberi. La differenza moltiplicata per c² dà l’energia necessaria per separarli. Dividi per il numero dei nucleoni per confrontare nuclei di dimensioni diverse. Fissione e fusione liberano energia quando i prodotti hanno complessivamente massa minore dei reagenti.',
    'Difetto d espresso in millesimi di unità di massa atomica, A nucleoni. Dati illustrativi, 1 u·c² ≈ 931,5 MeV.',
    [
      ["d","Difetto d",0,100,30,"millesimi di u"],
      ["A","Nucleoni A",2,20,4,""]
    ],
    [
      ["Massa mancante","Δm = d/1000","u"],
      ["Energia di legame","E = 0,9315·d","MeV"],
      ["Energia per nucleone","B = 0,9315·d/A","MeV"]
    ],
    ({d, A}) => [d/1000,.9315*d,.9315*d/A],
    'Un nucleo ipotetico di quattro nucleoni ha un difetto di massa di 0,030 u. Trova energia di legame totale e media.',
    'Per d nullo il modello dà energia di legame nulla. Se si usano masse atomiche bisogna pareggiare anche gli elettroni nei due termini del bilancio.');

  unit('m-notevoli', 5, 4, 'Limiti notevoli e forme indeterminate',
    'Teorema del confronto e limiti fondamentali',
    'Quando numeratore e denominatore tendono a zero la sostituzione diretta è inconcludente. Per x che tende a zero, sin x/x tende a uno per il confronto geometrico sul cerchio unitario. Anche ln(1+x)/x ed (eˣ − 1)/x tendono a uno. Porta fuori la costante necessaria a far coincidere argomento e denominatore, poi combina i limiti.',
    'Tutti i limiti sono per x → 0, angoli in radianti e logaritmo naturale. Le lettere a e b indicano costanti positive.',
    [
      ["a","Coefficiente a",1,10,3,""],
      ["b","Coefficiente b",1,10,2,""]
    ],
    [
      ["Limite di sin(ax)/x","L₁ = a",""],
      ["Limite di ln(1+bx)/x","L₂ = b",""],
      ["Limite di sin(ax)/(e^(bx) − 1)","L₃ = a/b",""]
    ],
    ({a, b}) => [a,b,a/b],
    'Confronta sin(3x), ln(1+2x) ed e^(2x) − 1 vicino a zero. Quanto vale il rapporto tra il primo e il terzo?',
    'Riscrivi il rapporto come [sin(3x)/(3x)] · (3/2) · [2x/(e^(2x) − 1)]. Il primo e l’ultimo fattore tendono a 1. Anche ln(1+2x)/x tende a 2. Il rapporto tende a 3/2 pur essendo indefinito in zero. Se b = 0, e^(bx) − 1 è identicamente nullo e il rapporto non è definito.');

  unit('m-lagrange', 5, 4, 'Teoremi di Rolle, Lagrange e Cauchy',
    'Teorema del valor medio e sue condizioni',
    'Una funzione continua su [a,b] e derivabile all’interno ha almeno una tangente parallela alla secante. Se gli estremi hanno la stessa ordinata si ottiene Rolle. Per Cauchy, se f e g soddisfano queste ipotesi su [a,b] con a < b, esiste c interno tale che (f(b) − f(a))g′(c) = (g(b) − g(a))f′(c). Questa forma vale anche se g′(c) = 0. Per f(x) = x² la pendenza della secante è a + b e la derivata è 2x.',
    'Sia f(x) = x² su [a,b] con a < b. Cerca la tangente parallela alla secante per gli estremi. Per Rolle occorre b = −a.',
    [
      ["a","Estremo a",-8,0,-2,""],
      ["b","Estremo b",1,8,6,""]
    ],
    [
      ["Incremento della funzione","Δy = b² − a²",""],
      ["Pendenza della secante","m = a + b",""],
      ["Ascissa della tangente parallela","c = (a + b)/2",""]
    ],
    ({a, b}) => [b*b-a*a,a+b,(a+b)/2],
    'Trova il punto di y = x² in cui la tangente è parallela alla secante fra −2 e 6.',
    'Il punto è (2, 4) e la pendenza è 4. Per |x| su [−1, 1] gli estremi sono uguali ma il vertice è angoloso e Rolle non si applica.');

  unit('m-catena', 5, 4, 'Regole di derivazione e funzioni composte',
    'Regola della catena e derivata del prodotto',
    'Per derivare una funzione composta deriva la funzione esterna, valutala nella funzione interna e moltiplica per la derivata interna. Nel prodotto deriva un fattore alla volta e somma i contributi. Per f(x) = x(ax + b)² il termine esterno x contribuisce con il quadrato, il secondo fattore con 2ax(ax + b). Somma e raccogli il fattore comune.',
    'Siano g(x) = (ax + b)² e f(x) = xg(x), con a e b costanti. Valuta funzione e derivate nell’ascissa x indicata.',
    [
      ["a","Coefficiente a",1,5,2,""],
      ["b","Costante b",-5,5,1,""],
      ["x","Ascissa x",-5,5,2,""]
    ],
    [
      ["Valore della funzione","f = x·(a·x + b)²",""],
      ["Derivata del quadrato interno","g′ = 2·a·(a·x + b)",""],
      ["Derivata del prodotto","f′ = (a·x + b)·(3·a·x + b)",""]
    ],
    ({a, b, x}) => [x*(a*x+b)**2,2*a*(a*x+b),(a*x+b)*(3*a*x+b)],
    'Trova il valore e la pendenza di y = x(2x + 1)² in x = 2. Quanto vale g′(2) e quanto vale il termine 2g′(2) nella derivata del prodotto?',
    'Si ottiene 25 + 2 × 20 = 65. In x = −b/a la funzione e la sua derivata si annullano insieme. La formula resta valida anche in quel punto.');

  unit('m-volumi', 5, 4, 'Solidi di rotazione e metodo dei dischi',
    'Principio di Cavalieri e teorema fondamentale del calcolo',
    'Ruota attorno all’asse x la regione sotto y = kx fra zero e h. Una fetta perpendicolare all’asse è un disco di raggio kx e area πk²x². Somma le fette integrando in x. La primitiva di x² è x³/3 e il risultato coincide con il volume di un cono. Se è presente un foro, devi sottrarre le aree dei due dischi concentrici.',
    'Ruota di un giro attorno all’asse x la regione compresa fra y = kx e l’asse x per 0 ≤ x ≤ h. Coordinate in cm, k positivo.',
    [
      ["k","Pendenza k",1,5,2,""],
      ["h","Altezza h",1,10,3,"cm"]
    ],
    [
      ["Raggio finale","R = k·h","cm"],
      ["Area della base","A = π·k²·h²","cm²"],
      ["Volume di rotazione","V = π·k²·h³/3","cm³"]
    ],
    ({k, h}) => [k*h,PI*k*k*h*h,PI*k*k*h**3/3],
    'Ruota la regione sotto y = 2x tra 0 e 3 intorno all’asse x. Trova raggio, area di base e volume.',
    'Il volume è 36π cm³, un terzo del cilindro con la stessa base e altezza. Raddoppiando h a pendenza costante si ottiene un volume otto volte maggiore.');

  unit('m-impropri', 5, 4, 'Integrali impropri e convergenza',
    'Definizione di integrale improprio mediante limite',
    'Per integrare x elevato a −p da 1 a infinito sostituisci l’estremo infinito con un numero R e integra sul tratto finito. Per p diverso da 1 la primitiva è x^(1−p)/(1−p). Passa al limite solo dopo aver calcolato la differenza agli estremi. Per p > 1 la potenza di R tende a zero e resta un’area finita.',
    'Area sotto y = x^(−p) da 1 a infinito, p > 1. Il taglio R ≥ 1 separa la prima parte dalla coda.',
    [
      ["p","Esponente p",2,5,2,""],
      ["R","Estremo R",1,12,4,""]
    ],
    [
      ["Area fino a R","A = (1 − R^(1−p))/(p − 1)",""],
      ["Area totale","I = 1/(p − 1)",""],
      ["Area residua","E = R^(1−p)/(p − 1)",""]
    ],
    ({p, R}) => [(1-R**(1-p))/(p-1),1/(p-1),R**(1-p)/(p-1)],
    'Per y = 1/x² su [1, +∞) quanta area si raccoglie fino a 4 e quanta ne resta?',
    'Il totale è 1, con 3/4 prima di 4 e 1/4 dopo. Alla soglia p = 1 la primitiva è ln x e l’integrale diverge anche se la funzione tende a zero.');

  unit('f-attrito-statico', 2, 2, 'Equilibrio sul piano inclinato e attrito statico',
    'Equilibrio delle forze e soglia di aderenza',
    'Un blocco inizialmente fermo può rimanere sulla rampa se la componente del peso lungo il piano non supera il massimo attrito statico. La normale vale mg cos θ. L’attrito necessario vale mg sin θ. Dividendo le due grandezze trovi il minimo coefficiente di aderenza richiesto. L’attrito effettivo si adatta alla forza da bilanciare fino alla soglia.',
    'Blocco inizialmente fermo su un piano inclinato di a gradi rispetto all’orizzontale. Agiscono solo peso e contatto, g = 10 m/s² e coefficiente statico k/100.',
    [
      ["m","Massa m",1,20,5,"kg"],
      ["a","Inclinazione a",0,75,30,"°"],
      ["k","Aderenza in centesimi k",0,100,60,""]
    ],
    [
      ["Attrito richiesto","F = 10·m·sin(a°)","N"],
      ["Attrito massimo","Fmax = m·k·cos(a°)/10","N"],
      ["Coefficiente minimo","μ = tan(a°)",""]
    ],
    ({m, a, k}) => [10*m*sin(rad(a)),m*k*cos(rad(a))/10,Math.tan(rad(a))],
    'Un pacco appoggiato su un piano inclinato resta fermo? Confronta attrito necessario e disponibile e trova il coefficiente minimo.',
    'Il limite supera i 25 N richiesti e il pacco resta fermo. L’attrito effettivo è 25 N. Sul piano orizzontale bastano zero newton anche con aderenza nulla.');

  unit('f-campo-uniforme', 4, 8, 'Moto di cariche in un campo elettrico uniforme',
    'Forza elettrica, secondo principio della dinamica e lavoro del campo',
    'Fra armature piane molto estese il campo si può trattare come uniforme. Il campo punta dalla piastra a potenziale maggiore verso quella a potenziale minore. Una particella positiva accelera in quel verso, una negativa nel verso opposto. Con una scelta comune degli assi confronta la forza qE e il lavoro qV lungo lo spostamento imposto.',
    'Fra piastre piane a distanza d in cm il potenziale cala di V volt lungo l’asse positivo. La carica q in µC percorre il varco in quel verso. Massa m in g, peso e bordi trascurati.',
    [
      ["V","Caduta V",0,100,60,"V"],
      ["d","Distanza d",1,20,3,"cm"],
      ["q","Carica q",-8,8,2,"µC"],
      ["m","Massa m",1,10,4,"g"]
    ],
    [
      ["Campo elettrico","E = 100·V/d","V/m"],
      ["Accelerazione lungo il campo","a = q·V/(10·d·m)","m/s²"],
      ["Lavoro del campo","W = q·V","µJ"]
    ],
    ({V, d, q, m}) => [100*V/d,q*V/(10*d*m),q*V],
    'Una particella attraversa due piastre. Determina campo, accelerazione elettrica e lavoro nel tragitto dalla piastra positiva alla negativa.',
    'A campo non nullo, invertendo la carica si invertono accelerazione e lavoro. A tensione zero il campo e la forza si annullano. Per attraversare contro la forza occorre energia iniziale o un intervento esterno.');

  unit('f-barra', 5, 8, 'Induzione per movimento e frenatura magnetica',
    'Leggi di Faraday, Lenz, Ohm e Laplace',
    'Una barra metallica scorre su binari chiusi da un resistore. Il campo magnetico uniforme è normale al circuito. In un secondo l’area cresce di Lv e il flusso di BLv. La corrente indotta genera una forza che si oppone al moto. Per mantenere costante la velocità serve una forza esterna che compie lavoro al ritmo della dissipazione Joule.',
    'Una barra lunga L scorre perpendicolarmente a se stessa su binari chiusi, con campo B normale al circuito. Resistenza totale R, attriti e autoinduzione trascurati. Si chiedono moduli.',
    [
      ["B","Campo B",1,5,2,"T"],
      ["L","Lunghezza L",1,5,1,"m"],
      ["v","Velocità v",0,12,3,"m/s"],
      ["R","Resistenza R",1,12,4,"Ω"]
    ],
    [
      ["Forza elettromotrice","ε = B·L·v","V"],
      ["Corrente indotta","I = B·L·v/R","A"],
      ["Forza frenante","F = B²·L²·v/R","N"]
    ],
    ({B, L, v, R}) => [B*L*v,B*L*v/R,B*B*L*L*v/R],
    'Si trascina una barra a velocità costante. Trova la tensione indotta, la corrente e la forza necessaria per mantenerla in moto.',
    'La potenza meccanica vale 3 × 3 = 9 W, pari a 1,5² × 4 W. Aprendo il circuito la tensione rimane ma corrente e forza frenante si annullano.');

  unit('m-fratte', 2, 1, 'Equazioni fratte e condizioni di esistenza',
    'Principi di equivalenza e annullamento del prodotto',
    'Per risolvere (x² − a²)/(x − a) = b escludi x = a prima di semplificare. Scomponi la differenza di quadrati e cancella il fattore comune soltanto nel dominio ammesso. Si ricava x + a = b. Confronta il candidato con il valore escluso. Il risultato della semplificazione è una retta con un punto mancante.',
    'Risolvi (x² − a²)/(x − a) = b in ℝ. Calcola il candidato anche se è escluso e la sua distanza dal valore vietato.',
    [
      ["a","Parametro a",-5,5,3,""],
      ["b","Secondo membro b",-10,10,8,""]
    ],
    [
      ["Valore escluso","E = a",""],
      ["Candidato","x = b − a",""],
      ["Distanza dal valore escluso","d = |b − 2·a|",""]
    ],
    ({a, b}) => [a,b-a,abs(b-2*a)],
    'Risolvi (x² − 9)/(x − 3) = 8. Quanto dista il candidato dal valore vietato?',
    'Sostituendo x = 5 nella frazione originale si ottiene 16/2 = 8. Cambiando il secondo membro in 6 il candidato coincide con il valore escluso e l’equazione diventa impossibile.');

  unit('m-esponenziali', 3, 2, 'Equazioni e disequazioni esponenziali',
    'Monotonia delle potenze e inversione tramite logaritmo',
    'Per confrontare potenze con la stessa base positiva diversa da uno confronta gli esponenti. Con base maggiore di uno la funzione è crescente, con base compresa fra zero e uno è decrescente. Se il secondo membro non è una potenza immediatamente riconoscibile usa il logaritmo. Un’esponenziale reale con base positiva assume solo valori strettamente positivi.',
    'b > 1, n positivo. Considera b^(x + a) = n e la stessa equazione con base reciproca.',
    [
      ["b","Base b",2,6,2,""],
      ["a","Traslazione a",-4,4,1,""],
      ["n","Secondo membro n",1,32,8,""]
    ],
    [
      ["Logaritmo del livello","L = ln(n)/ln(b)",""],
      ["Soluzione con base b","x₁ = ln(n)/ln(b) − a",""],
      ["Soluzione con base 1/b","x₂ = −ln(n)/ln(b) − a",""]
    ],
    ({b, a, n}) => {
      const power = exponent(b,n);
      return [power,power-a,-power-a];
    },
    'Quando si ha 2^(x + 1) ≥ 8? Che cosa cambia se la base diventa 1/2?',
    'Le soluzioni sono x ≥ 2 e x ≤ −4. Con base esattamente uno la funzione è costante e il metodo del logaritmo in base uno non si applica.');

  unit('m-sfera', 4, 3, 'Geometria analitica della sfera e sezioni piane',
    'Distanza punto-piano e teorema di Pitagora nello spazio',
    'La sfera di centro (0,0,c) e raggio R ha equazione x² + y² + (z − c)² = R². Per studiare la sezione con un piano orizzontale sostituisci z = h. La distanza dal centro è il valore assoluto della differenza delle quote. Il raggio della sezione e questa distanza sono cateti di un triangolo di ipotenusa R.',
    'Taglia la sfera di centro (0,0,c) e raggio R con il piano z = h. Per |h − c| = R la sezione è un solo punto.',
    [
      ["R","Raggio R",5,12,5,"cm"],
      ["c","Quota centro c",0,5,1,"cm"],
      ["h","Quota piano h",0,5,4,"cm"]
    ],
    [
      ["Distanza dal piano","d = |h − c|","cm"],
      ["Raggio della sezione","r = √(R² − (h − c)²)","cm"],
      ["Area della sezione","A = π·(R² − (h − c)²)","cm²"]
    ],
    ({R, c, h}) => [abs(h-c),sqrt(R*R-(h-c)**2),PI*(R*R-(h-c)**2)],
    'Tagliando una sfera con un piano orizzontale, quale disco si ottiene? Calcola distanza dal centro, raggio e area.',
    'Il disco massimo si ottiene per h = c. Se la distanza supera il raggio il piano è esterno alla sfera e non esiste una sezione reale.');

  unit('m-lineari', 5, 4, 'Equazioni differenziali lineari del primo ordine',
    'Problema di Cauchy e fattore integrante',
    'Per risolvere y′ + ky = kA con y(0) = B sottrai la soluzione costante A. La differenza z = y − A soddisfa z′ = −kz e quindi z(t) = (B − A)e^(−kt). Equivalentemente, moltiplica per e^(kt) e integra la derivata del prodotto. A rappresenta l’equilibrio verso il quale tende la soluzione se k è positivo.',
    'Modello termico y′ = k(A − y) con y(0) = B e ambiente a temperatura A costante. k = r/100 al minuto. Scarto rispetto all’ambiente, t in minuti.',
    [
      ["A","Temperatura ambiente A",0,40,20,"°C"],
      ["B","Temperatura iniziale B",0,100,80,"°C"],
      ["r","Coefficiente in centesimi r",1,20,10,""],
      ["t","Tempo t",0,30,10,"min"]
    ],
    [
      ["Scarto iniziale","z₀ = B − A","°C"],
      ["Temperatura","y = A + (B − A)·exp(−r·t/100)","°C"],
      ["Velocità di variazione","y′ = −r·(B − A)·exp(−r·t/100)/100","°C/min"]
    ],
    ({A, B, r, t}) => [B-A,A+(B-A)*Math.exp(-r*t/100),-r*(B-A)*Math.exp(-r*t/100)/100],
    'Una bevanda si raffredda in una stanza. Trova lo scarto iniziale, la temperatura e la sua velocità di variazione dopo dieci minuti.',
    'Per B = A la temperatura resta costante. Se B è inferiore ad A la derivata è positiva e il corpo si riscalda, sempre avvicinandosi alla temperatura ambiente.');

  return {labs,problems,topics,format};
})();
