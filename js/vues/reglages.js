import {$,esc,jour,plus,toast,demander,fichier,calendrier} from '../outils.js';
import {st,save,remplacer,prise} from '../donnees.js';
import {BUTS} from '../data.js';
import {atelier} from '../personnage.js';
import {install} from '../app.js';
export const titre='Réglages';
export function vue(el,aller){
 el.innerHTML=`<header class="tete-page" style="--f:#2b0711"><div class="in"><h1 tabindex="-1">Réglages</h1></div></header><section class="band"><div class="in"><div class="two"><div><h2>Votre personnage</h2><div id="perso"></div><h2>Vous</h2><label>Prénom<input id="nom" value="${esc(st.nom)}" maxlength="40" autocomplete="given-name"></label><label>Objectif<select id="but">${Object.entries(BUTS).map(([k,b])=>`<option value="${k}" ${k===st.but?'selected':''}>${b[0]}</option>`).join('')}</select></label><label>Temps par jour<select id="goal">${[5,10,15,20,30].map(m=>`<option value="${m}" ${m===st.goal?'selected':''}>${m} minutes</option>`).join('')}</select></label>
 <label class="tick" style="margin-bottom:22px"><input type="checkbox" id="son" ${st.son?'checked':''}>Applaudissements à la fin</label><h2>Rappel quotidien</h2><p>Choisissez une heure : votre agenda sonnera chaque jour, même application fermée.</p><div class="row"><label style="margin:0">Heure<input type="time" id="rappel" value="${st.rappel}"></label><button type="button" data-a="rappel" style="align-self:end">Ajouter à mon agenda</button></div></div>
 <div><h2 id="ti">Installer l’application</h2><div id="ins"></div><h2>Vos données</h2><p>Tout reste sur cet appareil. <span id="esp"></span></p><p class="small">La sauvegarde contient la progression, les discours et les bilans, pas les enregistrements. Gardez ceux-ci un par un depuis Progrès.</p><div class="row"><button type="button" class="main" data-a="sauver">Sauvegarder</button><label class="btn" style="margin:0">Restaurer<input type="file" id="imp" accept=".json,application/json" class="vh"></label></div><div class="row" style="margin-top:12px"><button type="button" data-a="sons">Supprimer les enregistrements</button><button type="button" data-a="tout">Tout effacer</button></div></div></div></div></section>`;
 const I=()=>{$('#ti',el).textContent=install.faite?'Application installée':'Installer l’application';$('#ins',el).innerHTML=install.faite?'<p>Elle fonctionne aussi sans connexion.</p>':(install.invite?'<button type="button" class="main" data-a="installer" style="margin-bottom:20px">Installer</button>':'<p><b>iPhone, iPad</b> : dans Safari, Partager, puis « Sur l’écran d’accueil ».<br><b>Android</b> : dans Chrome, le menu, puis « Installer l’application ».<br><b>Ordinateur</b> : dans Chrome ou Edge, l’icône d’installation de la barre d’adresse.</p>')};I();install.change=I;atelier($('#perso',el));
 const esp=()=>navigator.storage?.estimate?.().then(e=>{const m=e.usage/1e6;if($('#esp',el))$('#esp',el).textContent=`Espace utilisé : environ ${m<10?m.toFixed(1).replace('.',','):Math.round(m)} Mo.`}).catch(()=>{});esp();
 el.onchange=async e=>{const t=e.target;if(t.id==='nom')st.nom=t.value.trim();if(t.id==='but')st.but=t.value;if(t.id==='goal')st.goal=+t.value;if(t.id==='son')st.son=t.checked;if(t.id==='rappel'&&t.value)st.rappel=t.value;save();
  if(t.id==='imp'&&t.files[0]){let s;try{s=JSON.parse(await t.files[0].text())}catch(err){}t.value='';if(!s||s.app!=='parler-en-public')return toast('Ce fichier n’est pas une sauvegarde de l’application.');
   if(await demander('Restaurer cette sauvegarde ?','Elle remplacera votre progression et vos discours actuels.','Restaurer')){remplacer(s.donnees);aller();toast('Sauvegarde restaurée.')}}};
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  switch(b.dataset.a){
   case'installer':await install.lancer();break;
   case'rappel':{const h=st.rappel,p=new Date();const j=h>String(p.getHours()).padStart(2,'0')+':'+String(p.getMinutes()).padStart(2,'0')?jour():plus(jour(),1);fichier('rappel-parler-en-public.ics','text/calendar',calendrier({uid:'rappel',titre:'S’entraîner à parler en public',debut:j+'T'+h,min:st.goal,regle:'FREQ=DAILY',note:'La séance du jour vous attend : '+location.href.split('#')[0]}));break}
   case'sauver':fichier(`parler-en-public-${jour()}.json`,'application/json',JSON.stringify({app:'parler-en-public',donnees:st},null,1));break;
   case'sons':if(await demander('Supprimer tous les enregistrements ?','Les bilans et les notes restent. On ne peut pas revenir en arrière.','Supprimer')){await prise.vider().catch(()=>{});st.log.forEach(x=>x.a='');save();esp();toast('Enregistrements supprimés.')}break;
   case'tout':if(await demander('Tout effacer ?','Progression, discours, bilans et enregistrements seront perdus. Pensez à sauvegarder avant.','Tout effacer')){await prise.vider().catch(()=>{});remplacer({v:2});location.hash='accueil'}
  }};
 return()=>install.change=null;
}
