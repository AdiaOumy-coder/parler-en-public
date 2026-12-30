// La soirée impro : un téléphone qui tourne, des sujets absurdes, un podium.
import {$,esc,toast,mmss} from '../outils.js';
import {st,save} from '../donnees.js';
import {monter} from '../scene-live.js';
import {image} from '../images.js';
import {applaudir,amorcer} from '../sons.js';
export const titre='Soirée impro';
const S=['Pourquoi les chaussettes disparaissent','Votre candidature au poste de roi des pigeons','La vraie histoire du premier sandwich','Présentez vos excuses à votre réveil','Un discours de mariage entre une fourchette et une cuillère','Vendez de la glace à un pingouin','Pourquoi le mardi mérite un jour férié','Éloge de la sieste au travail','Vous venez de gagner le prix du pire cuisinier','Convaincez votre chat de déménager','Le jour où l’ascenseur a parlé','Les mémoires d’une valise perdue','Plaidoyer pour les dernières frites','Annoncez au monde que la Terre est à louer','Le mode d’emploi d’un parapluie, version film d’horreur','Pourquoi vous méritez cette place de parking'];
const D=['Glissez le mot « pastèque » deux fois.','Parlez comme à la météo.','Commencez par « Vous n’allez pas me croire ».','Interdit de dire « je ».','Finissez par « et c’est pour ça que je n’ai plus de voisins ».','Faites une pause de trois secondes au pire moment.','Chuchotez une phrase importante.','Citez un proverbe que vous inventez.','Parlez comme si tout était urgent.','Remerciez quelqu’un dans la salle, sans raison.'];
const N=[['clair','Clarté','On a tout compris'],['pres','Présence','On ne pouvait pas décrocher'],['fin','Culot','Il fallait oser']];
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function vue(el,aller){
 let J=st.joueurs.length>1?[...st.joueurs]:['',''],stop,tours=1,s=60;
 const tete=(h,p)=>`<header class="tete-page avec" style="--f:#8a1f5e"><div class="in"><div><a class="retour" href="#entrainement">Tous les exercices</a><h1 tabindex="-1">${h}</h1><p class="lead">${p}</p></div>${image('soiree')}</div></header>`;
 function equipe(){
  el.innerHTML=tete('La soirée impro','Chacun pioche un sujet et un défi, parle, et la salle vote.')+`<section class="band"><form class="in etroit" id="eq"><h2>Qui joue ?</h2><div id="js"></div><button type="button" id="aj">Ajouter un joueur</button>
  <div style="margin-top:26px"><fieldset class="seg"><legend>Temps de parole</legend>${[30,60,90].map(x=>`<label><input type="radio" name="s" id="s-${x}" value="${x}" ${x===s?'checked':''}><span>${mmss(x)}</span></label>`).join('')}</fieldset><fieldset class="seg"><legend>Tours</legend>${[1,2,3].map(x=>`<label><input type="radio" name="t" id="t-${x}" value="${x}" ${x===tours?'checked':''}><span>${x}</span></label>`).join('')}</fieldset></div><button class="main grand">Lever de rideau</button></form></section>`;
  const l=()=>{$('#js',el).innerHTML=J.map((n,i)=>`<div class="pt"><label>Joueur ${i+1}<input id="j-${i}" value="${esc(n)}" maxlength="20" autocomplete="off"></label>${J.length>2?`<button type="button" data-x="${i}" aria-label="Retirer le joueur ${i+1}">Retirer</button>`:''}</div>`).join('');$('#aj',el).hidden=J.length>=8};l();
  $('#js',el).oninput=e=>J[+e.target.id.slice(2)]=e.target.value;$('#js',el).onclick=e=>{const b=e.target.closest('[data-x]');if(b){J.splice(+b.dataset.x,1);l()}};
  $('#aj',el).onclick=()=>{J.push('');l();$('#j-'+(J.length-1),el).focus()};
  $('#eq',el).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);s=+f.get('s');tours=+f.get('t');J=J.map((n,i)=>n.trim()||'Joueur '+(i+1));st.joueurs=J;save();if(st.son)amorcer();jouer()};
 }
 function jouer(){
  const P=J.map(n=>({n,p:0})),su=melange([...S,...(P.length*tours>S.length?S:[])]),de=melange([...D,...D,...D]);let k=0;
  const ordre=[...Array(tours)].flatMap(()=>melange(P));
  const tour=()=>{if(k>=ordre.length)return podium(P);const j=ordre[k];
   el.innerHTML=`<section class="band rouge passe-tel" style="--red:#8a1f5e"><div class="in"><p>Passage ${k+1} sur ${ordre.length}</p><h1 tabindex="-1">À ${esc(j.n)} de monter sur scène</h1><p class="lead">Passez-lui le téléphone. Le sujet reste secret jusqu’au rideau.</p><button class="main grand" id="p" type="button">Piocher mon sujet</button></div></section>`;$('h1',el).focus({preventScroll:true});scrollTo(0,0);
   $('#p',el).onclick=()=>{stop=monter(el,{jeu:true,titre:su[k],how:de[k],prep:15,crit:[],phases:[{n:'Parlez',x:de[k],s}]},r=>{stop=null;if(r===false)return tour();vote(j)})}};
  const vote=j=>{const v={};el.innerHTML=tete('La salle vote',`Pour ${esc(j.n)}, après discussion ou à l’applaudimètre.`)+`<section class="band"><div class="in etroit">${N.map(([c,n,d])=>`<fieldset class="vote"><legend>${n}<small>${d}</small></legend><div>${[1,2,3,4,5].map(x=>`<label><input type="radio" name="${c}" value="${x}" id="v-${c}-${x}"><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}<button class="main grand" id="ok" type="button" disabled>${k<ordre.length-1?'Au suivant':'Voir le podium'}</button></div></section>`;$('h1',el).focus({preventScroll:true});scrollTo(0,0);
   el.onchange=e=>{v[e.target.name]=+e.target.value;$('#ok',el).disabled=Object.keys(v).length<3};$('#ok',el).onclick=()=>{el.onchange=null;j.p+=Object.values(v).reduce((a,b)=>a+b,0);k++;tour()}};
  tour();
 }
 function podium(P){
  const R=[...P].sort((a,b)=>b.p-a.p),rg=x=>R.findIndex(y=>y.p===x.p)+1,M=R[0].p||1,g=R.filter(x=>x.p===M);if(st.son)applaudir(1);
  el.innerHTML=tete(g.length>1?'Égalité !':`${esc(g[0].n)} l’emporte`,g.length>1?g.map(x=>esc(x.n)).join(' et ')+' se partagent la vedette.':'Un tonnerre d’applaudissements.')+`<section class="band"><div class="in etroit"><ol class="podium">${R.map(x=>`<li class="r${rg(x)}"><b>${rg(x)}</b><span>${esc(x.n)}<i><u style="width:${x.p/M*100}%"></u></i></span><strong>${x.p} pts</strong></li>`).join('')}</ol><div class="row"><button class="main" id="re" type="button">Rejouer</button><a class="btn" href="#accueil">Quitter</a></div></div></section>`;$('h1',el).focus({preventScroll:true});scrollTo(0,0);$('#re',el).onclick=equipe;
 }
 equipe();return()=>stop?.();
}
