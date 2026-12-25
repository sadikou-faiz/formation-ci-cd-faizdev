from django.urls import path

from citations.views import citation_aleatoire

urlpatterns = [
    path("api/citation/", citation_aleatoire),
]
