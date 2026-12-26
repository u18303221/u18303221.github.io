{
const $=i=>document.getElementById(i);
// Etapa: [nombre corto, instrucción, segundos, k inicial, k final, frase hablada]
const EX=[
{id:'tilt',n:'Báscula de pelvis',zone:'Abdomen y zona lumbar',def:5,max:5,e:[
 ['Prepárate','Boca arriba, rodillas dobladas y pies apoyados.',4,0,0,'Boca arriba, rodillas dobladas'],
 ['Aplana','Aprieta el abdomen y pega la cintura al piso.',3,0,1,'Aplana la cintura'],
 ['Mantén','Sostén sin aguantar la respiración.',5,1,1,'Mantén'],
 ['Suelta','Relaja despacio y vuelve al inicio.',3,1,0,'Suelta despacio']]},
{id:'knee1',n:'Una rodilla al pecho',zone:'Glúteos y zona lumbar',def:5,max:5,sides:['primera pierna','otra pierna'],e:[
 ['Prepárate','Boca arriba, rodillas dobladas y pies apoyados.',4,0,0,'Boca arriba, rodillas dobladas'],
 ['Acerca','Sujeta el muslo por detrás y lleva la rodilla al pecho.',3,0,1,'Lleva la rodilla al pecho'],
 ['Mantén','Siente un estiramiento cómodo, sin dolor.',5,1,1,'Mantén'],
 ['Baja','Apoya el pie despacio. Luego toca la otra pierna.',3,1,0,'Baja despacio']]},
{id:'roll',n:'Rodillas de lado a lado',zone:'Zona lumbar',def:5,max:15,sides:['un lado','otro lado'],first:-1,e:[
 ['Prepárate','Boca arriba, brazos abiertos y rodillas juntas.',4,0,0,'Brazos abiertos y rodillas juntas'],
 ['Gira','Deja caer las rodillas a un lado, con los hombros en el piso.',3,0,1,'Rodillas a un lado'],
 ['Pausa','Quédate un momento donde sea cómodo.',2,1,1,'Pausa'],
 ['Vuelve','Regresa al centro. Luego toca el otro lado.',3,1,0,'Vuelve al centro']]},
{id:'knee2',n:'Dos rodillas al pecho',zone:'Zona lumbar',def:5,max:15,e:[
 ['Prepárate','Boca arriba, rodillas dobladas y pies apoyados.',4,0,0,'Boca arriba, rodillas dobladas'],
 ['Acerca','Sujeta los muslos por detrás y lleva ambas rodillas al pecho.',3,0,1,'Lleva las dos rodillas al pecho'],
 ['Mantén','Siente un estiramiento cómodo, sin dolor.',5,1,1,'Mantén'],
 ['Baja','Apoya los pies despacio.',3,1,0,'Baja despacio']]},
{id:'bridge',n:'Puente',zone:'Glúteos',def:3,max:20,e:[
 ['Prepárate','Solo si los anteriores no aumentaron el dolor. Boca arriba, pies apoyados.',5,0,0,'Boca arriba, pies apoyados'],
 ['Sube','Aprieta los glúteos y levanta la cadera.',3,0,1,'Sube la cadera'],
 ['Pausa','Hombros, cadera y rodillas en línea.',2,1,1,'Pausa'],
 ['Baja','Desciende lento hasta apoyar la cadera.',3,1,0,'Baja despacio']]}];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const off=new Set(),reps={};let voice=true,sessions=[],cur=null;
const save=()=>Datos.saveSettings({off:[...off],reps:{...reps},voice});
// cur es la sesión abierta: prog guarda, por ejercicio, las rondas hechas, el objetivo y si terminó.
const isDone=x=>!!cur?.prog[x.id]?.done;
const nextUp=()=>plan().find(x=>!isDone(x));
const newSession=()=>{if(cur)closeSession();cur={id:Date.now(),closed:false,prog:{},pain:[]};sessions.unshift(cur);navigator.storage?.persist?.().catch(()=>{})};
const closeSession=()=>{if(!cur)return;cur.closed=true;cur.end=Date.now();Datos.saveSession(cur);cur=null};
const track=v=>{if(!cur)newSession();cur.prog[ex.id]={...cur.prog[ex.id],round,rounds:rounds(),reps:nReps(),...v};cur.last=ex.id;Datos.saveSession(cur)};
const plan=()=>EX.filter(x=>!off.has(x.id));
let ex=null,mode='learn',stage=0,round=0,t=0,on=true,clock=0,lastN=0,wake=null,resume=false;

const say=x=>{if(!voice||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang='es-PE';u.rate=.95;speechSynthesis.speak(u)}catch{}};
const hush=()=>{try{speechSynthesis.cancel()}catch{}};
const lock=async y=>{try{if(y&&!wake)wake=await navigator.wakeLock.request('screen');else if(!y&&wake){await wake.release();wake=null}}catch{}};
const nReps=()=>reps[ex.id]||ex.def,rounds=()=>nReps()*(ex.sides?2:1);
const side=()=>{const a=ex.first||1;return mode==='do'&&ex.sides&&round%2?-a:a};

function home(){ex=null;hush();lock(false);$('home').hidden=false;$('play').hidden=true;
 $('cards').innerHTML=EX.map(x=>`<li class="${off.has(x.id)?'off':''}"><a href="#${x.id}"><svg id="m-${x.id}" viewBox="0 0 480 300" aria-hidden="true"></svg><b>${x.n}</b><span>${reps[x.id]||x.def} ${x.sides?'por lado':'repeticiones'}</span></a><label><input type="checkbox" role="switch" id="c-${x.id}" data-id="${x.id}" ${off.has(x.id)?'':'checked'}><i></i>Incluir</label></li>`).join('');go();log()}
function go(){const n=plan().length,nx=cur&&nextUp();$('start').disabled=!n;$('start').textContent=n?(nx?'Empezar una nueva':`Empezar sesión (${n})`):'Activa al menos uno';
 $('start').className=nx?'alt':'go';$('resume').hidden=!nx;$('saved').hidden=!nx&&Datos.ok;
 if(nx){const g=cur.prog[nx.id];$('resume').textContent='Continuar sesión';$('saved').textContent=`Sesión del ${when(cur.id)}: ${plan().filter(isDone).length} de ${n} ejercicios listos. Sigue: ${nx.n}${g?.round?`, ${tally(nx,g)}`:''}.`}
 else if(!Datos.ok)$('saved').textContent='Este navegador no permite guardar. Las sesiones se perderán al cerrar.'}
const when=ms=>new Intl.DateTimeFormat('es-PE',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}).format(ms);
const tally=(x,g)=>`${Math.floor((g.done?g.rounds:g.round)/(x.sides?2:1))} de ${g.reps}${x.sides?' por lado':''}`;
function log(){const past=sessions.filter(s=>Object.keys(s.prog).length);$('hist').hidden=!past.length;
 $('log').innerHTML=past.slice(0,60).map(s=>{const it=EX.filter(x=>s.prog[x.id]);return `<li><b>${when(s.id)}</b>${s===cur?'En curso. ':''}${it.map(x=>`${x.n}: ${tally(x,s.prog[x.id])}`).join(' · ')}${s.pain?.length?`<br>Paró por dolor en: ${EX.filter(x=>s.pain.includes(x.id)).map(x=>x.n).join(', ')}`:''}</li>`}).join('')}
