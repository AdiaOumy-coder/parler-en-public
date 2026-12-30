import {$,esc,jour,plus,pl,joli} from '../outils.js';
import {st,save,seance,serie,actifs,secondes,paroles,prochain,coach} from '../donnees.js';
import {BUTS} from '../data.js';
import {scene,lieu,LIEUX} from '../scene.js';
import {atelier} from '../personnage.js';
const heure=()=>{const h=new Date().getHours();return h>=18||h<4?'Bonsoir':'Bonjour'};
const photo=`<img src="photos/oratrice.webp" width="750" height="900" alt="Une personne souriante, micro à la main">`;
export const titre='Accueil';
export function vue(el,aller){
 if(!st.intro)return bienvenue(el,aller);
 const n=paroles().length,L=lieu(n),Q=LIEUX[L+1],k=jour(),e=seance(),fait=e.filter(x=>x.ok).length,suite=e.find(x=>!x.ok),set=actifs(),s=serie(set),min=Math.floor(secondes(k)/60),d=prochain(),c=coach();
 const lundi=plus(k,-((new Date().getDay()+6)%7));
 el.innerHTML=`<section class="hero" style="--lieu:${LIEUX[L].c}"><div class="say"><h1 tabindex="-1">${heure()}${st.nom?' '+esc(st.nom):''}</h1>
 <p>${n?`Vous jouez ${L===5?'sur':'dans'} <b>${LIEUX[L].n.toLowerCase()}</b>.${Q?` Encore ${pl(Q.s-n,'prise')} de parole et ce sera <b>${Q.n.toLowerCase()}</b>.`:' Plus haut, il n’y a que les étoiles.'}`:'La salle est encore vide. Chaque prise de parole gardée amène une personne.'}</p>
 <a class="btn main grand" href="#${suite?suite.h:'entrainement'}">${suite?fait?'Continuer la séance':'Commencer la séance':'Encore un tour de piste'}</a></div>${scene(n,st.perso)}</section>
 <section class="band"><div class="in"><h2>${suite?'La séance du jour':'Séance terminée, bravo'}</h2><div class="tickets">${e.map(x=>`<a href="#${x.h}" class="ticket${x.ok?' ok':x===suite?' la':''}"><span><small>${x.g}</small><b>${esc(x.n)}</b></span><i>${x.ok?'Fait':x.m+' min'}</i></a>`).join('')}</div>
 <a class="banniere" href="#ex-impro"><div class="cadre">${photo}</div><div><b>À vous le micro</b><p>Un sujet au hasard, une minute, et la salle vous écoute.</p><span class="btn main">Improviser</span></div></a>
 <div class="two bloc"><div><h2>Votre semaine</h2><div class="sem">${[0,1,2,3,4,5,6].map(i=>{const j=plus(lundi,i);return`<div class="${set.has(j)?'on':''}${j===k?' auj':''}"><i></i>${joli(j+'T12:00',{weekday:'short'}).replace('.','')}${set.has(j)?'<span class="vh"> : fait</span>':''}</div>`}).join('')}</div>
 <p>${s?`<b>${pl(s,'jour')} de suite.</b> `:''}Aujourd’hui : ${min} min sur ${st.goal}.</p><div class="bar"><div style="width:${Math.min(100,secondes(k)/60/st.goal*100)}%"></div></div></div>
 <div>${c?`<a class="conseil" href="#${c.h}"><small>Le conseil du metteur en scène</small><b>${c.t}</b><p>${c.p}</p><span>Y travailler</span></a>`:''}
 ${d?`<a class="billet jaune" href="#discours-${d.id}"><i><b>${d.j?'J-'+d.j:'Jour J'}</b></i><span><b>${esc(d.sujet)||'Votre discours'}</b><small>${joli(d.date+'T12:00',{weekday:'long',day:'numeric',month:'long'})}</small></span></a>`:`<a class="billet" href="#discours"><i><b>?</b></i><span><b>Un discours à venir</b><small>Ajoutez sa date, on le prépare ensemble.</small></span></a>`}</div></div>
 <a class="lien" href="#reglages">Personnage, rappel quotidien et réglages</a></div></section>`;
}
function bienvenue(el,aller){
 el.innerHTML=`<section class="hero avec-photo" style="--lieu:${LIEUX[2].c}"><div class="say"><h1 tabindex="-1">Apprenez à parler en public</h1><p>Quelques minutes par jour, à voix haute. Au début la salle est vide. À vous de la remplir.</p><a class="btn main grand" href="#intro" id="vers">Commencer</a></div><div class="arche">${photo}</div></section>
 <section class="band"><form class="in etroit" id="intro"><h2>Faisons connaissance</h2><label>Votre prénom (facultatif)<input id="nom" autocomplete="given-name" maxlength="40"></label>
 <h3>Qui monte sur scène ?</h3><div id="perso"></div>
 <fieldset><legend>Que préparez-vous ?</legend><div class="choix">${Object.entries(BUTS).map(([k,b])=>`<label><input type="radio" name="but" value="${k}" ${k===st.but?'checked':''}><span>${b[0]}</span></label>`).join('')}</div></fieldset>
 <fieldset class="seg"><legend>Temps par jour</legend>${[5,10,15].map(m=>`<label><input type="radio" name="goal" value="${m}" ${m===st.goal?'checked':''}><span>${m} min</span></label>`).join('')}</fieldset>
 <button class="main grand">Entrer en scène</button></form></section>`;
 atelier($('#perso',el));
 $('#vers',el).onclick=e=>{e.preventDefault();$('#intro',el).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('#nom',el).focus({preventScroll:true})};
 $('#intro',el).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);st.nom=$('#nom',el).value.trim();st.but=f.get('but');st.goal=+f.get('goal');st.intro=true;save();scrollTo(0,0);aller()};
}
