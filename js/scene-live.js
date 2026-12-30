// Le moteur commun : préparation, parole, bilan.
import {$,esc,mmss,eveil,toast,taire} from './outils.js';
import {CRIT} from './data.js';
import {st,save,ajouter,paroles} from './donnees.js';
import {Prise,conseil,lecteur,onde,chiffres,courbe} from './micro.js';
import {Salle} from './salle.js';
import {forme} from './formes.js';
import {amorcer,applaudir} from './sons.js';

// o : {ex,titre,prep,phases:[{n,x,s}],manuel,crit}. manuel : on change de partie soi-même, sans coupure à la fin.
// jeu : ni enregistrement ni bilan, on rend la main avec la durée.
// Rend une fonction qui arrête tout (retour en arrière, changement d'écran).
let vuAide=false;
export function monter(el,o,fini){
 let mort=false,ph='attente',i=0,t0=0,ti=0,tic,reel=[],prise=new Prise(o.jeu?'off':st.rec),salle;if(st.son)amorcer();
 const total=o.phases.reduce((a,p)=>a+p.s,0);
 document.body.classList.add('live');
 el.innerHTML=`<div class="plateau${o.manuel?' manuel':''}">
 <div class="haut"><p class="sujet">${esc(o.titre)}</p><div class="tempo"><p id="etape" aria-live="polite">Un instant…</p><div id="horloge" role="timer"></div></div><p id="consigne"></p>${forme(o.ex||'soiree',52)}</div>
 <div class="salle" id="salle"></div><video id="retour" muted playsinline hidden></video>
 <div class="bas"><div class="niv" id="niv" aria-hidden="true" hidden>${'<i></i>'.repeat(44)}</div><p id="info" role="status"></p>
 ${o.phases.length>1?`<div class="fil">${o.phases.map(p=>`<i style="flex:${p.s}"><b></b></i>`).join('')}</div>`:''}
 <div class="row"><button class="main" id="suite" type="button" hidden></button><button id="fin" type="button">Annuler</button></div></div></div>`;
 const E=k=>$('#'+k,el),set=(k,v)=>{if(E(k).textContent!==v)E(k).textContent=v},vib=n=>navigator.vibrate?.(n);
 const traits=[...E('niv').children],hist=traits.map(()=>.05);
 const fermer=()=>{mort=true;salle=null;taire();clearInterval(tic);prise.fermer();eveil(false);document.body.classList.remove('live')};
 const phase=()=>{const p=o.phases[i];ti=Date.now();set('etape',p.n);set('consigne',p.x||'');
  E('suite').hidden=!o.manuel;if(o.manuel)E('suite').textContent=i<o.phases.length-1?'Partie suivante':'Terminer';vib(120)};
 const parler=()=>{ph='parole';el.firstChild.classList.add('ouvert');if(st.salle!=='vide'){salle=new Salle(E('salle'),st.salle);if(!vuAide){vuAide=true;toast('Parlez à la personne éclairée.')}}t0=Date.now();i=0;prise.demarrer();set('info',prise.err||(prise.flux?'Enregistrement en cours':''));E('niv').hidden=!prise.an;E('fin').textContent=o.manuel?'Arrêter':'J’ai fini';phase()};
 const compte=()=>{const s=(Date.now()-t0)/1000;if(prise.an){hist.push(Math.min(1,Math.max(.05,(prise.niveau()+58)/46)));hist.shift();traits.forEach((x,i)=>x.style.transform=`scaleY(${hist[i].toFixed(2)})`)}
  if(ph==='prep'){const r=Math.ceil(o.prep-s);if(r<=0)return parler();return set('horloge',mmss(r))}
  const p=o.phases[i],sp=(Date.now()-ti)/1000,r=Math.ceil(p.s-sp);
  if(o.manuel){set('horloge',(r<0?'+':'')+mmss(Math.abs(r)));el.firstChild.classList.toggle('tard',r<0);set('info',`${mmss(s)} sur ${mmss(total)}${prise.flux?', enregistrement en cours':''}`)}
  else{if(r<=0){reel.push(p.s);if(++i>=o.phases.length)return bilan(total);return phase()}
   set('horloge',mmss(r));if(o.phases.length===1&&r<=15){set('etape','Concluez');set('consigne','Redites votre idée, puis taisez-vous.')}}
  el.querySelectorAll('.fil b').forEach((b,j)=>b.style.width=(j<i?100:j>i?0:Math.min(100,sp/p.s*100))+'%');
  if(prise.muet())set('info','Aucun son capté : vérifiez votre micro.');
  salle?.pas(prise.an?prise.niveau():null);};
 async function bilan(s){
  clearInterval(tic);taire();ph='bilan';vib([120,80,120]);eveil(false);
  if(o.jeu){mort=true;document.body.classList.remove('live');if(st.son)applaudir(.8);return fini(s)}
  const parts=o.manuel?o.phases.slice(0,reel.length).map((p,j)=>({n:p.n,s:reel[j],v:Math.round(p.s)})):[];
  const {blob,an,muet}=await prise.arreter();if(mort)return;document.body.classList.remove('live');if(st.son&&s>=10)applaudir(Math.min(1,.3+paroles().length/40));
  let euh=0;const crit=o.crit;
  el.innerHTML=`<header class="tete-page"><div class="in"><h1 tabindex="-1">Votre prise de parole</h1><p class="lead">${esc(o.titre)}</p></div></header><section class="feuille"><div class="two"><div><div id="lec"></div>${blob?.type.startsWith('video')?onde(an):''}${chiffres(an,s)}
  ${blob&&muet?'<p class="alerte">Aucun son capté. Vérifiez que le micro n’est pas coupé ou utilisé par une autre application, puis lancez « Tester le micro ».</p>':blob?'<p><b>Enregistrement réussi.</b> Touchez lecture pour vous écouter.</p>':''}${blob?`<p>${conseil(an,s)}</p>${courbe(an)}<p class="small">Mesures estimées à partir du son de votre voix.</p><div class="compteur"><span>« Euh » entendus à la réécoute</span><button id="moins" type="button" aria-label="Un euh de moins">−</button><output id="euh">0</output><button id="plus" type="button" aria-label="Un euh de plus">+</button></div>`:`<p class="small">${esc(prise.err)||'Activez l’audio ou la vidéo au prochain essai pour vous réécouter et mesurer vos pauses.'}</p>`}
  ${ecarts(parts)}</div>
  <div><h2>Qu’avez-vous réussi ?</h2>${crit.map(c=>`<label class="tick"><input type="checkbox" id="c-${c}">${CRIT[c]}</label>`).join('')}
  <label style="margin-top:18px">À retenir pour la prochaine fois<textarea id="note" rows="3"></textarea></label>
  <div class="row"><button class="main" id="garder" type="button">Garder cet essai</button><button id="jeter" type="button">Ne pas garder</button></div></div></div></section>`;
  if(blob)E('lec').append(lecteur(blob,an,s));$('h1',el).focus();scrollTo(0,0);
  const bouge=n=>{euh=Math.max(0,euh+n);E('euh').textContent=euh};if(blob){E('plus').onclick=()=>bouge(1);E('moins').onclick=()=>bouge(-1)}
  E('jeter').onclick=()=>{mort=true;fini(false)};
  E('garder').onclick=async()=>{E('garder').disabled=E('jeter').disabled=true;const ok=crit.filter(c=>E('c-'+c).checked);
   const bon=await ajouter({ex:o.ex,t:o.titre,s:Math.round(s),n:ok.length,of:crit.length,ok,crit,euh:blob&&euh?euh:null,note:E('note').value.trim(),an,parts},blob);
   toast(bon?'Essai gardé.':'Essai noté, mais l’espace de stockage est plein ou bloqué.');mort=true;fini(true)};
 }
 const passer=()=>{reel.push(Math.round((Date.now()-ti)/1000));if(++i>=o.phases.length)return bilan((Date.now()-t0)/1000);el.firstChild.classList.remove('tard');phase()};
 E('suite').onclick=()=>{if(ph==='prep')parler();else if(ph==='parole')passer()};
 E('fin').onclick=()=>{if(ph!=='parole'){fermer();return fini(false)}if(o.manuel)reel.push(Math.round((Date.now()-ti)/1000));bilan((Date.now()-t0)/1000)};
 (async()=>{await prise.ouvrir();if(mort)return prise.fermer();eveil(true);
  if(prise.flux&&st.rec==='video'){const v=E('retour');v.srcObject=prise.flux;v.hidden=false;v.play().catch(()=>{})}
  ph='prep';t0=Date.now();set('etape','Préparez');set('consigne',o.how||'');set('info',prise.err||(prise.flux?'Micro prêt : dites un mot, l’onde doit bouger.':''));E('niv').hidden=!prise.an;
  E('suite').hidden=false;E('suite').textContent='Je suis prêt';tic=setInterval(compte,100);compte();E('suite').focus()})();
 return fermer;
}
export const ecarts=parts=>parts.length?`<h3>Temps par partie</h3><div class="ecarts">${parts.map(p=>{const m=Math.max(p.s,p.v,1);return`<div><span>${esc(p.n)}</span><i><b style="width:${p.s/m*100}%"></b><em style="left:${p.v/m*100}%"></em></i><span>${mmss(p.s)}<small> / ${mmss(p.v)}</small></span></div>`}).join('')}</div><p class="small">Le trait marque la durée prévue.</p>`:'';
export const choixRec=()=>`<fieldset class="seg"><legend>Public à l’écran</legend>${[['douce','Attentif'],['dure','Distrait'],['vide','Aucun']].map(([v,n])=>`<label><input type="radio" name="salle" value="${v}" id="salle-${v}" ${st.salle===v?'checked':''}><span>${n}</span></label>`).join('')}</fieldset><fieldset class="seg"><legend>Enregistrer</legend>${[['off','Rien'],['audio','Audio'],['video','Vidéo']].map(([v,n])=>`<label><input type="radio" name="rec" value="${v}" id="rec-${v}" ${st.rec===v?'checked':''}><span>${n}</span></label>`).join('')}</fieldset><div class="row" style="margin-bottom:18px"><button type="button" id="test">Tester le micro</button><span class="small" id="res" role="status">Les enregistrements restent sur cet appareil.</span></div><div id="ecoute"></div>`;
// Quatre secondes d'essai, relues aussitôt.
export function testMicro(el){
 let p;const b=$('#test',el),r=$('#res',el);
 b.onclick=async()=>{b.disabled=true;$('#ecoute',el).textContent='';p=new Prise('audio');r.textContent='Autorisez le micro si on vous le demande.';await p.ouvrir();
  if(!p.flux){r.textContent=p.err;b.disabled=false;return}
  p.demarrer();for(let i=4;i&&!p.ferme;i--){r.textContent=`Parlez… ${i}`;await new Promise(o=>setTimeout(o,1000))}
  if(p.ferme)return;const {blob,muet}=await p.arreter();b.disabled=false;
  if(!blob||muet)return r.textContent='Aucun son capté. Vérifiez le micro du téléphone et les autorisations.';
  r.textContent='Le micro fonctionne. Réécoutez-vous.';const l=lecteur(blob);$('#ecoute',el).append(l);l.style.marginBottom='18px'};
 return()=>p?.fermer();
}

// Choix communs : enregistrés dès qu'on y touche.
export const retenir=t=>{if(t.name==='rec')st.rec=t.value;else if(t.name==='salle')st.salle=t.value;save()};
