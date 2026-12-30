// Le théâtre : décor recoloré selon la salle, orateur au choix, public qui grandit.
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const NUIT='#1c040b';
export const PEAUX=['#f6cfb0','#dba07a','#b9754f','#8a4a32','#5e3123'];
export const HABITS=['#ffd21f','#ffffff','#2f6df0','#17a07a','#ff7a59'];
export const COIFFES=['Afro','Courts','Longs','Voile','Rasé'];
// Une salle s'ouvre après un certain nombre de prises de parole.
export const LIEUX=[{n:'Votre cuisine',s:0,c:'#bf3d20'},{n:'La salle de classe',s:3,c:'#17676f'},{n:'Le café-théâtre',s:8,c:'#b5122b'},{n:'Le théâtre',s:16,c:'#8a1f5e'},{n:'L’opéra',s:30,c:'#1f3f8f'},{n:'La grande scène',s:60,c:'#40206e'}];
export const lieu=n=>LIEUX.findLastIndex(l=>n>=l.s);
export const PLACES=21;

export function orateur({p=3,h=0,c=0}={}){
 const P=PEAUX[p]||PEAUX[3],H=HABITS[c]||HABITS[0],P2=mix(P,NUIT,.2),H2=mix(H,'#5a2a00',.17),H3=mix(H,'#3a1500',.3),N='#2b0711',V=['#5b2a94','#d8344c','#ffd9d2','#ffd21f','#2f55b8'][c]||'#5b2a94';
 const front=`<path d="M326 178Q338 148 372 158Q386 162 394 178Q396 142 360 138Q324 142 326 178Z" fill="${N}"/>`;
 const dos=[`<circle cx="360" cy="164" r="52" fill="${N}"/><circle cx="318" cy="186" r="27" fill="${N}"/><circle cx="402" cy="186" r="27" fill="${N}"/>`,`<path d="M318 184Q312 124 360 122Q408 124 402 184Z" fill="${N}"/>`,`<path d="M316 176Q314 120 360 120Q406 120 404 176Q404 232 416 266Q388 280 380 250H340Q332 280 304 266Q316 232 316 176Z" fill="${N}"/>`,`<path d="M312 178Q312 118 360 118Q408 118 408 178Q410 238 424 268Q360 304 296 268Q310 238 312 178Z" fill="${V}"/>`,''][h]??'';
 return `<g class="corps"><path d="M330 392L326 494H354L361 412L368 494H396L390 392Z" fill="${H2}"/><path d="M361 412L368 494H396L390 392Z" fill="${H3}"/>
<path d="M322 492H355V506H308Q310 496 322 492ZM398 492H366V506H412Q410 496 398 492Z" fill="${N}"/>
<g class="bras g"><path d="M326 282Q276 296 254 246" fill="none" stroke="${H}" stroke-width="31" stroke-linecap="round"/><path d="M250 234L242 208" stroke="${P}" stroke-width="19" stroke-linecap="round"/></g>
<g class="bras d"><path d="M394 282Q450 300 474 226" fill="none" stroke="${H2}" stroke-width="31" stroke-linecap="round"/><path d="M477 214L486 188" stroke="${P}" stroke-width="19" stroke-linecap="round"/></g>
<path d="M318 262Q360 240 402 262L414 402Q360 414 306 402Z" fill="${H}"/><path d="M382 252Q396 256 402 262L414 402Q400 407 386 409Q398 330 382 252Z" fill="${H2}"/>
<path d="M340 252L360 318L380 252Z" fill="${c===1?'#ffd9d2':'#fff'}"/><path d="M340 252L360 318L346 306L328 262ZM380 252L360 318L374 306L392 262Z" fill="${mix(H,c===1?NUIT:'#ffffff',c===1?.12:.5)}"/>
<g class="tete"><path d="M348 224H372V256Q360 268 348 256Z" fill="${P2}"/>${dos}
<path d="M326 180Q326 146 360 146Q394 146 394 180Q394 236 360 236Q326 236 326 180Z" fill="${P}"/>${h<3?front:h===3?`<path d="M322 186Q322 140 360 140Q398 140 398 186Q394 154 360 154Q326 154 322 186Z" fill="${V}"/>`:`<path d="M328 200Q330 238 360 238Q390 238 392 200Q386 214 376 208Q360 202 344 208Q334 214 328 200Z" fill="${mix(P,NUIT,.6)}"/>`}
<g class="yeux"><circle cx="346" cy="188" r="4" fill="${N}"/><circle cx="375" cy="188" r="4" fill="${N}"/></g><path d="M345 206Q360 210 376 206Q372 224 360 224Q349 224 345 206Z" fill="#fff"/></g></g>`;
}
const pied=`<path d="M424 506V286L396 240" fill="none" stroke="#2b0711" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="380" y="222" width="18" height="32" rx="9" transform="rotate(-34 389 238)" fill="#2b0711"/><ellipse cx="424" cy="508" rx="28" ry="7" fill="#2b0711"/>`;
const head=(x,y,k,c)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${k})" d="M-57 90Q-54 42-14 36Q-34 22-32 2Q-28-26 0-26Q28-26 32 2Q34 22 14 36Q54 42 57 90V160H-57Z"/>`;

