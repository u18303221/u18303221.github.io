// Dibujo paramétrico: cada fotograma se calcula a partir de la flexión k (0 = reposo, 1 = postura final).
const Figura=(()=>{
const C={skin:'#eeb08a',skin2:'#d18f68',top:'#ff6b4a',topD:'#e0502f',leg:'#2f2766',leg2:'#6358a6',hair:'#4a2618',sock:'#fff',sock2:'#ddd8f5',mat:'#5a3fc0',matD:'#452d9e',wall:'#d6cef7',floor:'#b9acec',sun:'#ffd23f'};
const R=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,mixP=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
const polar=(p,d,r)=>[p[0]+r*Math.cos(d*R),p[1]+r*Math.sin(d*R)],ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/R;
const f=p=>p[0].toFixed(1)+' '+p[1].toFixed(1);
// Cinemática inversa de dos segmentos: devuelve la rodilla o el codo.
const bend=(a,b,l1,l2,side)=>{const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.hypot(dx,dy),d=Math.min(q,l1+l2-.01),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x))*side,u=dx/q,v=dy/q;return[a[0]+u*x-v*h,a[1]+v*x+u*h]};
// Segmento con grosor distinto en cada extremo (tangente exterior a dos círculos).
const cap=(a,b,ra,rb,c)=>{const t=ang(a,b),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,p=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/d)))/R;
 return `<path fill="${c}" d="M${f(polar(a,t+p,ra))}L${f(polar(b,t+p,rb))}L${f(polar(b,t-p,rb))}L${f(polar(a,t-p,ra))}Z"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${ra}" fill="${c}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${rb}" fill="${c}"/>`};
const FOOT=[330,236],FAR=[318,236],SH=[134,222],HIP=[250,222],L=88,ARM0=[236,238];
const K0=bend(HIP,FOOT,L,L,-1),T0=ang(HIP,K0),S0=ang(K0,FOOT);
const leg=(h,k,a,near,flat)=>{const t=flat?0:ang(k,a)-S0,heel=polar(a,t+90,3),toe=polar(polar(a,t,25),t+90,5);
 return cap(heel,toe,8,5,near?C.sock:C.sock2)+cap(k,a,13.5,8.5,near?C.leg:C.leg2)+cap(h,k,19,13.5,near?C.leg:C.leg2)};
