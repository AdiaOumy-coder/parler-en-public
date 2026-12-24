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
  const t0=performance.now();this.tic=setInterval(()=>this.ech.push([(performance.now()-t0)/1000,this.niveau()]),50);
 }
 async arreter(){clearInterval(this.tic);let b=null;if(this.rec){if(this.rec.state!=='inactive')this.rec.stop();b=await this.fin}const an=this.an?analyser(this.ech):null,muet=this.muet();this.fermer();return{blob:b,an,muet}}
 // Vrai si le micro est ouvert mais ne capte rien.
 muet(){return !!this.an&&this.ech.length>20&&this.ech.every(x=>x[1]<-65)}
 fermer(){this.ferme=true;clearInterval(this.tic);if(this.rec?.state==='recording')this.rec.stop();this.flux?.getTracks().forEach(t=>t.stop());this.flux=null;this.ctx?.close().catch(()=>{});this.ctx=null}
}
// ech : [[secondes, décibels], …]. Rend null si la mesure n'est pas fiable.
export function analyser(ech){
 if(ech.length<60)return null;const T=ech.at(-1)[0]-ech[0][0];if(T<5)return null;
 const o=ech.map(x=>x[1]).sort((a,b)=>a-b),q=p=>o[Math.floor(p*(o.length-1))],bas=q(.08),haut=q(.95);
 if(haut-bas<12||haut<-60)return null;
 const seuil=bas+(haut-bas)*.45,voix=ech.filter(x=>x[1]>seuil),a=voix[0][0],z=voix.at(-1)[0];
 let der=a,n=0,max=0,sil=0;
 for(const [t] of voix){const d=t-der;if(d>=.6){n++;sil+=d;max=Math.max(max,d)}der=t}
 const N=48,w=Array(N).fill(0);for(const [t,d] of ech){const i=Math.min(N-1,Math.floor((t-ech[0][0])/T*N));w[i]=Math.max(w[i],Math.min(1,Math.max(0,(d-bas)/(haut-bas))))}
 return{sp:Math.round((z-a-sil)/Math.max(z-a,.1)*100),n,max:Math.round(max*10)/10,w:w.map(v=>Math.round(v*100)/100)};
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
// Lecteur : corrige la durée inconnue des fichiers WebM.
export function lecteur(blob){
 const v=document.createElement(blob.type.startsWith('video')?'video':'audio');v.controls=true;v.playsInline=true;v.preload='metadata';
 v.addEventListener('loadedmetadata',()=>{if(v.duration===Infinity){v.addEventListener('timeupdate',()=>v.currentTime=0,{once:true});v.currentTime=1e7}},{once:true});
 v.src=URL.createObjectURL(blob);return v;
}
export const onde=an=>an?`<div class="onde" role="img" aria-label="Volume de votre voix au fil du temps">${an.w.map(v=>`<i style="height:${Math.max(4,v*100)}%"></i>`).join('')}</div>`:'';
export const chiffres=(an,s)=>`<div class="figs"><div><b class="fig">${s>=60?Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'):Math.round(s)+' s'}</b>de parole</div>${an?`<div><b class="fig">${an.n}</b>pause${an.n>1?'s':''} nette${an.n>1?'s':''}</div><div><b class="fig">${String(an.max).replace('.',',')} s</b>la plus longue</div>`:''}</div>`;