export function scene(n,perso,L=lieu(n)){
 const B=(LIEUX[L]||LIEUX[2]).c,a=mix(B,'#ffffff',.13),d=mix(B,NUIT,.42),f1=mix(B,NUIT,.62),f2=mix(B,NUIT,.3),or=['#ffb37a','#ffd21f','#ffd21f','#ffd21f','#ffe08a','#ff8ad0'][L];
 const seats=[];[[478,.66,.3,8],[502,.84,.55,7],[526,1.04,.76,6]].forEach(([y,k,t,m],r)=>{for(let i=0;i<m;i++)seats.push({r,c:mix(B,NUIT,t),k,y:y+(i*7)%9-4,x:(i+.5)*720/m,o:Math.abs(i-(m-1)/2)})});
 const on=seats.map((s,i)=>i).sort((x,y)=>seats[y].r-seats[x].r||seats[x].o-seats[y].o).slice(0,Math.min(n,PLACES)).sort((x,y)=>x-y);
 const pli=[...Array(4)].map((_,i)=>i*48),fest='M0 52'+[0,1,2,3,4,5].map(i=>`Q${i*120+60} 104 ${i*120+120} 52`).join('');
 const rideau=`<path d="M0 0H190Q176 210 96 300Q132 400 124 490H0Z" fill="url(#sc-r)"/><g clip-path="url(#sc-c)">${pli.map(x=>`<path d="M${x+20} 0Q${x+30} 200 ${x*.5+14} 300Q${x*.62+20} 400 ${x*.6+16} 490H${x*.6+2}Q${x*.62+4} 400 ${x*.5} 300Q${x+8} 200 ${x} 0Z" fill="${d}" opacity=".5"/>`).join('')}</g><path d="M66 292Q100 316 134 268L142 284Q104 336 62 310Z" fill="${or}"/><path d="M66 300L58 352L72 344L84 354L88 312Z" fill="${mix(or,'#7a3a00',.25)}"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="scene" viewBox="0 0 720 600" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Votre personnage parle au micro sur scène${n?', devant '+Math.min(n,PLACES)+(n>1?' personnes':' personne'):', la salle est vide'}">
<defs><linearGradient id="sc-l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4d2" stop-opacity=".95"/><stop offset="1" stop-color="#ffd9b0" stop-opacity=".35"/></linearGradient><linearGradient id="sc-r" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${a}"/><stop offset="1" stop-color="${mix(B,NUIT,.2)}"/></linearGradient><linearGradient id="sc-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient><linearGradient id="sc-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0a07c"/><stop offset="1" stop-color="#c2614a"/></linearGradient><clipPath id="sc-c"><path d="M0 0H190Q176 210 96 300Q132 400 124 490H0Z"/></clipPath></defs>
<rect width="720" height="600" fill="url(#sc-f)"/>
<g fill="${mix(B,NUIT,.5)}"><path d="M190 456V210Q190 130 270 130Q350 130 350 210V456ZM370 456V210Q370 130 450 130Q530 130 530 210V456Z" opacity=".6"/></g>
<path d="M150 0H196L430 470H250Z" fill="#fff4d2" opacity=".1"/><path d="M570 0H524L290 470H470Z" fill="#fff4d2" opacity=".1"/>
<path class="faisceau" d="M330 0H390L540 480H180Z" fill="url(#sc-l)"/>
<g class="poussiere" fill="#fff">${[[300,190,2],[418,150,2.5],[330,330,1.6],[440,360,2],[275,400,2.2],[392,96,1.6],[470,420,1.8]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" opacity=".7"/>`).join('')}</g>
<path d="M0 455H720V600H0Z" fill="url(#sc-s)"/><path d="M0 455H720V462H0Z" fill="#ffcfae"/><g stroke="#a94e3a" stroke-width="2" opacity=".45">${[60,180,290,360,430,540,660].map(x=>`<path d="M${360+(x-360)*.8} 463L${360+(x-360)*1.6} 600"/>`).join('')}</g>
<ellipse cx="360" cy="502" rx="196" ry="34" fill="#fff0c4" opacity=".92"/><path d="M372 502L520 518L500 526L352 510Z" fill="#b85a43" opacity=".65"/>
${orateur(perso)}${pied}
${rideau}<g transform="matrix(-1 0 0 1 720 0)">${rideau}</g>
<path d="${fest}V0H0Z" fill="${B}"/><path d="${fest}" fill="none" stroke="${or}" stroke-width="7"/>${[1,2,3,4,5].map(i=>`<path d="M${i*120-7} 50H${i*120+7}L${i*120+10} 84H${i*120-10}Z" fill="${or}"/>`).join('')}
<g>${on.map(i=>head(seats[i].x,seats[i].y,seats[i].k,seats[i].c)).join('')}</g></svg>`;
}
export const portrait=perso=>`<svg viewBox="270 100 180 180" class="portrait" aria-hidden="true">${orateur(perso)}</svg>`;