const arm=(hand,near=true)=>{const c=near?C.skin:C.skin2,s=[144,218],e=bend(s,hand,50,50,1);return cap(e,hand,7,5.5,c)+`<circle cx="${hand[0].toFixed(1)}" cy="${hand[1].toFixed(1)}" r="7.500" fill="${c}"/>`+cap(s,e,9,7,c)+cap(s,mixP(s,e,.45),11,9.5,near?C.topD:C.topD)};
const pillow='<rect x="44" y="229" width="84" height="19" rx="9.500" fill="#fff"/><rect x="44" y="239" width="84" height="9" rx="4.500" fill="#e9e4fb"/>';
const skull=blink=>`<circle cx="60" cy="226" r="12" fill="${C.hair}"/>${cap([104,218],[134,220],9,10,C.skin2)}<circle cx="90" cy="210" r="22" fill="${C.skin}"/><path d="M90 189Q93 181 97 183Q99 186 99 191Z" fill="${C.skin}"/><path d="M77 192A22.500 22.500 0 1 0 103 229Q100 222 95 221Q88 219 87 211Q84 200 77 192Z" fill="${C.hair}"/><circle cx="94" cy="214" r="4.500" fill="${C.skin2}"/>${blink?`<path d="M86 196l5 3" stroke="${C.hair}" stroke-width="2" stroke-linecap="round"/>`:`<circle cx="88.500" cy="197.500" r="2.200" fill="${C.hair}"/>`}<path d="M105 195Q102 198 103 202" stroke="#a3482f" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="98" cy="203" r="4" fill="#ff6b4a" opacity=".3"/>`;
const head=blink=>pillow+skull(blink);
const torso=(s,h,gap,br)=>{const n=Math.hypot(h[0]-s[0],h[1]-s[1]);return `<g transform="translate(${f(s)}) rotate(${ang(s,h).toFixed(1)})"><path d="M-4-19Q${n*.35} ${(-27-gap*.4-br*3).toFixed(1)} ${n}-19A21 21 0 0 1 ${n} 23Q${n*.86} 25 ${n*.74} ${23-gap}Q${n*.55} ${23-gap*1.5} ${n*.36} 23L-4 23A21 21 0 0 1-4-19Z" fill="${C.top}"/><path d="M${n*.78}-21.500L${n}-19A21 21 0 0 1 ${n} 23Q${n*.9} 25 ${n*.8} ${23-gap*.6}Q${n*.84} 0 ${n*.78}-21.500Z" fill="${C.leg}"/></g>`};
const glow=(x,y,rx,ry,time)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#gl)" opacity="${(.7+.3*Math.sin(time*3)).toFixed(2)}"/>`;
const tuck=k=>{const kn=polar(HIP,mix(T0,-130,k),L);return[kn,polar(kn,mix(S0,10,k),L)]};
const grip=(kn,k)=>mixP(ARM0,[mix(HIP[0],kn[0],.74)-8,mix(HIP[1],kn[1],.74)+15],Math.min(1,k*1.25));
const poses={
 tilt:(k,s,o)=>leg([252,220],bend([252,220],FAR,L,L,-1),FAR,0,1)+head(o.blink)+torso(SH,HIP,mix(15,0,k),o.br)+(o.g?'':glow(212,226,34,20,o.time))+leg(HIP,K0,FOOT,1,1)+arm([198,197]),
 knee1:(k,s,o)=>{const m=tuck(k),r=[K0,FOOT],near=s>0,h=grip(m[0],k),flat=k<.02;
  return (near?'':arm(h,false))+leg(near?[252,220]:HIP,...(near?[bend([252,220],FAR,L,L,-1),FAR]:m),0,near||flat)+head(o.blink)+torso(SH,HIP,0,o.br)+(o.g?'':glow(228,226,36,20,o.time))+leg(HIP,...(near?m:r),1,!near||flat)+arm(near?h:mixP(ARM0,h,k))},
 knee2:(k,s,o)=>{const m=tuck(k),q=m.map(p=>[p[0]+8,p[1]-3]);return leg([256,220],...q,0,k<.02)+head(o.blink)+torso(SH,HIP,0,o.br)+(o.g?'':glow(226,226,38,20,o.time))+leg(HIP,...m,1,k<.02)+arm(grip(m[0],k))},
 bridge:(k,s,o)=>{const h=mixP(HIP,[243,180],k);return leg(h,bend(h,FAR,L,L,-1),FAR,0,1)+head(o.blink)+torso(SH,h,0,o.br)+leg(h,bend(h,FOOT,L,L,-1),FOOT,1,1)+(o.g?'':glow(h[0]-2,h[1]+8,26,20,o.time))+arm(ARM0)},
 breath:(k,s,o)=>leg([252,220],bend([252,220],FAR,L,L,-1),FAR,0,1)+head(o.blink)+torso(SH,HIP,0,k*5)+(o.g?'':glow(204,216-k*4,34,20,o.time))+leg(HIP,K0,FOOT,1,1)+arm([200,200-k*6]),
 march:(k,s,o)=>{const kn=polar(HIP,mix(T0,-92,k),L),m=[kn,polar(kn,mix(S0,4,k),L)],near=s>0,r=[K0,FOOT],flat=k<.02;
  return leg([252,220],...(near?[bend([252,220],FAR,L,L,-1),FAR]:m),0,near||flat)+head(o.blink)+torso(SH,HIP,0,o.br)+(o.g?'':glow(206,220,34,20,o.time))+leg(HIP,...(near?m:r),1,!near||flat)+arm(ARM0)},
 cat:(k,s,o)=>{const S=[118,158],H=[246,150];return four(S,H,0,0,1,o,k)},
 birddog:(k,s,o)=>four([118,158],[246,150],k,s>0?1:-1,0,o,0),
 roll:(k,s,o)=>{const y=150,d=k*s*62,one=(q,n)=>{const h=[262,y+q],m=[308,y+q*.9+d],a=[354,y+q+d*.28];return cap(a,[374,y+q+d*.42],8,6,n?C.sock:C.sock2)+cap(m,a,13.5,8.5,n?C.leg:C.leg2)+cap(h,m,18,13.5,n?C.leg:C.leg2)};
  return cap([146,132],[146,92],9,7,C.skin)+cap([146,92],[153,56],7,6,C.skin)+`<circle cx="154" cy="50" r="8" fill="${C.skin}"/>`+cap([146,168],[146,208],9,7,C.skin)+cap([146,208],[153,244],7,6,C.skin)+`<circle cx="154" cy="250" r="8" fill="${C.skin}"/>`+cap([146,132],[146,112],11,10,C.topD)+cap([146,168],[146,188],11,10,C.topD)
  +cap([106,y],[138,y],9,10,C.skin2)+`<circle cx="60" cy="150" r="12" fill="${C.hair}"/><circle cx="86" cy="150" r="25" fill="${C.hair}"/><ellipse cx="94" cy="150" rx="18" ry="19" fill="${C.skin}"/>`+[142,158].map(c=>o.blink?`<path d="M91 ${c-3}v6" stroke="${C.hair}" stroke-width="2"/>`:`<circle cx="91" cy="${c}" r="2.300" fill="${C.hair}"/>`).join('')+`<path d="M102 145q4 5 0 10" stroke="#a3482f" stroke-width="2" fill="none" stroke-linecap="round"/>`
  +`<path d="M138 ${119-o.br}Q196 127 250 119Q276 119 276 150Q276 181 250 181Q196 173 138 ${181+o.br}Q128 150 138 ${119-o.br}Z" fill="${C.top}"/><path d="M234 121L250 119Q276 119 276 150Q276 181 250 181L234 179Q242 150 234 121Z" fill="${C.leg}"/>`+(o.g?'':glow(216,150,32,26,o.time))+(d>0?one(16,0)+one(-16,1):one(-16,0)+one(16,1))}
};
// Cuadrupedia. ext extiende el brazo y la pierna opuestos; curve arquea (+) o hunde (-) la columna.
const four=(S,H,ext,s,_,o,curve)=>{
 const limbLeg=(near,e)=>{const h=[H[0]+(near?0:4),H[1]+2],kn=polar(h,mix(90,0,e),82),a=polar(kn,mix(3,0,e),76);return leg(h,kn,a,near,true)};
 const limbArm=(near,e)=>{const c=near?C.skin:C.skin2,s0=[S[0]+(near?0:5),S[1]+2],h=polar(s0,mix(90,197,e),mix(80,94,e)),el=bend(s0,h,mix(40.5,48,e),mix(40.5,48,e),-1);return cap(el,h,7,6,c)+`<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="8" fill="${c}"/>`+cap(s0,el,9.5,7,c)+cap(s0,mixP(s0,el,.5),12,10,C.topD)};
 const mid=[(S[0]+H[0])/2,(S[1]+H[1])/2-62*curve-o.br],back=`M${f(S)}Q${f(mid)} ${f(H)}`;
 const nod=mix(0,-34,curve);
 return limbArm(false,s>0?ext:0)+limbLeg(false,s<0?ext:0)+`<g transform="rotate(${nod.toFixed(1)} ${f(S)}) translate(-16 376) scale(1 -1)">${skull(o.blink)}</g>`
 +`<path d="${back}" fill="none" stroke="${C.top}" stroke-width="42" stroke-linecap="round"/>`+cap(mixP(mid,H,.62),H,20.5,20,C.leg)+(o.g?'':glow(mix(S[0],H[0],.62),((S[1]+H[1])/2-31*curve),38,20,o.time))
 +limbLeg(true,s>0?ext:0)+limbArm(true,s<0?ext:0)};
