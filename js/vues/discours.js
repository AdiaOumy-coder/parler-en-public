import {$,esc,mmss,mots,toast,copier,fichier,calendrier,joli,pl,jour} from '../outils.js';
import {st,save,discours,parties} from '../donnees.js';
import {JOURJ} from '../data.js';
import {monter,choixRec,testMicro,retenir} from '../scene-live.js';
import {ouvrirAffiche} from '../affiche.js';
import {prompteur} from './entrainement.js';
export const titre='Discours';
const trouve=id=>st.disc.find(d=>d.id===id);
export function vue(el){
 const k=jour(),rang=d=>!d.date?1e9:d.date<k?2e9:new Date(d.date)/1e6,l=[...st.disc].sort((a,b)=>rang(a)-rang(b));
 el.innerHTML=`<header class="tete-page"><div class="in"><h1 tabindex="-1">Discours</h1><p class="lead">Un plan minuté, des répétitions chronométrées et un prompteur.</p><button class="main" id="n" type="button">Nouveau discours</button></div></header><section class="band"><div class="in">
 <div class="billets">${l.map(d=>{const n=st.log.filter(x=>x.ex==='repetition'&&x.t===d.sujet).length;const D=d.date&&new Date(d.date+'T12:00');return`<a class="billet${d.date&&d.date<k?' passe':''}" href="#discours-${d.id}"><i>${D?`<b>${D.getDate()}</b>${joli(D,{month:'short'})}`:`<b>${d.duree}</b>min`}</i><span><b>${esc(d.sujet)||'Sans titre'}</b><small>${d.ex?'Exemple. ':''}${D?d.duree+' min, ':''}${n?pl(n,'répétition'):'pas encore répété'}</small><em class="mix" aria-hidden="true">${parties(d).map(x=>`<u style="flex:${x.s}"></u>`).join('')}</em></span></a>`}).join('')||'<p>Aucun discours pour l’instant.</p>'}</div></div></section>`;
 $('#n',el).onclick=()=>{const d=discours({duree:5,pts:['','']});st.disc.unshift(d);save();location.hash='discours-'+d.id};
}
const texteDe=d=>{let t=0;return[d.sujet,d.public&&'Pour : '+d.public,`Durée : ${d.duree} min`,'',...parties(d).map(x=>{const r=mmss(t)+' '+x.n+' : '+(x.x||'…');t+=x.s;return r}),...(d.texte?['',d.texte]:[])].filter((x,i)=>x||i>1).join('\n')};
export function un(el,id,aller){
 const d=trouve(id);if(!d)return void(location.hash='discours');
 const champ=(k,n,r)=>`<label>${n}${r?`<textarea id="d-${k}" rows="${r}">${esc(d[k])}</textarea>`:`<input id="d-${k}" value="${esc(d[k])}">`}</label>`;
 el.innerHTML=`<section class="band exo"><div class="in"><a class="retour" href="#discours">Tous les discours</a><h1 tabindex="-1" id="h"></h1><div class="row np" style="margin-bottom:28px"><a class="btn main" href="#repeter-${id}">Répéter</a><a class="btn" href="#prompteur-${id}">Prompteur</a><button type="button" data-a="affiche">Créer l’annonce</button></div>
 <div class="two"><form id="f" class="np">${champ('sujet','Sujet')}${champ('public','À qui parlez-vous ?')}<div class="duo"><label>Date<input type="date" id="d-date" value="${d.date}"></label><label>Durée en minutes<input type="number" inputmode="numeric" id="d-duree" min="1" max="60" value="${d.duree}"></label></div>
 ${champ('message','La phrase à retenir',2)}${champ('accroche','Accroche (question, histoire, chiffre ou image)',2)}<div id="pts"></div>${champ('fin','Dernière phrase, ou appel à agir',2)}</form>
 <div><div id="plan"></div>${d.ex?'<p class="small np">Ce discours est un exemple. Modifiez-le ou supprimez-le.</p>':''}</div></div></div></section>
 <section class="band np"><div class="in"><div class="two"><div><h2>Le texte complet</h2><p class="small">Facultatif, pour le prompteur. À l’oral, des mots-clés suffisent souvent.</p><label><span id="nb"></span><textarea id="d-texte" rows="12" aria-label="Texte complet">${esc(d.texte)}</textarea></label><button type="button" data-a="depuis">Partir du plan</button></div>
 <div><h2>Le jour J</h2><p id="cn" aria-live="polite"></p>${JOURJ.map((g,i)=>`<h3>${g[0]}</h3>${g[1].map((x,j)=>`<label class="tick"><input type="checkbox" id="ck-${i}-${j}" ${d.ck.includes(i+'-'+j)?'checked':''}>${x}</label>`).join('')}`).join('')}</div></div>
 <div class="row" style="margin-top:34px"><button type="button" data-a="agenda">Ajouter à mon agenda</button><button type="button" data-a="partager">Partager</button><button type="button" data-a="imprimer">Imprimer</button><button type="button" data-a="copier">Copier le plan</button><button type="button" data-a="dupliquer">Dupliquer</button><button type="button" data-a="supprimer">Supprimer</button></div></div></section>`;
 const N=JOURJ.flatMap(x=>x[1]).length;
 const pts=()=>{$('#pts',el).innerHTML=d.pts.map((x,i)=>`<div class="pt"><label>Point ${i+1}<textarea id="p-${i}" rows="2">${esc(x)}</textarea></label><button type="button" data-ot="${i}" aria-label="Retirer le point ${i+1}">Retirer</button></div>`).join('')+(d.pts.length<5?`<button type="button" data-a="point" style="margin-bottom:16px">Ajouter un point</button>`:'')+(d.pts.length>3?'<p class="small">Au-delà de trois points, on en perd en route.</p>':'')};
 const maj=()=>{let t=0;const P=parties(d),n=mots(d.texte),v=d.duree*130;$('#h',el).textContent=d.sujet||'Nouveau discours';
  $('#plan',el).innerHTML=`<h2>${esc(d.sujet)||'Votre plan'}</h2><p>${d.public?'Pour : '+esc(d.public)+'<br>':''}${d.duree} min, environ ${v} mots à dire</p><div class="mix" aria-hidden="true">${P.map(x=>`<div style="flex:${x.s}"></div>`).join('')}</div>`+P.map(x=>{const h=`<div class="step"><strong>${mmss(t)}</strong><div><b>${x.n}</b><p>${esc(x.x)||'<span class="small">À écrire</span>'}</p></div></div>`;t+=x.s;return h}).join('');
  $('#nb',el).textContent=n?`${pl(n,'mot')}, environ ${mmss(n/130*60)} à dire${n>v*1.15?' : trop long, coupez':''}`:'Aucun texte';$('#cn',el).textContent=d.ck.length>=N?'Tout est prêt. Bon discours !':`${d.ck.length} sur ${N} prêts`};
 pts();maj();$('#f',el).onsubmit=e=>e.preventDefault();
 el.oninput=e=>{const [a,k]=e.target.id.split('-');if(a==='p')d.pts[+k]=e.target.value;
  else if(a==='d'){if(k==='duree')d.duree=Math.min(60,Math.max(1,parseInt(e.target.value)||1));else d[k]=e.target.value;d.ex=false}
  else if(a==='ck'){const c=e.target.id.slice(3);d.ck=d.ck.filter(x=>x!==c);if(e.target.checked)d.ck.push(c)}maj();save()};
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ot){d.pts.splice(+b.dataset.ot,1);pts();maj();save();return}
  switch(b.dataset.a){
   case'point':d.pts.push('');pts();save();$('#p-'+(d.pts.length-1),el).focus();break;
   case'copier':copier(texteDe(d));break;
   case'partager':if(navigator.share)navigator.share({title:d.sujet,text:texteDe(d)}).catch(()=>{});else copier(texteDe(d));break;
   case'imprimer':print();break;
   case'affiche':ouvrirAffiche(d);break;
   case'agenda':if(!d.date)return toast('Choisissez d’abord une date.');fichier('discours.ics','text/calendar',calendrier({uid:d.id,titre:d.sujet||'Mon discours',debut:d.date,regle:'',note:'À retenir : '+d.message}));break;
   case'depuis':{const av=d.texte;d.texte=[d.accroche,d.message,...d.pts,d.fin].filter(x=>x.trim()).join('\n\n');$('#d-texte',el).value=d.texte;maj();save();if(av)toast('Texte remplacé.','Annuler',()=>{d.texte=av;save();aller()});break}
   case'dupliquer':{const c=discours({...d,id:'',sujet:d.sujet+' (copie)',ck:[],date:''});st.disc.unshift(c);save();location.hash='discours-'+c.id;toast('Copie créée.');break}
   case'supprimer':{const i=st.disc.indexOf(d);st.disc.splice(i,1);save();location.hash='discours';toast('Discours supprimé.','Annuler',()=>{st.disc.splice(i,0,d);save();location.hash='discours-'+d.id})}
  }};
}
export function repeter(el,id,aller){
 const d=trouve(id);if(!d)return void(location.hash='discours');let stop;const P=parties(d),pas=st.log.filter(x=>x.ex==='repetition'&&x.t===(d.sujet||'Mon discours')).slice(0,5);
 el.innerHTML=`<section class="band exo"><div class="in"><a class="retour" href="#discours-${id}">Revenir au plan</a><h1 tabindex="-1">Répéter</h1><p class="lead">${esc(d.sujet)||'Mon discours'}</p><div class="two"><ol class="etapes">${P.map(p=>`<li><b>${p.n}</b> ${mmss(p.s)}<small>${esc(p.x)}</small></li>`).join('')}</ol><div><p>Touchez « Partie suivante » à chaque passage. À la fin, vous verrez où vous débordez.</p>${choixRec()}${pas.length?`<h2 style="margin-top:28px">Dernières répétitions</h2><p>${pas.map(x=>`${joli(x.d)} : ${mmss(x.s)}`).join('<br>')}</p>`:''}</div></div></div></section><div class="pied"><button class="main grand" id="go" type="button">Commencer</button><span>10 s pour vous préparer</span></div>`;
 el.onchange=e=>{retenir(e.target)};
 const couper=testMicro(el);
 $('#go',el).onclick=()=>{couper();el.onchange=null;scrollTo(0,0);stop=monter(el,{ex:'repetition',titre:d.sujet||'Mon discours',how:'Posez vos notes. Regardez loin devant vous.',prep:10,manuel:true,crit:['acc','pause','notes','temps','fin'],phases:P.map(p=>({n:p.n,x:p.x,s:p.s}))},ok=>{stop=null;if(ok)location.hash='progres';else aller()})};
 return()=>{couper();stop?.()};
}
export function lire(el,id){
 const d=trouve(id);if(!d)return void(location.hash='discours');
 const t=d.texte.trim()||[d.accroche,d.message,...d.pts,d.fin].filter(x=>x.trim()).join('\n\n');
 if(!t){toast('Écrivez d’abord quelques lignes.');return void(location.hash='discours-'+id)}
 return prompteur(el,t,'prompteur',d.sujet||'Mon discours',()=>location.hash='discours-'+id);
}
