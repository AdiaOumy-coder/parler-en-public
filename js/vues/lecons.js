import {$,jour,pl,toast} from '../outils.js';
import {image,FONDS} from '../images.js';
import {st,save,nomExo} from '../donnees.js';
import {LECONS,TRAC} from '../data.js';
export const titre='Leçons';
export function vue(el){
 const n=st.done.length,T=LECONS.length,s=LECONS.findIndex((_,i)=>!st.done.includes(i)),l=LECONS[s];
 el.innerHTML=`<header class="tete-page" style="--f:#40206e"><div class="in"><h1 tabindex="-1">Le programme</h1><p class="lead">${n?n===T?'Toutes les leçons sont faites. Relisez celles qui vous servent.':`${pl(n,'leçon')} sur ${T}.`:`${T} leçons d’environ cinq minutes, exercice compris.`}</p><div class="crans" aria-hidden="true">${LECONS.map((_,i)=>`<i class="${st.done.includes(i)?'on':''}"></i>`).join('')}</div></div></header>
 <section class="band"><div class="in">${l?`<a class="vedette" href="#lecon-${s}">${image(l.x)}<div><small>${n?'À suivre':'Pour commencer'}</small><b>${l.t}</b><p>${l.i}</p><span class="btn main">Ouvrir la leçon</span></div></a>`:''}
 <div class="liste cols2">${LECONS.map((l,i)=>i===s?'':`<a href="#lecon-${i}" class="${st.done.includes(i)?'ok':''}"><span><b>${l.t}</b><small>${l.i}</small></span><i>${st.done.includes(i)?'Fait':'Lire'}</i></a>`).join('')}</div></div></section>
 <section class="band pink"><div class="in"><h2>Le trac se travaille</h2><p>Il ne disparaît presque jamais tout à fait. On apprend à parler avec.</p><div class="cols">${TRAC.map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}<div><h3>Là, maintenant</h3><p>Une minute de respiration lente avant d’y aller.</p><a class="btn main" href="#ex-souffle">Respirer</a></div></div></div></section>`;
}
// Fait entendre une phrase, plate ou vivante, avec la voix du téléphone.
function dire(t,vif){const s=window.speechSynthesis;if(!s)return toast('Votre navigateur ne sait pas lire à voix haute.');s.cancel();
 const v=s.getVoices().find(v=>/^fr/i.test(v.lang));
 t.split(/(?<=[.?!…)])\s+/).forEach((p,i)=>{const u=new SpeechSynthesisUtterance(p.replace(/[()]/g,'').replace(/^Pause\.$/,' '));u.lang='fr-FR';if(v)u.voice=v;u.rate=vif?.92:1.25;u.pitch=vif?[1.15,.95,1.05][i%3]:.8;u.onerror=e=>{if(!/cancel|interrupt/.test(e.error))toast('Aucune voix française sur cet appareil.')};s.speak(u)})}
export function lecon(el,i,aller){
 i=+i;const l=LECONS[i];if(!l)return void(location.hash='lecons');
 const an=st.ans[i],fait=st.done.includes(i);
 el.innerHTML=`<article><header class="tete-page avec" style="--f:${l.x==='silence'?'#b5122b':FONDS[l.x]==='#ff7a59'?'#8a1f5e':FONDS[l.x]}"><div class="in"><div><a class="retour" href="#lecons">Tout le programme</a><h1 tabindex="-1">${l.t}</h1><p class="lead">${l.i}</p></div>${image(l.x)}</div></header><div class="band"><div class="in">
 <div class="two"><div><ul class="points">${l.k.map(x=>`<li>${x}</li>`).join('')}</ul><div class="swap"><div><b>Évitez</b><q>${l.a}</q><button type="button" data-v="0" aria-label="Écouter la version à éviter">Écouter</button></div><div><b>Essayez</b><q>${l.b}</q><button type="button" data-v="1" aria-label="Écouter la version à essayer">Écouter</button></div></div></div>
 <div><div class="do"><h2>À vous</h2><p>${l.e}</p><a class="btn" href="#ex-${l.x}">S’exercer : ${nomExo(l.x)}</a></div><h2>${l.q}</h2>
 <div class="opts">${l.o.map((x,j)=>`<button type="button" data-o="${j}" class="${an==null?'':j===l.r?'ok':j===an?'no':''}">${x}</button>`).join('')}</div><p aria-live="polite">${an==null?'':(an===l.r?'Exact. ':'Pas tout à fait. ')+l.w}</p>
 <div class="row"><button type="button" class="main" id="fini">${fait?'Marquer à refaire':'J’ai terminé'}</button>${i<LECONS.length-1?`<a class="btn" href="#lecon-${i+1}">Leçon suivante</a>`:''}</div></div></div></div></div></article>`;
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.v)return dire(b.dataset.v==='1'?l.b:l.a,b.dataset.v==='1');
  if(b.dataset.o){st.ans[i]=+b.dataset.o;save();lecon(el,i,aller);$(`[data-o="${b.dataset.o}"]`,el).focus()}
  else{if(fait){st.done=st.done.filter(x=>x!==i);delete st.ans[i];delete st.doneAt[i];save();lecon(el,i,aller);$('#fini',el).focus()}
   else{st.done.push(i);st.doneAt[i]=jour();save();location.hash='accueil'}}};
 return()=>window.speechSynthesis?.cancel();
}
