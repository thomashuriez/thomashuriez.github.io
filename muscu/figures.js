/* Figures animées communes à Étau, Envergure et Plastron.
   p = 0 : muscle étiré ; p = 1 : muscle contracté. viewBox 240 x 180. */
const FIG=(()=>{
const L=(a,b,k)=>a+(b-a)*k,P=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)],f=n=>n.toFixed(1),rad=d=>d*Math.PI/180;
const B="var(--body)",BF="var(--bodyf)",SH="var(--short)",HOT="var(--hot)",IR="var(--iron)",PD="var(--pad)";
const circ=(c,r,fill,x="")=>`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${fill}" ${x}/>`;
const line=(pts,w,c,x="")=>`<polyline points="${pts.map(a=>f(a[0])+","+f(a[1])).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
/* membre effilé : enveloppe de deux cercles */
function tap(a,b,ra,rb,c){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
  return `<path d="M${f(a[0]+nx*ra)} ${f(a[1]+ny*ra)}L${f(b[0]+nx*rb)} ${f(b[1]+ny*rb)}A${rb} ${rb} 0 0 0 ${f(b[0]-nx*rb)} ${f(b[1]-ny*rb)}L${f(a[0]-nx*ra)} ${f(a[1]-ny*ra)}A${ra} ${ra} 0 0 0 ${f(a[0]+nx*ra)} ${f(a[1]+ny*ra)}Z" fill="${c}"/>`;}
function ik(s,h,l1,l2,side){const dx=h[0]-s[0],dy=h[1]-s[1],D=Math.hypot(dx,dy)||1,d=Math.min(D,l1+l2-.01),a=(l1*l1-l2*l2+d*d)/(2*d),k=Math.sqrt(Math.max(0,l1*l1-a*a)),ux=dx/D,uy=dy/D;
  return [s[0]+ux*a-uy*k*side,s[1]+uy*a+ux*k*side];}
const ov=(a,b,r,q,p)=>`<g opacity="${f(.35+.6*p)}">${tap(a,b,r,q,HOT)}</g>`;
const mid=(a,b,o)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return [(a[0]+b[0])/2-dy/d*o,(a[1]+b[1])/2+dx/d*o];};
const arm=(s,e,h,c=B,fa)=>(c===B?tap(s,e,9,7,BF)+tap(e,h,7.3,5.1,BF)+circ(h,6,BF):"")+tap(s,e,7.5,5.5,c)+tap(e,h,5.8,3.6,fa||c)+circ(h,4.6,c);
const leg=(h,k,a,c,t)=>tap(h,k,10,7,SH)+tap(k,a,7,4,c)+line(t?[a,t]:[[a[0]-2,a[1]+1],[a[0]+9,a[1]+1]],6,c);
const floor=`<path d="M8 171H232" stroke="${IR}" stroke-width="1.5" opacity=".5"/>`;
const plate=(c,r=13)=>circ(c,r,PD,`stroke="${IR}" stroke-width="2.5"`)+circ(c,2.6,IR);
const db=c=>plate(c,8.5);
const dbF=c=>line([[c[0]-9,c[1]],[c[0]+9,c[1]]],4,IR)+line([[c[0]-11,c[1]-6],[c[0]-11,c[1]+6]],6,PD)+line([[c[0]+11,c[1]-6],[c[0]+11,c[1]+6]],6,PD);
const bench=(a,b,y)=>line([[a,y],[b,y]],9,PD)+line([[a+10,y+4],[a+10,169]],4,IR)+line([[b-10,y+4],[b-10,169]],4,IR);
const pad=(a,b,x)=>line([a,b],9,PD)+line([[a[0]+(x||0),a[1]+5],[a[0]+(x||0),169]],4,IR)+line([[b[0],b[1]+5],[b[0],169]],4,IR);
const cable=(a,b)=>line([a,b],1.8,IR)+circ(a,5,"none",`stroke="${IR}" stroke-width="2.5"`);
const band=(a,b)=>line([a,b],3.2,HOT,'opacity=".75"')+circ(a,3,IR);
/* élastique d'assistance : liseré foncé pour rester lisible sur le corps */
const elas=pts=>line(pts,7,SH)+line(pts,3.6,HOT);
const blob=(c,rx,ry,rot,p)=>`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${rx}" ry="${ry}" transform="rotate(${f(rot)} ${f(c[0])} ${f(c[1])})" fill="${HOT}" opacity="${f(.35+.6*p)}"/>`;
const txt=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="11" fill="var(--soft)">${t}</text>`;
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
/* profil */
function side(o,p){const {hip,sh}=o,hd=o.hd||P(hip,sh,1.42),kN=o.kN||ik(hip,o.fN,40,40,o.kb||-1),fF=o.fF||o.fN,kF=o.kF||ik(hip,fF,40,40,o.kb||-1);
  const shF=[sh[0]+3,sh[1]-1];let s=floor+(o.back||"");
  if(o.hF)s+=arm(shF,o.eF||ik(shF,o.hF,30,29,o.eb||1),o.hF,BF)+(o.tF||"");
  s+=leg(hip,kF,fF,BF,o.tF2||o.toe)+(o.mid||"")+tap(sh,hip,13.5,11,B)+tap(P(sh,hip,.86),hip,11.5,11.5,SH)+tap(sh,hd,6,6,B)+circ(hd,10.5,B)+leg(hip,kN,o.fN,B,o.toe)+(o.ov?o.ov(hip,kN,o.fN):"");
  const m=o.m||[];m.forEach(b=>{const c=P(sh,hip,b[0]),a=ang(sh,hip),n=[-Math.sin(rad(a)),Math.cos(rad(a))];s+=blob([c[0]+n[0]*b[1],c[1]+n[1]*b[1]],b[2],b[3],a+(b[4]||0),p);});
  const e=o.eN||ik(sh,o.hN,30,29,o.eb||1);
  return s+arm(sh,e,o.hN,B,o.fa?HOT:0)+(o.front||"");}
/* face ou dos : épaules à y, bras donnés [coude,main] */
function front(o,p){const c=120,y=o.y,h=o.h||y+50,w=20;let s=floor+(o.back||"");
  const lg=o.legs||[[[c-9,h],[c-11,h+30],[c-12,166]],[[c+9,h],[c+11,h+30],[c+12,166]]];
  const arms=[-1,1].map(q=>{const a=o.arms(q);return a?arm([c+q*w,y+2],a[0],a[1],B,o.fa?HOT:0)+(o.tool?o.tool(a[1],q):""):"";}).join("");
  if(o.under)s+=arms;
  s+=lg.map(l=>tap(l[0],l[1],10,7,SH)+tap(l[1],l[2],7,4.2,B)+circ([l[2][0],l[2][1]],5,B)).join("");
  s+=tap([c,y-14],[c,y],6,7,B)+circ([c,y-24],10.5,B);
  s+=`<path d="M${c-w-5} ${y-3}Q${c} ${y-11} ${c+w+5} ${y-3}L${c+w} ${y+16}Q${c+13} ${h-18} ${c+14} ${h}H${c-14}Q${c-13} ${h-18} ${c-w} ${y+16}Z" fill="${B}"/><path d="M${c-14} ${h-8}h28l2 12h-32Z" fill="${SH}"/>`;
  const op=q=>f(o.one&&q<0?.15:.35+.6*p);
  if(o.lat)s+=[-1,1].map(q=>`<path d="M${c+q*(w+1)} ${y+10}Q${c+q*17} ${y+28} ${c+q*4} ${h-10}L${c+q*2} ${y+20}Q${c+q*10} ${y+13} ${c+q*(w+1)} ${y+10}Z" fill="${HOT}" opacity="${op(q)}"/>`).join("");
  if(o.pec)s+=[-1,1].map(q=>`<path d="M${c+q*2} ${y+1}Q${c+q*14} ${y-3} ${c+q*(w+1)} ${y+5}Q${c+q*17} ${y+19} ${c+q*2} ${y+19}Z" fill="${HOT}" opacity="${op(q)}"/>`).join("");
  return s+(o.under?"":arms)+(o.del?[-1,1].filter(q=>!(o.dq&&o.dq!==q)).map(q=>circ([c+q*w,y+2],6.5,HOT,`opacity="${op(q)}"`)).join(""):"")+(o.front||"");}
const M=(q,x,y)=>[120+q*x,y],PEC=[[.22,-8,13,6]],LAT=[[.5,8,19,6]];
const kneel=h=>[[[111,h],[106,164],[104,167]],[[129,h],[134,164],[136,167]]];
const seat=bench(92,148,142),sl=[[[111,134],[98,142],[96,166]],[[129,134],[142,142],[144,166]]];
/* avant-bras en gros plan */
const fore=(a,b,hot=1)=>tap(a,b,19,11,B)+(hot?tap(P(a,b,.08),P(a,b,.72),12,6,HOT):"");
function wrist(p,o){const w=[108,96],a=L(o.a0,o.a1,p),e=[w[0]-Math.cos(rad(a))*25,w[1]-Math.sin(rad(a))*25];
  let s=line([[122,121],[232,121]],12,PD)+line([[140,127],[140,169]],5,IR)+line([[215,127],[215,169]],5,IR)+floor+tap([214,100],w,19,11,B)+tap([200,o.top?92:107],[134,o.top?90:102],9,4,HOT);
  s+=tap(w,e,11,9,B);
  if(o.lev){const n=rad(a+90),q=[e[0]-Math.cos(n)*56,e[1]-Math.sin(n)*56];s+=line([e,q],5,IR)+plate(q,13);}
  else s+=plate(e,17);
  s+=circ(e,8,B)+`<path d="M${f(108-Math.cos(rad(o.a0))*58)} ${f(96-Math.sin(rad(o.a0))*58)}A58 58 0 0 ${o.a1>o.a0?1:0} ${f(108-Math.cos(rad(o.a1))*58)} ${f(96-Math.sin(rad(o.a1))*58)}" fill="none" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="3 5" ${o.lev?'opacity="0"':""}/>`;
  return s+txt(120,18,o.t);}
const pull=(o={})=>p=>{const wide=o.wide!==0,x0=wide?40:9,E=q=>P(M(q,wide?30:19,56),M(q,wide?37:29,wide?108:114),p),H=q=>P(M(q,x0,28),M(q,wide?43:10,wide?80:86),p);
  if(o.uni)return front({y:86,h:134,legs:kneel(134),lat:1,one:1,arms:q=>q>0?[P([150,56],[153,112],p),P([146,28],[146,84],p)]:[[86,112],[106,130]],front:cable([146,8],P([146,24],[146,80],p))},p);
  const hy=H(1)[1];return front({y:86,h:134,legs:sl,lat:1,under:1,arms:q=>[E(q),H(q)],back:cable([120,8],[120,hy])+line([[wide?66:108,hy],[wide?174:132,hy]],5,IR)+seat},p);};
const chin=(o={})=>p=>{const y=L(o.y0||82,o.y1||50,p),h=y+50,bar=line([[40,22],[200,22]],6,IR),x=o.x||38;
  const foot=q=>tap([120+q*9,h+66],[120+q*8,h+76],5,3.2,B);
  const g=front({y,h,lat:!o.hang,fa:o.hang,legs:[[[111,h],[109,h+34],[111,h+66]],[[129,h],[131,h+34],[129,h+66]]],arms:q=>[P(M(q,...(o.e0||[30,52])),M(q,...(o.e1||[x+2,74])),p),M(q,o.towel?26:x,o.towel?34:o.vh?36:22)],
   back:bar+(o.band?elas([[99,22],[112,h]])+elas([[141,22],[128,h]]):"")+(o.towel?[-1,1].map(q=>line([M(q,26,20),M(q,26,54)],8,PD)).join(""):""),front:foot(-1)+foot(1)+(o.band?elas([[117.5,h+17],[117,h+60],[108,h+79],[132,h+79],[123,h+60],[122.5,h+17]]):"")},p)+(o.vh?line([[120,22],[132,36]],5,IR)+line([[120,22],[108,36]],5,IR):"")+(o.t?o.t.split("|").map((w,i)=>txt(204,96+i*13,w)).join(""):"");
  /* corps entier : la figure est réduite, le sol reste à sa place */
  return floor+`<g transform="translate(26.4 -6) scale(.78)">${g.replace(floor,"")}</g>`;};
/* traction australienne : corps incliné sous une barre basse */
const austr=(o={})=>p=>{const F=[204,o.up?140:163],bx=o.face?86:98,H=[bx,76],sh=o.sc?[98,L(136,128,p)]:[98,L(134,95,p)],hip=P(F,sh,.52),kn=P(F,sh,.26);
  return side({hip,sh,hd:P(hip,sh,1.36),hN:H,hF:[bx+3,76],eN:o.sc?mid(sh,H,1):P([bx+1,105],[o.face?80:108,116],p),eF:o.sc?mid(sh,H,1):P([bx+4,105],[o.face?84:112,115],p),fN:F,fF:[F[0]+3,F[1]],toe:[F[0]+3,F[1]-9],kN:kn,kF:kn,m:[[.16,8,14,7],[.5,8,14,5]],back:(o.tab?line([[30,70],[bx+4,70]],8,PD)+line([[40,74],[40,169]],5,IR):line([[bx-10,76],[bx-10,169]],4,IR)+line([[bx-10,76],[bx,76]],4,IR))+(o.up?bench(182,232,F[1]+9):""),front:circ(H,5,IR)},p);};
const pressF=(o={})=>p=>{const H=P([97,130],[93,95],p),E=P([95,161],[91,124],p),T=o.bar?plate:db;return side({hip:[142,157],sh:[90,154],hd:[70,152],fN:[184,165],fF:[178,165],kb:-1,hN:H,eN:E,hF:[H[0]+3,H[1]],eF:[E[0]+3,E[1]],tF:o.bar?"":db([H[0]+4,H[1]-1]),m:[[.24,-8,14,6]],front:T(H)},p);};
/* à plat ventre : W, Y et glissé */
const prone=(o={})=>p=>{const dx=o.sl?L(8,-28,p):0,sh=[84+dx,o.sl?157:L(158,150,p)],hip=[138+dx,160],F=[Math.min(226,216+dx),164],h=o.sl?[34,164]:o.y?P([32,163],[34,132],p):P([40,162],[62,140],p),e=o.sl?P([62,158],[78,146],p):o.y?mid(sh,h,2):P([62,160],[92,136],p);
  return side({hip,sh,hd:[sh[0]-22,sh[1]-3],fN:F,fF:[F[0]+3,F[1]],toe:[F[0]+7,F[1]+2],kN:P(hip,F,.5),kF:P(hip,F,.5),hN:h,eN:e,hF:[h[0]+3,h[1]],eF:[e[0]+3,e[1]],m:[[o.sl?.35:.18,-8,16,5]],back:o.sl?line([[22,169],[48,169]],4,PD):""},p);};
const pike=(o={})=>p=>{const H=o.up?[82,162]:[72,162],F=o.up?[178,126]:[172,163],sh=P(o.up?[88,134]:[80,134],o.up?[90,104]:[84,104],p),hip=P(o.up?[128,84]:[130,100],o.up?[130,68]:[130,90],p),kn=P(F,hip,.5);
  return side({hip,sh,hd:P(o.up?[74,150]:[64,150],o.up?[78,122]:[70,122],p),hN:H,hF:[H[0]+3,H[1]],fN:F,fF:[F[0]+3,F[1]],toe:[F[0]+6,F[1]-7],kN:kn,kF:kn,eb:-1,m:[[.02,0,8,8]],back:o.up?bench(158,216,136):""},p);};
const press=(o={})=>p=>{const i=o.inc,sh=i?[96,94]:[90,110],hip=i?[136,120]:[142,112],hd=i?[80,81]:[70,107];
  const H=i?P([110,84],[102,36],p):P([99,96],[93,51],p),E=i?P([101,117],[100,65],p):P([93,128],[91,80],p),T=o.bar?plate:db;
  return side({hip,sh,hd,fN:[182,166],fF:[176,166],kb:-1,hN:H,eN:E,hF:[H[0]+3,H[1]],eF:[E[0]+3,E[1]],tF:o.bar?"":db([H[0]+4,H[1]-1]),m:[[i?.12:.24,-8,14,6]],
   back:i?pad([80,97],[134,134],6):bench(60,152,128),front:T(H)},p);};
const fly=(o={})=>p=>{const y=o.inc?100:108,H=q=>P(M(q,80,y-2),M(q,9,y-60),p);
  let s=floor+line([[96,y+24],[144,y+24]],10,PD)+line([[120,y+29],[120,169]],6,IR)+`<ellipse cx="120" cy="${y+4}" rx="29" ry="17" fill="${B}"/>`;
  s+=[-1,1].map(q=>blob(M(q,13,y-4),14,7,q*14,p)).join("")+circ([120,y+4],11,B,`stroke="var(--panel)" stroke-width="2"`);
  s+=[-1,1].map(q=>{const S=M(q,27,y),h=H(q),e=mid(S,h,-q*(L(5,14,p)));return arm(S,e,h)+db(h);}).join("");return s+txt(120,20,"Vu depuis la tête du banc"+(o.inc?" incliné":""));};
const cfly=(o={})=>p=>{const A=o.hi?[20,14]:[20,156],h=o.hi?P([52,38],[128,100],p):P([56,104],[128,56],p),s=[100,64];
  return front({y:62,h:112,pec:1,arms:q=>q<0?[mid(s,h,o.hi?-5:5),h]:[[158,88],[138,108]],back:"",front:cable(A,h)+circ(h,5,B)},p);};
const push=(o={})=>p=>{const lift=o.hi?46:o.def?9:0,fy=o.dec?132:163,hy=160-lift,H=[84,hy],F=[196,fy];
  const sh=o.plus?[86,L(hy-50,hy-59,p)]:[L(94,86,p),L(hy-(o.def?8:15),hy-57,p)],hip=P(F,sh,.52),kn=P(F,sh,.26);
  return side({hip,sh,hd:P(hip,sh,1.36),hN:H,hF:[89,hy],fN:F,fF:[200,fy],kN:kn,kF:kn,eb:-1,m:o.plus?[[.38,-1,13,7]]:[[.2,-7,13,6]],back:(o.hi?bench(58,112,121):"")+(o.dec?bench(176,228,fy+8):"")+(o.def?db([84,163]):"")+(o.band?line([[84,hy],[100,sh[1]-14],[92,hy]],3.4,HOT):"")},p);};
function standArm(p,a0,a1,tool,tri){const e=[110,74],a=rad(L(a0,a1,p)),h=[e[0]+29*Math.cos(a),e[1]+29*Math.sin(a)];return side({hip:[106,91],sh:[108,45],fN:[114,166],fF:[100,166],kb:-1,hN:h,eN:e,hF:[h[0]+3,h[1]],eF:[113,73],front:ov([tri?105:111,51],[tri?107:112,68],5,4.2,p)+tool(h)},p);}
/* buste en gros plan, de profil */
function bust(dx,rot,p,m){const c=[122+dx,64];let s=`<path d="M62 180Q58 126 100 116L138 118Q166 132 168 180Z" fill="${B}"/>`+tap([116+dx*.7,88],[114,122],17,20,B)+ov(m===2?[103+dx*.6,92]:[126+dx*.6,96],m===2?[100,114]:[126,114],5,5,p);
 s+=`<g transform="rotate(${f(rot)} ${f(c[0])} ${c[1]})"><ellipse cx="${f(c[0])}" cy="${c[1]}" rx="29" ry="33" fill="${B}"/><path d="M${f(c[0]+26)} 58L${f(c[0]+38)} 71L${f(c[0]+25)} 75Z" fill="${B}"/><ellipse cx="${f(c[0]-4)}" cy="67" rx="5" ry="7.5" fill="${BF}"/></g>`;
 if(m===2)s+=arm([88,150],[44,112],[84,58],BF)+circ([87,58],9,BF)+txt(120,18,"Les mains retiennent, la tête ne bouge pas");
 else s+=line([[196,72],[172,72]],3.5,HOT)+line([[180,65],[172,72],[180,79]],3.5,HOT)+line([[107,22],[107,150]],1.5,"var(--soft)",'stroke-dasharray="3 5"');return s;}
const A={
 tv:pull(),tn:pull({wide:0}),tu:pull({uni:1}),
 trac:chin(),tracb:chin({band:1}),
 top(p){return chin()(.97+.03*Math.sin(p*3));}, twide:chin({band:1,x:52,y0:76,y1:54,e0:[38,50],e1:[54,78]}),tneu:chin({band:1,vh:1,x:12,y0:92,y1:60,e0:[20,62],e1:[33,86]}),
 tsup:chin({band:1,x:20,y0:80,y1:47,e0:[21,51],e1:[29,74],t:"Paumes|vers toi"}),
 tcross:chin({band:1,x:20,y0:80,y1:47,e0:[21,51],e1:[29,74],t:"Une paume|vers toi,|l'autre non"}),
 stern(p){const sh=P([114,82],[96,50],p),hip=P([108,132],[118,96],p),H=[130,22];return side({hip,sh,hd:P([112,60],[82,34],p),hN:H,hF:[133,22],eN:P([124,52],[108,66],p),eF:P([127,52],[112,65],p),kN:P([116,150],[148,112],p),kF:P([118,150],[151,112],p),fN:P([92,164],[134,146],p),fF:P([94,164],[137,146],p),m:[[.2,8,14,6],[.55,8,16,5]],back:circ(H,6,IR),front:elas([H,P([99,163],[140,143],p)])+circ(H,6,IR)},p);},
 taus:austr({tab:1}),tausd:austr({tab:1,up:1}),aus:austr(),ausd:austr({up:1}),ausf:austr({face:1}),scaph:austr({sc:1}),
 spull(p){return chin()(L(-.06,.12,p));},
 scap(p){const y=L(80,90,p);return front({y,h:136,legs:sl,lat:1,under:1,arms:q=>[M(q,32,y-28),M(q,40,y-56)],back:cable([120,4],[120,y-56])+line([[66,y-56],[174,y-56]],5,IR)+seat,front:[-1,1].map(q=>line([M(q,34,y-4),M(q,34,y+8)],2.5,HOT)).join("")},p);},
 pob(p){const sh=[100,52],a=rad(L(-42,78,p)),h=[sh[0]+57*Math.cos(a),sh[1]+57*Math.sin(a)];return side({hip:[84,94],sh,fN:[92,166],fF:[82,166],kb:-1,hN:h,eN:mid(sh,h,4),hF:[h[0]+2,h[1]-1],eF:mid(sh,h,4),m:LAT,back:cable([212,8],h)},p);},
 row(p){const sh=[L(108,94,p),80],h=P([163,92],[114,107],p);return side({hip:[96,132],sh,fN:[166,150],fF:[170,148],kb:-1,hN:h,hF:[h[0]+2,h[1]-2],eb:1,m:LAT,back:bench(60,122,148)+cable([226,104],h)},p);},
 rowb(p){const h=P([128,132],[96,106],p);return side({hip:[84,112],sh:[124,74],fN:[50,166],fF:[58,166],kb:-1,hN:h,hF:[h[0]+5,h[1]-1],eb:1,m:LAT,mid:pad([88,136],[142,88]),tF:db([h[0]+6,h[1]-1]),front:db(h)},p);},
 rowu(p){const h=P([142,144],[98,104],p);return side({hip:[80,92],sh:[134,86],hd:[156,80],fN:[74,166],fF:[72,128],kF:[106,122],kb:-1,hN:h,hF:[150,122],eF:[146,103],eb:1,m:LAT,back:bench(64,176,132),front:db(h)},p);},
 poh(p){const sh=[92,108],a=rad(L(-178,-84,p)),h=[sh[0]+56*Math.cos(a),sh[1]+56*Math.sin(a)];return side({hip:[142,112],sh,hd:[70,107],fN:[182,166],fF:[176,166],kb:-1,hN:h,eN:mid(sh,h,-6),hF:[h[0]+1,h[1]+2],eF:mid(sh,h,-6),m:[[.35,5,18,6]],back:bench(60,152,128),front:plate(h,11)},p);},
 fp(p){const h=P([154,42],[116,31],p);return side({hip:[92,92],sh:[96,47],fN:[100,166],fF:[84,166],kb:-1,hN:h,hF:[h[0],h[1]-4],eN:P([125,44],[84,28],p),eF:P([127,42],[88,25],p),m:[[.02,3,9,8]],back:band([226,30],h)},p);},
 dcs:pressF(),dcsb:pressF({bar:1}),pron:prone(),prony:prone({y:1}),gliss:prone({sl:1}),pike:pike(),pikeu:pike({up:1}),pomh:push({hi:1}),
 ohs(p){return A.oisu(p)},oisu(p){const h=P([142,144],[118,92],p);return side({hip:[80,92],sh:[134,86],hd:[156,80],fN:[74,166],fF:[72,128],kF:[106,122],kb:-1,hN:h,hF:[150,122],eF:[146,103],eN:mid([134,86],h,3),m:[[.02,3,9,8]],back:bench(64,176,132),front:db(h)},p);},
 efs(p){const y=146,H=q=>P(M(q,80,y-2),M(q,9,y-60),p);let s=floor+`<ellipse cx="120" cy="${y+6}" rx="29" ry="17" fill="${B}"/>`+[-1,1].map(q=>blob(M(q,13,y-2),14,7,q*14,p)).join("")+circ([120,y+6],11,B,`stroke="var(--panel)" stroke-width="2"`);return s+[-1,1].map(q=>{const S=M(q,27,y+2),h=H(q);return arm(S,mid(S,h,-q*L(5,14,p)),h)+db(h)}).join("")+txt(120,20,"Vu depuis la tête, allongé au sol");},
 pohs(p){const sh=[92,154],a=rad(L(-174,-84,p)),h=[sh[0]+56*Math.cos(a),sh[1]+56*Math.sin(a)];return side({hip:[142,157],sh,hd:[70,152],fN:[184,165],fF:[178,165],kb:-1,hN:h,eN:mid(sh,h,-6),hF:[h[0]+1,h[1]+2],eF:mid(sh,h,-6),m:[[.35,5,18,6]],front:plate(h,11)},p);},
 dcb:press({bar:1}),dch:press(),dih:press({inc:1}),ech:fly(),ehi:fly({inc:1}),
 cbh:cfly(),chb:cfly({hi:1}),
 pom:push(),pomd:push({def:1}),pome:push({band:1}),pomi:push({dec:1}),plus:push({plus:1}),
 dip(p){const h=[120,102],sh=[L(136,122,p),L(80,44,p)],hip=[sh[0]-L(26,12,p),sh[1]+L(44,50,p)];return side({hip,sh,hN:h,hF:[123,101],eb:1,kN:[hip[0]+10,hip[1]+36],fN:[hip[0]-26,hip[1]+38],m:[[.24,-8,14,6]],back:line([[92,104],[160,104]],6,IR)+line([[98,104],[98,169]],4,IR)+line([[154,104],[154,169]],4,IR)},p);},
 rext(p){const h=P([116,92],[58,92],p);return front({y:62,h:112,del:1,one:0,arms:q=>q<0?[[96,92],h]:[[146,90],[142,116]],front:band([226,92],h)+circ(h,5,B)},p);},
 grip(p){const a=rad(L(17,2.5,p)),t=[120,34],R=[128,146],l=[120-Math.sin(a)*112-4,34+Math.cos(a)*112];
   let s=tap([236,150],[160,122],21,13,B)+tap([226,146],[180,129],12,7,HOT)+`<rect x="128" y="76" width="38" height="72" rx="17" fill="${B}"/>`;
   s+=line([t,R],5,IR)+line([t,l],5,IR)+circ(t,9,"none",`stroke="${IR}" stroke-width="5"`)+line([P(t,R,.42),R],12,PD)+line([P(t,l,.42),l],12,PD);
   [84,101,118,134].forEach((y,i)=>{const x=P(t,l,(y-34)/112)[0];s+=line([[150,y],[x-5,y+1]],14,B)+line([[x-5,y+1],[x-3,y+1]],14,BF);});
   return s+line([[146,82],[124,70]],14,B)+txt(120,14,p>.95?"Fermé : les poignées se touchent":"");},
 griph(p){return A.grip(.97+.03*Math.sin(p*3));},gripn(p){return A.grip(p);},
 fext(p){const c=[150,96];let s=fore([236,112],[172,100],0)+tap([228,100],[186,93],8,5,HOT)+`<ellipse cx="150" cy="96" rx="27" ry="25" fill="${B}"/>`;const T=[];
   [-1.5,-.5,.5,1.5,2.9].forEach((k,i)=>{const a=rad(180+k*L(6,17,p)),b=[c[0]+18*Math.cos(a),c[1]-Math.sin(a)*-22],l=i==4?48:74-Math.abs(k)*5,e=[c[0]+l*Math.cos(a),c[1]+l*Math.sin(a)*1.05];T.push(e);s+=tap(b,e,7.5,6,B);});
   const ys=T.map(t=>t[1]),x=92;s+=`<ellipse cx="${x}" cy="${f((Math.min(...ys)+Math.max(...ys))/2)}" rx="9" ry="${f((Math.max(...ys)-Math.min(...ys))/2+7)}" fill="none" stroke="${HOT}" stroke-width="5"/>`;return s;},
 wring(p){const k=Math.sin(p*3)*1.5;return tap([20,150],[78,104],17,11,B)+tap([28,146],[62,116],9,5,HOT)+tap([220,150],[162,104],17,11,B)+tap([212,146],[178,116],9,5,HOT)+line([[40,60+k],[92,94],[148,94],[200,60-k]],16,PD)+line([[100,88],[108,100]],2.5,IR)+line([[114,88],[122,100]],2.5,IR)+line([[128,88],[136,100]],2.5,IR)+circ([88,96],15,B)+circ([152,96],15,B)+txt(120,26,"Tords, tiens, puis change de sens");},
 wcf(p){return wrist(p,{a0:-52,a1:46,t:"Paume vers le haut"});},
 wce(p){return wrist(p,{a0:-46,a1:44,top:1,t:"Paume vers le bas"});},
 rad(p){return wrist(p,{a0:-32,a1:26,lev:1,top:1,t:"Pouce vers le haut"});},
 rot(p){const a=rad(L(-172,-8,p)),c=[120,112],e=[c[0]+58*Math.cos(a),c[1]+58*Math.sin(a)];return line([[62,150],[178,150]],12,PD)+line([[80,156],[80,169]],5,IR)+line([[160,156],[160,169]],5,IR)+floor+`<path d="M46 110A74 74 0 0 1 194 110" fill="none" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="3 5"/>`+circ(c,26,B)+circ(c,18,HOT,`opacity="${f(.4+.5*Math.abs(p-.5)*2)}"`)+line([c,e],6,IR)+plate(e,15)+circ(c,11,B)+txt(44,136,"Pronation")+txt(196,136,"Supination");},
 pinch(p){const y=Math.sin(p*3)*1.2,r=(x)=>`<rect x="${x}" y="${f(78+y)}" width="11" height="84" rx="4" fill="${PD}" stroke="${IR}" stroke-width="2"/>`;return floor+tap([120,-14],[120,40],19,11,B)+tap([120,-8],[120,26],11,6,HOT)+tap([120,42],[120,58],14,17,B)+r(108)+r(121)+line([[108,56],[98,76],[102,104]],13,B)+line([[132,56],[142,76],[138,100]],14,B)+txt(60,96,"Doigts")+txt(182,96,"Pouce");},
 farm(p){const y=62+Math.sin(p*3)*.8;return front({y,h:y+50,fa:1,arms:q=>[M(q,30,y+30),M(q,31,y+58)],tool:h=>db(h)},p);},
 hang(p){return chin({hang:1,x:24})(.02+.02*Math.sin(p*3));},towel(p){return chin({hang:1,towel:1})(.02+.02*Math.sin(p*3));},
 /* épaules */
 lat(p){return front({y:62,h:112,del:1,arms:q=>{const a=rad(L(84,0,p)),s=[120+20*q,64],h=[s[0]+q*57*Math.cos(a),s[1]+57*Math.sin(a)];return [mid(s,h,-3*q),h]},tool:h=>db(h)},p);},
 latc(p){const a=rad(L(100,0,p)),s=[140,64],h=[s[0]+57*Math.cos(a),s[1]+57*Math.sin(a)];return front({y:62,h:112,del:1,dq:1,arms:q=>q>0?[mid(s,h,-3),h]:[[82,88],[102,108]],back:"",front:cable([22,158],h)+circ(h,5,B)},p);},
 ohp(p){return front({y:80,h:130,legs:sl,del:1,arms:q=>[P(M(q,40,102),M(q,28,54),p),P(M(q,38,74),M(q,18,26),p)],tool:h=>dbF(h),back:seat+line([[120,142],[120,84]],30,PD)},p);},
 ois(p){const y=78;let s=floor+line([[120,y+24],[120,169]],6,IR)+line([[96,y+21],[144,y+21]],10,PD);
  s+=[-1,1].map(q=>{const S=M(q,27,y+2),a=rad(L(86,4,p)),h=[S[0]+q*57*Math.cos(a),S[1]+57*Math.sin(a)];return arm(S,mid(S,h,-5*q),h)+db(h)}).join("")+`<ellipse cx="120" cy="${y+4}" rx="29" ry="16" fill="${B}"/>`+[-1,1].map(q=>blob(M(q,22,y-2),10,7,q*20,p)).join("")+circ([120,y+4],11,B,`stroke="var(--panel)" stroke-width="2"`);return s+txt(120,18,"Vu de face, poitrine sur le banc");},
 yra(p){const sh=[124,74],a=rad(L(92,-38,p)),h=[sh[0]+57*Math.cos(a),sh[1]+57*Math.sin(a)];return side({hip:[84,112],sh,fN:[50,166],fF:[58,166],kb:-1,hN:h,eN:mid(sh,h,2),hF:[h[0]+4,h[1]-1],eF:mid(sh,h,2),m:[[.32,8,15,5]],mid:pad([88,136],[142,88]),front:circ(h,4,IR)},p);},
 apart(p){const H=q=>P(M(q,9,74),M(q,76,66),p);return front({y:62,h:112,arms:q=>[P(M(q,36,82),M(q,48,68),p),H(q)],front:line([H(-1),H(1)],3.4,HOT)},p);},
 /* tronc */
 dead(p){const a=rad(L(-92,-172,p)),sh=[88,156],h=[sh[0]+57*Math.cos(a),sh[1]+57*Math.sin(a)];return side({hip:[138,156],sh,hd:[67,154],kF:[142,117],fF:[180,119],tF2:[182,109],kN:P([142,117],[177,146],p),fN:P([180,119],[214,152],p),toe:P([182,109],[217,143],p),hN:[90,99],eN:[89,128],hF:h,eF:mid(sh,h,2),m:[[.6,-7,17,6]]},p);},
 bird(p){return side({hip:[88,112],sh:[140,106],hd:[162,101],kF:[88,152],fF:[50,162],tF2:[42,164],kN:P([88,152],[49,109],p),fN:P([50,162],[10,105],p),toe:P([42,164],[7,114],p),hN:[142,163],eN:[141,135],hF:P([148,163],[197,100],p),eF:P([146,135],[170,102],p),m:[[.62,6,19,5]]},p);},
 plank(p){const y=130+Math.sin(p*2)*.8;return side({hip:[136,y+10],sh:[86,y],hd:[66,y-6],fN:[205,162],fF:[208,162],kN:[171,y+22],kF:[173,y+22],toe:[206,168],hN:[60,164],eN:[87,162],hF:[64,164],eF:[91,162],m:[[.6,-7,18,6]]},1);},
 splank(p){const y=128+Math.sin(p*2)*.8;return side({hip:[140,y+10],sh:[88,y],hd:[67,y-7],fN:[210,164],fF:[212,162],kN:[176,y+23],kF:[177,y+22],hN:[108,166],eN:[87,161],m:[[.6,3,18,7]],front:arm([90,y-4],[116,y-16],[134,y+2],B)},1);},
 hollow(p){const y=Math.sin(p*2)*.8;return side({hip:[122,160],sh:[74,150+y],hd:[54,140+y],fN:[198,142-y],fF:[201,142-y],toe:[205,136-y],kN:[160,150],kF:[162,150],hN:[24,126+y],eN:[48,137+y],m:[[.6,-7,17,6]]},1);},
 curlup(p){return side({hip:[138,156],sh:P([88,156],[92,148],p),hd:P([67,154],[73,139],p),kN:[168,130],fN:[178,165],kF:[177,158],fF:[214,162],hN:[124,163],eN:[104,164],m:[[.45,-7,17,6]]},p);},
 pallof(p){const E=q=>P(M(q,38,112),M(q,19,92),p),H=q=>P(M(q,5,112),M(q,5,62),p);let s=band([226,H(1)[1]],H(1))+`<ellipse cx="120" cy="134" rx="31" ry="17" fill="${B}"/>`+blob([98,140],9,7,20,p)+blob([142,140],9,7,-20,p);return s+[-1,1].map(q=>arm(M(q,27,131),E(q),H(q))).join("")+circ([120,132],12,B,`stroke="var(--panel)" stroke-width="2"`)+txt(120,18,"Vu du dessus");},
 suit(p){const y=62+Math.sin(p*2)*.8;return front({y,h:y+50,arms:q=>q>0?[M(q,30,y+30),M(q,31,y+58)]:[M(q,29,y+30),M(q,27,y+57)],front:db([151,y+58])+ov([106,y+22],[108,y+42],4,4,.8)},p);},
 knr(p){return side({hip:[106,L(120,116,p)],sh:[104,70],hd:[106,48],hN:[104,14],eN:[106,42],hF:[107,14],eF:[109,42],kN:P([114,157],[143,104],p),kF:P([114,157],[143,104],p),fN:P([88,164],[148,142],p),fF:P([90,164],[151,142],p),m:[[.6,-7,16,6]],back:line([[70,14],[140,14]],6,IR)},p).replace(floor,"");},
 tuck(p){const y=64+Math.sin(p*2);return side({hip:[142,y+3],sh:[92,y],hd:[70,y-3],hN:[118,14],eN:[103,38],hF:[121,14],eF:[106,38],kN:[110,y-19],kF:[112,y-20],fN:[148,y-23],fF:[150,y-24],m:[[.6,-7,16,6],[.45,8,16,5]],back:line([[84,14],[156,14]],6,IR)},1);},
 /* jambes */
 split(p,o={}){const hip=P([98,132],[104,98],p),sh=[hip[0]+4,hip[1]-50],h=[sh[0]+1,sh[1]+57],T=(x,k)=>ov(x,k,8,5,p);return side({hip,sh,fN:[146,165],fF:o.bul?[52,132]:[62,157],tF2:o.bul?[44,140]:[70,167],kF:o.bul?P([92,158],[88,134],p):P([88,160],[92,136],p),kb:-1,hN:h,hF:[h[0]+4,h[1]],eb:1,ov:T,back:o.bul?bench(26,72,146):"",front:o.no?"":db(h)},p);},
 split0(p){return A.split(p,{no:1})},bulg(p){return A.split(p,{no:1,bul:1})},bulgh(p){return A.split(p,{bul:1})},
 gob(p,o={}){const hip=P([82,130],[104,92],p),sh=P([106,86],[108,42],p),h=[sh[0]+19,sh[1]+15];return side({hip,sh,fN:[114,165],fF:o.one?P([178,150],[158,156],p):[110,165],kb:-1,hN:o.no?[h[0]+34,h[1]+2]:h,hF:[h[0]+2,h[1]],eb:1,ov:(a,k)=>ov(a,k,8,5,p),back:bench(34,84,146),front:o.no?"":db([h[0]+4,h[1]+2])},p);},
 gob0(p){return A.gob(p,{no:1})},sq1(p){return A.gob(p,{no:1,one:1})},
 bsq(p){const hip=P([80,128],[104,92],p),sh=P([108,86],[108,42],p),h=[sh[0]-1,sh[1]-2];return side({hip,sh,fN:[114,165],fF:[110,165],kb:-1,hN:[sh[0]+5,sh[1]-6],eN:[sh[0]+3,sh[1]+22],ov:(a,k)=>ov(a,k,8,5,p),back:bench(26,72,146),front:plate([sh[0]-7,sh[1]-8],14)},p);},
 thr(p){const hip=P([112,148],[126,110],p),sh=P([76,112],[74,108],p);return side({hip,sh,hd:P([60,90],[52,102],p),fN:[168,165],fF:[172,165],kb:-1,hN:[hip[0]-8,hip[1]-14],hF:[hip[0]-4,hip[1]-14],eb:1,m:[[1,9,12,8]],back:bench(28,82,126),front:plate([hip[0]-1,hip[1]-20],13)},p);},
pont(p,o={}){const hip=P([124,157],[128,130],p);return side({hip,sh:[76,158],hd:[55,157],fN:[166,165],fF:o.one?P([206,140],[206,104],p):[170,165],kF:o.one?P([166,148],[168,118],p):0,kb:-1,hN:[118,166],eN:[98,166],m:[[1,8,12,7]]},p);},pont1(p){return A.pont(p,{one:1})},
 slide(p){const fo=P([210,161],[162,161],p),hip=P([124,150],[126,138],p);return side({hip,sh:[76,158],hd:[55,157],fN:fo,fF:[fo[0]+2,fo[1]],toe:[fo[0]+3,fo[1]-9],kb:-1,hN:[122,166],eN:[100,166],ov:(a,k)=>ov([a[0],a[1]+4],[k[0],k[1]+4],5,3,p)},p);},
 calf(p){const y=L(0,-15,p),an=[121,L(160,146,p)-6],hip=[119,L(76,62,p)],sh=[120,hip[1]-46];return `<g transform="translate(14 21) scale(.88)">`+side({hip,sh,hd:[122,sh[1]-20],fN:an,fF:[an[0]+1,an[1]],toe:[134,154],kb:-1,hN:[sh[0]+44,sh[1]+24],hF:[sh[0]+46,sh[1]+22],eb:1,ov:(a,k,t)=>ov(P(k,t,.05),P(k,t,.6),6,3,p),back:line([[132,163],[162,163]],10,PD)+line([[166,20],[166,169]],4,IR)},p)+"</g>";},
 sol(p){const an=[120,L(160,147,p)],k=[120,an[1]-39];return side({hip:[80,122],sh:[80,72],kN:k,kF:[k[0]+3,k[1]],fN:an,fF:[an[0]+3,an[1]],toe:[133,162],hN:[108,k[1]-16],eN:[92,98],ov:(a,b,t)=>ov(P(b,t,.05),P(b,t,.65),6,3,p),back:bench(50,104,137),front:plate([112,k[1]-17],12)},p);},
 wall(p){return side({hip:[88,120],sh:[86,70],hd:[88,48],kN:[128,122],kF:[131,122],fN:[128,161],fF:[131,161],hN:[112,114],eN:[92,99],ov:(a,k)=>ov(a,k,8,5,.6+.3*Math.sin(p*2)),back:line([[66,22],[66,169]],8,PD)},p);},
 /* bassin sur une marche : la hanche libre descend puis remonte */
 hitch(p){const d=L(9,-6,p),y=66,h=116;return front({y,h,legs:[[[111,h+d],[109,h+d+21],[108,h+d+40]],[[129,h],[131,h+20],[132,150]]],arms:q=>q>0?[[160,88],[186,76]]:[[84,90],[104,h+d-6]],back:line([[190,14],[190,169]],5,IR)+`<rect x="118" y="156" width="44" height="15" rx="2" fill="${PD}"/>`,front:blob([139,h-2],7,12,-8,p)+line([[108,h+d+8],[138,h+2]],2,"var(--soft)",'stroke-dasharray="3 4"')},p);},
 /* descente de marche lente, vue de côté */
 stepd(p){const hip=[L(104,114,p),L(80,68,p)],sh=[hip[0]+L(12,4,p),hip[1]-46];return `<g transform="translate(18 26) scale(.85)">`+side({hip,sh,hd:[sh[0]+3,sh[1]-20],fN:[116,145],fF:[L(152,140,p),L(163,142,p)],kb:-1,hN:[sh[0]+34,sh[1]+30],eb:1,back:`<rect x="70" y="152" width="62" height="19" rx="2" fill="${PD}"/>`,ov:(a,k)=>ov(P(a,k,.1),P(a,k,.85),6,4,p),m:[[.96,-6,9,8]]},p)+"</g>";},
 /* petits sauts sur place */
 hop(p){const u=L(0,14,p),hip=[118,L(90,82,p)-u],sh=[121,hip[1]-46];return `<g transform="translate(18 26) scale(.85)">`+side({hip,sh,hd:[123,sh[1]-20],fN:[118,L(164,158,p)-u],fF:[124,L(164,158,p)-u],toe:[130,L(165,165,p)-u],kb:-1,hN:[142,sh[1]+34],eb:1,ov:(a,k,t)=>ov(P(k,t,.05),P(k,t,.6),6,3,p)},p)+"</g>";},
 abd(p){const a=rad(L(3,-34,p)),h=[126,152],k=[h[0]+40*Math.cos(a),h[1]+40*Math.sin(a)],t=[h[0]+80*Math.cos(a),h[1]+80*Math.sin(a)];return side({hip:h,sh:[76,154],hd:[55,150],kF:[164,160],fF:[202,163],tF2:[211,164],kN:k,fN:t,toe:[t[0]+9,t[1]+2],hN:[106,166],eN:[94,146],m:[[.98,-3,11,7]]},p);},
 tib(p){return side({hip:[98,90],sh:[80,44],hd:[80,22],fN:[120,163],fF:[123,163],toe:P([133,165],[130,150],p),kb:-1,hN:[88,100],eN:[84,72],ov:(a,k,t)=>ov(P(k,t,.08),P(k,t,.7),5,3,p),back:line([[64,14],[64,169]],8,PD)},p);},
 /* bras */
 cinc(p){const e=[90,122],a=rad(L(94,-58,p)),h=[e[0]+29*Math.cos(a),e[1]+29*Math.sin(a)];return side({hip:[136,120],sh:[96,94],hd:[82,78],fN:[182,166],fF:[176,166],kb:-1,hN:h,eN:e,hF:[h[0]+4,h[1]],eF:[e[0]+4,e[1]],back:pad([80,97],[134,134],6),front:ov([95,99],[91,117],5.5,4.5,p)+db(h)},p);},
 curl(p){return standArm(p,84,-55,db);},ham(p){return standArm(p,84,-50,h=>line([[h[0]-9,h[1]-6],[h[0]+9,h[1]+6]],5,IR)+circ([h[0]-9,h[1]-6],6,PD)+circ([h[0]+9,h[1]+6],6,PD));},
 cpb(p){return standArm(p,64,-60,h=>cable([210,158],h)+circ(h,5,B));},
 pdn(p){return standArm(p,-52,80,h=>cable([158,8],h)+circ(h,5,B),1);},
oheh(p){const e=[110,37],a=rad(L(168,272,p)),h=[e[0]+29*Math.cos(a),e[1]+29*Math.sin(a)];return side({hip:[96,122],sh:[102,66],hd:[116,46],fN:[142,166],fF:[138,166],kb:-1,hN:h,eN:e,hF:[h[0]+3,h[1]],eF:[e[0]+3,e[1]],back:bench(66,122,138),front:ov([103,61],[109,42],5,4.5,p)+db(h)},p);},
 ohe(p){const e=[110,37],a=rad(L(168,272,p)),h=[e[0]+29*Math.cos(a),e[1]+29*Math.sin(a)];return side({hip:[96,122],sh:[102,66],hd:[116,46],fN:[142,166],fF:[138,166],kb:-1,hN:h,eN:e,hF:[h[0]+3,h[1]],eF:[e[0]+3,e[1]],back:bench(66,122,138)+cable([24,158],h),front:ov([103,61],[109,42],5,4.5,p)},p);},
 sku(p){const e=[86,82],a=rad(L(172,274,p)),h=[e[0]+29*Math.cos(a),e[1]+29*Math.sin(a)];return side({hip:[142,112],sh:[90,110],hd:[70,107],fN:[182,166],fF:[176,166],kb:-1,hN:h,eN:e,hF:[h[0]+4,h[1]],eF:[e[0]+4,e[1]],back:bench(60,152,128),front:ov([89,105],[87,88],5,4.5,p)+db(h)},p);},
 /* cou */
 tuckn(p){return bust(L(14,-3,p),L(5,-3,p),p,1);},lift(p){return side({hip:[142,156],sh:[90,156],hd:P([68,154],[70,144],p),kN:[170,130],kF:[173,130],fN:[182,165],fF:[185,165],hN:[128,164],eN:[108,165],front:ov([84,154],[75,L(153,146,p)],3,3,p)},p);},
 nback(p){return bust(-2,0,.7+.3*Math.sin(p*2),2);},
 nlat(p){const k=Math.sin(p*2),c=[120,66];return `<path d="M44 180Q48 128 104 118H136Q192 128 196 180Z" fill="${B}"/>`+tap([120,92],[120,122],15,18,B)+[-1,1].map(q=>ov(M(q,10,98),M(q,20,120),4,4,.6+.3*k)).join("")+`<ellipse cx="120" cy="66" rx="25" ry="31" fill="${B}"/>`+arm([188,150],[214,104],[150+k*.6,62],BF)+circ([149+k*.6,62],9,BF)+line([[176,40],[158,48]],3,HOT)+line([[64,48],[82,56]],3,HOT)+txt(120,18,"La main pousse, la tête ne bouge pas");},
 wsl(p){return front({y:82,h:132,arms:q=>[P(M(q,46,92),M(q,34,56),p),P(M(q,50,62),M(q,40,28),p)],back:`<rect x="50" y="6" width="140" height="162" rx="4" fill="${PD}" opacity=".45"/>`,front:[-1,1].map(q=>`<path d="M${120+q*3} 90Q${120+q*16} 92 ${120+q*13} 100L${120+q*3} 122Z" fill="${HOT}" opacity="${f(.35+.6*p)}"/>`).join("")},p);},
 rcurl(p){const e=[112,92],a=rad(L(82,-52,p)),h=[e[0]+29*Math.cos(a),e[1]+29*Math.sin(a)];return side({hip:[106,112],sh:[110,63],fN:[112,166],fF:[102,166],kb:-1,hN:h,eN:e,hF:[h[0]+3,h[1]],eF:[115,91],fa:1,front:plate(h,12)+circ(h,4.6,B)},p);},
};
return {A,draw:(k,p)=>(A[k]||A.pom)(p)};
})();
