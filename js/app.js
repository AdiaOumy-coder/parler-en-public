// Navigation, installation et mises à jour.
import {$,toast} from './outils.js';
import * as accueil from './vues/accueil.js';
import * as lecons from './vues/lecons.js';
import * as train from './vues/entrainement.js';
import * as disc from './vues/discours.js';
import * as progres from './vues/progres.js';
import * as reglages from './vues/reglages.js';
import * as soiree from './vues/soiree.js';

export const install={faite:matchMedia('(display-mode: standalone)').matches||!!navigator.standalone,invite:null,change:null,
 async lancer(){const i=this.invite;if(!i)return;this.invite=null;i.prompt();await i.userChoice;this.change?.()}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install.invite=e;install.change?.()});
addEventListener('appinstalled',()=>{install.faite=true;install.change?.()});

// Adresse → [écran, onglet actif, titre]
const R={accueil:[accueil.vue,'accueil',accueil],lecons:[lecons.vue,'lecons',lecons],lecon:[lecons.lecon,'lecons',lecons],entrainement:[train.vue,'entrainement',train],ex:[train.exo,'entrainement',train],discours:[disc.vue,'discours',disc],repeter:[disc.repeter,'discours',disc],prompteur:[disc.lire,'discours',disc],progres:[progres.vue,'progres',progres],reglages:[reglages.vue,'reglages',reglages],soiree:[soiree.vue,'entrainement',soiree],
 parcours:[lecons.vue,'lecons',lecons],atelier:[disc.vue,'discours',disc],scene:[train.vue,'entrainement',train]}; // anciennes adresses
let quitter,premier=true;
function aller(){
 try{quitter?.()}catch(e){console.error(e)}quitter=null;document.body.classList.remove('live');
 const h=location.hash.slice(1)||'accueil',i=h.indexOf('-'),nom=i<0?h:h.slice(0,i),arg=i<0?'':h.slice(i+1);let r=R[nom]||R.accueil;if(nom==='discours'&&arg)r=[disc.un,'discours',disc];
 const el=document.createElement('div');$('main').replaceChildren(el);scrollTo(0,0);
 const q=arg?r[0](el,arg,aller):r[0](el,aller);if(typeof q==='function')quitter=q;
 document.querySelectorAll('#nav a').forEach(a=>a.hash==='#'+r[1]?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=(r[2].titre==='Accueil'?'':r[2].titre+' - ')+'Parler en public';if(!premier)$('h1',el)?.focus({preventScroll:true});premier=false;
}
addEventListener('hashchange',aller);aller();

if('serviceWorker'in navigator)(async()=>{
 try{const avait=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('sw.js');let clic=false;
  const dire=w=>toast('Une nouvelle version est prête.','Mettre à jour',()=>{clic=true;w.postMessage('activer')},0);
  if(r.waiting&&avait)dire(r.waiting);
  r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)dire(w)})});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(clic)location.reload()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
 }catch(e){console.warn('Mode hors connexion indisponible',e)}
})();
