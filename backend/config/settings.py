import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# En production, Render fournit ces valeurs via les variables d'environnement.
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "cle-de-dev-a-ne-pas-utiliser-en-prod")
DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"

ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
# Render donne automatiquement l'adresse publique du service.
if os.environ.get("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(os.environ["RENDER_EXTERNAL_HOSTNAME"])

INSTALLED_APPS = [
    "corsheaders",
    "meteo",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

# Pas de base de données : la météo vient de l'API Open-Meteo.
DATABASES = {}

# CORS : qui a le droit d'appeler l'API depuis un navigateur.
# En prod, mettre l'adresse Netlify, ex. https://mon-site.netlify.app
CORS_ALLOWED_ORIGINS = [
    origine.strip()
    for origine in os.environ.get("CORS_ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origine.strip()
]
# En développement, on accepte le front local quel que soit son port.
if DEBUG:
    CORS_ALLOWED_ORIGIN_REGEXES = [r"^http://localhost:\d+$"]

USE_TZ = True
