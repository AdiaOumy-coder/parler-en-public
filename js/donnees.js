// État de l'application (localStorage) et enregistrements (IndexedDB).
// La clé et la base sont celles de la première version : ne pas les renommer.
import {EXEMPLE,LECONS,EXOS,BUTS} from './data.js';
import {jour,plus} from './outils.js';
const KEY='parler-en-public';
const TXT='Mesdames, messieurs, bonsoir. Il y a un an, je n’aurais jamais osé me tenir devant vous. Ma voix tremblait, mes mains aussi. Puis quelqu’un m’a dit une phrase toute simple : parle à une seule personne. Alors ce soir, je ne parle pas à une salle. Je vous parle, à vous. Et si vous avez peur, vous aussi, commencez petit. Une phrase. Un regard. Une respiration. Le reste viendra.';
const str=(x,d='')=>typeof x==='string'?x:d,num=(x,a,b,d)=>Number.isFinite(+x)&&x!==null&&x!==''?Math.min(b,Math.max(a,+x)):d,arr=x=>Array.isArray(x)?x:[],obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},date=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:'';
let seq=0;export const neuf=()=>Date.now().toString(36)+(seq++).toString(36);

export const discours=(d={})=>({id:/^[a-z0-9]+$/.test(d.id||'')?d.id:neuf(),sujet:str(d.sujet),public:str(d.public),date:date(d.date),duree:num(d.duree,1,60,5),message:str(d.message),accroche:str(d.accroche),
 pts:arr(d.pts).filter(x=>typeof x==='string').slice(0,5),fin:str(d.fin),texte:str(d.texte),ck:arr(d.ck).map(String),ex:!!d.ex});

// Accepte la première version, une sauvegarde importée ou l'état courant, et rend un état sûr.
export function normaliser(s){
 s=obj(s);const v1=s.v!==2;let disc=arr(s.disc),log=arr(s.log).map(obj);
 if(v1){const p=obj(s.plan),ex=!s.plan||JSON.stringify(p)===JSON.stringify(EXEMPLE),src=ex?EXEMPLE:p;
  disc=[{...src,pts:[src.a,src.b,src.c].filter(x=>str(x).trim()),ck:s.ck,ex}];
  log=log.map(x=>({id:'v1'+x.d,d:x.d,ex:'impro',t:x.t,s:60,n:x.n,of:5,a:x.a?'audio':'',cle:x.d}))}
 const doneAt=obj(s.doneAt),ok=i=>Number.isInteger(i)&&i>=0&&i<LECONS.length;
 return {v:2,intro:v1?!!(arr(s.done).length||log.length):!!s.intro,nom:str(s.nom).slice(0,40),but:BUTS[s.but]?s.but:'confiance',goal:num(s.goal,5,30,10),
  done:[...new Set(arr(s.done).filter(ok))],doneAt:Object.fromEntries(Object.entries(doneAt).filter(([i,k])=>ok(+i)&&date(k))),ans:Object.fromEntries(Object.entries(obj(s.ans)).filter(([i,a])=>ok(+i)&&[0,1,2].includes(a))),
  disc:disc.map(x=>discours(obj(x))),
  log:log.filter(x=>Number.isFinite(+x.d)&&+x.d>0).map(x=>({id:str(x.id)||neuf(),d:+x.d,ex:str(x.ex,'impro'),t:str(x.t),s:num(x.s,0,7200,0),n:num(x.n,0,20,0),of:num(x.of,0,20,0),ok:arr(x.ok).map(String),crit:arr(x.crit).map(String),euh:num(x.euh,0,999,null),note:str(x.note),a:['audio','video'].includes(x.a)?x.a:'',cle:x.cle??x.id,
   an:x.an&&typeof x.an==='object'?{sp:num(x.an.sp,0,100,0),n:num(x.an.n,0,999,0),max:num(x.an.max,0,999,0),ton:num(x.an.ton,0,48,null),h:arr(x.an.h).slice(0,60).map(v=>num(v,-24,24,null)),w:arr(x.an.w).slice(0,60).map(v=>num(v,0,1,0))}:null,
   parts:arr(x.parts).map(obj).map(p=>({n:str(p.n),s:num(p.s,0,7200,0),v:num(p.v,0,7200,0)}))})),
  wpm:num(s.wpm,90,200,140),txt:str(s.txt,TXT)||TXT,taille:num(s.taille,24,64,34),rec:['off','audio','video'].includes(s.rec)?s.rec:'audio',len:obj(s.len),cat:obj(s.cat),rappel:/^\d\d:\d\d$/.test(s.rappel)?s.rappel:'18:30',today:obj(s.today),son:s.son!==false,salle:['vide','douce','dure'].includes(s.salle)?s.salle:'douce',
  perso:{p:num(obj(s.perso).p,0,4,3)|0,h:num(obj(s.perso).h,0,4,0)|0,c:num(obj(s.perso).c,0,4,0)|0},joueurs:arr(s.joueurs).filter(x=>typeof x==='string').slice(0,8)};
}
let brut={};try{brut=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
export let st=normaliser(brut);
export let plein=false;
export function save(){try{localStorage.setItem(KEY,JSON.stringify(st));plein=false}catch(e){plein=true}}
export function remplacer(s){st=normaliser(s);save()}

const db=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open(KEY,1);o.onupgradeneeded=()=>o.result.createObjectStore('voix');o.onerror=()=>no(o.error);
 o.onsuccess=()=>{const t=o.result.transaction('voix',mode),q=fn(t.objectStore('voix'));t.oncomplete=()=>{o.result.close();ok(q.result)};t.onabort=t.onerror=()=>{o.result.close();no(t.error)}}});
