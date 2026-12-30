// Petites fonctions partagées par tous les écrans.
export const $=(s,r=document)=>r.querySelector(s);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
export const mots=s=>s.trim().split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
export const pl=(n,a,b)=>n+' '+(n>1?b||a+'s':a);
// Date locale au format AAAA-MM-JJ
export const jour=(d=new Date())=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
export const midi=k=>new Date(k+'T12:00:00');
export const plus=(k,n)=>{const d=midi(k);d.setDate(d.getDate()+n);return jour(d)};
export const ecart=(a,b)=>Math.round((midi(b)-midi(a))/864e5);
export const joli=(d,o={day:'numeric',month:'long'})=>new Date(d).toLocaleDateString('fr-FR',o);

let tt;
export function toast(m,label,fn,ms=label?8000:3500){
 const t=$('#toast');clearTimeout(tt);t.innerHTML=`<span>${esc(m)}</span>${label?`<button type="button">${esc(label)}</button>`:''}`;t.hidden=false;
 if(label)$('button',t).onclick=()=>{t.hidden=true;fn()};
 if(ms)tt=setTimeout(()=>t.hidden=true,ms);
}
export const taire=()=>{const t=$('#toast');if(t&&!$('button',t))t.hidden=true};
export function demander(titre,texte,oui){
 return new Promise(ok=>{const d=document.createElement('dialog');
 d.innerHTML=`<h2>${esc(titre)}</h2><p>${esc(texte)}</p><form method="dialog" class="row"><button value="oui" class="main">${esc(oui)}</button><button value="">Annuler</button></form>`;
 d.onclose=()=>{d.remove();ok(d.returnValue==='oui')};document.body.append(d);d.showModal()});
}
// Fichier à garder : feuille de partage sur téléphone, téléchargement ailleurs.
export async function fichier(nom,type,contenu){
 const f=new File([contenu],nom,{type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
export async function copier(t){try{await navigator.clipboard.writeText(t);toast('Copié.')}catch(e){toast('La copie est bloquée par le navigateur.')}}
let lock;
export async function eveil(on){try{if(on)lock=await navigator.wakeLock?.request('screen');else{await lock?.release();lock=null}}catch(e){}}
const ics=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n');
export function calendrier({uid,titre,debut,min,regle,note}){
 const z=new Date().toISOString().replace(/[-:]|\.\d+/g,''),jourSeul=debut.length===10,c=debut.replace(/[-:]/g,'');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Parler en public//FR','BEGIN:VEVENT','UID:'+uid+'@parler-en-public','DTSTAMP:'+z,
 jourSeul?'DTSTART;VALUE=DATE:'+c:'DTSTART:'+c+'00',...(jourSeul?[]:['DURATION:PT'+min+'M']),...(regle?['RRULE:'+regle]:[]),'SUMMARY:'+ics(titre),'DESCRIPTION:'+ics(note),
 'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ics(titre),'TRIGGER:'+(jourSeul?'-PT15H':'PT0M'),'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
