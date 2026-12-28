import {
  buildCorrectionDExemple,
  buildCoursDeBriques,
  buildEcranDeBrique,
} from '../../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import {
  buildCoursB3,
  buildCoursV3,
  buildEcransSansMiniSituation,
  buildEcransV3Conformes,
  buildExerciceV3,
  buildLeconV3,
  buildReflexionV3,
  corrigeSurPlaceV3,
  IDS_V3,
} from '../../../../../../../test/factories/formations/cours/gabarit-v3.factory';
import { buildCoursConforme } from '../../../../../../../test/factories/formations/cours/structure.factory';
import type { Cours } from '../../../contrats/cours';
import type { EcranDeCoursBrut } from '../../stockage/CoursStocke';
import {
  ContenuDeCoursInvalideError,
  lireCoursStocke,
} from '../../stockage/CoursStocke';
import { verifierStructure } from '../StructureCours';

const REGLES_DU_GABARIT = [
  'gabarit-budget',
  'gabarit-cycle',
  'gabarit-temps-exercice',
  'gabarit-mini-situation',
];

function violationsDuGabarit(
  ecrans: readonly EcranDeCoursBrut[],
  construire: (ecrans: readonly EcranDeCoursBrut[]) => Cours = buildCoursV3,
) {
  return verifierStructure(construire(ecrans))
    .filter((violation) => REGLES_DU_GABARIT.includes(violation.regle))
    .map(({ regle, ecran }) => ({ regle, ecran }));
}

const BUDGET_DEPASSE = { regle: 'gabarit-budget', ecran: null };
const ECRANS_AU_DELA_DU_BUDGET = 41;

function auDelaDuBudget(
  ecrans: readonly EcranDeCoursBrut[],
): EcranDeCoursBrut[] {
  const lectures = Array.from(
    { length: ECRANS_AU_DELA_DU_BUDGET - ecrans.length },
    (_, rang) =>
      buildEcranDeBrique('fp-pro', {
        screenId: `B2-02-A2-${String(rang + 10).padStart(2, '0')}-LECTURE`,
        dureeMinutes: 1,
        diffusion: 'catalogue',
      }),
  );
  return [...ecrans.slice(0, -1), ...lectures, ...ecrans.slice(-1)];
}

function remplacer(
  id: string,
  remplacant: (ecran: EcranDeCoursBrut) => EcranDeCoursBrut | null,
  ecrans: readonly EcranDeCoursBrut[] = buildEcransV3Conformes(),
): EcranDeCoursBrut[] {
  return ecrans.flatMap((ecran) => {
    if (ecran.screenId !== id) {
      return [ecran];
    }
    const nouveau = remplacant(ecran);
    return nouveau === null ? [] : [nouveau];
  });
}

function enMinutesDeTravail(
  minutes: number,
  ecrans: readonly EcranDeCoursBrut[],
): EcranDeCoursBrut[] {
  const total = ecrans.reduce((somme, ecran) => somme + ecran.dureeMinutes, 0);
  return remplacer(
    IDS_V3.lecon,
    (lecon) => ({
      ...lecon,
      dureeMinutes: lecon.dureeMinutes + minutes - total,
    }),
    ecrans,
  );
}

