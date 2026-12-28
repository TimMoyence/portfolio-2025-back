import { readFileSync } from 'fs';
import { join, relative } from 'path';
import {
  buildCoursDeTest,
  EN_CATALOGUE,
} from '../../../../../../test/factories/formations/cours/cours.factory';
import { collectFiles } from '../../../../../../test/helpers/depot/source-tree';
import {
  ecranDuContenu,
  rangDuContenu,
} from '../../../../../../test/helpers/formations/cours/fiche-de-cours';
import {
  ecranDuCours,
  rangDuCours,
} from '../../../../../../test/helpers/formations/cours/lecture-de-cours';
import { questionsDe } from '../structure/Cours';
import { tirer, tirerEnDetail } from '../tirage/Tirage';
import { enonceDe, enoncesDe, intitulesDe } from './Enonces';
import {
  buildCasAQuestionsLibres,
  buildCorrectionDExemple,
  buildCoursAPiecesJointes,
  buildCoursDeBriques,
  buildEcranDeBrique,
  buildPieceJointeReservee,
} from '../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import { lireCoursStocke } from '../stockage/CoursStocke';
import { ResourceNotFoundError } from '../../../../../common/domain/errors/ResourceNotFoundError';
import type { Ecran } from '../../contrats/cours';
import type { PilotageEcran } from '../../contrats/pilotage';
import {
  EcranNonServiError,
  PhaseFermeeError,
  PieceJointeIntrouvableError,
  PieceJointeRetenueError,
  TypeDeQuestionError,
} from '../../errors/FormationErrors';
import {
  activitesLibres,
  assertCorrectionNonProjetee,
  absenteDuCours,
  assertEcranServi,
  cibleServie,
  dernierEcranServi,
  ecranParId,
  pieceJointeServieAuPoste,
  rangDeLaQuestion,
  rangDeLEcran,
  verdictServiDe,
} from './EcranServi';
import type { CibleDuCours, DiffusionDeSeance } from './EcranServi';
import {
  VOTES_JUMELES,
  VOTES_SIMPLES,
  type VoteDUnCoursServi,
} from '../../../../../../test/factories/formations/votes-des-cours-servis.factory';
import { decrireLeVerdictDesVotesServis } from '../../../../../../test/helpers/formations/seance/verdict-des-votes-servis';
import type { SessionState } from '../../seance/etat/SessionState';
import type { Gabarit } from '../structure/Cours';
import { phraseEtudiante } from '../banque/confusions';

const PILOTE: DiffusionDeSeance = {
  etat: 'en_cours',
  modeRythme: 'pilote',
  ecranCourant: 2,
  intervalleLibre: null,
};

describe('dernierEcranServi', () => {
  it('sert jusqu a l ecran courant en rythme pilote', () => {
    expect(dernierEcranServi(PILOTE, 7)).toBe(2);
  });

  it('sert tout le cours en rythme libre sans intervalle', () => {
    expect(dernierEcranServi({ ...PILOTE, modeRythme: 'libre' }, 7)).toBe(6);
  });

  it('sert jusqu au dernier ecran de l intervalle libre', () => {
    expect(
      dernierEcranServi(
        {
          ...PILOTE,
          modeRythme: 'libre',
          intervalleLibre: { premier: 1, dernier: 4 },
        },
        7,
      ),
    ).toBe(4);
  });

  it('sert tout le cours une fois la seance terminee', () => {
    expect(dernierEcranServi({ ...PILOTE, etat: 'terminee' }, 7)).toBe(6);
  });
});

