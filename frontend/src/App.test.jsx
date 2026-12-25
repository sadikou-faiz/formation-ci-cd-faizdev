import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App.jsx";

// On simule l'API Django : le test du front ne dépend pas du back.
function simulerApi(...citations) {
  const fetchSimule = vi.fn();
  for (const citation of citations) {
    fetchSimule.mockResolvedValueOnce({ ok: true, json: async () => citation });
  }
  vi.stubGlobal("fetch", fetchSimule);
  return fetchSimule;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("affiche la citation renvoyée par l'API", async () => {
  simulerApi({ texte: "Testez tout.", auteur: "Faïz" });

  render(<App />);

  expect(await screen.findByText("« Testez tout. »")).toBeInTheDocument();
  expect(screen.getByText("Faïz")).toBeInTheDocument();
});

test("le bouton charge une nouvelle citation", async () => {
  const fetchSimule = simulerApi(
    { texte: "Première.", auteur: "A" },
    { texte: "Deuxième.", auteur: "B" }
  );

  render(<App />);
  await screen.findByText("« Première. »");
  await userEvent.click(screen.getByRole("button", { name: "Nouvelle citation" }));

  expect(await screen.findByText("« Deuxième. »")).toBeInTheDocument();
  expect(fetchSimule).toHaveBeenCalledTimes(2);
});

test("affiche un message si l'API ne répond pas", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("hors ligne")));

  render(<App />);

  expect(await screen.findByText("L'API ne répond pas.")).toBeInTheDocument();
});
