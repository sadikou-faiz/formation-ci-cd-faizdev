# Formation CI/CD : Météo

Une appli météo (aujourd'hui + 7 jours) pour apprendre le CI/CD :
un front **React** (Netlify) qui appelle une API **Django** (Render), qui appelle elle-même
l'API publique [Open-Meteo](https://open-meteo.com) (gratuite, sans clé). Le tout dans un seul dépôt.

```
Navigateur ──GET /api/meteo/?ville=Lyon──→ Django ──→ Open-Meteo (coordonnées puis prévisions)
           ←──── JSON simple, en français ────┘
```

```
push / PR ─→ GitHub Actions (CI)
              ├─ tests React
              └─ tests Django (dans Docker)
                    │
                    ▼ si les DEUX sont verts (et seulement sur main)
              CD ─┬─→ deploy-front → Netlify : React en ligne
                  │                              ↓ appelle l'API
                  └─→ deploy-back  → Render  : Django en ligne
```

Tout passe par GitHub Actions : un seul test rouge, et ni le front ni le back ne sont déployés.

## Structure

```
frontend/                 React (Vite) + tests Vitest
backend/                  Django + tests + Dockerfile
.github/workflows/ci.yml  la CI/CD
render.yaml               la config Render
```

## Lancer en local

Back (port 8000) :

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate        # Mac/Linux : source .venv/bin/activate
pip install -r requirements.txt
python manage.py test
python manage.py runserver
```

Front (port 5173) :

```bash
cd frontend
npm install
npm test
npm run dev
```

Back avec Docker (comme en production) :

```bash
cd backend
docker build -t backend .
docker run --rm backend python manage.py test
docker run --rm -p 8000:8000 backend
```

## Mettre en ligne

### 1. Le back sur Render (en premier : le front a besoin de son adresse)

1. Render → **New → Blueprint** → choisir ce dépôt. Render lit `render.yaml`.
2. Remplir `CORS_ALLOWED_ORIGINS` plus tard, une fois l'adresse Netlify connue.
3. Noter l'adresse de l'API, ex. `https://formation-ci-cd-api.onrender.com`.
4. Service → *Settings → Deploy Hook* : copier l'adresse, et la mettre dans GitHub en secret `RENDER_DEPLOY_HOOK_URL`.

L'auto-deploy de Render est coupé (`autoDeployTrigger: "off"`) : c'est le job `deploy-back` de GitHub Actions qui appelle le Deploy Hook, une fois les tests verts.

> Offre gratuite : le service s'endort après 15 min sans visite, le premier appel peut prendre ~50 s.

### 2. Le front sur Netlify

1. Netlify → créer un site lié au dépôt, puis **désactiver ses builds automatiques** (*Site configuration → Build & deploy → Stop builds*) : c'est GitHub Actions qui déploie.
2. Dans GitHub → *Settings → Secrets and variables → Actions* :
   - secret `NETLIFY_AUTH_TOKEN` : un jeton personnel Netlify (*User settings → Applications*)
   - secret `NETLIFY_SITE_ID` : l'identifiant du site (*Site configuration → Site details*)
   - variable `VITE_API_URL` : l'adresse Render de l'étape 1
3. Retour sur Render : mettre l'adresse Netlify dans `CORS_ALLOWED_ORIGINS`.

## La démo qui fait comprendre la CI

Casser un test exprès (ex. dans `backend/meteo/tests.py`), pousser :
le job devient rouge, **rien n'est déployé**, ni sur Netlify ni sur Render.
