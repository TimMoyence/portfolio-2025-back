import {
  QUESTION_PAIRS_TEST,
  TENTATIVES_MAX_DE_TEST,
} from '../../../../../../test/factories/formations/cours/cours.factory';
import {
  buildCoursDeBriques,
  buildEcranDeBrique,
} from '../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import { buildVoteStocke } from '../../../../../../test/factories/formations/cours/questions-stockees.factory';
import { installerSecretDeJalons } from '../../../../../../test/helpers/formations/seance/env-formations';
import {
  BINAIRE,
  CALCUL,
  CALCUL_DE_LA_FEUILLE,
  CLASSEMENT,
  FEUILLE,
  FEUILLE_FAUSSE,
  FEUILLE_JUSTE,
  INDICE_DU_PIEGE,
  LECON,
  monterLePoste,
  NOMBRE,
  PART,
  PART_SANS_EXPLICATION,
} from '../../../../../../test/helpers/formations/seance/poste-etudiant';
import {
  CONFUSIONS,
  phraseEtudiante,
  type ConfusionId,
} from '../../../domain/cours/banque/confusions';
import { lireCoursStocke } from '../../../domain/cours/stockage/CoursStocke';
import { NE_SAIT_PAS } from '../../../domain/notation/GradingCore';

const LONGUEUR_MAX_D_UN_INDICE = 110;
const PHRASE_COMMUNE =
  'Relisez la question : que cherche-t-on, et avec quelles données ?';
const SANS_CORRECTION = { calcul: null, bonneReponse: null, lecon: null };
const VERDICT_TU = {
  correcte: null,
  misconception: null,
  libelleConfusion: null,
  indice: null,
  secondEssaiOuvert: false,
  ...SANS_CORRECTION,
};

