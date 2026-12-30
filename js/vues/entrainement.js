import {$,esc,mmss,mots,toast,eveil,pl} from '../outils.js';
import {st,save,ajouter} from '../donnees.js';
import {EXOS,VIRE} from '../data.js';
import {monter,choixRec,testMicro,retenir} from '../scene-live.js';
import {image,FONDS,SOMBRE} from '../images.js';
export const titre='S’entraîner';
const duree=x=>x.phases?mmss(x.phases.reduce((a,p)=>a+p[2],0)):x.len?x.len.map(s=>s/60).map(s=>String(s).replace('.',',')).join(', ').replace(/, ([^ ]*)$/,' ou $1')+' min':'';
export const affiche=(id,n,d,m,h='ex-'+id)=>`<a class="affiche${SOMBRE(id)?'':' clair'}" href="#${h}" style="--f:${FONDS[id]}">${image(id)}<b>${n}</b><span>${d}</span><small>${m}</small></a>`;
export function vue(el){
 const li=f=>EXOS.filter(f).map(x=>{const k=st.log.filter(y=>y.ex===x.id).length;return affiche(x.id,x.n,x.d,k?pl(k,'essai'):duree(x)||'Quelques minutes')}).join('');
 el.innerHTML=`<header class="tete-page"><div class="in"><h1 tabindex="-1">À l’affiche</h1><p class="lead">Debout, à voix haute. Le rideau s’ouvre, le public écoute.</p></div></header>
 <section class="band"><div class="in"><h2>Prendre la parole</h2><div class="affiches">${li(x=>x.crit)}</div><h2>Échauffer la voix</h2><div class="affiches">${li(x=>!x.crit)}</div>
 <h2>À plusieurs</h2><a class="affiche large" href="#soiree" style="--f:${FONDS.soiree}">${image('soiree')}<div><b>La soirée impro</b><span>Un téléphone, deux à huit joueurs, des sujets absurdes et un podium.</span><small>Environ 2 min par joueur</small></div></a></div></section>`;
}
export function exo(el,id,aller){
 const x=EXOS.find(e=>e.id===id);if(!x)return void(location.hash='entrainement');
 if(id==='souffle')return souffle(el);if(id==='diction')return diction(el);if(id==='debit')return debit(el);
 const cats=Object.keys(x.deck),A='Tous';let sujet,stop;
 const deck=()=>x.deck[st.cat[id]]||cats.flatMap(c=>x.deck[c]);
 const tirer=()=>{const d=deck().filter(s=>s!==sujet);sujet=d[Math.floor(Math.random()*d.length)]};tirer();
 const L=x.len&&(x.len.includes(st.len[id])?st.len[id]:x.len[0]);
 el.innerHTML=`<section class="band rouge"><div class="in"><a class="retour" href="#entrainement">Tous les exercices</a><h1 tabindex="-1" style="margin-top:14px">${x.n}</h1><p class="lead">${x.how}</p>
 <div class="two"><div><div class="carte"><p class="sujet" id="sujet" aria-live="polite">${sujet}</p></div><div class="row"><button type="button" id="autre">Autre sujet</button><button type="button" id="mien">Écrire le mien</button></div><label id="lm" hidden style="margin-top:16px">Votre sujet<input id="libre" maxlength="120"></label></div>
 <div>${cats.length>1?`<label>Thème<select id="cat">${[A,...cats].map(c=>`<option ${c===(st.cat[id]||A)?'selected':''}>${c}</option>`).join('')}</select></label>`:''}
 ${x.len?`<fieldset class="seg"><legend>Temps de parole</legend>${x.len.map(s=>`<label><input type="radio" name="len" value="${s}" id="len-${s}" ${s===L?'checked':''}><span>${mmss(s)}</span></label>`).join('')}</fieldset>`:`<ol class="etapes">${x.phases.map(p=>`<li><b>${p[0]}</b> ${p[2]} s<small>${p[1]}</small></li>`).join('')}</ol>`}
 ${choixRec()}</div></div></div></section><div class="pied"><button class="main grand" type="button" id="go">Commencer</button><span>${x.prep} s pour vous préparer</span></div>`;
 const maj=()=>{const s=$('#sujet',el),c=s.parentNode;s.textContent=sujet;c.classList.remove('tire');void c.offsetWidth;c.classList.add('tire')};
 $('#autre',el).onclick=()=>{tirer();maj()};
 $('#mien',el).onclick=()=>{$('#lm',el).hidden=false;$('#libre',el).focus()};
 $('#libre',el).oninput=e=>{sujet=e.target.value.trim()||deck()[0];$('#sujet',el).textContent=sujet};
 el.onchange=e=>{const t=e.target;if(t.id==='cat'){st.cat[id]=t.value;tirer();maj()}else if(t.name==='len')st.len[id]=+t.value;retenir(t)};
 const couper=testMicro(el);
 $('#go',el).onclick=()=>{couper();const s=x.len&&+$('[name=len]:checked',el).value;el.onchange=null;scrollTo(0,0);
  stop=monter(el,{ex:id,titre:sujet,how:x.how,prep:x.prep,crit:x.crit,phases:x.phases?x.phases.map(p=>({n:p[0],x:p[1],s:p[2]})):[{n:'Parlez',x:x.how,s}]},ok=>{stop=null;if(ok)location.hash='accueil';else aller()})};
 return()=>{couper();stop?.()};
}
function souffle(el){
 let t,t0,min=1;el.innerHTML=`<section class="band rouge"><div class="in"><a class="retour" href="#entrainement">Tous les exercices</a><h1 tabindex="-1" style="margin-top:14px">Respiration</h1><div class="two"><div class="air"><div id="lung">Prêt</div></div>
 <div><p class="lead">Inspirez 4 secondes, expirez 6 secondes. L’expiration longue aide à ralentir le cœur.</p><fieldset class="seg"><legend>Durée</legend>${[1,2,3].map(m=>`<label><input type="radio" name="m" value="${m}" id="m${m}" ${m===1?'checked':''}><span>${m} min</span></label>`).join('')}</fieldset><button class="main grand" type="button" id="b">Commencer</button><p class="small">Si la tête vous tourne, reprenez votre souffle normal.</p></div></div></div></section>`;
 const u=$('#lung',el),b=$('#b',el);
 const fin=m=>{clearInterval(t);t=0;eveil(false);u.textContent=m;u.style.transform='';b.textContent='Commencer';const s=Math.floor((Date.now()-t0)/1000);if(s>=30){ajouter({ex:'souffle',t:'Respiration',s:Math.min(s,min*60)});toast('Respiration notée dans votre séance.')}};
 b.onclick=()=>{if(t)return fin('Prêt');min=+$('[name=m]:checked',el).value;t0=Date.now();eveil(true);b.textContent='Arrêter';
  const f=()=>{const s=Math.floor((Date.now()-t0)/1000);if(s>=min*60)return fin('Bien joué');const c=s%10,a=c<4;u.innerHTML=(a?'Inspirez':'Expirez')+'<br>'+(a?4-c:10-c);u.style.transform=`scale(${a?.62+.38*(c+1)/4:1-.38*(c-3)/6})`};t=setInterval(f,1000);f()};
 return()=>{clearInterval(t);eveil(false)};
}
function diction(el){
 let i=0,t0=Date.now(),v=0;const V=['Lentement, en exagérant chaque syllabe','À vitesse normale','Vite, sans rien avaler'];
 el.innerHTML=`<section class="band rouge"><div class="in"><a class="retour" href="#entrainement">Tous les exercices</a><h1 tabindex="-1" style="margin-top:14px">Diction</h1><p class="lead">Dites chaque phrase trois fois. Un bouchon ou un crayon entre les dents au premier passage, si vous voulez corser.</p><p class="sujet geant" id="ph" aria-live="polite"></p><p id="vit" class="lead"></p><div class="bar"><div id="p"></div></div><div class="row"><button class="main grand" id="n" type="button">C’est dit</button><button id="s" type="button">Passer cette phrase</button></div></div></section>`;
 const maj=()=>{$('#ph',el).textContent=VIRE[i];$('#vit',el).textContent=V[v];$('#p',el).style.width=(i*3+v)/VIRE.length/3*100+'%'};
 const av=()=>{if(i>=VIRE.length){ajouter({ex:'diction',t:'Dix virelangues',s:Math.min(600,Math.round((Date.now()-t0)/1000))});toast('Échauffement terminé.');location.hash='accueil'}else maj()};
 $('#n',el).onclick=()=>{if(++v>2){v=0;i++}av()};$('#s',el).onclick=()=>{v=0;i++;av()};maj();
}
function debit(el){
 let stop;const mes=()=>{const n=mots(st.txt);$('#q',el).innerHTML=`<div><b class="fig">${n}</b>mots</div><div><b class="fig">${mmss(n/st.wpm*60)}</b>de lecture</div><div><b class="fig">${mmss(n/st.wpm*66)}</b>avec pauses</div>`;$('#wl',el).textContent=vit()};
 const ui=()=>{el.innerHTML=`<section class="band"><div class="in"><a class="retour" href="#entrainement">Tous les exercices</a><h1 tabindex="-1" style="margin-top:14px">Débit</h1><p class="lead">Avec le trac, on accélère sans s’en rendre compte. Suivez le mot surligné pour sentir le bon rythme.</p><div class="two"><label>Votre texte<textarea id="txt" rows="10">${esc(st.txt)}</textarea></label><div><label><output id="wl"></output><input type="range" id="wpm" aria-label="Mots par minute" min="90" max="200" step="5" value="${st.wpm}"></label><div class="figs" id="q"></div><button class="main grand" id="go" type="button">Lire à voix haute</button></div></div></div></section>`;mes();
 el.oninput=e=>{if(e.target.id==='txt')st.txt=e.target.value;else st.wpm=+e.target.value;mes();save()};
 $('#go',el).onclick=()=>{if(!mots(st.txt))return toast('Écrivez d’abord un texte.');el.oninput=null;stop=prompteur(el,st.txt,'debit','Lecture à voix haute',()=>{stop=null;ui()})}};
 ui();return()=>stop?.();
}
export const vit=()=>`${st.wpm} mots par minute : ${st.wpm<120?'posé, pour une idée difficile':st.wpm<=150?'confortable':st.wpm<=170?'rapide':'trop rapide pour être bien suivi'}`;
// Lecture guidée plein écran, partagée avec les discours.
export function prompteur(el,texte,ex,titre,fini){
 let i=0,t,lu=0,dep=0;document.body.classList.add('live');eveil(true);
 el.innerHTML=`<div class="plateau pr"><div id="read" tabindex="0" style="font-size:${st.taille}px">${texte.trim().split(/\n+/).map(p=>`<p>${p.split(/\s+/).filter(Boolean).map(w=>`<span>${esc(w)}</span>`).join(' ')}</p>`).join('')}</div>
 <div><div class="two"><label><output id="wl">${vit()}</output><input type="range" id="wpm" aria-label="Mots par minute" min="90" max="200" step="5" value="${st.wpm}"></label><label>Taille du texte<input type="range" id="ta" min="24" max="64" step="2" value="${st.taille}"></label></div><div class="row"><button class="main" id="play" type="button">Lancer</button><button id="deb" type="button">Revenir au début</button><button id="q" type="button">Fermer</button></div></div></div>`;
 const R=$('#read',el),W=[...R.querySelectorAll('span')],B=$('#play',el);
 const pause=()=>{clearTimeout(t);if(t)lu+=Date.now()-dep;t=0;B.textContent=i?'Reprendre':'Lancer'};
 const sur=()=>{const w=W[i];if(w)R.scrollTo({top:w.offsetTop-R.clientHeight*.35,behavior:'instant'})};
 const pas=()=>{if(i)W[i-1].className='past';if(i>=W.length){pause();i=0;B.textContent='Relire';return}
  W[i].className='now';sur();const w=W[i].textContent;i++;const fin=/[.!?…]$/.test(w)?1.9:/[,;:]$/.test(w)?1.35:1;t=setTimeout(pas,/[\p{L}\p{N}]/u.test(w)?60000/st.wpm*fin*.9:1)};
 const raz=()=>{pause();i=0;W.forEach(w=>w.className='');R.scrollTop=0;B.textContent='Lancer'};
 B.onclick=()=>{if(t)return pause();if(!i)W.forEach(w=>w.className='');dep=Date.now();B.textContent='Pause';pas()};
 $('#deb',el).onclick=raz;
 R.onclick=e=>{const k=W.indexOf(e.target);if(k<0)return;const j=!!t;pause();W.forEach((w,n)=>w.className=n<k?'past':'');i=k;if(j)B.onclick();else{W[k].className='now';B.textContent='Reprendre'}};
 el.oninput=e=>{if(e.target.id==='ta'){st.taille=+e.target.value;R.style.fontSize=st.taille+'px'}else{st.wpm=+e.target.value;$('#wl',el).textContent=vit()}save()};
 const fermer=()=>{pause();document.body.classList.remove('live');eveil(false);el.oninput=null;const s=Math.round(lu/1000);if(s>=20)ajouter({ex,t:titre,s});lu=0};
 $('#q',el).onclick=()=>{fermer();fini()};B.focus();
 return fermer;
}