function open(id){ex=EX.find(x=>x.id===id);$('cards').innerHTML='';$('home').hidden=true;$('play').hidden=false;$('done').hidden=true;$('name').textContent=ex.n;$('zone').textContent=ex.zone;
 const p=plan(),i=p.indexOf(ex);$('pos').textContent=i<0?'Ejercicio suelto':`Ejercicio ${i+1} de ${p.length}`;setMode(resume?'do':'learn');resume=false;scrollTo(0,0)}
function setMode(m,fresh){mode=m;const g=cur?.prog[ex.id];round=m==='do'&&!fresh&&g&&!g.done?Math.min(g.round,rounds()-1):0;$('done').hidden=true;$('tabL').setAttribute('aria-pressed',m==='learn');$('tabD').setAttribute('aria-pressed',m==='do');
 $('count').hidden=m!=='do';on=!calm||m==='do';lock(m==='do');setStage(0)}
function setStage(i){stage=i;t=0;lastN=0;const s=ex.e[i];$('title').textContent=s[0];$('text').textContent=s[1];
 $('rail').innerHTML=ex.e.map((e,j)=>`<li><button data-i="${j}" class="${j<i?'past':''}" ${j===i?'aria-current="step"':''}><i><u></u></i>${e[0]}</button></li>`).join('');
 say(mode==='learn'?s[0]+'. '+s[1]:s[5]);ui()}
function ui(){const L=mode==='learn';$('back').textContent=L?'Anterior':'Reiniciar';$('back').disabled=L&&stage===0;
 $('main').textContent=L?(stage<3?'Siguiente paso':'Hacer la serie'):on?'Pausar':'Continuar';
 const n=nReps(),r=ex.sides?Math.floor(round/2)+1:round+1;$('rep').textContent=`${Math.min(r,n)} de ${n}`;$('side').textContent=ex.sides?ex.sides[round%2]:'';
 $('voice').setAttribute('aria-pressed',voice);$('num').textContent=n;$('less').disabled=n<=1;$('more').disabled=n>=ex.max}
function finish(){on=false;lock(false);round=rounds();track({done:true});const nx=nextUp();if(!nx)closeSession();round=rounds()-1;say(nx?'Serie completa. Descansa un momento':'Sesión completa');
 $('dh').textContent=nx?'Serie completa':'Sesión completa';$('dp').textContent=nx?`Descansa un momento. Sigue: ${nx.n}.`:'Terminaste por hoy. Si el dolor aumenta después, coméntaselo a tu fisioterapeuta.';
 $('dn').textContent=nx?'Siguiente ejercicio':'Volver al inicio';$('dn').onclick=()=>location.hash=nx?nx.id:'';$('done').hidden=false;ui();$('dn').focus()}
