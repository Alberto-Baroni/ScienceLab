/** Modelli ideali indipendenti dal rendering. Sorgente canonica: npm run build. */
declare const module: { exports: unknown };
interface VectorParams {a:number;b:number;alpha:number;beta:number}
interface ProjectileParams {v:number;angle:number;g:number;h?:number}
interface MotionParams {v:number;a:number}
interface ForceParams {m:number;mu:number;f:number}
interface CollisionParams {m:number;n:number;u:number;w:number;e:number}
interface RollingParams {angle:number;k:number;s:number}
interface LeverParameters {kind:1|2|3;power:number;load:number;powerArm:number;loadArm:number}
function lever(p:LeverParameters){
 if(p.powerArm<=0||p.loadArm<=0)throw new RangeError('I bracci devono essere positivi');
 const powerTorque=p.power*p.powerArm,loadTorque=p.load*p.loadArm,requiredPower=loadTorque/p.powerArm;
 return {powerTorque,loadTorque,net:powerTorque-loadTorque,requiredPower,gain:p.powerArm/p.loadArm,reaction:p.kind===1?p.power+p.load:p.load-p.power,equilibriumReaction:p.kind===1?requiredPower+p.load:p.load-requiredPower};
}
interface PulleyParameters {mass:number;segments:number;lift:number;pull:number;g:number}
function pulley(p:PulleyParameters){
 if(!Number.isInteger(p.segments)||p.segments<1)throw new RangeError('Il numero dei tratti portanti deve essere intero e positivo');
 const weight=p.mass*p.g,requiredPull=weight/p.segments,ropeTravel=p.segments*p.lift,work=weight*p.lift;
 return {weight,requiredPull,tension:requiredPull,ropeTravel,work,gain:p.segments,net:p.segments*p.pull-weight};
}
type ExperimentParameters = Record<string,number>;
type ExperimentMetric = [string,number,string];
interface ExperimentState {duration:number;phase:string;points:{x:number;y:number;v:number;name:string}[];extent:[number,number];metrics:ExperimentMetric[];meta:Record<string,number>}
function experiment(id:string,p:ExperimentParameters,elapsed:number):ExperimentState {
 const g=p.g??9.81;
 let duration=10,phase='',points:ExperimentState['points']=[],extent:[number,number]=[10,10],metrics:ExperimentMetric[]=[],meta:Record<string,number>={};
 if(id==='incontro'){
  duration=p.d/(p.va+p.vb);const t=Math.min(elapsed,duration),xa=p.va*t,xb=p.d-p.vb*t;
  points=[{x:xa,y:0,v:p.va,name:'A'},{x:xb,y:0,v:-p.vb,name:'B'}];extent=[p.d,1];phase=t>=duration?'Incontro raggiunto':'Due moti in versi opposti';meta={meet:duration,place:p.va*duration};metrics=[['Tempo di incontro',duration,'s'],['Posizione di incontro',p.va*duration,'m'],['Distanza attuale',Math.max(0,xb-xa),'m']];
 }else if(id==='inseguimento'){
  const chase=p.va*p.delay/(p.vb-p.va);duration=p.delay+chase;const t=Math.min(elapsed,duration),xa=p.va*t,xb=p.vb*Math.max(0,t-p.delay);
  points=[{x:xa,y:0,v:p.va,name:'A'},{x:xb,y:0,v:t<p.delay?0:p.vb,name:'B'}];extent=[Math.max(10,p.va*duration),1];phase=t<p.delay?'B attende la partenza':t>=duration?'B raggiunge A':'B recupera il vantaggio';meta={chase,place:p.va*duration};metrics=[['Tempo dalla partenza di B',chase,'s'],['Tempo totale da A',duration,'s'],['Punto di sorpasso',p.va*duration,'m']];
 }else if(id==='navigazione'){
  const angle=p.angle*Math.PI/180,vx=p.boat*Math.cos(angle)+p.current,vy=p.boat*Math.sin(angle);duration=p.width/vy;const t=Math.min(elapsed,duration);points=[{x:vx*t,y:vy*t,v:Math.hypot(vx,vy),name:'Barca'}];extent=[Math.max(10,Math.abs(vx*duration)),p.width];phase='Velocità della barca + corrente del fiume';meta={vx,vy,drift:vx*duration,speed:Math.hypot(vx,vy),heading:Math.acos(-p.current/p.boat)*180/Math.PI};metrics=[['Velocità lungo corrente',vx,'m/s'],['Tempo di attraversamento',duration,'s'],['Deriva sulla riva opposta',vx*duration,'m']];
 }else if(id==='frenata'){
  const v=p.kmh/3.6,tb=v/p.decel,reaction=v*p.reaction,brake=v*v/(2*p.decel);duration=p.reaction+tb;const t=Math.min(elapsed,duration),q=Math.max(0,t-p.reaction),x=t<p.reaction?v*t:reaction+v*q-.5*p.decel*q*q;
  points=[{x,y:0,v:Math.max(0,v-p.decel*q),name:'Veicolo'}];extent=[reaction+brake,1];phase=t<p.reaction?'Tempo di reazione':t>=duration?'Veicolo fermo':'Frenata a decelerazione costante';meta={reaction,brake,stop:reaction+brake,tb};metrics=[['Spazio di reazione',reaction,'m'],['Spazio di frenata',brake,'m'],['Spazio totale di arresto',reaction+brake,'m']];
 }else if(id==='caduta'||id==='verticale'){
  const v0=id==='caduta'?-p.vdown:p.vup;duration=(v0+Math.sqrt(v0*v0+2*g*p.h))/g;const t=Math.min(elapsed,duration),y=Math.max(0,p.h+v0*t-.5*g*t*t),v=v0-g*t,max=p.h+Math.max(0,v0)**2/(2*g);
  points=[{x:0,y,v,name:'Corpo'}];extent=[1,Math.max(1,max)];phase=t>=duration?'Arrivo al suolo':v>0?'Salita':Math.abs(v)<.1?'Punto più alto':'Discesa';meta={max,impact:Math.sqrt(v0*v0+2*g*p.h),apex:Math.max(0,v0/g)};metrics=[['Tempo al suolo',duration,'s'],['Quota massima',max,'m'],['Velocità verticale attuale',v,'m/s']];
 }else if(id==='viaggio'){
  const ta=p.vmax/p.acc,tb=p.vmax/p.brake,xa=p.vmax*p.vmax/(2*p.acc),xc=p.vmax*p.cruise,total=xa+xc+p.vmax*p.vmax/(2*p.brake);duration=ta+p.cruise+tb;const t=Math.min(elapsed,duration);let x=0,v=0;
  if(t<ta){x=.5*p.acc*t*t;v=p.acc*t;phase='Accelerazione';}else if(t<ta+p.cruise){x=xa+p.vmax*(t-ta);v=p.vmax;phase='Velocità costante';}else{const q=t-ta-p.cruise;x=xa+xc+p.vmax*q-.5*p.brake*q*q;v=Math.max(0,p.vmax-p.brake*q);phase=t>=duration?'Arrivo':'Decelerazione';}
  points=[{x,y:0,v,name:'Treno'}];extent=[total,1];meta={ta,tb,total,average:total/duration};metrics=[['Distanza totale',total,'m'],['Durata del viaggio',duration,'s'],['Velocità media',total/duration,'m/s']];
 }else if(id==='pozzo'){
  const fall=Math.sqrt(2*p.h/g),sound=p.h/p.sound;duration=fall+sound;const t=Math.min(elapsed,duration),y=t<fall?p.h-.5*g*t*t:0;
  points=[{x:0,y,v:t<fall?-g*t:0,name:'Sasso'}];extent=[1,p.h];phase=t<fall?'Caduta del sasso':t<duration?'Il suono risale':'Il suono raggiunge l’osservatore';meta={fall,sound,echo:t<fall?0:Math.min(p.h,p.sound*(t-fall))};metrics=[['Tempo di caduta',fall,'s'],['Tempo del suono',sound,'s'],['Tempo fino al tonfo',duration,'s']];
 }else if(id==='razzo'){
  const acceleration=p.thrust/p.mass-g,a=Math.max(0,acceleration),yb=.5*a*p.burn*p.burn,vb=a*p.burn,coast=(vb+Math.sqrt(vb*vb+2*g*yb))/g;
  duration=p.burn+coast;const t=Math.min(elapsed,duration),q=Math.max(0,t-p.burn),y=t<=p.burn?.5*a*t*t:Math.max(0,yb+vb*q-.5*g*q*q),v=t<=p.burn?a*t:vb-g*q;
  const max=yb+vb*vb/(2*g);points=[{x:0,y,v,name:'Razzo'}];extent=[1,Math.max(max,20)];phase=acceleration<=0?'Spinta insufficiente al decollo':t<p.burn?'Motore acceso':t>=duration?'Ritorno alla piattaforma':v>0?'Salita inerziale':'Discesa a motore spento';meta={a:acceleration,max,weight:p.mass*g,thrust:t<p.burn?p.thrust:0,apex:p.burn+vb/g};metrics=[['Quota massima',max,'m'],['Accelerazione a motore acceso',acceleration,'m/s²'],['Quota attuale',y,'m']];
 }else if(id==='nave'){
  const mass=p.mass+p.cargo,capacity=p.rho*p.length*p.width*p.height,draft=mass/(p.rho*p.length*p.width),volume=Math.min(mass/p.rho,p.length*p.width*p.height),buoyancy=p.rho*g*volume;
  phase=mass>=capacity?'Bordo immerso: nessun equilibrio sicuro':'Equilibrio tra peso e spinta di Archimede';extent=[p.length,p.height];meta={draft,capacity,buoyancy,weight:mass*g,freeboard:p.height-draft,maxCargo:capacity-p.mass};metrics=[['Pescaggio di equilibrio richiesto',draft,'m'],['Bordo libero teorico',p.height-draft,'m'],['Spinta di Archimede',buoyancy/1000,'kN']];
 }else if(id==='leva-secondo'||id==='leva-terzo'){
  const second=id==='leva-secondo',powerArm=second?p.arm+p.extra:p.arm,loadArm=second?p.arm:p.arm+p.extra,r=lever({kind:second?2:3,power:p.power,load:p.load*g,powerArm,loadArm});
  phase=Math.abs(r.net)<.5?'Equilibrio dei momenti':r.net>0?'Prevale il momento della potenza':'Prevale il momento della resistenza';meta={...r,powerArm,loadArm,power:p.power,load:p.load*g,kind:second?2:3};extent=[Math.max(powerArm,loadArm),1];metrics=[['Potenza necessaria all’equilibrio',r.requiredPower,'N'],['Vantaggio meccanico ideale',r.gain,''],['Momento risultante',r.net,'N·m']];
 }else if(id==='carrucola-fissa'||id==='carrucola-mobile'||id==='paranco'){
  const segments=id==='carrucola-fissa'?1:id==='carrucola-mobile'?2:p.segments,r=pulley({mass:p.mass,segments,lift:p.lift,pull:p.pull,g});
  phase=Math.abs(r.net)<.5?'Forza regolata per l’equilibrio':r.net>0?'La forza applicata supera quella di equilibrio':'La forza applicata non basta all’equilibrio';meta={...r,segments,pull:p.pull,lift:p.lift};extent=[1,p.lift];metrics=[['Forza ideale richiesta',r.requiredPull,'N'],['Fune da tirare',r.ropeTravel,'m'],['Lavoro ideale per il sollevamento',r.work,'J']];
 }else if(id==='pressione'){
  const area=p.area/10000,pressure=p.force/area;phase='Forza normale distribuita sulla superficie';extent=[p.area,p.force];meta={pressure,area};metrics=[['Pressione',pressure,'Pa'],['Superficie di contatto',area,'m²'],['Pressione',pressure/1000,'kPa']];
 }else if(id==='stevino'){
  const gauge=p.rho*g*p.depth,absolute=p.p0*1000+gauge;phase='Pressione relativa e assoluta';extent=[1,Math.max(1,p.depth)];meta={gauge,absolute};metrics=[['Pressione relativa',gauge/1000,'kPa'],['Pressione assoluta',absolute/1000,'kPa'],['Profondità',p.depth,'m']];
 }else if(id==='pascal'){
  const a1=p.a1/10000,a2=p.a2/10000,pressure=p.f1/a1,f2=pressure*a2,s2=p.stroke*a1/a2;phase='Pressione trasmessa nel fluido';meta={pressure,f2,s2,ratio:a2/a1,work:p.f1*p.stroke/100};metrics=[['Forza sul pistone grande',f2,'N'],['Pressione aggiunta',pressure/1000,'kPa'],['Corsa del pistone grande',s2,'cm']];
 }else if(id==='manometro'){
  const delta=p.rho*g*p.dh/100,absolute=p.p0*1000+delta;phase='Manometro aperto: il gas supera la pressione esterna';meta={delta,absolute};extent=[1,p.dh];metrics=[['Differenza di pressione',delta/1000,'kPa'],['Pressione del gas',absolute/1000,'kPa'],['Dislivello',p.dh,'cm']];
 }else throw new RangeError('Esperimento non riconosciuto: '+id);
 return {duration,phase,points,extent,metrics,meta};
}
const Physics = (()=>{
 const rad=(d:number):number=>d*Math.PI/180;
 return {
  rad,experiment,lever,pulley,
  vector(p:VectorParams){const ax=p.a*Math.cos(rad(p.alpha)),ay=p.a*Math.sin(rad(p.alpha)),bx=p.b*Math.cos(rad(p.beta)),by=p.b*Math.sin(rad(p.beta));return {ax,ay,bx,by,x:ax+bx,y:ay+by,r:Math.hypot(ax+bx,ay+by),dot:ax*bx+ay*by,cross:ax*by-ay*bx};},
  projectile(p:ProjectileParams,t:number){const h=p.h??0,vx=p.v*Math.cos(rad(p.angle)),vy=p.v*Math.sin(rad(p.angle)),flight=(vy+Math.sqrt(vy*vy+2*p.g*h))/p.g;return {x:vx*t,y:h+vy*t-p.g*t*t/2,flight,range:vx*flight,height:h+Math.max(0,vy)**2/(2*p.g)};},
  motion(p:MotionParams,t:number){return {x:p.v*t+p.a*t*t/2,v:p.v+p.a*t,a:p.a};},
  forces(p:ForceParams){const limit=p.mu*p.m*9.81;const f=Math.abs(p.f)<=limit?0:p.f-Math.sign(p.f)*limit;return {friction:p.f-f,net:f,a:f/p.m};},
  collision(p:CollisionParams){const {u,w,m,n,e}=p;const v1=(m*u+n*w-n*e*(u-w))/(m+n),v2=(m*u+n*w+m*e*(u-w))/(m+n);return {v1,v2,momentum:m*u+n*w,before:.5*m*u*u+.5*n*w*w,after:.5*m*v1*v1+.5*n*v2*v2};},
  measurement(values:number[]){if(values.length===0)throw new RangeError('Serve almeno una misura');const mean=values.reduce((a,b)=>a+b,0)/values.length;return {mean,error:(Math.max(...values)-Math.min(...values))/2};},
  rolling(p:RollingParams){const a=9.81*Math.sin(rad(p.angle))/(1+p.k);return {a,v:Math.sqrt(2*a*p.s),time:Math.sqrt(2*p.s/a)};}
 };
})();
if(typeof module!=='undefined')module.exports=Physics;
