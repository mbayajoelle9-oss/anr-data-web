# ANR Data — Interface web

Front web du système de l'Agence Nationale de Renseignements (ANR) (poste de commandement). **React + Vite + React Router**.
Consomme l'API `conadesi-data-api`.

## Démarrage

```bash
npm install
cp .env.example .env     # régler VITE_API_URL vers l'API
npm run dev              # http://localhost:3000
```

Connexion avec le compte admin créé par le seed de l'API (`admin` / mot de passe défini dans l'API).

## Modules

- **Tableau de bord** — compteurs temps réel + dernières alertes.
- **Agents** — liste + recherche, fiche complète, création/édition, fiche PDF, carte de service + QR.
- **Affectations / Missions** — suivi, ordre de mission PDF.
- **Vérification carte** — contrôle d'authenticité par matricule (cible du QR).
- **SOS Info** — alertes terrain (liste, détail, médias, changement de statut) + **Dashboard IA** (zones sensibles, indice de risque, répartitions).
- **Administration** — référentiels de configuration, gestion des utilisateurs (admin / secrétariat).

## Build & déploiement

```bash
npm run build            # génère dist/
```

Déployable sur Render (Static Site) ou Vercel/Netlify. Définir `VITE_API_URL` sur l'URL publique de l'API et ajouter cette origine dans `CORS_ORIGINS` côté API.

> Application « single-page » : configurer une règle de rewrite `/* → /index.html` sur l'hébergeur.
