# Traduction des codes météo WMO renvoyés par Open-Meteo
# en une description française et un nom d'icône pour le front.
CODES_METEO = {
    0: ("Ciel dégagé", "soleil"),
    1: ("Plutôt dégagé", "peu-nuageux"),
    2: ("Partiellement nuageux", "peu-nuageux"),
    3: ("Couvert", "nuageux"),
    45: ("Brouillard", "brouillard"),
    48: ("Brouillard givrant", "brouillard"),
    51: ("Bruine légère", "bruine"),
    53: ("Bruine", "bruine"),
    55: ("Bruine dense", "bruine"),
    56: ("Bruine verglaçante", "bruine"),
    57: ("Bruine verglaçante", "bruine"),
    61: ("Pluie faible", "pluie"),
    63: ("Pluie", "pluie"),
    65: ("Forte pluie", "pluie"),
    66: ("Pluie verglaçante", "pluie"),
    67: ("Pluie verglaçante", "pluie"),
    71: ("Neige faible", "neige"),
    73: ("Neige", "neige"),
    75: ("Forte neige", "neige"),
    77: ("Grains de neige", "neige"),
    80: ("Averses", "pluie"),
    81: ("Averses", "pluie"),
    82: ("Fortes averses", "pluie"),
    85: ("Averses de neige", "neige"),
    86: ("Averses de neige", "neige"),
    95: ("Orage", "orage"),
    96: ("Orage avec grêle", "orage"),
    99: ("Orage avec grêle", "orage"),
}


def decrire(code):
    return CODES_METEO.get(code, ("Inconnu", "nuageux"))
