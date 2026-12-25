import { useEffect, useState } from "react";
import { Droplets, LoaderCircle, MapPin, Search, Thermometer, Wind } from "lucide-react";
import IconeMeteo from "./IconeMeteo.jsx";

// Adresse de l'API Django : http://localhost:8000 en local,
// l'adresse Render en production (variable VITE_API_URL au moment du build).
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

function nomDuJour(date, index) {
  if (index === 0) return "Aujourd'hui";
  const jour = new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "short" });
  return jour.charAt(0).toUpperCase() + jour.slice(1).replace(".", "");
}

export default function App() {
  const [recherche, setRecherche] = useState("");
  const [meteo, setMeteo] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [chargement, setChargement] = useState(false);

  async function chargerMeteo(ville) {
    setChargement(true);
    setErreur(null);
    try {
      const reponse = await fetch(`${API_URL}/api/meteo/?ville=${encodeURIComponent(ville)}`);
      const donnees = await reponse.json().catch(() => ({}));
      if (reponse.ok) setMeteo(donnees);
      else setErreur(donnees.erreur || "L'API ne répond pas.");
    } catch {
      // Le back est injoignable (éteint, CORS refusée, pas de réseau...).
      setErreur("L'API ne répond pas.");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerMeteo("Paris");
  }, []);

  function rechercher(evenement) {
    evenement.preventDefault();
    if (recherche.trim()) chargerMeteo(recherche.trim());
  }

  // Bornes de la semaine, pour dessiner les barres de température.
  const minSemaine = meteo ? Math.min(...meteo.jours.map((j) => j.min)) : 0;
  const maxSemaine = meteo ? Math.max(...meteo.jours.map((j) => j.max)) : 0;
  const ecart = Math.max(maxSemaine - minSemaine, 1);

  const ambiance = meteo
    ? `ambiance-${meteo.actuel.jour ? meteo.actuel.icone : "nuit"}`
    : "ambiance-nuageux";

  return (
    <div className={`page ${ambiance}`}>
      <main>
        <form className="recherche" onSubmit={rechercher}>
          <Search size={20} />
          <input
            aria-label="Ville"
            placeholder="Rechercher une ville…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <button type="submit">Rechercher</button>
        </form>

        {erreur && <p className="erreur">{erreur}</p>}

        {!meteo && chargement && (
          <LoaderCircle className="chargement" size={48} aria-label="Chargement" />
        )}

        {meteo && (
          <div className={chargement ? "contenu attenue" : "contenu"}>
            <section className="aujourdhui">
              <div>
                <h1>
                  <MapPin size={28} /> {meteo.ville}
                </h1>
                <p className="pays">{meteo.pays}</p>
                <p className="temperature">{meteo.actuel.temperature}°</p>
                <p className="description">{meteo.actuel.description}</p>
              </div>
              <IconeMeteo
                icone={meteo.actuel.icone}
                nuit={!meteo.actuel.jour}
                className="grande-icone"
                size={180}
              />
            </section>

            <section className="details">
              <div className="detail">
                <Thermometer size={22} />
                <span>Ressenti</span>
                <strong>{meteo.actuel.ressenti}°</strong>
              </div>
              <div className="detail">
                <Droplets size={22} />
                <span>Humidité</span>
                <strong>{meteo.actuel.humidite} %</strong>
              </div>
              <div className="detail">
                <Wind size={22} />
                <span>Vent</span>
                <strong>{meteo.actuel.vent} km/h</strong>
              </div>
            </section>

            <section className="semaine" aria-label="Prévisions sur 7 jours">
              {meteo.jours.map((jour, index) => (
                <article className="jour" key={jour.date} title={jour.description}>
                  <span className="nom-jour">{nomDuJour(jour.date, index)}</span>
                  <IconeMeteo icone={jour.icone} size={36} />
                  <span className="max">{jour.max}°</span>
                  <div className="barre">
                    <div
                      className="barre-remplie"
                      style={{
                        bottom: `${((jour.min - minSemaine) / ecart) * 100}%`,
                        top: `${((maxSemaine - jour.max) / ecart) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="min">{jour.min}°</span>
                </article>
              ))}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
