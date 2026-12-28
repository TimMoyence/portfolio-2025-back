import { sansEspacesTypographiques } from '../../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import type { Atelier } from '../Atelier';
import { AUDIT_SEO_DIY } from './audit-seo-diy';
import { AUDIT_SEO_DIY_REFAIRE } from './refaire/audit-seo-diy';

const enonceDe = ({ consigne, matiere }: Atelier): string =>
  sansEspacesTypographiques(
    [consigne, ...matiere.flatMap(({ titre, texte }) => [titre, texte])].join(
      '\n',
    ),
  );

const corrigeDe = ({ corrige }: Atelier): string =>
  sansEspacesTypographiques(corrige);

const attenduDuBlocage = ({ criteres }: Atelier): string | undefined =>
  criteres.find(({ id }) => id === 'blocage')?.attendu;

const dansLOrdre = (texte: string, reperes: readonly string[]): void => {
  const places = reperes.map((repere) => texte.indexOf(repere));
  expect(places).not.toContain(-1);
  expect(places).toEqual([...places].sort((a, b) => a - b));
};

describe('ATE-7 · la place avant le titre', () => {
  it.each([
    [
      'fr',
      [
        '2 098 impressions, 0 clic, position moyenne 6,7',
        '1 981 de ces impressions tombent du 3 au 7 novembre 2026',
        'forum WordPress',
        'hébergeur',
      ],
    ],
    [
      'en',
      [
        '2,098 impressions, 0 clicks, average position 6.7',
        '1,981 of these impressions fall between 3 and 7 November 2026',
        'WordPress forum',
        'web host',
      ],
    ],
  ] as const)(
    'en %s, l’énoncé montre la place, les jours et les recherches',
    (langue, releves) => {
      const enonce = enonceDe(AUDIT_SEO_DIY[langue]);
      for (const releve of releves) expect(enonce).toContain(releve);
      expect(enonce).not.toMatch(/my main motivations|main pain points/u);
      expect(enonce).not.toMatch(/robots?\b|recherches automatiques/iu);
    },
  );

  it.each([
    [
      'fr',
      [
        'la place',
        'les jours',
        'les recherches',
        'écrivez un nouveau titre de 60 caractères au plus',
        'quel chiffre vous regarderez et quand',
      ],
    ],
    [
      'en',
      [
        'the position',
        'the days',
        'the searches',
        'write a new title of 60 characters at most',
        'which figure you will look at and when',
      ],
    ],
  ] as const)(
    'en %s, la consigne fait lire la place, les jours et les recherches avant le titre',
    (langue, etapes) => {
      dansLOrdre(AUDIT_SEO_DIY[langue].consigne, etapes);
    },
  );

  it.each([
    [
      'fr',
      [
        '2 098 impressions et aucun clic',
        '6,7 en moyenne, sur ces recherches-là',
        '1 981 impressions tombent en cinq jours',
        'Ces affichages ressemblent à des recherches automatiques ; je ne peux pas le prouver.',
        'Zéro clic ne condamne donc pas le titre',
        'Mon nouveau titre',
        'Dans 28 jours',
      ],
    ],
    [
      'en',
      [
        '2,098 impressions and no clicks',
        '6.7 on average, for these searches',
        '1,981 impressions fall within five days',
        'These impressions look like automated searches; I cannot prove it.',
        'Zero clicks does not condemn the title',
        'My new title',
        'In 28 days',
      ],
    ],
  ] as const)(
    'en %s, le corrigé garde la réserve et propose quand même un titre',
    (langue, etapes) => {
      const corrige = corrigeDe(AUDIT_SEO_DIY[langue]);
      dansLOrdre(corrige, etapes);
      expect(corrige).not.toMatch(
        /dixième place|tenth place|10[,.]7|robots?\b/iu,
      );
    },
  );

  it.each([
    ['fr', 'Toutes les pages de formation réunies : 2 930 impressions'],
    ['en', 'All course pages together: 2,930 impressions'],
  ] as const)(
    'en %s, 10,7 reste la moyenne de toutes les pages réunies',
    (langue, ensemble) => {
      const phrases = enonceDe(AUDIT_SEO_DIY[langue])
        .split(/(?<=\.)\s/u)
        .filter((phrase) => /10[,.]7/u.test(phrase));
      expect(phrases).toHaveLength(1);
      expect(phrases[0]).toContain(ensemble);
    },
  );

  it.each([
    [
      'fr',
      'ne semblent pas venir des lecteurs visés',
      'aucun résultat annoncé',
      'Un seul suffit',
    ],
    [
      'en',
      'do not seem to come from the intended readers',
      'no promised result',
      'One is enough',
    ],
  ] as const)(
    'en %s, douter des affichages ou nommer le défaut du titre suffit',
    (langue, ...attendus) => {
      const attendu = attenduDuBlocage(AUDIT_SEO_DIY[langue]);
      for (const passage of attendus) expect(attendu).toContain(passage);
    },
  );

  it.each([
    [
      'fr',
      ['la place', 'la recherche', 'le titre ou la description'],
      ['8,2 en moyenne', 'galette des rois Rezé', 'Le titre'],
    ],
    [
      'en',
      ['the position', 'the search', 'the title or the description'],
      ['8.2 on average', 'king cake Rezé', 'The title'],
    ],
  ] as const)(
    'en %s, le cas à refaire suit le même ordre',
    (langue, consigne, corrige) => {
      dansLOrdre(AUDIT_SEO_DIY_REFAIRE[langue].consigne, consigne);
      dansLOrdre(corrigeDe(AUDIT_SEO_DIY_REFAIRE[langue]), corrige);
    },
  );
});