describe('ESS-2 · un indice, puis le calcul', () => {
  installerSecretDeJalons();
  let poste: ReturnType<typeof monterLePoste>;

  beforeEach(() => {
    poste = monterLePoste();
  });

  it('donne la phrase du piège, sans calcul, leçon ni bonne réponse', async () => {
    const verdict = await poste.repondre(PART, 'quarante');

    expect(verdict).toMatchObject({
      correcte: false,
      indice: INDICE_DU_PIEGE,
      secondEssaiOuvert: true,
      ...SANS_CORRECTION,
    });
    expect(JSON.stringify(verdict)).not.toMatch(/vingt|20 %|0,2/);
  });

  it('donne la phrase étudiante de la confusion quand le piège n en porte pas', async () => {
    expect(await poste.repondre(PART, 'cinq-cents')).toMatchObject({
      indice: phraseEtudiante('base-inversee'),
      secondEssaiOuvert: true,
    });
  });

  it.each([
    ['un nombre hors de tout piège', NOMBRE, 42],
    ['« Je ne sais pas »', PART, NE_SAIT_PAS],
  ])('donne la phrase commune pour %s', async (_cas, question, valeur) => {
    expect(await poste.repondre(question, valeur)).toMatchObject({
      correcte: false,
      indice: PHRASE_COMMUNE,
      secondEssaiOuvert: true,
      ...SANS_CORRECTION,
    });
  });

  it('donne le calcul dès une première réponse juste', async () => {
    expect(await poste.repondre(PART, 'vingt')).toMatchObject({
      correcte: true,
      indice: null,
      secondEssaiOuvert: false,
      calcul: CALCUL,
      bonneReponse: '20 %',
      lecon: null,
    });
  });

  it.each([
    ['faux', 'cinq-cents', false],
    ['juste', 'vingt', true],
  ])(
    'donne le calcul et la leçon après un second essai %s',
    async (_cas, valeur, correcte) => {
      await poste.repondre(PART, 'quarante');

      expect(await poste.reprendre(PART, valeur)).toMatchObject({
        correcte,
        indice: null,
        secondEssaiOuvert: false,
        calcul: CALCUL,
        bonneReponse: '20 %',
        lecon: LECON,
      });
    },
  );

  it('ne nomme aucune leçon sans confusion reconnue', async () => {
    await poste.repondre(NOMBRE, 42);

    expect(await poste.reprendre(NOMBRE, 43)).toMatchObject({
      calcul: CALCUL,
      lecon: null,
    });
  });

  it('corrige tout de suite une question à un seul distracteur', async () => {
    expect(await poste.repondre(BINAIRE, 'non')).toMatchObject({
      correcte: false,
      indice: null,
      secondEssaiOuvert: false,
      calcul: CALCUL,
      lecon: LECON,
    });
  });

  it('sert la bonne réponse seule quand la version publiée n explique rien', async () => {
    const premier = await poste.repondre(PART_SANS_EXPLICATION, 'quarante');
    const second = await poste.reprendre(PART_SANS_EXPLICATION, 'cinq-cents');

    expect(premier).toMatchObject(SANS_CORRECTION);
    expect(second).toMatchObject({ calcul: null, bonneReponse: '20 %' });
  });

  describe('après un rechargement', () => {
    it('rend l indice et le second essai ouvert, sans correction', async () => {
      await poste.repondre(PART, 'quarante');

      const relue = await poste.relire(PART);

      expect(relue).toMatchObject({
        valeur: 'quarante',
        correcte: false,
        indice: INDICE_DU_PIEGE,
        secondEssaiOuvert: true,
        secondEssai: null,
        ...SANS_CORRECTION,
      });
      expect(JSON.stringify(relue)).not.toMatch(/vingt|20 %/);
    });

    it('rend les deux réponses, le calcul et la leçon', async () => {
      await poste.repondre(PART, 'quarante');
      await poste.reprendre(PART, 'vingt');

      expect(await poste.relire(PART)).toMatchObject({
        valeur: 'quarante',
        correcte: false,
        secondEssai: { valeur: 'vingt', correcte: true },
        secondEssaiOuvert: false,
        indice: null,
        calcul: CALCUL,
        lecon: LECON,
      });
    });

    it.each([
      ['l écran est révélé', () => poste.reveler('E-QUESTIONS')],
      ['la séance est close', () => poste.clore()],
    ])('rend le calcul et la leçon quand %s', async (_cas, ouvrir) => {
      await poste.repondre(PART, 'quarante');
      ouvrir();

      expect(await poste.relire(PART)).toMatchObject({
        secondEssai: null,
        secondEssaiOuvert: false,
        indice: null,
        calcul: CALCUL,
        lecon: LECON,
      });
    });
  });

  it('ne dit rien d un verdict retenu, même par l état relu', async () => {
    const verdict = await poste.repondre(QUESTION_PAIRS_TEST.id, NE_SAIT_PAS);

    expect(verdict).toMatchObject(VERDICT_TU);
    expect(await poste.relire(QUESTION_PAIRS_TEST.id)).toMatchObject({
      correcte: null,
      score: null,
      details: null,
      libelleConfusion: null,
      indice: null,
      secondEssaiOuvert: false,
      ...SANS_CORRECTION,
    });
  });

  describe('une production', () => {
    const PHRASE = phraseEtudiante('taux-valeur-facteur-cent');

    it('montre les cellules fausses et la phrase étudiante tant qu une soumission reste', async () => {
      const verdict = await poste.produire(FEUILLE, FEUILLE_FAUSSE);

      expect(verdict).toMatchObject({
        correcte: false,
        libelleConfusion: PHRASE,
        calcul: null,
        lecon: null,
      });
      expect(verdict.details?.[0]).toMatchObject({
        juste: false,
        libelleConfusion: PHRASE,
      });
      expect(await poste.relire(FEUILLE)).toMatchObject({
        libelleConfusion: PHRASE,
        calcul: null,
        lecon: null,
      });
    });

    it('donne le calcul et la leçon à la troisième soumission fausse', async () => {
      await poste.produire(FEUILLE, FEUILLE_FAUSSE);
      const deuxieme = await poste.produire(FEUILLE, FEUILLE_FAUSSE);
      const troisieme = await poste.produire(FEUILLE, FEUILLE_FAUSSE);

      expect(deuxieme).toMatchObject({ calcul: null, lecon: null });
      const corrige = {
        calcul: CALCUL_DE_LA_FEUILLE,
        bonneReponse: null,
        lecon: LECON,
      };
      expect(troisieme).toMatchObject(corrige);
      expect(await poste.relire(FEUILLE)).toMatchObject(corrige);
    });

    it('donne le calcul et la leçon quand la deuxième soumission est juste', async () => {
      await poste.produire(FEUILLE, FEUILLE_FAUSSE);

      expect(await poste.produire(FEUILLE, FEUILLE_JUSTE)).toMatchObject({
        correcte: true,
        calcul: CALCUL_DE_LA_FEUILLE,
        lecon: LECON,
      });
    });

    it('corrige tout de suite un classement, à envoi unique', async () => {
      expect(
        await poste.produire(CLASSEMENT, {
          type: 'classement',
          neSaitPas: true,
        }),
      ).toMatchObject({
        correcte: false,
        calcul: null,
        bonneReponse:
          'CA 2025 : 397 000 € → Valeur (montant en euros : « combien ? »)\nInflation → Ambigu (ni unité, ni période, ni source)',
      });
    });
  });

  describe('une énigme', () => {
    it('ne corrige rien tant qu il reste une tentative', async () => {
      expect(await poste.tenter('10')).toMatchObject({
        correcte: false,
        calcul: null,
        lecon: null,
      });
    });

    it('donne le calcul quand les tentatives sont épuisées', async () => {
      poste.escape.incrementerTentative.mockResolvedValue(
        TENTATIVES_MAX_DE_TEST,
      );

      expect(await poste.tenter('10')).toMatchObject({
        correcte: false,
        calcul: CALCUL,
      });
    });

    it('donne la leçon de la première erreur reconnue, même venue après une autre', async () => {
      await poste.tenter('10');
      await poste.tenter('26,666667');
      await poste.tenter('10');

      expect(await poste.tenter('23,4')).toMatchObject({
        correcte: true,
        calcul: CALCUL,
        lecon: LECON,
      });
      const [gardee] = await poste.answers.listBySession('session-uuid');
      expect(gardee).toMatchObject({ valeur: '10', misconception: null });
    });

    it('donne le calcul quand elle est résolue', async () => {
      expect(await poste.tenter('23,4')).toMatchObject({
        correcte: true,
        calcul: CALCUL,
      });
    });
  });

  it('ne sert jamais le libellé d expert à l étudiant', async () => {
    const servis = JSON.stringify([
      await poste.repondre(PART, 'cinq-cents'),
      await poste.reprendre(PART, 'quarante'),
      await poste.produire(FEUILLE, FEUILLE_FAUSSE),
      await poste.relire(PART),
      await poste.relire(FEUILLE),
    ]);

    expect(servis).toContain(phraseEtudiante('taux-valeur-facteur-cent'));
    expect(
      Object.values(CONFUSIONS).filter(({ libelle }) =>
        servis.includes(libelle),
      ),
    ).toEqual([]);
  });
});