describe('assertEcranServi', () => {
  it('laisse passer un ecran deja projete', () => {
    expect(() => {
      assertEcranServi(PILOTE, 2, 'E-NUM', 7);
    }).not.toThrow();
  });

  it('refuse un ecran a venir', () => {
    expect(() => {
      assertEcranServi(PILOTE, 3, 'E-CONCEPT', 7);
    }).toThrow(EcranNonServiError);
  });

  it('refuse un ecran absent du cours', () => {
    expect(() => {
      assertEcranServi(PILOTE, -1, 'E-INCONNU', 7);
    }).toThrow(EcranNonServiError);
  });

  it('borne le rythme libre sans connaitre le nombre d ecrans', () => {
    expect(() => {
      assertEcranServi(
        {
          ...PILOTE,
          modeRythme: 'libre',
          intervalleLibre: { premier: 0, dernier: 1 },
        },
        2,
        'E-NUM',
      );
    }).toThrow(EcranNonServiError);
  });

  it('porte le code ECRAN_NON_SERVI', () => {
    expect(new EcranNonServiError('E-CONCEPT').code).toBe('ECRAN_NON_SERVI');
  });

  it('se presente comme une ressource absente, donc en 404', () => {
    expect(new EcranNonServiError('E-CONCEPT')).toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});

describe('cibleServie', () => {
  const cours = buildCoursDeTest();
  const aVenir = PILOTE.ecranCourant + 1;
  const absente = absenteDuCours('une feuille');

  function plan(valeur: string | null, rang: number): CibleDuCours<string> {
    return { valeur, id: 'PLAN-X', rang: () => rang };
  }

  it('rend la cible d un écran déjà projeté', () => {
    expect(
      cibleServie(PILOTE, cours, plan('plan', PILOTE.ecranCourant), absente),
    ).toBe('plan');
  });

  it('refuse un écran à venir en nommant l écran du rang, pas l identifiant de la cible', () => {
    expect(() =>
      cibleServie(PILOTE, cours, plan('plan', aVenir), absente),
    ).toThrow(new EcranNonServiError(cours.ecrans[aVenir]?.id ?? ''));
  });

  it('lève l erreur propre à l appelant quand la cible manque au cours, avant de regarder l écran', () => {
    const rang = jest.fn(() => aVenir);

    expect(() =>
      cibleServie(PILOTE, cours, { valeur: null, id: 'PLAN-X', rang }, absente),
    ).toThrow(
      new TypeDeQuestionError('PLAN-X', 'n’est pas une feuille de ce cours'),
    );
    expect(rang).not.toHaveBeenCalled();
  });

  it('est la seule source des formations à vérifier qu un écran est servi', () => {
    const racine = join(__dirname, '../../..');
    const appels = collectFiles(racine)
      .filter(
        (fichier) =>
          fichier.endsWith('.ts') &&
          !fichier.endsWith('.spec.ts') &&
          !fichier.includes('__tests__'),
      )
      .flatMap((fichier) => {
        const texte = readFileSync(fichier, 'utf8');
        return [...texte.matchAll(/(?<!function )\bassertEcranServi\(/g)].map(
          ({ index }) => {
            const englobantes = [
              ...texte.slice(0, index).matchAll(/\bfunction (\w+)/g),
            ];
            return `${relative(racine, fichier)} › ${englobantes.at(-1)?.[1] ?? '?'}`;
          },
        );
      });

    expect(appels).toEqual([
      `${join('domain', 'cours', 'diffusion', 'EcranServi.ts')} › cibleServie`,
    ]);
  });
});

describe('ecranParId', () => {
  it('rend l ecran vise', () => {
    const cours = buildCoursDeTest();

    expect(ecranParId(cours, 'E-NUM')).toBe(cours.ecrans[2]);
  });

  it('ne rend rien pour un ecran inconnu', () => {
    expect(ecranParId(buildCoursDeTest(), 'E-INCONNU')).toBeUndefined();
  });

  it('lit aussi le sujet tiré, sans recopier la recherche', () => {
    const { sujet } = tirer(buildCoursDeTest(), 0);

    expect(ecranParId(sujet, 'E-NUM')).toBe(sujet.ecrans[2]);
    expect(ecranDuCours(sujet, 'E-NUM')).toBe(sujet.ecrans[2]);
  });

  it('fait lever par ecranDuCours un id absent, là où une recherche muette rendrait un vide', () => {
    expect(() => ecranDuCours(buildCoursDeTest(), 'E-INCONNU')).toThrow(
      'écran absent du cours : E-INCONNU',
    );
  });
});

describe('rangDeLEcran', () => {
  it('rend le rang de l ecran vise', () => {
    expect(rangDeLEcran(buildCoursDeTest(), 'E-NUM')).toBe(2);
  });

  it('rend moins un pour un ecran inconnu', () => {
    expect(rangDeLEcran(buildCoursDeTest(), 'E-INCONNU')).toBe(-1);
  });

  it('lit aussi le sujet tiré, et rangDuCours lève là où moins un ferait lire le premier écran', () => {
    const { sujet } = tirer(buildCoursDeTest(), 0);

    expect(rangDeLEcran(sujet, 'E-NUM')).toBe(2);
    expect(rangDuCours(sujet, 'E-NUM')).toBe(2);
    expect(() => rangDuCours(sujet, 'E-INCONNU')).toThrow(
      'écran absent du cours : E-INCONNU',
    );
  });

  it('range un écran stocké par son screenId, et lève sur un screenId absent', () => {
    const contenu = buildCoursDeBriques([
      buildEcranDeBrique('fp-pro'),
      buildEcranDeBrique('fp-vote'),
    ]);
    const [, second] = contenu.ecrans;

    expect(rangDuContenu(contenu, second.screenId)).toBe(1);
    expect(ecranDuContenu(contenu, second.screenId)).toBe(second);
    expect(() => rangDuContenu(contenu, 'E-INCONNU')).toThrow(
      `écran E-INCONNU absent de ${contenu.slug}`,
    );
  });
});

describe('rangDeLaQuestion', () => {
  it('rend le rang de l ecran qui porte la question', () => {
    expect(rangDeLaQuestion(buildCoursDeTest(), 'Q-TEST-NUM')).toBe(2);
  });

  it('rend moins un pour une question qui ne figure sur aucun ecran', () => {
    expect(rangDeLaQuestion(buildCoursDeTest(), 'Q-HORS-COURS')).toBe(-1);
  });
});

describe('activitesLibres', () => {
  const activites = activitesLibres(buildCoursDeTest());

  it('admet une activite par etape d exemple travaille', () => {
    expect(activites.get('E-REM')).toEqual(['E-REM:etape-1']);
  });

  function coursAvecDelaiDeRappel(delaiMs: number) {
    const cours = buildCoursDeTest();
    const [ouverture, ...suite] = cours.ecrans;
    if (ouverture.brique !== 'fp-recall') {
      throw new Error('le cours de test ouvre sur un rappel');
    }
    return { ...cours, ecrans: [{ ...ouverture, delaiMs }, ...suite] as const };
  }

  it('admet le texte du rappel d ouverture qui diffère ses options', () => {
    expect(activitesLibres(coursAvecDelaiDeRappel(30000)).get('E-OUV')).toEqual(
      ['Q-TEST-RAPPEL:rappel'],
    );
  });

  it('n admet aucun texte sur un rappel qui montre ses options d emblée', () => {
    expect(activitesLibres(coursAvecDelaiDeRappel(0)).has('E-OUV')).toBe(false);
  });

  it('n admet aucune activite sur un ecran sans texte libre', () => {
    expect(activites.has('E-NUM')).toBe(false);
  });

  it('admet la reflexion d un ecran de rendu v2', () => {
    const cours = buildCoursDeTest();
    const reflexion: Ecran = {
      ...EN_CATALOGUE,
      id: 'E-REFLEXION',
      dureeMinutes: 3,
      concepts: ['proportion'],
      notes: 'Réflexion',
      brique: 'fp-story',
      proprietes: {
        presentation: {
          version: 2 as const,
          screenId: 'E-REFLEXION',
          renderer: 'reflection' as const,
          props: {
            promptData: {
              id: 'reflexion-1',
              type: 'reflection' as const,
              question: 'Que retenez-vous ?',
            },
          },
        },
      },
    };
    expect(
      activitesLibres({ ...cours, ecrans: [reflexion] }).get('E-REFLEXION'),
    ).toEqual(['reflexion-1']);
  });

  it('L3 · admet une activite par question libre d un cas professionnel', () => {
    const cours = lireCoursStocke(
      buildCoursDeBriques([buildCasAQuestionsLibres()]),
    );

    expect(activitesLibres(cours).get('B2-01-A1-03-MISSION')).toEqual([
      'b2-01-a1-mission:mesure',
      'b2-01-a1-mission:comparable',
    ]);
  });
});

describe('assertCorrectionNonProjetee (SEC-1)', () => {
  const ATELIER = buildEcranDeBrique('questionnaire', {
    screenId: 'B2-01-A2-03-ATELIER-1',
  });
  const cours = lireCoursStocke(
    buildCoursDeBriques([
      ATELIER,
      buildCorrectionDExemple(ATELIER.screenId),
      buildEcranDeBrique('fp-pro'),
    ]),
  );
  const seance = (
    diffusion: Partial<DiffusionDeSeance>,
    pilotageEcrans: Readonly<Record<string, PilotageEcran>> = {},
  ) => ({ ...PILOTE, ecranCourant: 0, ...diffusion, pilotageEcrans });

  it('laisse produire tant que la correction n est ni atteinte ni révélée', () => {
    expect(() => {
      assertCorrectionNonProjetee(seance({}), cours, ATELIER.screenId);
    }).not.toThrow();
  });

  it('ferme dès que le pilote atteint une correction de réponses', () => {
    expect(() => {
      assertCorrectionNonProjetee(
        seance({ ecranCourant: 1 }),
        cours,
        ATELIER.screenId,
      );
    }).toThrow(PhaseFermeeError);
  });

  it('ferme en rythme libre une source révélée', () => {
    expect(() => {
      assertCorrectionNonProjetee(
        seance(
          { modeRythme: 'libre' },
          { [ATELIER.screenId]: { revele: true } },
        ),
        cours,
        ATELIER.screenId,
      );
    }).toThrow(PhaseFermeeError);
  });

  it('SEC-2 · reste fermé après un retour de l étayage à zéro', () => {
    expect(() => {
      assertCorrectionNonProjetee(
        seance({}, { [ATELIER.screenId]: { etayage: 0, etayageAtteint: 1 } }),
        cours,
        ATELIER.screenId,
      );
    }).toThrow(PhaseFermeeError);
  });
});

describe('pieceJointeServieAuPoste', () => {
  const cours = lireCoursStocke(buildCoursAPiecesJointes());
  const [REPRIS, REPRISE, PUBLIQUE] = cours.ecrans.map(({ id }) => id);
  const seance = (
    diffusion: Partial<DiffusionDeSeance> = {},
    pilotageEcrans: Readonly<Record<string, PilotageEcran>> = {
      [REPRIS]: { revele: true },
    },
  ) => ({ ...PILOTE, ...diffusion, pilotageEcrans });

  it('rend la pièce réservée d un écran servi dont les écrans repris sont révélés', () => {
    expect(pieceJointeServieAuPoste(seance(), cours, REPRISE)).toEqual(
      buildPieceJointeReservee({ reprend: [REPRIS] }),
    );
  });

  it.each([
    ['en rythme piloté', {}],
    [
      'en rythme libre',
      {
        modeRythme: 'libre' as const,
        intervalleLibre: { premier: 0, dernier: 2 },
      },
    ],
  ])(
    'retient la pièce tant qu un écran dont elle porte les réponses reste ouvert, %s',
    (_cas, rythme) => {
      expect(() =>
        pieceJointeServieAuPoste(seance(rythme, {}), cours, REPRISE),
      ).toThrow(PieceJointeRetenueError);
    },
  );

  it('retient la pièce d un écran pas encore servi, même ses écrans repris révélés', () => {
    expect(() =>
      pieceJointeServieAuPoste(seance({ ecranCourant: 0 }), cours, REPRISE),
    ).toThrow(EcranNonServiError);
  });

  it('rend la pièce une fois la séance close, sans révélation', () => {
    expect(
      pieceJointeServieAuPoste(
        seance({ etat: 'terminee', ecranCourant: 0 }, {}),
        cours,
        REPRISE,
      ),
    ).toEqual(buildPieceJointeReservee({ reprend: [REPRIS] }));
  });

  it.each([
    ['dont la pièce est publique', PUBLIQUE],
    ['sans pièce jointe', REPRIS],
    ['inconnu du cours', 'B2-01-A9-99-INCONNU'],
  ])('ne trouve aucune pièce réservée sur un écran %s', (_cas, ecranId) => {
    expect(() => pieceJointeServieAuPoste(seance(), cours, ecranId)).toThrow(
      PieceJointeIntrouvableError,
    );
  });

  describe('portée par un écran de correction, en rythme libre', () => {
    const exercice = buildEcranDeBrique('fp-numeric');
    const correction = buildCorrectionDExemple(exercice.screenId);
    const coursCorrige = lireCoursStocke(
      buildCoursDeBriques([
        exercice,
        {
          ...correction,
          proprietes: {
            ...correction.proprietes,
            pieceJointe: buildPieceJointeReservee(),
          },
        },
      ]),
    );
    const libre = (
      pilotageEcrans: Readonly<Record<string, PilotageEcran>>,
    ) => ({
      etat: 'en_cours' as const,
      modeRythme: 'libre' as const,
      ecranCourant: 0,
      intervalleLibre: { premier: 0, dernier: 1 },
      pilotageEcrans,
    });

    it('retient la pièce tant que l écran corrigé reste caché au poste', () => {
      expect(() =>
        pieceJointeServieAuPoste(libre({}), coursCorrige, correction.screenId),
      ).toThrow(EcranNonServiError);
    });

    it('rend la pièce une fois l écran corrigé révélé', () => {
      expect(
        pieceJointeServieAuPoste(
          libre({ [exercice.screenId]: { revele: true } }),
          coursCorrige,
          correction.screenId,
        ),
      ).toEqual(buildPieceJointeReservee());
    });
  });
});

describe('énoncés d un cours', () => {
  const cours = lireCoursStocke(
    buildCoursDeBriques([
      buildEcranDeBrique('fp-numeric', { screenId: 'E-NUM' }),
    ]),
  );
  const [ecran] = cours.ecrans;
  const [{ id }] = questionsDe(ecran);

  it('donne l énoncé tiré, et le titre de l écran sans tirage', () => {
    const [, enonceTire] = Object.entries(tirerEnDetail(cours, 7).enonces).find(
      ([question]) => question === id,
    ) ?? ['', ''];

    expect(enonceTire).not.toBe('');
    expect(enonceDe(enoncesDe(cours, 7), id)).toBe(enonceTire);
    expect(enonceDe(intitulesDe(cours), id)).toBe(ecran.titre);
  });

  it.each(['absente', 'toString'])(
    'dit retirée la question %s, sans montrer son identifiant',
    (question) => {
      expect(enonceDe(enoncesDe(cours, 7), question)).toBe(
        'Question retirée du cours',
      );
    },
  );
});

describe('QA-12 · verdict servi d un vote des cours servis', () => {
  const CONFUSION = 'base-arrivee';
  const RETENU = {
    correcte: null,
    misconception: null,
    libelleConfusion: null,
  };
  const SERVI = {
    correcte: false,
    misconception: CONFUSION,
    libelleConfusion: phraseEtudiante(CONFUSION),
  };

  const servi = (
    question: VoteDUnCoursServi['question'] | null,
    pilotage?: PilotageEcran,
    etat: SessionState = 'en_cours',
    gabarit: Gabarit = 'v4',
  ) =>
    verdictServiDe(
      {
        etat,
        pilotageEcrans:
          pilotage === undefined || question === null
            ? {}
            : { [question.ecranId]: pilotage },
      },
      { ...buildCoursDeTest(), gabarit },
      question,
      { correcte: false, misconception: CONFUSION },
    );

  it('trouve des votes jumelés et des votes simples dans les cours servis', () => {
    expect({
      jumeles: VOTES_JUMELES.length > 0,
      simples: VOTES_SIMPLES.length > 0,
      libelle: SERVI.libelleConfusion !== null,
    }).toEqual({ jumeles: true, simples: true, libelle: true });
  });

  decrireLeVerdictDesVotesServis(
    ({ question, cours }, pilotage, etat) =>
      servi(question, pilotage, etat, cours.gabarit),
    { retenu: RETENU, servi: SERVI },
  );

  it('sert le verdict d une question absente du barème, comme avant', () => {
    expect(servi(null)).toEqual(SERVI);
  });

  it('B112-1 · retient tout verdict d une épreuve jusqu à la révélation ou la fin', () => {
    const { question } = VOTES_SIMPLES[0];
    const enEpreuve = (
      cible: typeof question | null,
      pilotage?: PilotageEcran,
      etat?: SessionState,
    ) => servi(cible, pilotage, etat, 'epreuve');

    expect(enEpreuve(question)).toEqual(RETENU);
    expect(enEpreuve(question, { resultatsProjetes: true })).toEqual(RETENU);
    expect(enEpreuve(question, { revele: true })).toEqual(SERVI);
    expect(enEpreuve(question, undefined, 'terminee')).toEqual(SERVI);
    expect(enEpreuve(null)).toEqual(RETENU);
    expect(enEpreuve(null, undefined, 'terminee')).toEqual(SERVI);
  });
});