const arrows={breath:[[204,172],[204,160],[204,142]],march:[[318,108],[296,92],[268,92]],cat:[[182,112],[182,96],[182,76]],birddog:[[300,206],[330,196],[346,176]],tilt:[[212,152],[212,164],[212,184]],knee1:[[300,98],[262,78],[222,96]],knee2:[[300,98],[262,78],[222,96]],bridge:[[226,152],[226,134],[226,114]]};
const arrow=(p,time)=>`<path d="M${f(p[0])}Q${f(p[1])} ${f(p[2])}" fill="none" stroke="#2f2766" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10" stroke-dashoffset="${(-time*30%11).toFixed(1)}"/><path transform="translate(${f(p[2])}) rotate(${ang(p[1],p[2]).toFixed(1)})" d="M-2-9L13 0L-2 9Z" fill="#2f2766"/>`;
const room=plant=>`<rect width="480" height="300" fill="${C.wall}"/><rect x="348" y="30" width="96" height="96" rx="12" fill="#fff"/><rect x="355" y="37" width="82" height="82" rx="7" fill="#9fd6f2"/><circle cx="414" cy="62" r="13" fill="${C.sun}"/><path d="M355 100Q378 80 400 98T437 92V112A7 7 0 0 1 430 119H362A7 7 0 0 1 355 112Z" fill="#8bcf9b"/><path d="M396 37V119" stroke="#fff" stroke-width="6"/><rect y="234" width="480" height="66" fill="${C.floor}"/>${plant?`<path d="M424 200Q398 178 402 150Q424 164 426 200Q424 160 442 138Q456 168 430 202Q444 176 466 176Q462 200 430 208Z" fill="#3f9e63"/><path d="M408 204H446L440 238H414Z" fill="#fff"/>`:""}`;
const top=`<rect width="480" height="300" fill="${C.floor}"/><rect x="26" y="26" width="428" height="248" rx="18" fill="${C.matD}"/><rect x="26" y="22" width="428" height="246" rx="18" fill="${C.mat}"/><rect x="46" y="112" width="66" height="76" rx="16" fill="#fff"/>`;
const defs=`<defs><radialGradient id="gl"><stop offset="0" stop-color="#ffd23f"/><stop offset=".45" stop-color="#ffd23f" stop-opacity=".75"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient></defs>`;
// dir: 1 va hacia la postura final, -1 regresa, 0 quieto.
return (id,{k,s=1,dir=0,time=0,to=1})=>{const o={time,br:Math.sin(time*1.6),blink:time%4<.14},from=arrows[id];
 let a='';if(dir)a=id==='roll'?`<g opacity=".95">${arrow(dir>0?[[408,150],[416,150+s*28],[406,150+s*54]]:[[406,150+s*62],[416,150+s*34],[408,150+s*14]],time).replaceAll('#2f2766','#ffd23f')}</g>`:arrow(dir>0?from:[...from].reverse(),time);
 const body=poses[id](k,s,o),ghost=dir>0&&to===1&&k<.97?`<g opacity=".2">${poses[id](1,s,{...o,g:1,blink:0})}</g>`:'';
 const line=id==='bridge'&&k>.95?`<path d="M124 190L322 120" stroke="#2f2766" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>`:'';
 return defs+(id==='roll'?top+ghost+body+a:room(id!=='cat'&&id!=='birddog')+`<rect x="20" y="246" width="386" height="15" rx="7.500" fill="${C.matD}"/><rect x="20" y="244" width="386" height="13" rx="6.500" fill="${C.mat}"/>`+ghost+body+line+a)};
})();