describe('ESS-2 · les phrases écrites pour l étudiant', () => {
  const lireAvecIndice = (indice?: string) => {
    const vote = buildVoteStocke();
    return () =>
      lireCoursStocke(
        buildCoursDeBriques([
          buildEcranDeBrique('fp-recall', {
            proprietes: {
              delaiMs: 45000,
              questions: [
                {
                  ...vote,
                  options: vote.options.map((option, rang) =>
                    rang === 1 && indice !== undefined
                      ? { ...option, indice }
                      : option,
                  ),
                },
              ],
            },
          }),
        ]),
      );
  };

  it('en donne une à chaque confusion, de 110 signes au plus', () => {
    const fautives = (Object.keys(CONFUSIONS) as ConfusionId[]).filter((id) => {
      const phrase = phraseEtudiante(id) ?? '';
      return (
        phrase.length === 0 ||
        phrase.length > LONGUEUR_MAX_D_UN_INDICE ||
        phrase === CONFUSIONS[id].libelle
      );
    });

    expect(fautives).toEqual([]);
  });

  it('lit encore une question publiée sans indice', () => {
    expect(lireAvecIndice()).not.toThrow();
  });

  it('accepte un indice de 110 signes et refuse le cent onzième', () => {
    expect(lireAvecIndice('a'.repeat(110))).not.toThrow();
    expect(lireAvecIndice('a'.repeat(111))).toThrow(/110/);
  });

  it('refuse un indice qui contient la bonne réponse', () => {
    expect(lireAvecIndice('Comparez à la valeur de départ.')).not.toThrow();
    expect(lireAvecIndice('La réponse est +25 %.')).toThrow(/bonne réponse/);
  });
});
