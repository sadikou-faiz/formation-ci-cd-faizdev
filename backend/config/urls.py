from django.urls import path

from meteo.views import meteo

urlpatterns = [
    path("api/meteo/", meteo),
]
