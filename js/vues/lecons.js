import {$,jour,pl} from '../outils.js';
import {st,save,nomExo} from '../donnees.js';
import {LECONS,TRAC} from '../data.js';
export const titre='Leçons';
export function vue(el){
 const n=st.done.length,T=LECONS.length;
 el.innerHTML=`<section class="band"><div class="in"><h1 tabindex="-1">Leçons</h1><p>${n?n===T?'Toutes les leçons sont faites. Relisez celles qui vous servent.':`${pl(n,'leçon')} sur ${T}.`:`${T} leçons d’environ cinq minutes, exercice compris.`}</p><div class="bar"><div style="width:${n/T*100}%"></div></div>
 <div class="liste cols2">${LECONS.map((l,i)=>`<a href="#lecon-${i}" class="${st.done.includes(i)?'ok':''}"><span><b>${l.t}</b><small>${l.i}</small></span><i>${st.done.includes(i)?'Fait':'Lire'}</i></a>`).join('')}</div></div></section>
 <section class="band pink"><div class="in"><h2>Le trac se travaille</h2><p>Il ne disparaît presque jamais tout à fait. On apprend à parler avec.</p><div class="cols">${TRAC.map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}<div><h3>Là, maintenant</h3><p>Une minute de respiration lente avant d’y aller.</p><a class="btn main" href="#ex-souffle">Respirer</a></div></div></div></section>`;
}
export function lecon(el,i,aller){
 i=+i;const l=LECONS[i];if(!l)return void(location.hash='lecons');
 const an=st.ans[i],fait=st.done.includes(i);
 el.innerHTML=`<article class="band"><div class="in"><a href="#lecons">Toutes les leçons</a><h1 tabindex="-1" style="margin-top:14px">${l.t}</h1><p class="lead">${l.i}</p>
 <div class="two"><div><ul class="points">${l.k.map(x=>`<li>${x}</li>`).join('')}</ul><div class="swap"><div><b>Évitez</b><q>${l.a}</q></div><div><b>Essayez</b><q>${l.b}</q></div></div></div>
 <div><div class="do"><h2>À vous</h2><p>${l.e}</p><a class="btn" href="#ex-${l.x}">S’exercer : ${nomExo(l.x)}</a></div><h2>${l.q}</h2>
 <div class="opts">${l.o.map((x,j)=>`<button type="button" data-o="${j}" class="${an==null?'':j===l.r?'ok':j===an?'no':''}">${x}</button>`).join('')}</div><p aria-live="polite">${an==null?'':(an===l.r?'Exact. ':'Pas tout à fait. ')+l.w}</p>
 <div class="row"><button type="button" class="main" id="fini">${fait?'Marquer à refaire':'J’ai terminé'}</button>${i<LECONS.length-1?`<a class="btn" href="#lecon-${i+1}">Leçon suivante</a>`:''}</div></div></div></div></article>`;
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.o){st.ans[i]=+b.dataset.o;save();lecon(el,i,aller);$(`[data-o="${b.dataset.o}"]`,el).focus()}
  else{if(fait){st.done=st.done.filter(x=>x!==i);delete st.ans[i];delete st.doneAt[i];save();lecon(el,i,aller);$('#fini',el).focus()}
   else{st.done.push(i);st.doneAt[i]=jour();save();location.hash='accueil'}}};
}
