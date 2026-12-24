// Le théâtre de l'accueil : un spectateur de plus à chaque prise de parole.
const SVG=`<svg viewBox="0 0 720 600" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Une oratrice parle au micro sur une scène de théâtre">
<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffb9a6" stop-opacity=".55"/></linearGradient>
<linearGradient id="g2" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#c91a35"/><stop offset=".55" stop-color="#a30e25"/><stop offset="1" stop-color="#7d0a1d"/></linearGradient>
<linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6b0819"/><stop offset="1" stop-color="#9c0f26"/></linearGradient>
<pattern id="f" width="60" height="600" patternUnits="userSpaceOnUse"><rect width="60" height="600" fill="url(#g2)"/></pattern>
<clipPath id="jk"><path d="M318 262Q360 240 402 262L414 402Q360 414 306 402Z"/></clipPath></defs>
<rect width="720" height="600" fill="url(#g3)"/>
<path d="M330 0H390L540 480H180Z" fill="url(#g1)"/>
<path d="M0 455H720V600H0Z" fill="#e88a70"/><path d="M0 455H720V466H0Z" fill="#ffc2a8"/>
<ellipse cx="360" cy="500" rx="196" ry="36" fill="#ffe9b8"/>
<path d="M0 0H190Q176 210 96 300Q132 400 124 490H0Z" fill="url(#f)"/><path d="M720 0H530Q544 210 624 300Q588 400 596 490H720Z" fill="url(#f)"/>
<path d="M66 292Q100 316 134 268L142 284Q104 336 62 310Z" fill="#ffd21f"/><path d="M654 292Q620 316 586 268L578 284Q616 336 658 310Z" fill="#ffd21f"/>
<path d="M0 0H720V52Q660 104 600 52Q540 104 480 52Q420 104 360 52Q300 104 240 52Q180 104 120 52Q60 104 0 52Z" fill="#b5122b"/>
<path d="M0 52Q60 104 120 52Q180 104 240 52Q300 104 360 52Q420 104 480 52Q540 104 600 52Q660 104 720 52" fill="none" stroke="#ffd21f" stroke-width="7"/>
<path d="M372 500L520 516L500 524L352 508Z" fill="#c9735c"/>
<path d="M330 392L326 494H354L361 412L368 494H396L390 392Z" fill="#e0a800"/><path d="M361 412L368 494H396L390 392Z" fill="#c98f00"/>
<path d="M322 492H355V506H308Q310 496 322 492ZM398 492H366V506H412Q410 496 398 492Z" fill="#2b0711"/>
<path d="M326 282Q276 296 254 246" fill="none" stroke="#ffd21f" stroke-width="31" stroke-linecap="round"/><path d="M394 282Q450 300 474 226" fill="none" stroke="#e8b400" stroke-width="31" stroke-linecap="round"/>
<path d="M250 234L242 208" stroke="#8a4a32" stroke-width="19" stroke-linecap="round"/><path d="M477 214L486 188" stroke="#8a4a32" stroke-width="19" stroke-linecap="round"/>
<path d="M318 262Q360 240 402 262L414 402Q360 414 306 402Z" fill="#ffd21f"/><path clip-path="url(#jk)" d="M376 240H430V420H384Q396 330 376 240Z" fill="#e8b400"/>
<path d="M340 252L360 318L380 252Z" fill="#fff"/><path d="M340 252L360 318L346 306L328 262ZM380 252L360 318L374 306L392 262Z" fill="#fff0a8"/>
<path d="M348 224H372V256Q360 268 348 256Z" fill="#74392a"/>
<circle cx="360" cy="164" r="52" fill="#2b0711"/><circle cx="318" cy="186" r="27" fill="#2b0711"/><circle cx="402" cy="186" r="27" fill="#2b0711"/>
<path d="M326 180Q326 146 360 146Q394 146 394 180Q394 236 360 236Q326 236 326 180Z" fill="#8a4a32"/>
<path d="M326 178Q338 148 372 158Q386 162 394 178Q396 142 360 138Q324 142 326 178Z" fill="#2b0711"/>
<circle cx="346" cy="188" r="4" fill="#2b0711"/><circle cx="375" cy="188" r="4" fill="#2b0711"/><path d="M345 206Q360 210 376 206Q372 224 360 224Q349 224 345 206Z" fill="#fff"/>
<path d="M424 506V286L396 240" fill="none" stroke="#2b0711" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="380" y="222" width="18" height="32" rx="9" transform="rotate(-34 389 238)" fill="#2b0711"/><ellipse cx="424" cy="508" rx="28" ry="7" fill="#2b0711"/>
<g id="heads"></g></svg>`;
const head=(x,y,k,c)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${k})" d="M-57 90Q-54 42-14 36Q-34 22-32 2Q-28-26 0-26Q28-26 32 2Q34 22 14 36Q54 42 57 90V160H-57Z"/>`;
export const PLACES=21;
export function scene(n){
 const seats=[];[[478,.66,'#8f1229',8],[502,.84,'#650919',7],[526,1.04,'#3d0711',6]].forEach(([y,k,c,m],r)=>{for(let i=0;i<m;i++)seats.push({r,c,k,y:y+(i*7)%9-4,x:(i+.5)*720/m,o:Math.abs(i-(m-1)/2)})});
 const on=seats.map((s,i)=>i).sort((a,b)=>seats[b].r-seats[a].r||seats[a].o-seats[b].o).slice(0,Math.min(n,PLACES)).sort((a,b)=>a-b);
 return SVG.replace('<g id="heads"></g>',`<g>${on.map(i=>head(seats[i].x,seats[i].y,seats[i].k,seats[i].c)).join('')}</g>`);
}
