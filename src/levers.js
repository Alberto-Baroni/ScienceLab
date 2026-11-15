/* Percorso dedicato: fulcro, potenza e resistenza nei tre generi di leva. */
(()=>{
const P=Physics,L=window.LABS,cat=3;
const {ScenarioBank,GAMES}=window;
const first=L.find(l=>l.id==='leva');Object.assign(first,{cat,title:'Leve di primo genere: l’altalena',desc:'Fulcro tra potenza e resistenza: bilancia pesi, bracci e momenti.',tag:'LEVE · PRIMO GENERE',keywords:'leve leva primo genere altalena bilancia forbici pinza fulcro potenza resistenza vantaggio'});
first.assumption+=' Le forze peso agiscono verticalmente; i bracci sono le distanze lungo la barra orizzontale di riferimento. L’inclinazione è illustrativa. Leve come forbici e pinze comprendono due barre: qui se ne studia una.';
const control=(key,label,min,max,step,value,unit)=>[key,label,min,max,step,value,unit];
for(const kind of [2,3]){
 const second=kind===2,id=second?'leva-secondo':'leva-terzo';
 L.push({id,cat,title:second?'Leve di secondo genere: la carriola':'Leve di terzo genere: la canna da pesca',desc:second?'La resistenza è tra fulcro e potenza: scopri perché la forza richiesta diminuisce.':'La potenza è tra fulcro e resistenza: guadagni in spostamento, richiedendo più forza.',icon:second?'balance2':'balance3',tag:second?'LEVE · SECONDO GENERE':'LEVE · TERZO GENERE',keywords:second?'leve leva secondo genere carriola schiaccianoci apribottiglie':'leve leva terzo genere canna pesca pinzetta avambraccio bicipite',time:12,level:'3 livelli',color:second?'teal':'orange',extended:true,
 controls:[control('load','Massa resistente',second?10:1,second?150:15,second?1:.5,second?60:5,'kg'),control('power','Forza motrice (potenza)',5,second?1500:1000,.01,second?200:150,'N'),control('arm',second?'Braccio resistente':'Braccio della potenza',.2,1.5,.05,second?.6:.5,'m'),control('extra','Distanza tra potenza e resistenza',.3,2,.05,second?1.2:1,'m'),control('g','Accelerazione di gravità',1.6,24.8,.01,9.81,'m/s²')],
 formula:'Fp·bp = Fr·br; Fr = mg; V = Fr/Fp = bp/br',
 assumption:'Barra ideale senza massa, fulcro fisso, forze verticali e bracci perpendicolari riferiti alla barra orizzontale. Potenza e resistenza sono forze, misurate in N: potenza qui non significa watt. Il dislivello della barra è soltanto un indicatore dello squilibrio. '+(second?'La distanza aggiuntiva garantisce bp > br.':'La distanza aggiuntiva garantisce bp < br. Il fulcro può esercitare una reazione verso il basso.'),theory:'',question:p=>window.ScenarioBank.question(id,p,'facile')});
}
const f=n=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:2});
function question(id,p,level){const s=P.experiment(id,p,0),r=s.meta;let text,answer,unit,hint;
 if(level==='facile'){text='Quanto vale la forza resistente esercitata dal carico?';answer=p.load*p.g;unit='N';hint='La resistenza è il peso: Fr = m·g.';}
 else if(level==='medio'){text='Quale forza motrice serve per l’equilibrio?';answer=r.requiredPower;unit='N';hint='Imponi Fp·bp = Fr·br. Ricorda che Fr = mg; ricava Fp = Fr·br/bp.';}
 else{text='All’equilibrio, quale reazione verticale esercita il fulcro? Usa il segno positivo verso l’alto.';answer=r.equilibriumReaction;unit='N';hint='Prima trova la potenza di equilibrio. Poi imponi Ry + Fp − Fr = 0: Ry = Fr − Fp. Un valore negativo indica una reazione verso il basso.';}
 return {text,answer,unit,hint,explain:hint+' Risultato: '+f(answer)+' '+unit+'.',tolerance:Math.max(.06,Math.abs(answer)*.001)};
}
const originalQuestion=ScenarioBank.question;ScenarioBank.question=(id,p,level)=>id==='leva-secondo'||id==='leva-terzo'?question(id,p,level):originalQuestion(id,p,level);
for(const id of ['leva-secondo','leva-terzo']){
 const second=id==='leva-secondo',lab=L.find(l=>l.id===id),base=Object.fromEntries(lab.controls.map(c=>[c[0],c[5]])),names=second?['Il peso nella carriola','Sollevare il carico con meno forza','La reazione della ruota-fulcro']:['Il peso sulla canna','La forza necessaria nella mano','Una reazione diretta verso il basso'];
 ScenarioBank.cases[id]=['facile','medio','difficile'].map((level,i)=>({id:level,level,title:names[i],params:{...base,load:second?[30,60,90][i]:[2,5,8][i],arm:second?[.5,.6,.8][i]:[.5,.4,.3][i],extra:second?[1,1.2,1.4][i]:[.8,1,1.2][i]},question:p=>question(id,p,level)}));
}
const siblings=L.filter(l=>l.id==='leva-secondo'||l.id==='leva-terzo');for(const sibling of siblings)L.splice(L.indexOf(sibling),1);L.splice(L.indexOf(first)+1,0,...siblings);
ScenarioBank.count=Object.values(ScenarioBank.cases).reduce((n,cases)=>n+cases.length,0);
for(const id of ['leva','leva-secondo','leva-terzo'])GAMES[id]={title:'Bilancia la leva',instruction:'Regola forza o masse e bracci fino a bilanciare il momento della potenza con quello della resistenza. Il fulcro non cambia posizione.',target:0,tolerance:.02,unit:'di squilibrio relativo',result:p=>{const r=id==='leva'?P.lever({kind:1,power:p.m*9.81,load:p.n*9.81,powerArm:p.left,loadArm:p.right}):P.experiment(id,p,0).meta;return Math.abs(r.net)/(r.powerTorque+r.loadTorque);},components:p=>{const r=id==='leva'?{power:p.m*9.81,load:p.n*9.81,powerArm:p.left,loadArm:p.right}:P.experiment(id,p,0).meta;return `Fulcro O; potenza Fp = ${f(r.power)} N, bp = ${f(r.powerArm)} m; resistenza Fr = ${f(r.load)} N, br = ${f(r.loadArm)} m. Equilibrio: Fp·bp = Fr·br.`;}};
})();
