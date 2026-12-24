# Parler en public (PWA)

Site statique installable, sans étape de compilation.

## Essayer en local
    python3 -m http.server 8000
Puis ouvrir http://localhost:8000. Ouvrir `index.html` directement ne suffit pas : l'installation et le mode hors connexion demandent un serveur.

## Mettre en ligne
Déposer tout le dossier chez un hébergeur statique (GitHub Pages, Netlify, Cloudflare Pages…). HTTPS est obligatoire pour le micro et l'installation. Un sous-dossier convient : les chemins sont relatifs.

À chaque mise à jour, augmenter `VERSION` dans `sw.js`.

## Données
Progression et textes : localStorage. Enregistrements : IndexedDB. Rien n'est envoyé à un serveur.
