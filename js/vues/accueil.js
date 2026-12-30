import {$,esc,jour,plus,pl,joli} from '../outils.js';
import {st,save,seance,serie,actifs,secondes,paroles,prochain,coach} from '../donnees.js';
import {BUTS} from '../data.js';
const heure=()=>{const h=new Date().getHours();return h>=18||h<4?'Bonsoir':'Bonjour'};
const photo=`<img class="photo" src="photos/oratrice.webp" width="1086" height="1448" alt="Une personne souriante, micro à la main">`;
export const titre='Accueil';
export function vue(el,aller){
 if(!st.intro)return bienvenue(el,aller);
 const n=paroles().length,k=jour(),e=seance(),fait=e.filter(x=>x.ok).length,suite=e.find(x=>!x.ok),set=actifs(),s=serie(set),min=Math.floor(secondes(k)/60),d=prochain(),c=coach();
 const lundi=plus(k,-((new Date().getDay()+6)%7)),reste=e.filter(x=>!x.ok).reduce((a,x)=>a+x.m,0);
 el.innerHTML=`<section class="hero"><div class="say"><h1 tabindex="-1">${heure()}${st.nom?' '+esc(st.nom):''}</h1>
 <p>${suite?`${fait?'Il vous reste':'Votre séance du jour dure'} environ ${reste} minute${reste>1?'s':''}.`:'Votre séance du jour est terminée.'}</p>
 <a class="btn main grand" href="#${suite?suite.h:'entrainement'}">${suite?fait?'Continuer la séance':'Commencer la séance':'Faire un autre exercice'}</a></div>${photo}</section>
 <section class="band"><div class="in two large-gauche"><div><h2>Séance du jour</h2><div class="tickets">${e.map(x=>`<a href="#${x.h}" class="ticket${x.ok?' ok':x===suite?' la':''}"><span><small>${x.g}</small><b>${esc(x.n)}</b></span><i>${x.ok?'Fait':x.m+' min'}</i></a>`).join('')}</div></div>
 <div><h2>Cette semaine</h2><div class="sem">${[0,1,2,3,4,5,6].map(i=>{const j=plus(lundi,i);return`<div class="${set.has(j)?'on':''}${j===k?' auj':''}"><i><u style="height:${set.has(j)?Math.min(100,Math.max(14,secondes(j)/60/st.goal*100)):0}%"></u></i>${joli(j+'T12:00',{weekday:'short'}).replace('.','')}${set.has(j)?'<span class="vh"> : fait</span>':''}</div>`}).join('')}</div>
 <p>${min} min sur ${st.goal} aujourd’hui${s>1?`, ${s} jours de suite`:''}${n?`, ${pl(n,'prise')} de parole au total`:''}.</p></div></div></section>
 <section class="band ligne"><div class="in two fiches">${c?`<div><h2>${c.t}</h2><p>${c.p}</p><a class="btn" href="#${c.h}">Y travailler</a></div>`:`<div><h2>Une minute pour improviser</h2><p>Un sujet au hasard, trente secondes de préparation, puis vous parlez.</p><a class="btn" href="#ex-impro">Improviser</a></div>`}
 ${d?`<div><h2>${esc(d.sujet)||'Votre discours'}</h2><p class="billet"><b>${d.j?'J-'+d.j:'Aujourd’hui'}</b> ${joli(d.date+'T12:00',{weekday:'long',day:'numeric',month:'long'})}</p><a class="btn" href="#discours-${d.id}">Préparer ce discours</a></div>`:`<div><h2>Un discours à venir ?</h2><p>Donnez sa date et sa durée, l’application découpe le temps et vous fait répéter.</p><a class="btn" href="#discours">Préparer un discours</a></div>`}</div>
 <div class="in"><a class="lien" href="#reglages">Rappel quotidien et réglages</a></div></section>`;
}
function bienvenue(el,aller){
 el.innerHTML=`<section class="hero entree"><div class="say"><h1 tabindex="-1">Apprenez à parler en public</h1><p>Quelques minutes par jour, à voix haute, avec votre téléphone pour vous réécouter.</p><a class="btn main grand" href="#intro" id="vers">Commencer</a></div>${photo}</section>
 <section class="band"><form class="in etroit" id="intro"><h2>Pour adapter vos séances</h2><label>Votre prénom (facultatif)<input id="nom" autocomplete="given-name" maxlength="40"></label>
 <fieldset><legend>Que préparez-vous ?</legend><div class="choix">${Object.entries(BUTS).map(([k,b])=>`<label><input type="radio" name="but" value="${k}" ${k===st.but?'checked':''}><span>${b[0]}</span></label>`).join('')}</div></fieldset>
 <fieldset class="seg"><legend>Temps par jour</legend>${[5,10,15].map(m=>`<label><input type="radio" name="goal" value="${m}" ${m===st.goal?'checked':''}><span>${m} min</span></label>`).join('')}</fieldset>
 <button class="main grand">Créer mon programme</button></form></section>`;
 $('#vers',el).onclick=e=>{e.preventDefault();$('#intro',el).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('#nom',el).focus({preventScroll:true})};
 $('#intro',el).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);st.nom=$('#nom',el).value.trim();st.but=f.get('but');st.goal=+f.get('goal');st.intro=true;save();scrollTo(0,0);aller()};
}
