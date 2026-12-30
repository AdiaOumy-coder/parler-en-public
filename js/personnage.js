// Choix du personnage : peau, coiffure, costume.
import {st,save} from './donnees.js';
import {PEAUX,HABITS,COIFFES,portrait} from './scene.js';
import {$} from './outils.js';
const TEINTS=['Très claire','Claire','Mate','Foncée','Très foncée'],TISSUS=['Jaune','Blanc','Bleu','Vert','Corail'];
export function atelier(el){
 const pion=(k,i,c,n)=>`<label class="pion"><input type="radio" name="p-${k}" id="p-${k}-${i}" value="${i}" ${st.perso[k]===i?'checked':''} aria-label="${n}"><span style="background:${c}"></span></label>`;
 el.innerHTML=`<div class="perso"><div id="portrait">${portrait(st.perso)}</div><div><fieldset><legend>Peau</legend><div class="pions">${PEAUX.map((c,i)=>pion('p',i,c,TEINTS[i])).join('')}</div></fieldset><fieldset><legend>Costume</legend><div class="pions">${HABITS.map((c,i)=>pion('c',i,c,TISSUS[i])).join('')}</div></fieldset></div>
 <fieldset class="toute"><legend>Coiffure</legend><div class="choix serre">${COIFFES.map((n,i)=>`<label><input type="radio" name="p-h" value="${i}" id="p-h-${i}" ${st.perso.h===i?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset></div>`;
 el.addEventListener('change',e=>{const k=e.target.name?.slice(2);if(!/^p-[pch]$/.test(e.target.name))return;st.perso[k]=+e.target.value;save();$('#portrait',el).innerHTML=portrait(st.perso)});
}
