# Parler en public (PWA)

Application statique installable, sans étape de compilation ni dépendance.

- `js/data.js` : leçons, exercices, sujets, virelangues (tout le contenu à modifier)
- `js/donnees.js` : état, reprise des anciennes données, séance du jour
- `js/micro.js` : enregistrement et mesure des pauses
- `js/scene-live.js` : moteur des exercices (préparation, parole, bilan)
- `js/salle.js` : le public qui réagit à la voix pendant l'exercice
- `js/scene.js`, `js/images.js`, `js/personnage.js` : décors, dessins et personnage
- `js/affiche.js` : affiche à partager, `js/sons.js` : applaudissements
- `js/vues/` : un fichier par écran

## Essayer en local
    python3 -m http.server 8000
Puis ouvrir http://localhost:8000. Ouvrir `index.html` directement ne suffit pas : l'installation et le mode hors connexion demandent un serveur.

## Mettre en ligne
Déposer tout le dossier chez un hébergeur statique (GitHub Pages, Netlify, Cloudflare Pages…). HTTPS est obligatoire pour le micro et l'installation. Un sous-dossier convient : les chemins sont relatifs.

À chaque mise à jour, augmenter `VERSION` dans `sw.js` (et y ajouter tout nouveau fichier). L'application propose alors la mise à jour.

## Données
Progression et textes : localStorage. Enregistrements : IndexedDB. Rien n'est envoyé à un serveur.
