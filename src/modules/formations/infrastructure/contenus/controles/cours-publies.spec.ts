import { instantanesLivres } from '../../../../../../test/helpers/formations/cours/instantane-de-cours';
import { buildCoursDeBriques } from '../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import {
  buildEcransV3Conformes,
  buildLeconV3,
  buildReflexionV3,
} from '../../../../../../test/factories/formations/cours/gabarit-v3.factory';
import { lireCoursStocke } from '../../../domain/cours/stockage/CoursStocke';
import { verifierStructure } from '../../../domain/cours/structure/StructureCours';
import { CONTENUS } from '..';

const COURS_DE_BTS = [
  'b1-01',
  'b1-02',
  'b1-03',
  'b1-04',
  'b1-05',
  'b1-06',
  'b1-07',
  'b1-08',
  'b1-09',
  'b1-10',
  'b1-11',
  'b1-12',
  'b2-01',
  'b2-02',
  'b2-03',
  'b2-04',
  'b2-05',
  'b2-06',
  'b2-07',
  'b2-08',
  'b2-09',
];

describe('B3R-2 · vingt et un cours, tous de BTS', () => {
  const slugs = CONTENUS.map(({ slug }) => slug);

  it('publie les douze cours de première année et les neuf de seconde', () => {
    expect(slugs).toHaveLength(COURS_DE_BTS.length);
    expect(new Set(slugs.map((slug) => slug.slice(0, 5)))).toEqual(
      new Set(COURS_DE_BTS),
    );
  });

  it('ne laisse à l’ancien gabarit que les cours déjà donnés et ceux dont la refonte suit', () => {
    expect(
      new Set(
        CONTENUS.filter(
          ({ gabarit }) => gabarit !== 'v4' && gabarit !== 'epreuve',
        ).map(({ slug }) => slug.slice(0, 5)),
      ),
    ).toEqual(
      new Set(
        COURS_DE_BTS.filter(
          (code) =>
            ![
              'b1-05',
              'b1-06',
              'b1-07',
              'b1-08',
              'b1-09',
              'b1-10',
              'b1-11',
              'b1-12',
              'b2-08',
              'b2-09',
            ].includes(code),
        ),
      ),
    );
  });

  it('garde un instantané par cours publié, aucun autre', () => {
    expect(new Set(instantanesLivres())).toEqual(new Set(COURS_DE_BTS));
  });

  it('ne passe plus au B3-02 ses leçons sans exercice, dérogation d’un cours retiré', () => {
    const ecrans = buildEcransV3Conformes();
    const lecon = buildLeconV3('B3-02-A3-02-COURS-IA-ANALYSTE');
    const cours = lireCoursStocke(
      buildCoursDeBriques(
        [
          ...ecrans.slice(0, -1),
          buildReflexionV3('B3-02-A3-01-REFLEXION'),
          lecon,
          ...ecrans.slice(-1),
        ],
        { gabarit: 'v3', slug: 'b3-02-formules-et-ia-analyste' },
      ),
    );

    expect(
      verifierStructure(cours).map(({ regle, ecran }) => ({ regle, ecran })),
    ).toContainEqual({ regle: 'gabarit-cycle', ecran: lecon.screenId });
  });
});
