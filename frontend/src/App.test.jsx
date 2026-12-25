import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App.jsx";

const METEO_PARIS = {
  ville: "Paris",
  pays: "France",
  actuel: {
    temperature: 11,
    ressenti: 9,
    humidite: 90,
    vent: 6,
    description: "Couvert",
    icone: "nuageux",
    jour: true,
  },
  jours: ["25", "26", "27", "28", "29", "30", "31"].map((j) => ({
    date: `2026-12-${j}`,
    min: 3,
    max: 9,
    description: "Pluie",
    icone: "pluie",
  })),
};

// On simule l'API Django : le test du front ne dépend pas du back.
function simulerApi(...reponses) {
  const fetchSimule = vi.fn();
  for (const { ok = true, json } of reponses) {
    fetchSimule.mockResolvedValueOnce({ ok, json: async () => json });
  }
  vi.stubGlobal("fetch", fetchSimule);
  return fetchSimule;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("affiche la météo du jour et les 7 jours", async () => {
  simulerApi({ json: METEO_PARIS });

  render(<App />);

  expect(await screen.findByText("Paris")).toBeInTheDocument();
  expect(screen.getByText("11°")).toBeInTheDocument();
  expect(screen.getByText("Couvert")).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(7);
  expect(screen.getByText("Aujourd'hui")).toBeInTheDocument();
});

test("la recherche demande la météo de la ville tapée", async () => {
  const fetchSimule = simulerApi(
    { json: METEO_PARIS },
    { json: { ...METEO_PARIS, ville: "Lyon" } }
  );

  render(<App />);
  await screen.findByText("Paris");
  await userEvent.type(screen.getByLabelText("Ville"), "Lyon");
  await userEvent.click(screen.getByRole("button", { name: "Rechercher" }));

  expect(await screen.findByText("Lyon")).toBeInTheDocument();
  expect(fetchSimule).toHaveBeenLastCalledWith(expect.stringContaining("ville=Lyon"));
});

test("affiche l'erreur envoyée par l'API", async () => {
  simulerApi({ ok: false, json: { erreur: "Ville « Zz » introuvable" } });

  render(<App />);

  expect(await screen.findByText("Ville « Zz » introuvable")).toBeInTheDocument();
});

test("affiche un message si l'API ne répond pas", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

  render(<App />);

  expect(await screen.findByText("L'API ne répond pas.")).toBeInTheDocument();
});
