// La forme de la voix : chaque exercice est dessiné par son rythme, pas par une image.
const s=Math.sin,pi=Math.PI,r=i=>.5+.5*Math.abs(s(i*12.9898)*43758.5453%1); // irrégularité stable d'une barre à l'autre
// t va de 0 à 1, i est le numéro de la barre. Rend [hauteur, accent].
const F={
 impro:(t,i)=>[(.35+.65*Math.abs(s(t*9+1)))*r(i),t>.4&&t<.66],
 histoire:(t,i)=>[(t<.74?.14+.86*(t/.74)**2:1-(t-.74)/.26*.8)*r(i),t>.6&&t<.82],
 pitch:(t,i)=>{const q=t*4,k=Math.floor(q),f=q-k;return[f>.82?.05:(.35+k*.2)*r(i),k===3&&f<=.82]},
 questions:(t,i)=>t<.3?[(.5+t*1.6)*r(i),true]:t<.42?[.05,false]:[(.8-.35*(t-.42))*r(i),false],
 entretien:(t,i)=>{const k=Math.floor(t*4),f=t*4-k;return[f>.86?.05:(k%2?.85:.45)*r(i),k%2===0&&f<=.86]},
 silence:(t,i)=>{const f=(t*3)%1;return f>.62?[.05,true]:[.8*r(i)*s(f/.62*pi*.8+.4),false]},
 diction:(t,i)=>[i%2?.95-.25*Math.abs(s(t*7)):.28,i%8===1],
 debit:(t,i)=>i%9===8?[.05,true]:[.62*r(i),false],
 souffle:t=>{const f=(t*2)%1;return[f<.4?.08+.9*s(f/.4*pi/2):.08+.9*Math.cos((f-.4)/.6*pi/2),f<.4]},
 soiree:(t,i)=>{const k=Math.floor(t*4),f=t*4-k;return[f>.86?.05:[.5,.95,.4,.75][k]*r(i),k===1||k===3]}
};
export const forme=(id,n=34)=>{const f=F[id]||F.impro;return`<svg class="forme" viewBox="0 0 ${n*7-3} 64" aria-hidden="true">${[...Array(n)].map((_,i)=>{const [h,a]=f(i/n,i),H=Math.max(4,h*62);return`<rect x="${i*7}" y="${(32-H/2).toFixed(1)}" width="4" height="${H.toFixed(1)}" rx="2"${a?' class="a"':''} style="--i:${i}"/>`}).join('')}</svg>`};
