import { mapperAuMoinsUn } from '../../../../../common/domain/objets/au-moins-un';
import {
  buildAnswerRecord,
  buildSessionRecord,
} from '../../../../../../test/factories/formations/formation.factory';
import { COURS_SERVIS_ET_BAREMES } from '../../../../../../test/factories/formations/votes-des-cours-servis.factory';
import {
  ecranDeLaLecon,
  reponseAcquise,
  retourEtudiant,
  seReprend,
  type ReponseRecue,
} from './RetourEtudiant';

const solution = (pieges: number) => ({
  valeur: 'a',
  pieges: Array.from({ length: pieges }, (_, rang) => ({
    valeur: String(rang),
    misconception: 'base-arrivee' as const,
  })),
});

describe('seReprend', () => {
  it.each([
    ['numeric', 0, true],
    ['vote', 1, false],
    ['vote', 2, true],
    ['classement', 3, false],
    ['feuille', 3, false],
  ] as const)('%s à %i piège(s) : %s', (type, pieges, attendu) => {
    expect(seReprend({ type }, solution(pieges))).toBe(attendu);
  });

  it('refuse un vote sans solution connue', () => {
    expect(seReprend({ type: 'vote' }, null)).toBe(false);
  });
});

describe('reponseAcquise', () => {
  const recue = (surcharges: Partial<ReponseRecue>): ReponseRecue => ({
    ...buildAnswerRecord({ correcte: false }),
    ...surcharges,
  });
  const essai = (correcte: boolean) => ({
    valeur: 1,
    correcte,
    misconception: null,
  });

  it.each([
    ['première juste', { correcte: true }, true],
    ['première fausse', {}, false],
    ['second essai juste', { secondEssai: essai(true) }, true],
    ['second essai faux', { secondEssai: essai(false) }, false],
  ] as const)('%s : %o → %s', (_cas, surcharges, attendu) => {
    expect(reponseAcquise(recue(surcharges))).toBe(attendu);
  });
});

describe('ESS-2 · les productions des cours publiés', () => {
  const PRODUCTIONS = COURS_SERVIS_ET_BAREMES.flatMap(({ cours, bareme }) =>
    bareme.questions
      .filter(({ type }) => type !== 'vote' && type !== 'numeric')
      .map(({ id, type }) => ({
        id,
        type,
        corriger: (etat: 'en_cours' | 'terminee', sansExplication = false) =>
          retourEtudiant(
            buildSessionRecord({ courseSlug: cours.slug, bareme, etat }),
            sansExplication
              ? {
                  ...cours,
                  ecrans: mapperAuMoinsUn(cours.ecrans, (ecran) => ({
                    ...ecran,
                    correctionSurPlace: undefined,
                  })),
                }
              : cours,
            buildAnswerRecord({
              questionId: id,
              seed: bareme.tirages[0].seed,
              correcte: false,
            }),
          ),
      })),
  );
  const production = (id: string) => {
    const trouvee = PRODUCTIONS.find((candidate) => candidate.id === id);
    if (trouvee === undefined) {
      throw new Error(`Production absente des cours publiés : ${id}`);
    }
    return trouvee;
  };

  it('compte des feuilles, des tableaux, des classements et des énigmes', () => {
    expect(new Set(PRODUCTIONS.map(({ type }) => type))).toEqual(
      new Set(['feuille', 'tableau', 'classement', 'enigme']),
    );
  });

  it.each(PRODUCTIONS.map((visee) => [visee.id, visee] as const))(
    '%s · sert un calcul ou une bonne réponse une fois corrigée',
    (_id, { corriger }) => {
      const { calcul, bonneReponse } = corriger('terminee');

      expect(calcul ?? bonneReponse ?? '').not.toBe('');
      expect(corriger('terminee', true)).toMatchObject({
        calcul: null,
        bonneReponse: expect.stringMatching(/\S/) as unknown,
      });
    },
  );

  it('explique chaque cellule d une feuille, dans l ordre du cours', () => {
    const { corriger } = production('b1-01-a1-tableur-clients');

    expect(corriger('en_cours').calcul).toBeNull();
    expect(
      corriger('terminee')
        .calcul?.split('\n')
        .map((explication) => explication.split(' : ')[0]),
    ).toEqual(['B6', 'C2 à C5', 'C6']);
  });
});

describe('ecranDeLaLecon', () => {
  const remediations = { 'base-arrivee': 'E-LECON' };

  it.each([
    ['base-arrivee', 'E-LECON'],
    ['inconnue', null],
    ['toString', null],
    [null, null],
  ])('%s → %s', (confusion, attendu) => {
    expect(ecranDeLaLecon(remediations, confusion)).toBe(attendu);
  });
});