function step(dt){const s=ex.e[stage];t+=dt;
 if(mode==='learn'){if(t>s[2]+1.2){t=0}return}
 if(s[3]===1&&s[4]===1){const n=Math.min(s[2],Math.floor(t)+1);if(n!==lastN&&n>1&&s[2]>=5)say(String(n));lastN=n}
 if(t>=s[2]){if(stage<3)setStage(stage+1);else if(++round>=rounds()){t=s[2];finish()}else{track();setStage(1)}}}
function paint(){const s=ex.e[stage],u=Math.min(1,calm&&mode==='learn'&&!on?1:t/s[2]),e=u*u*(3-2*u),k=s[3]+(s[4]-s[3])*e;
 $('stage').innerHTML=Figura(ex.id,{k,s:side(),dir:u<1?Math.sign(s[4]-s[3]):0,time:clock});
 const left=Math.max(0,Math.ceil(s[2]-t));$('sec').textContent=left;$('ring').style.strokeDashoffset=(100*u).toFixed(1);
 const bar=document.querySelector('[aria-current] u');if(bar)bar.style.width=(u*100).toFixed(1)+'%'}
const route=()=>{const h=location.hash.slice(1);EX.some(x=>x.id===h)?open(h):home()};

$('cards').onchange=e=>{const id=e.target.dataset.id;e.target.checked?off.delete(id):off.add(id);e.target.closest('li').classList.toggle('off',!e.target.checked);save();go()};
$('start').onclick=()=>{newSession();location.hash=plan()[0].id};
$('resume').onclick=()=>{resume=true;location.hash=nextUp().id};
$('wipe').onclick=()=>$('ask').showModal();$('no').onclick=()=>$('ask').close();
$('yes').onclick=async()=>{await Datos.clear();sessions=[];cur=null;$('ask').close();home()};
$('tabL').onclick=()=>setMode('learn');$('tabD').onclick=()=>setMode('do');
$('rail').onclick=e=>{const b=e.target.closest('button');if(b){$('done').hidden=true;if(mode==='do')on=true;setStage(+b.dataset.i)}};
$('main').onclick=()=>{if(mode==='learn')stage<3?setStage(stage+1):setMode('do');else if(!$('done').hidden)setMode('do',true);else{on=!on;on||hush();lock(on);ui()}};
$('back').onclick=()=>mode==='learn'?setStage(stage-1):setMode('do',true);
$('again').onclick=()=>setMode('do',true);
$('voice').onclick=()=>{voice=!voice;save();voice?say('Voz activada'):hush();ui()};
const bump=d=>{reps[ex.id]=Math.max(1,Math.min(ex.max,nReps()+d));save();if(round>=rounds())round=rounds()-1;ui()};
$('less').onclick=()=>bump(-1);$('more').onclick=()=>bump(1);
$('pain').onclick=()=>{on=false;if(!cur&&sessions[0]?.prog[ex.id]&&!$('done').hidden){const s=sessions[0];s.pain=[...new Set([...s.pain,ex.id])];Datos.saveSession(s)}else{track();cur.pain=[...new Set([...cur.pain,ex.id])];Datos.saveSession(cur)}hush();lock(false);ui();$('help').showModal()};
$('hc').onclick=()=>$('help').close();$('hs').onclick=()=>{$('help').close();closeSession();location.hash=''};
$('help').onclose=()=>{if(ex&&mode==='learn')on=!calm};
addEventListener('hashchange',route);
let last=performance.now();const tick=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;if(!calm||ex)clock+=dt;
 if(ex){if(on)step(dt);if(ex)paint()}else EX.forEach((x,i)=>{const c=calm?3:(clock+i*.7)%8,u=c<1?0:c<3?(c-1)/2:c<5?1:c<7?(7-c)/2:0;$('m-'+x.id).innerHTML=Figura(x.id,{k:u*u*(3-2*u),s:x.first||1,time:clock})});
 requestAnimationFrame(tick)};
document.addEventListener('visibilitychange',()=>{wake=null;if(document.visibilityState==='visible'&&ex&&mode==='do'&&on)lock(true)});
let prompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;$('install').hidden=false});
$('install').onclick=async()=>{if(!prompt)return;prompt.prompt();await prompt.userChoice;prompt=null;$('install').hidden=true};
addEventListener('appinstalled',()=>$('install').hidden=true);
const ios=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
$('ios').hidden=!ios||!!navigator.standalone;
navigator.serviceWorker?.register('sw.js').catch(e=>console.warn('Sin modo offline',e));
(async()=>{await Datos.open();const c=await Datos.settings();(c.off||[]).forEach(i=>off.add(i));Object.assign(reps,c.reps);voice=c.voice!==false;
 sessions=await Datos.sessions();cur=sessions.find(s=>!s.closed)||null;route();requestAnimationFrame(tick)})();
}
