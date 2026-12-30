// Applaudissements fabriqués par le navigateur : aucun fichier à charger.
let ctx;
export function amorcer(){try{ctx??=new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch(e){}}
export function applaudir(force=1){
 if(!ctx||ctx.state!=='running')return;const sr=ctx.sampleRate,D=2.8,b=ctx.createBuffer(2,sr*D,sr),N=Math.round(260*force)+60;
 for(let c=0;c<2;c++){const x=b.getChannelData(c);
  for(let i=0;i<N;i++){const t=Math.pow(Math.random(),.8)*(D-.1),s=Math.floor(t*sr),a=(.12+Math.random()*.2)*Math.min(1,t*5)*Math.min(1,(D-t)/1.3),k=.0025+Math.random()*.004;let y=0;for(let j=0;j<sr*.03&&s+j<x.length;j++){y=y*.55+(Math.random()*2-1)*.45;x[s+j]+=y*a*Math.exp(-j/sr/k)}}}
 const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=b;f.type='bandpass';f.frequency.value=1500;f.Q.value=.5;g.gain.value=1.6;n.connect(f).connect(g).connect(ctx.destination);n.start();
}
