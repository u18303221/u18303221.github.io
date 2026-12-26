{
const $=i=>document.getElementById(i);
// Etapa: [nombre corto, instrucción, segundos, k inicial, k final, frase hablada]
const EX=[
{id:'tilt',n:'Báscula de pelvis',zone:'Abdomen y zona lumbar',e:[
 ['Prepárate','Boca arriba, rodillas dobladas y pies apoyados.',4,0,0,'Boca arriba, rodillas dobladas'],
 ['Aplana','Aprieta el abdomen y pega la cintura al piso. El hueco amarillo desaparece.',3,0,1,'Aplana la cintura'],
 ['Mantén','Sostén sin aguantar la respiración.',5,1,1,'Mantén'],
 ['Suelta','Relaja despacio y vuelve al inicio.',3,1,0,'Suelta despacio']]},
{id:'knee1',n:'Una rodilla al pecho',zone:'Glúteos y zona lumbar',sides:['primera pierna','otra pierna'],e:[
 ['Prepárate','Boca arriba, rodillas dobladas y pies apoyados.',4,0,0,'Boca arriba, rodillas dobladas'],
 ['Acerca','Sujeta el muslo por detrás y lleva la rodilla al pecho.',3,0,1,'Lleva la rodilla al pecho'],
 ['Mantén','Siente un estiramiento cómodo, sin dolor.',5,1,1,'Mantén'],
 ['Baja','Apoya el pie despacio. Luego toca la otra pierna.',3,1,0,'Baja despacio']]},
{id:'roll',n:'Rodillas de lado a lado',zone:'Zona lumbar',sides:['un lado','otro lado'],first:-1,e:[
 ['Prepárate','Boca arriba, brazos abiertos y rodillas juntas.',4,0,0,'Brazos abiertos y rodillas juntas'],
 ['Gira','Deja caer las rodillas a un lado, con los hombros en el piso.',3,0,1,'Rodillas a un lado'],
 ['Pausa','Quédate un momento donde sea cómodo.',2,1,1,'Pausa'],
 ['Vuelve','Regresa al centro. Luego toca el otro lado.',3,1,0,'Vuelve al centro']]},
{id:'knee2',n:'Dos rodillas al pecho',zone:'Zona lumbar',e:[
 ['Prepárate','Boca arriba, rodillas dobladas y pies apoyados.',4,0,0,'Boca arriba, rodillas dobladas'],
 ['Acerca','Sujeta los muslos por detrás y lleva ambas rodillas al pecho.',3,0,1,'Lleva las dos rodillas al pecho'],
 ['Mantén','Siente un estiramiento cómodo, sin dolor.',5,1,1,'Mantén'],
 ['Baja','Apoya los pies despacio.',3,1,0,'Baja despacio']]},
{id:'bridge',n:'Puente',zone:'Glúteos',e:[
 ['Prepárate','Boca arriba, pies apoyados.',5,0,0,'Boca arriba, pies apoyados'],
 ['Sube','Aprieta los glúteos y levanta la cadera.',3,0,1,'Sube la cadera'],
 ['Pausa','Hombros, cadera y rodillas en línea.',2,1,1,'Pausa'],
 ['Baja','Desciende lento hasta apoyar la cadera.',3,1,0,'Baja despacio']]},
{id:'breath',n:'Respiración abdominal',zone:'Abdomen y diafragma',e:[
 ['Prepárate','Boca arriba, rodillas dobladas y una mano sobre el abdomen.',4,0,0,'Boca arriba, mano sobre el abdomen'],
 ['Inhala','Por la nariz. El abdomen sube y empuja tu mano.',4,0,1,'Inhala'],
 ['Exhala','Por la boca, lento, soltando la espalda.',5,1,0,'Exhala lento']]},
{id:'cat',n:'Gato y camello',zone:'Toda la espalda',e:[
 ['Prepárate','En cuatro puntos: manos bajo los hombros y rodillas bajo la cadera.',6,0,0,'Ponte en cuatro puntos, manos bajo los hombros'],
 ['Redondea','Lleva la espalda hacia arriba y mira hacia tu ombligo.',4,0,1,'Redondea la espalda'],
 ['Hunde','Baja la espalda despacio, solo hasta donde sea cómodo.',4,1,-.6,'Baja la espalda'],
 ['Vuelve','Regresa a la espalda plana.',2,-.6,0,'Espalda plana']]},
{id:'march',n:'Marcha acostada',zone:'Abdomen',sides:['primera pierna','otra pierna'],e:[
 ['Prepárate','Boca arriba, abdomen firme y cintura quieta.',4,0,0,'Boca arriba, abdomen firme'],
 ['Eleva','Sube una pierna doblada hasta que el muslo quede vertical.',3,0,1,'Eleva una pierna'],
 ['Pausa','La cintura no se despega del piso.',2,1,1,'Pausa'],
 ['Baja','Apoya el pie despacio. Luego toca la otra pierna.',3,1,0,'Baja despacio']]},
{id:'birddog',n:'Brazo y pierna opuestos',zone:'Espalda y glúteos',sides:['un lado','otro lado'],e:[
 ['Prepárate','En cuatro puntos, abdomen firme y mirada al piso.',6,0,0,'Ponte en cuatro puntos, abdomen firme'],
 ['Estira','Extiende un brazo y la pierna contraria, sin arquear la cintura.',3,0,1,'Estira brazo y pierna contraria'],
 ['Pausa','Cadera nivelada. Respira.',2,1,1,'Pausa'],
 ['Vuelve','Apoya mano y rodilla. Luego toca el otro lado.',3,1,0,'Vuelve despacio']]}];
// Progresión: movilidad, activación y luego fuerza. Las repeticiones son por lado cuando el ejercicio alterna.
const PROG=[
{n:'Movimiento suave',g:'Respirar, aflojar y volver a moverte sin forzar.',x:{breath:5,tilt:5,roll:3,knee1:3}},
{n:'Soltar la espalda',g:'Los mismos movimientos, con más recorrido.',x:{breath:5,tilt:8,roll:5,knee1:5,knee2:3}},
{n:'Activar el abdomen',g:'Empiezas a sostener la espalda con el abdomen.',x:{tilt:8,roll:5,cat:6,march:5,knee2:5}},
{n:'Fortalecer glúteos',g:'Sumas fuerza en la cadera para descargar la cintura.',x:{roll:5,cat:8,march:6,bridge:8,knee2:5}},
{n:'Dar estabilidad',g:'Controlas la espalda mientras mueves brazos y piernas. Pide a tu fisioterapeuta que revise antes el de brazo y pierna.',x:{cat:8,march:8,bridge:10,birddog:4,knee2:5}}];
const byId=id=>EX.find(x=>x.id===id),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const day=(ms=Date.now())=>new Date(ms).toDateString();
let cfg={off:[],voice:true,level:1,levelDay:'',safe:false,asked:'',msg:''},sessions=[],cur=null,view=1;
let ex=null,mode='see',stage=0,round=0,t=0,on=true,pin=false,clock=0,lastN=0,wake=null,cam=0;
const save=()=>Datos.saveSettings({...cfg}),keep=()=>cur&&Datos.saveSession(cur);
const plan=n=>Object.keys(PROG[n-1].x).filter(i=>!cfg.off.includes(i)).map(byId);
// El nivel ganado hoy se abre mañana: hay que ver cómo responde el dolor al día siguiente.
const top=()=>Math.min(5,cfg.levelDay===day()?cfg.level-1:cfg.level);
const lastDone=()=>sessions.find(s=>s.n&&s.after);
const nextUp=()=>plan(cur.n).find(x=>!cur.prog[x.id]?.done);
const inSession=()=>cur&&plan(cur.n).includes(ex);
const reps=x=>PROG[(cur?.n||view)-1].x[x.id]||5,rounds=()=>reps(ex)*(ex.sides?2:1);
const dose=(x,r)=>`${r} ${x.sides?'por lado':'repeticiones'}`;
const secs=(x,r)=>x.e[0][2]+x.e.slice(1).reduce((a,s)=>a+s[2],0)*r*(x.sides?2:1);
const when=ms=>new Intl.DateTimeFormat('es-PE',{weekday:'long',day:'numeric',month:'long'}).format(ms);

const say=x=>{if(!cfg.voice||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang='es-PE';u.rate=.95;speechSynthesis.speak(u)}catch{}};
const hush=()=>{try{speechSynthesis.cancel()}catch{}};
const lock=async y=>{try{if(y&&!wake)wake=await navigator.wakeLock.request('screen');else if(!y&&wake){await wake.release();wake=null}}catch{}};

function home(){ex=null;hush();lock(false);$('home').hidden=false;$('play').hidden=true;view=cur?cur.n:top();draw();
 if(cur&&!nextUp())askEnd()}
function draw(){const p=PROG[view-1],it=plan(view),open=view<=top(),busy=cur&&cur.n===view,done=busy?it.filter(x=>cur.prog[x.id]?.done).length:0;
 $('path').innerHTML=PROG.map((q,i)=>{const n=i+1,ok=sessions.some(s=>s.n===n&&s.after);return `<button data-n="${n}" class="${ok?'ok':''}" ${n===view?'aria-current="step"':''} aria-label="Sesión ${n}: ${q.n}${ok?', hecha':''}"><i>${n}</i></button>`}).join('');
 $('k').textContent=`Sesión ${view} de 5, unos ${Math.max(1,Math.round(it.reduce((a,x)=>a+secs(x,p.x[x.id])+20,0)/60))} minutos`;$('h').textContent=p.n;$('goal').textContent=p.g;
 $('start').disabled=!it.length||!open||!!(cur&&!busy);$('start').textContent=busy?'Continuar':cur?`Termina la sesión ${cur.n}`:!open?(view===cfg.level?'Disponible mañana':`Primero la sesión ${top()}`):sessions.some(s=>s.n===view&&s.after)?'Repetir sesión':'Empezar';
 $('over').hidden=!busy;
 $('note').textContent=busy?`Llevas ${done} de ${it.length} ejercicios. Sigue: ${nextUp()?.n||'terminar'}.`:!Datos.ok?'Este navegador no permite guardar. El avance se perderá al cerrar.':cfg.msg;
 $('cards').innerHTML=it.map(x=>`<li><a href="#${x.id}"><svg id="m-${x.id}" viewBox="0 0 480 300" aria-hidden="true"></svg><b>${x.n}</b><span>${dose(x,p.x[x.id])}${busy&&cur.prog[x.id]?.done?', listo':''}</span></a></li>`).join('');
 $('set').innerHTML=EX.map(x=>`<label>${x.n}<input type="checkbox" role="switch" id="c-${x.id}" data-id="${x.id}" ${cfg.off.includes(x.id)?'':'checked'}><i></i></label>`).join('');
 const past=sessions.filter(s=>Object.keys(s.prog).length);$('hist').hidden=!past.length;
 const R={menos:'terminó con menos dolor',igual:'terminó igual',mas:'terminó con más dolor'};
 $('log').innerHTML=past.slice(0,60).map(s=>`<li><b>${s.n?`Sesión ${s.n}`:'Sesión libre'}, ${when(s.id)}</b>${Object.values(s.prog).filter(g=>g.done&&!g.skip).length} ejercicios completos, ${s===cur?'en curso':R[s.after]||'sin terminar'}${s.pain?.length?`<br>Dolor en: ${s.pain.map(i=>byId(i)?.n).join(', ')}`:''}</li>`).join('')}

function begin(){if(cur){location.hash=nextUp().id;return}
 if(!cfg.safe){$('gate').showModal();return}
 const l=lastDone();if(l&&day(l.id)!==day()&&cfg.asked!==day()){ask('¿Cómo está tu espalda desde la última sesión?',v=>{cfg.asked=day();
   if(v==='mas'){cfg.level=Math.max(1,Math.min(cfg.level,l.n+1)-1);if(l.n===cfg.level&&l.n>1)cfg.level--;cfg.levelDay='';cfg.msg=`Hoy toca más suave: sesión ${cfg.level}. Si el dolor sigue subiendo, para y consulta.`;save();home()}else{cfg.msg='';save();begin()}});return}
 cur={id:Date.now(),n:view,closed:false,prog:{},pain:[]};sessions.unshift(cur);keep();navigator.storage?.persist?.().catch(()=>{});location.hash=nextUp().id}
function ask(h,cb){$('qh').textContent=h;$('q').onclick=e=>{const v=e.target.dataset?.v;if(v){$('q').close();cb(v)}};if(!$('q').open)$('q').showModal()}
function askEnd(){say('Sesión completa. ¿Cómo está tu espalda ahora?');ask('Sesión completa. ¿Cómo está tu espalda ahora?',v=>{const n=cur.n;cur.after=v;
 if(v==='mas')cfg.msg='La próxima vez repite esta sesión con menos recorrido. Si el dolor sigue mañana, coméntaselo a tu fisioterapeuta.';
 else if(n>=cfg.level){cfg.level=n+1;cfg.levelDay=day();cfg.msg=n<5?`Buen trabajo. Mañana se abre la sesión ${n+1}.`:'Completaste las 5 sesiones. Pregunta a tu fisioterapeuta cómo continuar.'}else cfg.msg='Buen trabajo.';
 save();close()})}
function close(){cur.closed=true;cur.end=Date.now();keep();cur=null;location.hash?location.hash='':home()}

function openEx(id){ex=byId(id);$('cards').innerHTML='';$('home').hidden=true;$('play').hidden=false;$('name').textContent=ex.n;$('zone').textContent=ex.zone;$('mov').hidden=id==='breath'||id==='cat';
 const p=plan(cur?.n||view),i=p.indexOf(ex);$('pos').textContent=inSession()?`Ejercicio ${i+1} de ${p.length}`:'Práctica libre';
 const g=inSession()&&cur.prog[id];setMode('see');round=g&&!g.done?Math.min(g.round,rounds()-1):0;ui();scrollTo(0,0);
 say(`${ex.n}. ${ex.e[0][1]} Mira el movimiento y toca empezar.`)}
function setMode(m){mode=m;pin=false;on=!calm||m==='do';$('done').hidden=true;lock(m==='do');setStage(0)}
function setStage(i){stage=i;t=0;lastN=0;const s=ex.e[i];$('title').textContent=s[0];$('text').textContent=s[1];
 $('rail').innerHTML=ex.e.map((e,j)=>`<li><button data-i="${j}" class="${j<i?'past':''}" ${j===i?'aria-current="step"':''} ${mode==='do'?'disabled':''}><i><u></u></i>${e[0]}</button></li>`).join('');
 if(mode==='do')say(s[5]);ui()}
function ui(){const see=mode==='see',n=reps(ex),r=ex.sides?Math.floor(round/2)+1:round+1;
 $('main').textContent=see?(round?'Continuar':'Empezar'):on?'Pausar':'Continuar';$('skip').textContent=inSession()?'Saltar':'Volver';
 $('rep').textContent=see&&!round?dose(ex,n):`${r} de ${n}`;$('side').textContent=!see&&ex.sides?ex.sides[round%2]:'';$('voice').setAttribute('aria-pressed',cfg.voice)}
function track(v){if(!inSession())return;cur.prog[ex.id]={...cur.prog[ex.id],round,rounds:rounds(),...v};keep()}
function finish(){on=false;lock(false);track({round:rounds(),done:true});if(!inSession()){location.hash='';return}
 const nx=nextUp();if(!nx){location.hash='';return}
 round=rounds()-1;ui();say(`Muy bien. Descansa un momento. Sigue: ${nx.n}`);$('dh').textContent='Muy bien';$('dp').textContent=`Descansa un momento. Sigue: ${nx.n}.`;$('dn').textContent='Siguiente';$('dn').onclick=()=>location.hash=nx.id;$('done').hidden=false;$('dn').focus()}
function skip(){if(inSession()){if(!cur.prog[ex.id]?.done)track({done:true,skip:true});const nx=nextUp();location.hash=nx?nx.id:''}else location.hash=''}
function step(dt){const s=ex.e[stage],end=ex.e.length-1;t+=dt;
 if(mode==='see'){if(t>s[2]+1)pin?t=0:setStage(stage<end?stage+1:0);return}
 if(s[3]===1&&s[4]===1&&s[2]>=5){const n=Math.min(s[2],Math.floor(t)+1);if(n!==lastN&&n>1)say(String(n));lastN=n}
 if(t>=s[2]){if(stage<end)setStage(stage+1);else if(++round>=rounds()){t=s[2];finish()}else{track();setStage(1)}}}
function paint(){cam+=((stage?1:0)-cam)*(calm?1:.07);const s=ex.e[stage],u=Math.min(1,calm&&mode==='see'?1:t/s[2]),e=u*u*(3-2*u),k=s[3]+(s[4]-s[3])*e,a=ex.first||1;
 $('stage').innerHTML=Figura(ex.id,{k,s:mode==='do'&&ex.sides&&round%2?-a:a,dir:u<1?Math.sign(s[4]-s[3]):0,to:s[4],time:clock,cam});
 $('sec').textContent=Math.max(0,Math.ceil(s[2]-t));$('ring').style.strokeDashoffset=(100*u).toFixed(1);
 const bar=document.querySelector('#rail [aria-current] u');if(bar)bar.style.width=(u*100).toFixed(1)+'%'}
const route=()=>{const h=location.hash.slice(1);byId(h)?openEx(h):home()};

$('path').onclick=e=>{const b=e.target.closest('button');if(b){view=+b.dataset.n;draw()}};
$('set').onchange=e=>{const i=e.target.dataset.id;cfg.off=e.target.checked?cfg.off.filter(x=>x!==i):[...cfg.off,i];save();draw();$('c-'+i).focus()};
$('start').onclick=begin;
$('over').onclick=()=>{cur.closed=true;keep();cur=null;begin()};
$('gn').onclick=()=>{cfg.safe=true;save();$('gate').close();begin()};
$('gy').onclick=()=>{$('gate').close();$('stop').showModal()};$('sc').onclick=()=>$('stop').close();
$('q').oncancel=e=>e.preventDefault();
$('wipe').onclick=()=>$('ask').showModal();$('no').onclick=()=>$('ask').close();
$('yes').onclick=async()=>{await Datos.clear();sessions=[];cur=null;Object.assign(cfg,{level:1,levelDay:'',msg:'',asked:'',safe:false});await save();$('ask').close();home()};
$('rail').onclick=e=>{const b=e.target.closest('button');if(b&&mode==='see'){setStage(+b.dataset.i);pin=true;say(ex.e[stage][1])}};
$('main').onclick=()=>{if(mode==='see')setMode('do');else if(!$('done').hidden)$('dn').click();else{on=!on;on||hush();lock(on);ui()}};
$('skip').onclick=skip;
$('voice').onclick=()=>{cfg.voice=!cfg.voice;save();cfg.voice?say('Voz activada'):hush();ui()};
$('pain').onclick=()=>{on=false;hush();lock(false);if(inSession()){cur.pain=[...new Set([...cur.pain,ex.id])];keep()}ui();$('help').showModal()};
$('hc').onclick=()=>$('help').close();$('hk').onclick=()=>{$('help').close();skip()};
$('hs').onclick=()=>{$('help').close();if(cur){cfg.msg='Descansa hoy. La próxima vez repite esta sesión y cuéntale a tu fisioterapeuta qué ejercicio dolió.';save();close()}else location.hash=''};
$('help').onclose=()=>{if(ex&&mode==='see')on=!calm};
addEventListener('hashchange',route);
let last=performance.now();const tick=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;if(!calm||ex)clock+=dt;
 if(ex){if(on)step(dt);if(ex)paint()}else plan(view).forEach((x,i)=>{const c=calm?3:(clock+i*.7)%8,u=c<1?0:c<3?(c-1)/2:c<5?1:c<7?(7-c)/2:0,el=$('m-'+x.id);if(el)el.innerHTML=Figura(x.id,{k:u*u*(3-2*u),s:x.first||1,dir:c>1&&c<3?1:c>5&&c<7?-1:0,time:clock})});
 requestAnimationFrame(tick)};
document.addEventListener('visibilitychange',()=>{wake=null;if(document.visibilityState==='visible'&&ex&&mode==='do'&&on)lock(true)});
let prompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;$('install').hidden=false});
$('install').onclick=async()=>{if(!prompt)return;prompt.prompt();await prompt.userChoice;prompt=null;$('install').hidden=true};
addEventListener('appinstalled',()=>$('install').hidden=true);
const ios=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
$('ios').hidden=!ios||!!navigator.standalone;
if(navigator.serviceWorker){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!ex&&!cur)location.reload()});navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Sin modo offline',e))}
(async()=>{await Datos.open();const c=await Datos.settings();cfg={...cfg,...c,off:c.off||[]};delete cfg.reps;sessions=await Datos.sessions();
 // Las sesiones de la versión anterior no tienen número: se conservan solo como historial.
 for(const s of sessions)if(!s.closed&&!s.n){s.closed=true;Datos.saveSession(s)}
 cur=sessions.find(s=>!s.closed)||null;view=cur?cur.n:top();route();requestAnimationFrame(tick)})();
}
