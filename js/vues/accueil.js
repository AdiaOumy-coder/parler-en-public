import {$,esc,jour,plus,pl,joli} from '../outils.js';
import {st,save,seance,serie,actifs,secondes,paroles,prochain} from '../donnees.js';
import {BUTS} from '../data.js';
import {scene,PLACES} from '../scene.js';
const heure=()=>{const h=new Date().getHours();return h>=18||h<4?'Bonsoir':'Bonjour'};
export const titre='Accueil';
export function vue(el,aller){
 if(!st.intro)return bienvenue(el,aller);
 const n=paroles().length,k=jour(),e=seance(),fait=e.filter(x=>x.ok).length,suite=e.find(x=>!x.ok),set=actifs(),s=serie(set),min=Math.floor(secondes(k)/60),d=prochain();
 const lundi=plus(k,-((new Date().getDay()+6)%7));
 el.innerHTML=`<section class="hero"><div class="say"><h1 tabindex="-1">${heure()}${st.nom?' '+esc(st.nom):''}</h1>
 <p>${n?n>=PLACES?`Salle comble : ${pl(n,'prise')} de parole.`:`${pl(n,'personne')} dans votre public. Chaque prise de parole gardée en amène une de plus.`:'La salle est encore vide. Chaque prise de parole gardée amène une personne.'}</p>
 ${suite?`<a class="btn main" href="#${suite.h}">${fait?'Continuer la séance':'Commencer la séance'}</a>`:`<a class="btn main" href="#entrainement">Encore un exercice</a>`}</div>${scene(n)}</section>
 <section class="band"><div class="in two"><div><h2>${suite?'La séance du jour':'Séance terminée, bravo'}</h2><div class="liste">${e.map(x=>`<a href="#${x.h}" class="${x.ok?'ok':''}"><span><small>${x.g}, environ ${x.m} min</small><b>${esc(x.n)}</b></span><i>${x.ok?'Fait':'Ouvrir'}</i></a>`).join('')}</div></div>
 <div><h2>Votre semaine</h2><div class="sem">${[0,1,2,3,4,5,6].map(i=>{const j=plus(lundi,i);return`<div class="${set.has(j)?'on':''}${j===k?' auj':''}"><i></i>${joli(j+'T12:00',{weekday:'short'}).replace('.','')}</div>`}).join('')}</div>
 <p>${s?`<b>${pl(s,'jour')} de suite.</b> `:''}Aujourd’hui : ${min} min d’exercice sur ${st.goal}.</p><div class="bar"><div style="width:${Math.min(100,secondes(k)/60/st.goal*100)}%"></div></div>
 ${d?`<a class="rdv" href="#discours-${d.id}"><b class="fig">${d.j?'J-'+d.j:'Jour J'}</b><span>${esc(d.sujet)||'Votre discours'}<small>${joli(d.date+'T12:00',{weekday:'long',day:'numeric',month:'long'})}</small></span></a>`:`<p><a href="#discours">Un discours à venir ? Ajoutez sa date</a> et l’application vous préparera.</p>`}<p style="margin-top:20px"><a href="#reglages">Réglages, rappel quotidien et installation</a></p></div></div></section>`;
}
function bienvenue(el,aller){
 el.innerHTML=`<section class="hero"><div class="say"><h1 tabindex="-1">Apprenez à parler en public</h1><p>Quelques minutes par jour, seul, à voix haute. Au début la salle est vide. À vous de la remplir.</p></div>${scene(0)}</section>
 <section class="band"><form class="in etroit" id="intro"><h2>Faisons connaissance</h2><label>Votre prénom (facultatif)<input id="nom" autocomplete="given-name" maxlength="40"></label>
 <fieldset><legend>Que préparez-vous ?</legend><div class="choix">${Object.entries(BUTS).map(([k,b])=>`<label><input type="radio" name="but" value="${k}" ${k===st.but?'checked':''}><span>${b[0]}</span></label>`).join('')}</div></fieldset>
 <fieldset class="seg"><legend>Temps par jour</legend>${[5,10,15].map(m=>`<label><input type="radio" name="goal" value="${m}" ${m===st.goal?'checked':''}><span>${m} min</span></label>`).join('')}</fieldset>
 <button class="main">Entrer en scène</button></form></section>`;
 $("#intro",el).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);st.nom=$('#nom',el).value.trim();st.but=f.get('but');st.goal=+f.get('goal');st.intro=true;save();scrollTo(0,0);aller()};
}
