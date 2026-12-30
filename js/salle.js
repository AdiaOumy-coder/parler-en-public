// Le public vu depuis la scène. Il réagit au volume et aux silences : c'est un jeu, pas un jugement.
import {mix,PEAUX} from './scene.js';
const NUIT='#1c040b',HAB=['#b5122b','#ff7a59','#1f3f8f','#17676f','#ffd21f','#8a1f5e','#ffb9a8','#f4efe9'],CH=['#1d0a08','#3a1d12','#6b3a1c','#120609','#8d8480','#c98a3a'];
const h=n=>Math.floor(Math.random()*n);
function gens(x,y,k,o){
 const P=mix(PEAUX[h(5)],NUIT,o),H=mix(HAB[h(8)],NUIT,o+.08),C=mix(CH[h(6)],NUIT,o),N=mix('#2b0711',NUIT,o),t=h(6),V=mix(HAB[h(8)],NUIT,o+.15);
 const dos=[`<circle cy="-8" r="37" fill="${C}"/>`,`<path d="M-31 4Q-36-40 0-41Q36-40 31 4Z" fill="${C}"/>`,`<path d="M-33 0Q-36-42 0-42Q36-42 33 0L39 46Q0 60-39 46Z" fill="${C}"/>`,`<path d="M-34 0Q-36-42 0-42Q36-42 34 0Q36 34 48 52H-48Q-36 34-34 0Z" fill="${V}"/>`,'',`<circle cy="-42" r="14" fill="${C}"/><path d="M-31 4Q-36-40 0-41Q36-40 31 4Z" fill="${C}"/>`][t];
 const fr=t===3?`<path d="M-30 4Q-30-34 0-34Q30-34 30 4Q26-24 0-24Q-26-24-30 4Z" fill="${V}"/>`:t===4?'':`<path d="M-28-2Q-20-26 8-20Q22-17 28-2Q32-36 0-36Q-32-36-28-2Z" fill="${C}"/>`;
 return `<g class="sp" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})"><g class="tout"><path d="M-54 112Q-54 46-14 40H14Q54 46 54 112Z" fill="${H}"/><circle class="halo" r="60" cy="2"/><g class="tt"><path d="M-9 22H9V44Q0 52-9 44Z" fill="${mix(P,NUIT,.25)}"/>${dos}<path d="M-28-2Q-28-32 0-32Q28-32 28-2Q28 36 0 36Q-28 36-28-2Z" fill="${P}"/>${fr}
 <g class="yo" fill="${N}"><circle cx="-11" cy="2" r="3.6"/><circle cx="11" cy="2" r="3.6"/></g><path class="yf" d="M-16 3Q-11 7-6 3M6 3Q11 7 16 3" fill="none" stroke="${N}" stroke-width="3" stroke-linecap="round"/>
 <path class="bn" d="M-7 19H7" stroke="${N}" stroke-width="3" stroke-linecap="round"/><path class="bs" d="M-12 15Q0 18 12 15Q9 27 0 27Q-9 27-12 15Z" fill="#fff"/><ellipse class="bb" cy="20" rx="7" ry="9" fill="${N}"/></g>
 <g class="tl"><rect x="-13" y="58" width="26" height="42" rx="4" fill="${N}"/><rect x="-10" y="62" width="20" height="32" rx="2" fill="#bfe6ff"/></g></g></g>`;
}
export class Salle{
 constructor(el,mode,L){
  this.mode=mode;
  const r=el.getBoundingClientRect(),H=420,W=Math.max(280,Math.min(1100,H*r.width/Math.max(r.height,1))),R=[[78,.5,.5],[158,.68,.34],[250,.9,.17],[352,1.18,0]];
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Votre public vous regarde">${R.map(([y,k,o],i)=>{const n=Math.max(3,Math.round(W/(112*k))),s=W/n;let a='';for(let j=0;j<n+(i%2);j++)a+=gens((j+(i%2?0:.5))*s+h(9)-4,y+h(9)-4,k,o);return a+`<path d="M-20 ${y+72*k}Q${W/2} ${y+58*k} ${W+20} ${y+72*k}V${H}H-20Z" fill="${mix(L,NUIT,.35+o*.7)}"/>`}).join('')}</svg>`;
  this.sp=[...el.querySelectorAll('.sp')].filter(s=>{const x=+s.getAttribute('transform').match(/-?[\d.]+/)[0];return x>18&&x<W-18});this.A=mode==='dure'?.75:.93;this.lo=0;this.hi=-90;this.niv=[];this.der=0;this.ref=0;this.vu=0;this.ev=0;this.parti=new Set();
 }
 un(c,ms){const l=this.sp.filter(s=>!this.parti.has(s)&&s.classList.length===1);const s=l[Math.floor(Math.random()*l.length)];if(!s)return;s.classList.add(c);if(ms)setTimeout(()=>s.classList.remove(c),ms);else this.parti.add(s)}
 // db : volume du micro, ou null sans micro
 pas(db,t=performance.now()){
  if(db!=null&&db>-95){
   this.lo=Math.min(this.lo+.03,db);this.hi=Math.max(this.hi-.015,db);const p=this.hi-this.lo>10&&db>this.lo+(this.hi-this.lo)*.45;
   if(p){const s=(t-this.der)/1000;if(this.der&&s>.6&&s<2.6){this.un('hoche',1400);this.un('hoche',1400);this.un('hoche',1400);this.A+=.05}this.der=t;this.niv.push(db);if(this.niv.length>50)this.niv.shift();const m=this.niv.reduce((a,b)=>a+b,0)/this.niv.length,e=Math.sqrt(this.niv.reduce((a,b)=>a+(b-m)**2,0)/this.niv.length);this.A+=e>3?.012:-.004}
   else if(this.der&&t-this.der>4000)this.A-=.012;
   this.A=Math.min(1,Math.max(.1,this.A))}
  if(t-this.ref>900){this.ref=t;const N=this.sp.length,d=Math.round((1-this.A)*N*.55),s=Math.round(Math.max(0,this.A-.45)*N*.8);
   this.sp.forEach((x,i)=>{if(this.parti.has(x))return;const r=(i*7+3)%N;x.classList.toggle('dort',r<d);x.classList.toggle('sourit',r>=N-s)})}
  if(t-this.vu>5000){this.vu=t;this.sp.forEach(x=>x.classList.remove('vu'));const l=this.sp.filter(x=>!this.parti.has(x)&&!x.classList.contains('dort'));l[Math.floor(Math.random()*l.length)]?.classList.add('vu')}
  if(this.mode==='dure'&&t>this.ev){if(this.ev){const q=Math.random();if(q<.45)this.un('tel',7000);else if(q<.8)this.un('baille',2600);else if(this.parti.size<3)this.un('part')}this.ev=t+2500+Math.random()*3500}
 }
}