describe('verifierStructure — gabarit v3', () => {
  it('accepte un cours v3 conforme, sans dérogation', () => {
    expect(verifierStructure(buildCoursV3())).toEqual([]);
  });

  it('n applique pas le gabarit v3 à un cours qui ne le déclare pas', () => {
    const sansLecon = buildCoursConforme();

    expect(verifierStructure(sansLecon)).toEqual([]);
    expect(sansLecon.gabarit).toBeUndefined();
  });

  describe('budget', () => {
    it('refuse plus de quarante écrans', () => {
      const trop = auDelaDuBudget(buildEcransV3Conformes());

      expect(trop).toHaveLength(41);
      expect(violationsDuGabarit(trop)).toContainEqual(BUDGET_DEPASSE);
    });

    it('refuse plus de cent quatre-vingts minutes de travail', () => {
      expect(
        violationsDuGabarit(enMinutesDeTravail(181, buildEcransV3Conformes())),
      ).toContainEqual(BUDGET_DEPASSE);
    });
  });

  describe('cycle réfléchir → comprendre → s exercer', () => {
    it('refuse une trace écrite sans temps de réflexion depuis le dernier exercice', () => {
      const sansReflexion = remplacer(IDS_V3.reflexion, () => null);

      expect(violationsDuGabarit(sansReflexion)).toEqual([
        { regle: 'gabarit-cycle', ecran: IDS_V3.lecon },
      ]);
    });

    it('refuse une trace écrite qu aucun exercice ne suit', () => {
      const ecrans = buildEcransV3Conformes();
      const tardive = buildLeconV3('B2-02-A4-03-LECON-TARDIVE');
      const avecLeconFinale = [
        ...ecrans.slice(0, -1),
        buildReflexionV3('B2-02-A4-02-REFLEXION'),
        tardive,
        ...ecrans.slice(-1),
      ];

      expect(violationsDuGabarit(avecLeconFinale)).toContainEqual({
        regle: 'gabarit-cycle',
        ecran: tardive.screenId,
      });
    });

    it('refuse un cours v3 sans trace écrite', () => {
      const sansLecon = remplacer(IDS_V3.lecon, () => null);

      expect(violationsDuGabarit(sansLecon)).toEqual([
        { regle: 'gabarit-cycle', ecran: null },
      ]);
    });

    it('accepte deux traces écrites d affilée après une même réflexion', () => {
      const deuxLecons = buildEcransV3Conformes().flatMap((ecran) =>
        ecran.screenId === IDS_V3.lecon
          ? [ecran, buildLeconV3('B2-02-A1-03-LECON-SUITE')]
          : [ecran],
      );

      expect(violationsDuGabarit(deuxLecons)).toEqual([]);
    });
  });

  describe('la correction de chaque exercice', () => {
    it('RET-09 · accepte un exercice sans aucune note du formateur', () => {
      const muet = remplacer(IDS_V3.exercice, (exercice) => ({
        ...exercice,
        notes: '',
      }));

      expect(violationsDuGabarit(muet)).toEqual([]);
    });

    it('refuse un exercice sans écran de correction', () => {
      const ecrans = remplacer(IDS_V3.correction, () => null);
      const sansCorrection = ecrans.map((ecran) =>
        ecran.screenId === IDS_V3.exercice
          ? { ...ecran, dureeMinutes: 12 }
          : ecran,
      );

      expect(violationsDuGabarit(sansCorrection)).toEqual([
        { regle: 'gabarit-temps-exercice', ecran: IDS_V3.exercice },
      ]);
    });

    const corrigeSurPlace = (references?: readonly string[]) =>
      remplacer(IDS_V3.correction, () => null).map((ecran) =>
        ecran.screenId === IDS_V3.exercice
          ? corrigeSurPlaceV3(ecran, references)
          : ecran,
      );

    it('accepte un exercice corrigé sur place', () => {
      expect(verifierStructure(buildCoursV3(corrigeSurPlace()))).toEqual([]);
    });

    it('refuse une correction sur place qui ne suit pas les questions du questionnaire', () => {
      const violations = verifierStructure(
        buildCoursV3(corrigeSurPlace(['une-autre-question'])),
      ).map(({ regle, ecran }) => ({ regle, ecran }));

      expect(violations).toEqual([
        { regle: 'correction-sur-place', ecran: IDS_V3.exercice },
      ]);
    });
  });

  describe('mini-situation', () => {
    it('M6 · accepte un cours v3 sans mini-situation', () => {
      expect(violationsDuGabarit(buildEcransV3Conformes())).toEqual([]);
      expect(violationsDuGabarit(buildEcransSansMiniSituation())).toEqual([]);
    });

    it('refuse une trace écrite après la mini-situation', () => {
      const ecrans = buildEcransV3Conformes();
      const apres = buildLeconV3('B2-02-A4-03-LECON');
      const cours = [
        ...ecrans.slice(0, -1),
        buildReflexionV3('B2-02-A4-03-REFLEXION'),
        apres,
        buildExerciceV3('B2-02-A4-04-EXERCICE'),
        buildCorrectionDExemple(
          'B2-02-A4-04-EXERCICE',
          'B2-02-A4-05-CORRECTION',
          { dureeMinutes: 4 },
        ),
        ...ecrans.slice(-1),
      ];

      expect(violationsDuGabarit(cours)).toEqual([
        { regle: 'gabarit-mini-situation', ecran: apres.screenId },
      ]);
    });
  });
});

