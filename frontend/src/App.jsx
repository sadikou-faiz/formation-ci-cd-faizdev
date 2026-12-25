import { useEffect, useState } from "react";

// Adresse de l'API Django : http://localhost:8000 en local,
// l'adresse Render en production (variable VITE_API_URL au moment du build).
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export default function App() {
  const [citation, setCitation] = useState(null);
  const [erreur, setErreur] = useState(false);

  async function chargerCitation() {
    setErreur(false);
    try {
      const reponse = await fetch(`${API_URL}/api/citation/`);
      if (!reponse.ok) throw new Error(reponse.status);
      setCitation(await reponse.json());
    } catch {
      setErreur(true);
    }
  }

  useEffect(() => {
    chargerCitation();
  }, []);

  return (
    <main>
      <h1>Citation du jour</h1>

      {erreur && <p className="erreur">L'API ne répond pas.</p>}

      {citation && !erreur && (
        <blockquote>
          <p>« {citation.texte} »</p>
          <footer>{citation.auteur}</footer>
        </blockquote>
      )}

      <button onClick={chargerCitation}>Nouvelle citation</button>
    </main>
  );
}
