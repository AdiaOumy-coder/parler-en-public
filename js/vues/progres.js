import {$,esc,mmss,jour,plus,pl,joli,toast,demander,fichier} from '../outils.js';
import {st,save,prise,nomExo,serie,actifs,paroles,secondes} from '../donnees.js';
import {CRIT} from '../data.js';
import {conseil,lecteur,onde,chiffres} from '../micro.js';
import {ecarts} from '../scene-live.js';
export const titre='Progrès';
export function vue(el){
 let nb=15,filtre='';const k=jour(),J=[...Array(14)].map((_,i)=>plus(k,i-13)),v=J.map(j=>secondes(j)/60),M=Math.max(...v,st.goal),T=st.log.reduce((a,x)=>a+x.s,0),h=T>=3600?`${Math.floor(T/3600)} h ${String(Math.floor(T%3600/60)).padStart(2,'0')}`:Math.floor(T/60)+' min';
 const C={};paroles().slice(0,30).forEach(x=>x.crit.forEach(c=>{if(!CRIT[c])return;C[c]??=[0,0];C[c][1]++;if(x.ok.includes(c))C[c][0]++}));
 const cr=Object.entries(C).filter(x=>x[1][1]>=2).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]),s=serie(actifs());
 el.innerHTML=`<section class="band"><div class="in"><h1 tabindex="-1">Progrès</h1><div class="figs large"><div><b class="fig">${paroles().length}</b>prise${paroles().length>1?'s':''} de parole</div><div><b class="fig">${h}</b>d’exercice</div><div><b class="fig">${s}</b>jour${s>1?'s':''} de suite</div></div>
 <div class="two"><div><h2>Quatorze jours</h2><div class="jours" style="--but:${st.goal/M*100}%">${J.map((j,i)=>`<div title="${joli(j+'T12:00')} : ${Math.round(v[i])} min"><i style="height:${v[i]?Math.max(3,v[i]/M*100):0}%"></i></div>`).join('')}</div><div class="axe"><span>${joli(J[0]+'T12:00')}</span><span>Objectif : ${st.goal} min</span><span>Aujourd’hui</span></div></div>
 <div><h2>Vos points forts et faibles</h2>${cr.length?`<div class="ecarts crit">${cr.map(([c,[a,b]])=>`<div><span>${CRIT[c]}</span><i><b style="width:${a/b*100}%"></b></i><span>${a} sur ${b}</span></div>`).join('')}</div><p class="small">Selon vos bilans, le plus à travailler en premier.</p>`:'<p>Après deux bilans, vous verrez ici ce qui revient et ce qui manque.</p>'}</div></div></div></section>
 <section class="band pink"><div class="in"><h2>Vos essais</h2><label class="tick"><input type="checkbox" id="f">Seulement avec enregistrement</label><div id="l"></div><div class="row" style="margin-top:20px"><button type="button" id="p">Afficher plus</button><a class="btn" href="#reglages">Réglages et sauvegarde</a></div></div></section>`;
 const L=()=>st.log.filter(x=>!filtre||x.a);
 const liste=()=>{const l=L();$('#l',el).innerHTML=l.slice(0,nb).map(x=>`<details class="essai" data-id="${esc(x.id)}"><summary><span><small>${joli(x.d,{weekday:'short',day:'numeric',month:'short'})}, ${esc(nomExo(x.ex))}</small><b>${esc(x.t)}</b></span><i>${x.of?`${x.n} sur ${x.of}`:mmss(x.s)}${x.a?`<small>${x.a==='video'?'Vidéo':'Audio'}</small>`:''}</i></summary><div class="d"></div></details>`).join('')||'<p>Rien encore. Gardez un premier essai pour le retrouver ici.</p>';$('#p',el).hidden=l.length<=nb};
 liste();$('#p',el).onclick=()=>{nb+=15;liste()};$('#f',el).onchange=e=>{filtre=e.target.checked;liste()};
 $('#l',el).addEventListener('toggle',async e=>{const D=e.target,d=$('.d',D),x=st.log.find(y=>y.id===D.dataset.id);if(!D.open||d.innerHTML||!x)return;
  d.innerHTML=`<div class="lec"></div>${onde(x.an)}${chiffres(x.an,x.s)}${x.an?`<p>${conseil(x.an,x.s)}</p>`:''}${x.euh!=null?`<p>${pl(x.euh,'« euh » compté','« euh » comptés')}, soit ${String(Math.round(x.euh/Math.max(x.s,1)*600)/10).replace('.',',')} par minute.</p>`:''}${ecarts(x.parts)}${x.ok.length?`<ul>${x.ok.filter(c=>CRIT[c]).map(c=>`<li>${CRIT[c]}</li>`).join('')}</ul>`:''}${x.note?`<p><b>À retenir :</b> ${esc(x.note)}</p>`:''}<div class="row">${x.a?'<button type="button" data-a="fichier">Garder le fichier</button>':''}<button type="button" data-a="x">Supprimer</button></div>`;
  if(x.a){let b;try{b=await prise.lire(x.cle)}catch(err){}$('.lec',d).append(b?lecteur(b):Object.assign(document.createElement('p'),{textContent:'Enregistrement introuvable sur cet appareil.'}))}},true);
 $('#l',el).onclick=async e=>{const b=e.target.closest('button');if(!b)return;const x=st.log.find(y=>y.id===b.closest('details').dataset.id);
  if(b.dataset.a==='fichier'){const f=await prise.lire(x.cle).catch(()=>{});if(f)fichier(`essai-${jour(x.d)}.${/mp4/.test(f.type)?f.type.startsWith('video')?'mp4':'m4a':'webm'}`,f.type.split(';')[0],f);else toast('Enregistrement introuvable.');return}
  if(await demander('Supprimer cet essai ?',x.a?'L’enregistrement sera supprimé aussi. On ne peut pas revenir en arrière.':'On ne peut pas revenir en arrière.','Supprimer')){st.log=st.log.filter(y=>y!==x);if(x.a)prise.oublier(x.cle);save();liste()}};
}