describe('verifierStructure — gabarit b3', () => {
  const remplacerEnB3 = (
    id: string,
    remplacant: (ecran: EcranDeCoursBrut) => EcranDeCoursBrut | null,
  ) => remplacer(id, remplacant, buildEcransSansMiniSituation());

  it('accepte un cours b3 sans mini-situation', () => {
    expect(verifierStructure(buildCoursB3())).toEqual([]);
  });

  it('refuse plus de quarante écrans', () => {
    const trop = auDelaDuBudget(buildEcransSansMiniSituation());

    expect(trop).toHaveLength(41);
    expect(violationsDuGabarit(trop, buildCoursB3)).toContainEqual(
      BUDGET_DEPASSE,
    );
  });

  it('accepte cent quatre-vingts minutes de travail : deux pauses de quinze minutes dans une séance de 3 h 30', () => {
    expect(
      violationsDuGabarit(
        enMinutesDeTravail(180, buildEcransSansMiniSituation()),
        buildCoursB3,
      ),
    ).toEqual([]);
  });

  it('refuse plus de cent quatre-vingts minutes de travail, comme le v3', () => {
    expect(
      violationsDuGabarit(
        enMinutesDeTravail(181, buildEcransSansMiniSituation()),
        buildCoursB3,
      ),
    ).toContainEqual(BUDGET_DEPASSE);
  });

  it('refuse une trace écrite sans temps de réflexion depuis le dernier exercice', () => {
    const sansReflexion = remplacerEnB3(IDS_V3.reflexion, () => null);

    expect(violationsDuGabarit(sansReflexion, buildCoursB3)).toEqual([
      { regle: 'gabarit-cycle', ecran: IDS_V3.lecon },
    ]);
  });

  it('RET-09 · accepte un exercice sans aucune note du formateur', () => {
    const muet = remplacerEnB3(IDS_V3.exercice, (exercice) => ({
      ...exercice,
      notes: '',
    }));

    expect(violationsDuGabarit(muet, buildCoursB3)).toEqual([]);
  });

  it('refuse à la lecture un gabarit inconnu', () => {
    expect(() =>
      lireCoursStocke(
        buildCoursDeBriques(buildEcransSansMiniSituation(), {
          gabarit: 'b4',
        } as never),
      ),
    ).toThrow(ContenuDeCoursInvalideError);
  });
});

describe('verifierStructure — gabarit epreuve', () => {
  const buildEpreuve = (ecrans: readonly EcranDeCoursBrut[]): Cours =>
    lireCoursStocke(buildCoursDeBriques(ecrans, { gabarit: 'epreuve' }));
  const violations = (ecrans: readonly EcranDeCoursBrut[]) =>
    verifierStructure(buildEpreuve(ecrans))
      .filter(({ regle }) => regle.startsWith('gabarit-'))
      .map(({ regle, ecran }) => ({ regle, ecran }));
  const sansLecon = buildEcransSansMiniSituation().filter(
    ({ screenId }) => screenId !== IDS_V3.lecon,
  );

  it('accepte une épreuve sans aucune trace écrite', () => {
    expect(violations(sansLecon)).toEqual([]);
  });

  it('refuse plus de vingt-six écrans', () => {
    expect(violations(auDelaDuBudget(sansLecon))).toContainEqual(
      BUDGET_DEPASSE,
    );
  });

  it('refuse plus de cent vingt et une minutes, et en accepte cent vingt et une', () => {
    expect(
      violations(enMinutesDeTravail(121, buildEcransSansMiniSituation())),
    ).toEqual([]);
    expect(
      violations(enMinutesDeTravail(122, buildEcransSansMiniSituation())),
    ).toEqual([BUDGET_DEPASSE]);
  });

  it.each(['fp-escape', 'fp-spaced'] as const)(
    'refuse un écran %s, qui trahit un verdict avant la fin',
    (brique) => {
      const ecran = buildEcranDeBrique(brique, {
        screenId: 'B2-02-A3-90-EPREUVE',
      });

      expect(
        violations([...sansLecon.slice(0, -1), ecran, ...sansLecon.slice(-1)]),
      ).toContainEqual({ regle: 'gabarit-epreuve', ecran: ecran.screenId });
    },
  );
});
