from unittest.mock import Mock, patch

import requests
from django.test import SimpleTestCase

# Réponses simulées d'Open-Meteo : les tests ne dépendent pas d'Internet.
GEO_PARIS = {"results": [{"name": "Paris", "country": "France", "latitude": 48.85, "longitude": 2.35}]}
PREVISIONS = {
    "current": {
        "temperature_2m": 10.7,
        "apparent_temperature": 9.4,
        "relative_humidity_2m": 90,
        "wind_speed_10m": 5.8,
        "weather_code": 3,
        "is_day": 1,
    },
    "daily": {
        "time": [f"2026-12-{j}" for j in range(25, 32)],
        "weather_code": [0, 1, 3, 45, 61, 71, 95],
        "temperature_2m_min": [2.4] * 7,
        "temperature_2m_max": [8.6] * 7,
    },
}


def reponse(json):
    return Mock(json=lambda: json)


@patch("meteo.views.requests.get")
class MeteoTests(SimpleTestCase):
    def test_renvoie_la_meteo_du_jour_et_des_7_jours(self, faux_get):
        faux_get.side_effect = [reponse(GEO_PARIS), reponse(PREVISIONS)]

        r = self.client.get("/api/meteo/?ville=Paris")

        self.assertEqual(r.status_code, 200)
        donnees = r.json()
        self.assertEqual(donnees["ville"], "Paris")
        self.assertEqual(donnees["actuel"]["temperature"], 11)
        self.assertEqual(donnees["actuel"]["description"], "Couvert")
        self.assertEqual(len(donnees["jours"]), 7)
        self.assertEqual(donnees["jours"][0]["icone"], "soleil")
        self.assertEqual(donnees["jours"][6]["icone"], "orage")

    def test_ville_introuvable_renvoie_404(self, faux_get):
        faux_get.return_value = reponse({})

        r = self.client.get("/api/meteo/?ville=Zzzzz")

        self.assertEqual(r.status_code, 404)

    def test_service_meteo_en_panne_renvoie_502(self, faux_get):
        faux_get.side_effect = requests.Timeout()

        r = self.client.get("/api/meteo/?ville=Paris")

        self.assertEqual(r.status_code, 502)
