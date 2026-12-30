// Annonce à partager : une composition typographique, avec la photo de la personne si elle en choisit une.
import {$,esc,joli,fichier,jour,toast} from './outils.js';
import {st} from './donnees.js';
const T=[['Nuit','#0b2a30','#ffffff','#ffa662'],['Canard','#006470','#ffffff','#ffa662'],['Abricot','#ffa662','#0b2a30','#0b2a30'],['Blanc','#ffffff','#0b2a30','#006470']];
const F='"Schibsted Grotesk", sans-serif';
async function peindre(d,i,ph){
 await Promise.all([document.fonts.load('700 80px "Schibsted Grotesk"'),document.fonts.load('500 40px Figtree')]).catch(()=>{});
 const [,fond,enc,acc]=T[i],c=document.createElement('canvas'),W=c.width=1080,H=c.height=1350,g=c.getContext('2d'),m=84;g.fillStyle=fond;g.fillRect(0,0,W,H);
 const y0=ph?690:m;
 if(ph){const r=Math.max(W/ph.width,y0/ph.height),w=W/r,h=y0/r;g.drawImage(ph,(ph.width-w)/2,(ph.height-h)*.04,w,h,0,0,W,y0)}
 const place=H-250-(ph?y0+70:m+90),t=(d.sujet||'Mon discours').trim();let s=ph?116:168,l;
 const lignes=M=>{const l=[''];for(const x of t.split(/\s+/)){const e=(l.at(-1)+' '+x).trim();if(g.measureText(e).width>M&&l.at(-1))l.push(x);else l[l.length-1]=e}return l};
 const couper=()=>{g.font=`700 ${s}px ${F}`;l=lignes(W-2*m);return l.length*s>place||l.some(x=>g.measureText(x).width>W-2*m)};
 try{g.letterSpacing='-3px'}catch(e){}
 while(couper()&&s>40)s-=4;
 for(let M=W-2*m;M>300;M-=20){const e=lignes(M);if(e.length>l.length||e.some(x=>g.measureText(x).width>W-2*m))break;l=e} // lignes équilibrées
 g.fillStyle=enc;const y=(ph?y0+60:m)+s*.8;l.forEach((x,j)=>g.fillText(x,m-4,y+j*s));
 try{g.letterSpacing='0px'}catch(e){}
 g.fillRect(m,H-220,W-2*m,3);
 const date=d.date?joli(d.date+'T12:00',{weekday:'long',day:'numeric',month:'long'}):'';
 g.font='600 44px Figtree, sans-serif';g.fillText(st.nom||'Prise de parole',m,H-142,W-2*m);
 g.fillStyle=acc;g.font='500 38px Figtree, sans-serif';g.fillText([date&&date[0].toUpperCase()+date.slice(1),d.duree+(d.duree>1?' minutes':' minute')].filter(Boolean).join(', '),m,H-84,W-2*m);
 return c;
}
export function ouvrirAffiche(d){
 const D=document.createElement('dialog');D.className='grande';let i=0,c,ph=null,n=0;
 D.innerHTML=`<h2>L’annonce de votre discours</h2><div class="vue-affiche"><img alt="Annonce : ${esc(d.sujet)}"></div><fieldset class="seg"><legend class="vh">Couleur</legend>${T.map(([x],j)=>`<label><input type="radio" name="aff" id="aff-${j}" value="${j}" ${j?'':'checked'}><span>${x}</span></label>`).join('')}</fieldset><div class="row"><button class="main" type="button" id="aff-ok">Enregistrer l’image</button><label class="btn">Ajouter ma photo<input type="file" id="aff-ph" accept="image/*" class="vh"></label><button type="button" id="aff-x">Fermer</button></div>`;
 const maj=async()=>{const k=++n;try{const r=await peindre(d,i,ph);if(k!==n)return;c=r;$('img',D).src=c.toDataURL('image/jpeg',.88)}catch(e){console.error(e);toast('L’image n’a pas pu être créée.')}};
 D.onchange=async e=>{const f=e.target.files?.[0];if(e.target.type==='file'){if(!f)return;const u=URL.createObjectURL(f),im=new Image();im.src=u;try{await im.decode();ph=im}catch(x){toast('Cette photo ne peut pas être lue.')}finally{URL.revokeObjectURL(u)}}else i=+e.target.value;maj()};
 $('#aff-x',D).onclick=()=>D.close();D.onclose=()=>D.remove();
 $('#aff-ok',D).onclick=()=>c?.toBlob(b=>b&&fichier(`annonce-${jour()}.png`,'image/png',b),'image/png');
 document.body.append(D);D.showModal();maj();
}
