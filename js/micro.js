// Micro, caméra et mesure des silences. Rien ne sort de l'appareil.
export class Prise{
 constructor(mode){this.mode=mode;this.ech=[];this.err=''}
 async ouvrir(){
  if(this.mode==='off')return;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){this.err='Ce navigateur ne permet pas d’enregistrer. L’exercice continue sans.';return}
  const AC=window.AudioContext||window.webkitAudioContext;try{this.ctx=new AC();this.ctx.resume()}catch(e){}
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true,video:this.mode==='video'&&{facingMode:'user',width:{ideal:640},height:{ideal:480}}});
   if(this.ferme)return s.getTracks().forEach(t=>t.stop());this.flux=s}
  catch(e){this.err=e.name==='NotAllowedError'?'Accès refusé. Autorisez le micro dans les réglages du navigateur. L’exercice continue sans.':'Aucun micro ou caméra disponible. L’exercice continue sans.';return this.fermer()}
  try{this.an=this.ctx.createAnalyser();this.an.fftSize=2048;this.src=this.ctx.createMediaStreamSource(this.flux);this.src.connect(this.an);this.buf=new Float32Array(2048)}catch(e){this.an=null}
 }
 niveau(){if(!this.an)return -100;this.an.getFloatTimeDomainData(this.buf);let s=0;for(const v of this.buf)s+=v*v;return Math.max(-100,10*Math.log10(s/this.buf.length+1e-10))}
 demarrer(){
  if(!this.flux)return;const b=[];
  // Pas de format imposé : chaque navigateur choisit celui qu'il sait aussi relire.
  try{const m=this.rec=new MediaRecorder(this.flux,{audioBitsPerSecond:64000,videoBitsPerSecond:900000});
   this.fin=new Promise(ok=>m.onstop=()=>ok(b.length?new Blob(b,{type:m.mimeType||b[0].type}):null));
   m.ondataavailable=e=>e.data.size&&b.push(e.data);m.start(1000)}catch(e){this.rec=null;this.err='L’enregistrement n’a pas pu démarrer.';return}
  const t0=performance.now();this.tic=setInterval(()=>{const d=this.niveau();this.ech.push([(performance.now()-t0)/1000,d,d>-55?hauteur(this.buf,this.ctx?.sampleRate||48000):0])},50);
 }
 async arreter(){clearInterval(this.tic);let b=null;if(this.rec){if(this.rec.state!=='inactive')this.rec.stop();b=await this.fin}const an=this.an?analyser(this.ech):null,muet=this.muet();this.fermer();return{blob:b,an,muet}}
 // Vrai si le micro est ouvert mais ne capte rien.
 muet(){return !!this.an&&this.ech.length>20&&this.ech.every(x=>x[1]<-65)}
 fermer(){this.ferme=true;clearInterval(this.tic);if(this.rec?.state==='recording')this.rec.stop();this.flux?.getTracks().forEach(t=>t.stop());this.flux=null;this.ctx?.close().catch(()=>{});this.ctx=null}
}
// Hauteur de la voix en hertz (autocorrélation), 0 si le son n'est pas une voyelle.
export function hauteur(buf,sr){
 const D=Math.max(1,Math.round(sr/12000)),n=Math.floor(buf.length/D),x=new Float32Array(n),f=sr/D;for(let i=0;i<n;i++){let s=0;for(let k=0;k<D;k++)s+=buf[i*D+k];x[i]=s/D}
 const a=Math.floor(f/400),z=Math.min(Math.ceil(f/75),n>>1),R=[];let best=0;
 for(let l=a;l<=z;l++){let c=0,p=0,q=0;for(let i=0;i<n-l;i++){c+=x[i]*x[i+l];p+=x[i]*x[i];q+=x[i+l]*x[i+l]}R[l]=c/Math.sqrt(p*q+1e-12);best=Math.max(best,R[l])}
 if(best<.75)return 0;
 for(let l=a+1;l<z;l++)if(R[l]>best*.93&&R[l]>=R[l-1]&&R[l]>=R[l+1]){const d=R[l-1]-2*R[l]+R[l+1];return f/(l+(d?.5*(R[l-1]-R[l+1])/d:0))}
 return 0;
}
// Intonation : étendue en demi-tons (sans les 10 % extrêmes de chaque côté) et courbe.
function melodie(ech){
 const v=ech.filter(x=>x[2]>0);if(v.length<60)return{ton:null,h:[]};
 const med=v.map(x=>x[2]).sort((a,b)=>a-b)[v.length>>1],st=ech.map(x=>x[2]>0?12*Math.log2(x[2]/med):null).map(s=>s!=null&&Math.abs(s)<11?s:null),o=st.filter(s=>s!=null).sort((a,b)=>a-b),q=p=>o[Math.floor(p*(o.length-1))];
 const N=48,h=[...Array(N)].map((_,i)=>{const p=st.slice(Math.floor(i*st.length/N),Math.floor((i+1)*st.length/N)).filter(s=>s!=null).sort((a,b)=>a-b);return p.length?Math.round(p[p.length>>1]*10)/10:null});
 return{ton:Math.round((q(.9)-q(.1))*10)/10,h};
}
export const avisTon=t=>t<4?'Voix assez plate : montez sur les mots importants, descendez en fin de phrase.':t<8?'Voix bien modulée.':'Voix très vivante.';
export const courbe=an=>an?.ton==null?'':`<h3>Votre intonation</h3><svg class="courbe" viewBox="0 0 480 110" preserveAspectRatio="none" role="img" aria-label="Courbe de la hauteur de votre voix"><path class="axe0" d="M0 55H480"/>${an.h.map((v,i)=>v==null?'':`<rect x="${i*10+1.5}" y="${Math.min(98,Math.max(4,50-v*5))}" width="7" height="9" rx="3"/>`).join('')}</svg><p><b>${String(an.ton).replace('.',',')} demi-tons d’écart.</b> ${avisTon(an.ton)}</p>`;
// ech : [[secondes, décibels, hertz], …]. Rend null si la mesure n'est pas fiable.
export function analyser(ech){
 if(ech.length<60)return null;const T=ech.at(-1)[0]-ech[0][0];if(T<5)return null;
 const o=ech.map(x=>x[1]).sort((a,b)=>a-b),q=p=>o[Math.floor(p*(o.length-1))],bas=q(.08),haut=q(.95);
 if(haut-bas<12||haut<-60)return null;
 const seuil=bas+(haut-bas)*.45,voix=ech.filter(x=>x[1]>seuil),a=voix[0][0],z=voix.at(-1)[0];
 let der=a,n=0,max=0,sil=0;
 for(const [t] of voix){const d=t-der;if(d>=.6){n++;sil+=d;max=Math.max(max,d)}der=t}
 const N=48,w=Array(N).fill(0);for(const [t,d] of ech){const i=Math.min(N-1,Math.floor((t-ech[0][0])/T*N));w[i]=Math.max(w[i],Math.min(1,Math.max(0,(d-bas)/(haut-bas))))}
 return{sp:Math.round((z-a-sil)/Math.max(z-a,.1)*100),n,max:Math.round(max*10)/10,w:w.map(v=>Math.round(v*100)/100),...melodie(ech)};
}
export function conseil(an,s){
 if(!an)return'Mesure impossible : prise trop courte, ou pièce trop bruyante.';
 if(s<20)return'Parlez au moins vingt secondes pour obtenir un conseil fiable.';
 const r=an.n/(s/60);
 if(an.max>=5)return`Un silence a duré ${String(an.max).replace('.',',')} secondes. S’il était voulu, bravo. Sinon, prévoyez une phrase de secours.`;
 if(r<4)return'Peu de pauses. Essayez d’en placer une avant chaque idée importante.';
 if(r>16)return'Beaucoup de pauses. Terminez chaque phrase avant de respirer.';
 return'Des pauses régulières : le public a le temps de vous suivre.';
}
const temps=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// Lecteur : corrige la durée inconnue des fichiers WebM. L'audio s'écoute sur sa propre onde ; an et s sont facultatifs.
export function lecteur(blob,an,s=0){
 const v=document.createElement(blob.type.startsWith('video')?'video':'audio');v.controls=true;v.playsInline=true;v.preload='metadata';
 v.addEventListener('loadedmetadata',()=>{if(v.duration===Infinity){v.addEventListener('timeupdate',()=>v.currentTime=0,{once:true});v.currentTime=1e7}},{once:true});
 v.src=URL.createObjectURL(blob);if(v.tagName==='VIDEO')return v;
 v.controls=false;const d=document.createElement('div'),w=an?.w||Array(48).fill(.12);d.className='lecteur';
 d.innerHTML=`<button type="button" class="jouer" aria-label="Écouter"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="l" d="M8 5v14l11-7z"/><path class="p" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button><div class="piste"><div class="onde" aria-hidden="true">${w.map(x=>`<i style="height:${Math.max(6,x*100)}%"></i>`).join('')}</div><input type="range" min="0" max="1000" value="0" aria-label="Position dans l’enregistrement"></div><span class="duree"></span>`;
 d.append(v);const [b,r,t]=['.jouer','input','.duree'].map(q=>d.querySelector(q)),B=[...d.querySelectorAll('.onde i')];let suivi=0,ici=false;
 const D=()=>isFinite(v.duration)&&v.duration>0?v.duration:s,maj=()=>{const p=D()&&ici?Math.min(1,v.currentTime/D()):0;B.forEach((x,i)=>x.classList.toggle('lu',i/B.length<p));r.value=p*1000;t.textContent=temps(ici?v.currentTime:D());r.setAttribute('aria-valuetext',temps(ici?v.currentTime:0)+' sur '+temps(D()))};
 const boucle=()=>{maj();if(!v.paused)suivi=requestAnimationFrame(boucle)};
 b.onclick=()=>{if(!v.paused)return v.pause();document.querySelectorAll('audio').forEach(a=>a!==v&&a.pause());ici=true;v.play().catch(()=>{t.textContent='Illisible'})};
 v.onplay=()=>{d.classList.add('joue');b.setAttribute('aria-label','Pause');boucle()};v.onpause=()=>{cancelAnimationFrame(suivi);d.classList.remove('joue');b.setAttribute('aria-label','Écouter');maj()};
 v.onended=()=>{ici=false;v.currentTime=0;maj()};v.ondurationchange=maj;
 r.oninput=()=>{if(!D())return;const x=r.value/1000*D();ici=true;v.currentTime=x;maj()};maj();return d;
}
// Silhouette miniature d'un enregistrement, pour les listes.
export const mini=an=>{const w=an?.w,n=14;return`<svg class="mini" viewBox="0 0 ${n*5-2} 36" aria-hidden="true">${[...Array(n)].map((_,i)=>{const h=w?Math.max(3,w[Math.floor((i+.5)*w.length/n)]*34):3;return`<rect x="${i*5}" y="${(18-h/2).toFixed(1)}" width="3" height="${h.toFixed(1)}" rx="1.5"/>`}).join('')}</svg>`};
export const onde=an=>an?`<div class="onde" role="img" aria-label="Volume de votre voix au fil du temps">${an.w.map(v=>`<i style="height:${Math.max(4,v*100)}%"></i>`).join('')}</div>`:'';
export const chiffres=(an,s)=>`<div class="figs"><div><b class="fig">${s>=60?Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'):Math.round(s)+' s'}</b>de parole</div>${an?`<div><b class="fig">${an.n}</b>pause${an.n>1?'s':''} nette${an.n>1?'s':''}</div><div><b class="fig">${String(an.max).replace('.',',')} s</b>la plus longue</div>`:''}</div>`;
