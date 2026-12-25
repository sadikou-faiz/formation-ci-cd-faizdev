import requests
from django.http import JsonResponse

from meteo.codes import decrire

# API publique Open-Meteo : gratuite, sans clé.
GEOCODAGE = "https://geocoding-api.open-meteo.com/v1/search"
PREVISIONS = "https://api.open-meteo.com/v1/forecast"


def meteo(request):
    ville = request.GET.get("ville", "").strip() or "Paris"

    try:
        # 1. Trouver les coordonnées de la ville.
        geo = requests.get(
            GEOCODAGE, params={"name": ville, "count": 1, "language": "fr"}, timeout=5
        )
        geo.raise_for_status()
        resultats = geo.json().get("results")
        if not resultats:
            return JsonResponse({"erreur": f"Ville « {ville} » introuvable"}, status=404)
        lieu = resultats[0]

        # 2. Récupérer la météo actuelle et les 7 prochains jours.
        prev = requests.get(
            PREVISIONS,
            params={
                "latitude": lieu["latitude"],
                "longitude": lieu["longitude"],
                "current": "temperature_2m,apparent_temperature,relative_humidity_2m,"
                "wind_speed_10m,weather_code,is_day",
                "daily": "weather_code,temperature_2m_max,temperature_2m_min",
                "timezone": "auto",
                "forecast_days": 7,
            },
            timeout=5,
        )
        prev.raise_for_status()
        donnees = prev.json()
    except requests.RequestException:
        # L'API externe ne répond pas (502 = Bad Gateway).
        return JsonResponse({"erreur": "Service météo indisponible"}, status=502)

    # 3. Renvoyer au front un JSON simple, en français.
    actuel = donnees["current"]
    description, icone = decrire(actuel["weather_code"])
    jours = donnees["daily"]

    return JsonResponse(
        {
            "ville": lieu["name"],
            "pays": lieu.get("country", ""),
            "actuel": {
                "temperature": round(actuel["temperature_2m"]),
                "ressenti": round(actuel["apparent_temperature"]),
                "humidite": actuel["relative_humidity_2m"],
                "vent": round(actuel["wind_speed_10m"]),
                "description": description,
                "icone": icone,
                "jour": bool(actuel["is_day"]),
            },
            "jours": [
                {
                    "date": date,
                    "min": round(t_min),
                    "max": round(t_max),
                    "description": decrire(code)[0],
                    "icone": decrire(code)[1],
                }
                for date, code, t_min, t_max in zip(
                    jours["time"],
                    jours["weather_code"],
                    jours["temperature_2m_min"],
                    jours["temperature_2m_max"],
                )
            ],
        }
    )
