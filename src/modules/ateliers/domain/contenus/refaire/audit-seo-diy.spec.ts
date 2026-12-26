import { sansEspacesTypographiques } from '../../../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import { AUDIT_SEO_DIY } from '../audit-seo-diy';
import { AUDIT_SEO_DIY_REFAIRE } from './audit-seo-diy';

const phraseQuiDit = (texte: string, repere: string): string | undefined =>
  sansEspacesTypographiques(texte)
    .split(/(?<=\.)\s/u)
    .find((phrase) => phrase.includes(repere));

describe('ATE-8 · un relevé ne vaut que pour ce qu’il mesure', () => {
  it.each([
    ['fr', '8,2', 'en moyenne pour la page', 'galette des rois Rezé'],
    ['en', '8.2', 'on average for the page', 'king cake Rezé'],
  ] as const)(
    'en %s, la position est celle de la page, pas de la recherche',
    (langue, position, page, recherche) => {
      const { corrige } = AUDIT_SEO_DIY_REFAIRE[langue];

      expect(phraseQuiDit(corrige, position)).toContain(page);
      expect(phraseQuiDit(corrige, position)).not.toContain(recherche);
      expect(phraseQuiDit(corrige, recherche)).toBeDefined();
    },
  );

  it.each([
    [
      'fr',
      'Quelques recherches qui affichent la page, résumées',
      'une porte sur l’automatisation',
      'les recherches lues parlent surtout d’autre chose',
      'les recherches parlent d’autre chose',
    ],
    [
      'en',
      'Some searches that show the page, summarised',
      'one is about automation',
      'the searches I read are mostly about something else',
      'the searches are about something else',
    ],
  ] as const)(
    'en %s, les recherches lues ne valent pas pour toutes',
    (langue, titre, enSujet, lues, toutes) => {
      const { matiere, corrige } = AUDIT_SEO_DIY[langue];

      expect(matiere.find((piece) => piece.titre === titre)?.texte).toContain(
        enSujet,
      );
      expect(corrige).toContain(lues);
      expect(corrige).not.toContain(toutes);
      expect(JSON.stringify(matiere)).not.toMatch(
        /recherches automatiques|automated searches/iu,
      );
    },
  );
});
