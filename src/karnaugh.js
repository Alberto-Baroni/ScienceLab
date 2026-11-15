/* Mappe di Karnaugh a 2–4 variabili; nessuna valutazione di espressioni libere. */
(function(root){
'use strict';
const variables='ABCD';
const gray=n=>Array.from({length:2**n},(_,i)=>(i^(i>>1)).toString(2).padStart(n,'0'));
const term=p=>p.split('').map((v,i)=>v==='-'?'':(v==='0'?'¬':'')+variables[i]).join('·').replace(/·+/g,'·').replace(/^·|·$/g,'')||'1';
function solve(n,values){
 if(![2,3,4].includes(n)||values.length!==2**n||values.some(v=>![0,1,2].includes(v)))throw Error('Mappa non valida');
 let ones=0;values.forEach((v,i)=>{if(v===1)ones|=1<<i;});
 if(!ones)return {expression:'0',groups:[],literals:0};
 const cubes=[];
 function enumerate(pattern){
  if(pattern.length<n){for(const bit of ['0','1','-'])enumerate(pattern+bit);return;}
  const cells=values.map((_,i)=>i).filter(i=>pattern.split('').every((v,j)=>v==='-'||v===((i>>(n-j-1))&1).toString()));
  if(cells.some(i=>values[i]===0)||!cells.some(i=>values[i]===1))return;
  const mask=cells.reduce((m,i)=>m|(1<<i),0);
  cubes.push({pattern,cells,mask,cover:mask&ones,term:term(pattern),literals:pattern.replace(/-/g,'').length});
 }
 enumerate('');
 const primes=cubes.filter(a=>!cubes.some(b=>a!==b&&(a.mask&b.mask)===a.mask&&a.mask!==b.mask));
 const memo=new Map([[0,[]]]);
 const better=(a,b)=>!b||a.length<b.length||a.length===b.length&&a.reduce((s,g)=>s+g.literals,0)<b.reduce((s,g)=>s+g.literals,0);
 function cover(remaining){
  if(memo.has(remaining))return memo.get(remaining);
  const first=remaining&-remaining;let best=null;
  for(const group of primes.filter(g=>g.cover&first)){
   const candidate=[group,...cover(remaining&~group.cover)];
   if(better(candidate,best))best=candidate;
  }
  memo.set(remaining,best);return best;
 }
 const groups=cover(ones).sort((a,b)=>a.pattern.localeCompare(b.pattern));
 return {expression:groups.map(g=>g.term).join(' + '),groups,literals:groups.reduce((s,g)=>s+g.literals,0)};
}
const examples={
 2:{ones:[1,2],dc:[],name:'Due variabili: XOR',explain:'I mintermini 01 e 10 sono diagonali: non sono adiacenti. Restano due gruppi singoli: F=¬A·B + A·¬B.'},
 3:{ones:[1,3,5,7],dc:[],name:'Tre variabili: elimina A e B',explain:'Nei quattro mintermini 001, 011, 101, 111 cambia A e cambia B, mentre C vale sempre 1. Un gruppo di quattro dà F=C.'},
 4:{ones:[0,2,8,10],dc:[],name:'Quattro variabili: i quattro angoli',explain:'I quattro angoli sono adiacenti attraverso i bordi. Nei mintermini 0, 2, 8, 10 restano costanti B=0 e D=0: F=¬B·¬D.'},
 dc:{n:3,ones:[1,3],dc:[5,7],name:'Don’t care: un gruppo più grande',explain:'Gli 1 obbligatori sono m1 e m3; m5 e m7 sono X. Includendo le X si forma un gruppo di quattro e basta F=C. Le X non devono essere coperte.'}
};
function initial(n=3,example=examples[n]){const values=Array(2**n).fill(0);example.ones.forEach(i=>values[i]=1);example.dc.forEach(i=>values[i]=2);return {n,values,active:-1};}
const states=new WeakMap();
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function view(state){
 const {n,values,active}=state,r=solve(n,values),rowBits=n===4?2:1,colBits=n-rowBits,rows=gray(rowBits),cols=gray(colBits),selected=r.groups[active]?.cells||[];
 const minterms=values.flatMap((v,i)=>v===1?[i]:[]),dc=values.flatMap((v,i)=>v===2?[i]:[]);
 return `<div class="kmap-controls"><label>Variabili <select data-kmap-vars aria-label="Numero di variabili della mappa">${[2,3,4].map(v=>`<option value="${v}" ${v===n?'selected':''}>${v} variabili</option>`).join('')}</select></label><label>Esempio svolto <select data-kmap-example aria-label="Esempio di Karnaugh"><option value="">Scegli un esempio</option>${Object.entries(examples).map(([id,x])=>`<option value="${id}">${e(x.name)}</option>`).join('')}</select></label><button type="button" class="secondary" data-kmap-clear>Azzera la mappa</button></div>
 <p>Fai clic su una cella per passare da <strong>0 → 1 → X → 0</strong>. X indica una condizione indifferente, ammessa solo quando la specifica lo consente. Seleziona un termine del risultato per evidenziare il suo gruppo.</p>
 <div class="kmap-scroll"><table class="kmap-grid"><caption>Mappa di Karnaugh · righe ${variables.slice(0,rowBits)}, colonne ${variables.slice(rowBits,n)} · ordine Gray</caption><thead><tr><th scope="col">${variables.slice(0,rowBits)} / ${variables.slice(rowBits,n)}</th>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${row}</th>${cols.map(col=>{const id=parseInt(row+col,2),v=values[id];return `<td><button type="button" class="kmap-cell ${v===1?'is-one':v===2?'is-dc':''} ${selected.includes(id)?'is-group':''}" data-kmap-cell="${id}" aria-label="${variables.slice(0,n)} ${row+col}, mintermine ${id}, valore ${v===2?'X':v}"><strong>${v===2?'X':v}</strong><small>m${id}</small></button></td>`;}).join('')}</tr>`).join('')}</tbody></table></div>
 <p class="kmap-result" role="status" aria-live="polite"><strong>F = ${e(r.expression)}</strong><br>${r.groups.length} gruppi · ${r.literals} letterali. Minimo numero di termini, poi minimo numero di letterali nella forma somma di prodotti; possono esistere soluzioni equivalenti.</p>
 <div class="kmap-terms" role="group" aria-label="Gruppi della semplificazione">${r.groups.map((g,i)=>`<button type="button" class="secondary" data-kmap-group="${i}" aria-pressed="${active===i}">Gruppo ${i+1}: ${e(g.term)} · ${g.cells.length} celle</button>`).join('')}</div>
 ${active>=0&&r.groups[active]?`<p class="kmap-group-detail">Il gruppo evidenziato copre m(${r.groups[active].cells.join(', ')}). Mantieni le variabili costanti: ${e(r.groups[active].term)}; elimina quelle che cambiano.</p>`:''}
 <p class="tiny-note">F=Σm(${minterms.join(', ')||'nessuno'}); condizioni indifferenti: ${dc.length?'d('+dc.join(', ')+')':'nessuna'}. Una X può risultare 0 oppure 1 nella funzione semplificata. Qui si minimizza la logica combinatoria a due livelli, non ritardi o glitch.</p>
 <details data-kmap-truth><summary>Confronta con la tabella di verità</summary><div class="kmap-scroll"><table class="kmap-truth"><thead><tr><th scope="col">Mintermine</th>${variables.slice(0,n).split('').map(v=>`<th scope="col">${v}</th>`).join('')}<th scope="col">F specificata</th><th scope="col">F semplificata</th></tr></thead><tbody>${values.map((v,i)=>`<tr><th scope="row">m${i}</th>${i.toString(2).padStart(n,'0').split('').map(b=>`<td>${b}</td>`).join('')}<td>${v===2?'X':v}</td><td>${Number(r.groups.some(g=>g.cells.includes(i)))}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function panel(){return `<section class="lesson karnaugh-lesson"><span class="eyebrow">BINARIO E LOGICA BOOLEANA</span><h2>Mappe di Karnaugh</h2><p>Una mappa di Karnaugh riordina la tabella di verità per semplificare una funzione booleana. Non converte numeri tra basi: usa le combinazioni binarie degli ingressi per ridurre i termini di un circuito logico.</p><h3>Dal binario al codice Gray</h3><p>Con due bit, l’ordine è <strong>00 → 01 → 11 → 10</strong>: due posizioni vicine differiscono per un solo bit. Anche l’ultima e la prima sono vicine. Per quattro variabili le righe rappresentano AB e le colonne CD; il mintermine m10 corrisponde a 1010, quindi alla riga AB=10 e alla colonna CD=10.</p><h3>Metodo di risoluzione</h3><ol><li>Scrivi la tabella di verità e riporta gli 1 nelle celle corrispondenti, rispettando l’ordine Gray.</li><li>Per la somma di prodotti, forma rettangoli di 1, 2, 4, 8 o 16 celle. Puoi attraversare i bordi e sovrapporre gruppi; le diagonali non sono adiacenti.</li><li>Non includere zeri. Usa le X solo se aiutano; ogni 1 deve essere coperto. Cerca gruppi grandi, poi verifica l’intera copertura ed elimina quelli ridondanti.</li><li>In ogni gruppo conserva solo le variabili costanti: 1 dà la variabile, 0 la sua negazione. Somma i prodotti con OR.</li><li>Confronta il risultato con tutte le righe obbligatorie della tabella di verità.</li></ol><p><strong>Regola:</strong> un gruppo di 2ᵏ celle elimina k variabili. Il simbolo ¬ indica NOT, · indica AND, + indica OR: qui + non è l’addizione aritmetica. La forma prodotto di somme si può ottenere raggruppando gli zeri; il laboratorio qui lavora sulla somma di prodotti.</p><h3>Prova la mappa interattiva</h3><div class="kmap-widget" data-kmap-widget>${view(initial())}</div><p class="kmap-example-note" role="status">${e(examples[3].explain)}</p><h3>Esempi svolti</h3>${Object.values(examples).map(x=>`<details class="kmap-example"><summary>${e(x.name)}</summary><p>${e(x.explain)}</p></details>`).join('')}<h3>Errori da evitare</h3><p>Un gruppo di tre celle non è valido. Due celle diagonali non formano una coppia. Un gruppo non deve contenere zeri e non basta trovare un gruppo grande se rimangono 1 scoperti. Le condizioni X derivano dalla specifica, non si inventano per rendere più semplice il risultato.</p><h3>Verifica la comprensione</h3>${root.Study?root.Study.quiz('computing-karnaugh-gray',{type:'choice',text:'Quale ordine preserva l’adiacenza con un solo bit diverso?',answer:'00, 01, 11, 10',options:['00, 01, 11, 10','00, 01, 10, 11','00, 11, 01, 10'],hint:'Controlla quanti bit cambiano tra due posizioni vicine.',explain:'L’ordine Gray cambia un solo bit anche attraversando il bordo.'},'computing')+root.Study.quiz('computing-karnaugh-corners',{type:'choice',text:'In una mappa a quattro variabili, i quattro angoli a 1 possono formare un gruppo?',answer:'Sì, attraversando entrambi i bordi',options:['Sì, attraversando entrambi i bordi','No, perché sono lontani sul foglio','Solo se tutte le celle interne valgono 1'],hint:'I bordi opposti sono adiacenti.',explain:'I quattro angoli formano un rettangolo avvolto sui bordi; le celle interne non ne fanno parte.'},'computing')+root.Study.quiz('computing-karnaugh-literals',{type:'number',text:'Un gruppo di quattro celle in una mappa a quattro variabili conserva quanti letterali?',answer:2,tolerance:.001,hint:'Quattro celle = 2²: elimina due variabili.',explain:'Da quattro variabili ne rimangono due costanti: 4−2=2.'},'computing'):''}<p class="tiny-note">Riferimento didattico: <a href="https://courses.cs.washington.edu/courses/cse369/26sp/lectures/03/CSE369-Sp26-03-Kmaps_ink.pdf" target="_blank" rel="noopener">University of Washington · CSE 369, Karnaugh Maps</a>. Spiegazioni ed esempi originali della suite.</p></section>`;}
const api={gray,term,solve,initial,view,panel,examples};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.Karnaugh=api;
if(!root.document)return;
const lesson=root.LearningContent?.lesson,experiment=root.SciencePanels?.experiment;
if(lesson)root.LearningContent.lesson=(lab,p,scenario)=>lesson(lab,p,scenario)+(lab.id==='computing-2'?panel():'');
if(experiment)root.SciencePanels.experiment=(lab,p,scenario)=>experiment(lab,p,scenario)+(lab.id==='computing-2'?panel():'');
const catalog=root.ScienceCatalogs?.computing,lab=catalog?.labs.find(l=>l.id==='computing-2');
if(lab){lab.keywords+=' Karnaugh codice Gray mintermini mappe logiche semplificazione booleana';const knowledge=catalog.knowledge[lab.id];knowledge.explain+=' Le mappe di Karnaugh usano il codice Gray per raggruppare combinazioni adiacenti e semplificare funzioni booleane. Il laboratorio include mappe a 2, 3 e 4 variabili, condizioni indifferenti ed esempi.';for(const year of catalog.years)for(const unit of year.units)if(unit.labs.includes(lab.id))unit.topics.push('Mappe di Karnaugh: codice Gray, gruppi, bordi e semplificazione');catalog.references.push({title:'University of Washington · Karnaugh Maps',url:'https://courses.cs.washington.edu/courses/cse369/26sp/lectures/03/CSE369-Sp26-03-Kmaps_ink.pdf',note:'Codice Gray, gruppi e condizioni indifferenti.'});}
function update(widget,state,focus){const open=widget.querySelector('[data-kmap-truth]')?.open;widget.innerHTML=view(state);if(open)widget.querySelector('[data-kmap-truth]').open=true;if(focus)widget.querySelector(focus)?.focus();}
root.document.addEventListener('click',event=>{
 const widget=event.target.closest('[data-kmap-widget]');if(!widget)return;
 const state=states.get(widget)||initial();states.set(widget,state);
 const cell=event.target.closest('[data-kmap-cell]'),group=event.target.closest('[data-kmap-group]');
 if(cell){const i=Number(cell.dataset.kmapCell);state.values[i]=(state.values[i]+1)%3;state.active=-1;update(widget,state,`[data-kmap-cell="${i}"]`);widget.nextElementSibling.textContent='Mappa personalizzata: confronta gruppi e tabella di verità.';}
 else if(group){state.active=state.active===Number(group.dataset.kmapGroup)?-1:Number(group.dataset.kmapGroup);update(widget,state,`[data-kmap-group="${group.dataset.kmapGroup}"]`);}
 else if(event.target.closest('[data-kmap-clear]')){state.values.fill(0);state.active=-1;update(widget,state,'[data-kmap-clear]');widget.nextElementSibling.textContent='Mappa azzerata: F=0. Inserisci gli 1 della tua tabella di verità.';}
});
root.document.addEventListener('change',event=>{
 const widget=event.target.closest('[data-kmap-widget]');if(!widget)return;
 let state;
 if(event.target.matches('[data-kmap-vars]'))state=initial(Number(event.target.value));
 else if(event.target.matches('[data-kmap-example]')&&examples[event.target.value]){const x=examples[event.target.value];state=initial(x.n||Number(event.target.value),x);}
 if(state){states.set(widget,state);update(widget,state,'[data-kmap-vars]');widget.nextElementSibling.textContent=(event.target.matches('[data-kmap-example]')?examples[event.target.value]:examples[state.n]).explain;}
});
})(typeof window==='undefined'?globalThis:window);