export const prise={garder:(k,b)=>db('readwrite',s=>s.put(b,k)),lire:k=>db('readonly',s=>s.get(k)),oublier:k=>db('readwrite',s=>s.delete(k)).catch(()=>{}),vider:()=>db('readwrite',s=>s.clear())};

// Séances
export async function ajouter(x,blob){
 const e={id:neuf(),d:Date.now(),n:0,of:0,ok:[],crit:[],euh:null,note:'',an:null,parts:[],...x,a:''};e.cle=e.id;let son=true;
 if(blob)try{await prise.garder(e.cle,blob);e.a=blob.type.startsWith('video')?'video':'audio';navigator.storage?.persist?.()}catch(err){son=false}
 st.log.unshift(e);save();return son&&!plein;
}
const NON=['souffle'];
export const paroles=()=>st.log.filter(x=>!NON.includes(x.ex));
export const nomExo=x=>EXOS.find(e=>e.id===x)?.n||{repetition:'Répétition',prompteur:'Prompteur'}[x]||'Exercice';
export const actifs=()=>new Set([...st.log.map(x=>jour(x.d)),...Object.values(st.doneAt)]);
export function serie(set=actifs(),k=jour()){let n=0;if(!set.has(k))k=plus(k,-1);while(set.has(k)){n++;k=plus(k,-1)}return n}
export const secondes=k=>st.log.reduce((a,x)=>a+(jour(x.d)===k?x.s:0),0);

// Séance du jour : fixée une fois par jour, pour ne pas changer pendant qu'on la fait.
export function seance(){
 const k=jour();
 if(st.today.k!==k||st.today.but!==st.but||!Array.isArray(st.today.e)){
  const n=Math.floor(new Date(k+'T12:00:00Z')/864e5),b=BUTS[st.but][1],l=LECONS.findIndex((_,i)=>!st.done.includes(i)),d=prochain();
  st.today={k,but:st.but,e:[n%2?'diction':'souffle',l<0?b[(n+1)%b.length]:'L'+l,d&&!d.ex&&d.j<=14?'D'+d.id:b[n%b.length]]};save()}
 const vus=st.log.filter(x=>jour(x.d)===k);
 return st.today.e.map(e=>{
  if(e[0]==='L'){const i=+e.slice(1);return LECONS[i]&&{h:'lecon-'+i,g:'Leçon',n:LECONS[i].t,m:5,ok:st.done.includes(i)}}
  if(e[0]==='D'){const d=st.disc.find(x=>'D'+x.id===e);return d&&{h:'repeter-'+d.id,g:'Répétition',n:d.sujet||'Votre discours',m:d.duree,ok:vus.some(x=>x.ex==='repetition')}}
  const x=EXOS.find(y=>y.id===e);return x&&{h:'ex-'+x.id,g:x.warm?'Échauffement':'Exercice',n:x.n,m:x.warm?1:3,ok:vus.some(y=>y.ex===e)}}).filter(Boolean);
}
export function prochain(){const k=jour();return st.disc.filter(x=>x.date>=k).map(x=>({...x,j:Math.round((new Date(x.date)-new Date(k))/864e5)})).sort((a,b)=>a.j-b.j)[0]}

// Le conseil : ce qui manque le plus souvent dans les derniers bilans, et quoi faire.
const REMEDE={acc:['Vos débuts manquent d’accroche','lecon-1'],idee:['Une seule idée à la fois','lecon-0'],exe:['Il vous manque un exemple concret','ex-histoire'],pause:['Remplacez les « euh » par du silence','ex-silence'],fin:['Soignez votre dernière phrase','lecon-7'],det:['Ajoutez un détail précis','lecon-3'],obs:['Entrez plus vite dans l’histoire','lecon-3'],lien:['Reliez l’histoire à un message','lecon-3'],ref:['Reformulez avant de répondre','ex-questions'],calme:['Gardez votre calme sous la pression','ex-questions'],court:['Répondez d’abord, expliquez ensuite','ex-questions'],dem:['Demandez clairement ce que vous voulez','ex-pitch'],temps:['Travaillez votre durée','discours'],notes:['Lâchez un peu vos notes','lecon-6']};
export function bilans(){const C={};paroles().slice(0,20).forEach(x=>x.crit.forEach(c=>{if(!REMEDE[c])return;C[c]??=[0,0];C[c][1]++;if(x.ok.includes(c))C[c][0]++}));return Object.entries(C).filter(x=>x[1][1]>=2).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])}
export function coach(){
 const t=paroles().map(x=>x.an?.ton).filter(x=>x!=null).slice(0,3);if(t.length===3&&t.every(x=>x<4))return{t:'Votre voix reste sur la même note',p:'Vos trois dernières prises varient peu. Lisez un texte en exagérant, comme un comédien.',h:'ex-debit'};
 const [k,[a,b]]=bilans()[0]||['',[1,1]];return k&&a/b<.7?{t:REMEDE[k][0],p:`Réussi ${a} fois sur ${b} dans vos derniers bilans.`,h:REMEDE[k][1]}:null}

// Découpage du temps d'un discours
export function parties(p){
 const pts=p.pts.filter(x=>x.trim()),l=pts.length?pts:[''],T=p.duree*60;
 return [['Accroche',p.accroche,.1],['Message',p.message,.1],...l.map((x,i)=>['Point '+(i+1),x,.65/l.length]),['Conclusion',p.fin,.15]].map(x=>({n:x[0],x:x[1].trim(),s:x[2]*T}));
}
