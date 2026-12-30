// Le public vu depuis la scène, en silhouettes. Il réagit au volume et aux silences : un repère, pas un jugement.
const h=n=>Math.floor(Math.random()*n);
// Têtes et coiffures, dessinées d'un seul trait pour rester de vraies silhouettes.
const T=['M-25 2C-27-24-16-38 0-38S27-24 25 2C24 20 12 34 0 34S-24 20-25 2Z','M-27 0C-31-30-18-43 0-43S31-30 27 0C26 20 12 34 0 34S-26 20-27 0Z','M-29 4C-33-32-18-42 0-42S33-32 29 4C30 26 33 40 36 50H-36C-33 40-30 26-29 4Z','M-31 4C-35-34-18-44 0-44S35-34 31 4C32 26 40 42 48 54H-48C-40 42-32 26-31 4Z','M-25 2C-27-22-18-35-9-38C-14-54 14-54 9-38C18-35 27-22 25 2C24 20 12 34 0 34S-24 20-25 2Z','M-36-8C-38-36-20-50 0-50S38-36 36-8C35 6 28 12 25 14C20 28 10 34 0 34S-20 28-25 14C-28 12-35 6-36-8Z'];
const gens=(x,y,k)=>`<g class="sp" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})"><g class="tout"><path class="c" d="M-62 300V130C-62 74-50 58-24 52C-13 49-11 44-11 28H11C11 44 13 49 24 52C50 58 62 74 62 130V300Z"/><g class="tt"><path class="c" d="${T[h(6)]}"/></g><rect class="tl" x="-11" y="74" width="22" height="34" rx="3"/></g></g>`;
export class Salle{
 constructor(el,mode){
  this.mode=mode;
  const r=el.getBoundingClientRect(),H=420,W=Math.max(280,Math.min(1100,H*r.width/Math.max(r.height,1))),R=[[92,.5],[168,.68],[258,.92],[368,1.24]];
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Votre public vous regarde">${R.map(([y,k],i)=>{const n=Math.max(3,Math.round(W/(128*k))),s=W/n;let a='';for(let j=0;j<n+(i%2);j++)a+=gens((j+(i%2?0:.5))*s+h(9)-4,y+h(11)-5,k*(.95+Math.random()*.1));return`<g class="rang r${i}">${a}</g>`}).join('')}</svg>`;
  this.sp=[...el.querySelectorAll('.sp')].filter(s=>{const x=+s.getAttribute('transform').match(/-?[\d.]+/)[0];return x>18&&x<W-18});this.A=mode==='dure'?.75:.93;this.lo=0;this.hi=-90;this.niv=[];this.der=0;this.ref=0;this.vu=0;this.ev=0;this.parti=new Set();
 }
 un(c,ms){const l=this.sp.filter(s=>!this.parti.has(s)&&s.classList.length===1);const s=l[h(l.length)];if(!s)return;s.classList.add(c);if(ms)setTimeout(()=>s.classList.remove(c),ms);else this.parti.add(s)}
 // db : volume du micro, ou null sans micro
 pas(db,t=performance.now()){
  if(db!=null&&db>-95){
   this.lo=Math.min(this.lo+.03,db);this.hi=Math.max(this.hi-.015,db);const p=this.hi-this.lo>10&&db>this.lo+(this.hi-this.lo)*.45;
   if(p){const s=(t-this.der)/1000;if(this.der&&s>.6&&s<2.6){for(let i=0;i<3;i++)this.un('hoche',1400);this.A+=.05}this.der=t;this.niv.push(db);if(this.niv.length>50)this.niv.shift();const m=this.niv.reduce((a,b)=>a+b,0)/this.niv.length,e=Math.sqrt(this.niv.reduce((a,b)=>a+(b-m)**2,0)/this.niv.length);this.A+=e>3?.012:-.004}
   else if(this.der&&t-this.der>4000)this.A-=.012;
   this.A=Math.min(1,Math.max(.1,this.A))}
  if(t-this.ref>900){this.ref=t;const N=this.sp.length,d=Math.round((1-this.A)*N*.55),s=Math.round(Math.max(0,this.A-.45)*N*.8);
   this.sp.forEach((x,i)=>{if(this.parti.has(x))return;const r=(i*7+3)%N;x.classList.toggle('baisse',r<d);x.classList.toggle('suit',r>=N-s)})}
  if(t-this.vu>5000){this.vu=t;this.sp.forEach(x=>x.classList.remove('vu'));const l=this.sp.filter(x=>!this.parti.has(x)&&!x.classList.contains('baisse'));l[h(l.length)]?.classList.add('vu')}
  if(this.mode==='dure'&&t>this.ev){if(this.ev){const q=Math.random();if(q<.45)this.un('tel',7000);else if(q<.8)this.un('ailleurs',4000);else if(this.parti.size<3)this.un('part')}this.ev=t+2500+Math.random()*3500}
 }
}
