from django.test import SimpleTestCase

from citations.views import CITATIONS


class CitationTests(SimpleTestCase):
    def test_renvoie_une_citation(self):
        reponse = self.client.get("/api/citation/")

        self.assertEqual(reponse.status_code, 200)
        self.assertIn(reponse.json(), CITATIONS)

    def test_chaque_citation_a_un_texte_et_un_auteur(self):
        for citation in CITATIONS:
            self.assertTrue(citation["texte"])
            self.assertTrue(citation["auteur"])
