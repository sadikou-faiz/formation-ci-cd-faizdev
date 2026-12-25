import random

from django.http import JsonResponse

CITATIONS = [
    {"texte": "Le code qui n'est pas testé est un code cassé.", "auteur": "Proverbe de dev"},
    {"texte": "Déployer le vendredi, c'est vivre dangereusement.", "auteur": "Tous les devs"},
    {"texte": "Si ça marche sur ta machine, on livre ta machine.", "auteur": "Docker, en gros"},
    {"texte": "Un test rouge vaut mieux qu'un client en colère.", "auteur": "La CI"},
]


def citation_aleatoire(request):
    return JsonResponse(random.choice(CITATIONS))
