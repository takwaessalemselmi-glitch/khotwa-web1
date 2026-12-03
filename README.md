# Khotwa (Objectif 3)
Plateforme d'orientation pour les étudiants tunisiens (Bac, Prépa, Licence).

## Structure
```
khotwa-web/
├── frontend/   Pages HTML, css/style.css et js/ (ce que voit l'utilisateur)
├── backend/    db.json (la base) et package.json (json-server, l'API simulée)
├── .vscode/    Démarrage automatique de l'API à l'ouverture du dossier
├── start.bat   Double-clic Windows : démarre tout et ouvre le site
└── package.json
```

## Lancer le projet
1. Ouvrir le dossier dans VS Code : l'API démarre toute seule (autoriser les tâches automatiques la première fois).
   Sinon : `npm start` dans un terminal, ou double-clic sur `start.bat` (Windows).
2. Ouvrir http://localhost:3001/index.html (le frontend est servi par json-server).

## Disposition
- Application à menu latéral (droite), en-tête avec recherche et notifications, pages Papiers et Astuces en vue liste + détail (js/layout.js construit le menu et l'en-tête de toutes les pages).

## Orientation (Bac et Prépa)
- Données issues des guides officiels : `backend/db.json` contient `sections` (formules FG 2026), `formations` (108 lignes du guide Bac 2026), `prepaSpecs` (EPT, SUP'COM, ENSI, ENIT), `regions` et `domaines`.
- Bac : T = FG + matières de la formation, +7 % si la formation est dans la même zone que la région du bachelier (التنفيل الجغرافي) et si elle est éligible (hors médecine et cycles préparatoires).
- Prépa : le rang de l'étudiant est comparé au rang du dernier admis.
- Chances : مضمون / ممكن برشا / مش مضمون / صعيب (seuils dans frontend/js/orient.js). Résultat indicatif.
- Rêves : 10 choix pour le Bac, 5 pour la Prépa (constante MAXC dans orient.js).

## Notes
- Langue du site : الدارجة التونسية (écrite en lettres arabes, affichage de droite à gauche). Les textes se trouvent dans frontend/*.html, frontend/js/*.js et backend/db.json.
- Comptes sans email : pseudo + mot de passe (simulation, mot de passe en clair dans backend/db.json).
- Coefficients du FG, offres et checklists : exemples à vérifier avec les sources officielles.
