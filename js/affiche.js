// Affiche de théâtre à partager : le décor en SVG, les textes dessinés par-dessus.
import {$,esc,joli,fichier,jour,toast} from './outils.js';
import {st} from './donnees.js';
import {scene,LIEUX} from './scene.js';
const T=[[2,'Rouge'],[3,'Prune'],[4,'Bleu'],[1,'Vert']];
async function peindre(d,L){
 await Promise.all([document.fonts.load('80px "Alfa Slab One"'),document.fonts.load('700 40px Figtree')]).catch(()=>{});
 const c=document.createElement('canvas'),W=c.width=1080,H=c.height=1350,g=c.getContext('2d'),B=LIEUX[L].c;g.fillStyle=B;g.fillRect(0,0,W,H);
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(scene(21,st.perso,L).replace('<svg ','<svg width="1080" height="900" '));await im.decode();g.drawImage(im,0,H-900,1080,900);
 g.textAlign='center';g.textBaseline='alphabetic';let t=(d.sujet||'Mon discours').trim(),s=132,l;
 const lignes=M=>{const l=[''];for(const m of t.split(/\s+/)){const e=(l.at(-1)+' '+m).trim();if(g.measureText(e).width>M&&l.at(-1))l.push(m);else l[l.length-1]=e}return l};
 const couper=()=>{g.font=`${s}px "Alfa Slab One", serif`;l=lignes(W-120);return l.length*s*1.04>310||l.some(x=>g.measureText(x).width>W-120)};
 while(couper()&&s>40)s-=4;
 for(let M=W-120;M>300;M-=20){const e=lignes(M);if(e.length>l.length||e.some(x=>g.measureText(x).width>W-120))break;l=e} // lignes équilibrées
 g.font='700 36px Figtree, sans-serif';g.fillStyle='#fff';const nom=st.nom?st.nom+' présente':'Prochainement sur scène';g.fillText(nom,W/2,84);
 g.font=`${s}px "Alfa Slab One", serif`;const y0=110+(320-l.length*s*1.04)/2+s*.82;l.forEach((x,i)=>g.fillText(x,W/2,y0+i*s*1.04));
 const bas=[d.date&&joli(d.date+'T12:00',{weekday:'long',day:'numeric',month:'long'}),d.duree+' minutes'].filter(Boolean).join(', ');
 g.fillStyle='#ffd21f';g.fillRect(0,H-104,W,104);g.fillStyle='#2b0711';g.font='800 42px Figtree, sans-serif';g.fillText(bas[0].toUpperCase()+bas.slice(1),W/2,H-37);
 return c;
}
export function ouvrirAffiche(d){
 const D=document.createElement('dialog');D.className='grande';let L=2,c;
 D.innerHTML=`<h2>L’affiche de votre discours</h2><div class="vue-affiche"><img alt="Affiche : ${esc(d.sujet)}"></div><fieldset class="seg"><legend class="vh">Couleur</legend>${T.map(([l,n])=>`<label><input type="radio" name="aff" id="aff-${l}" value="${l}" ${l===L?'checked':''}><span>${n}</span></label>`).join('')}</fieldset><div class="row"><button class="main" type="button" id="aff-ok">Enregistrer l’image</button><button type="button" id="aff-x">Fermer</button></div>`;
 const maj=async()=>{try{c=await peindre(d,L);$('img',D).src=c.toDataURL('image/jpeg',.85)}catch(e){console.error(e);toast('L’affiche n’a pas pu être dessinée.')}};
 D.onchange=e=>{L=+e.target.value;maj()};$('#aff-x',D).onclick=()=>D.close();D.onclose=()=>D.remove();
 $('#aff-ok',D).onclick=()=>c?.toBlob(b=>b&&fichier(`affiche-${jour()}.png`,'image/png',b),'image/png');
 document.body.append(D);D.showModal();maj();
}
