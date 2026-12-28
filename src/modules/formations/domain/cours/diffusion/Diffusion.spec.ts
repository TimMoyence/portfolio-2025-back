import { buildCoursDuContenu } from '../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import {
  COURS_B1_01,
  COURS_B2_01,
} from '../../../../../../test/factories/formations/cours/contenus-publies';
import {
  buildCoursDeTest,
  buildEcranDeVoteJumele,
} from '../../../../../../test/factories/formations/cours/cours.factory';
import {
  buildCorrectionDExemple,
  buildCoursDeBriques,
  buildEcranAPieceJointe,
  buildEcranDeBrique,
  buildPieceJointe,
  buildPieceJointeReservee,
  buildProprietesStockees,
} from '../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import { lireCoursStocke } from '../stockage/CoursStocke';
import {
  correctionDeLEcranRevele,
  correctionServie,
  ecranVerrouille,
  exempleAuRythmeDuPilotage,
  projeterCatalogue,
} from './Diffusion';
import { tirer } from '../tirage/Tirage';

describe('ecranVerrouille', () => {
  it('ne garde que l identifiant, le titre et la durée', () => {
    const [ecran] = tirer(buildCoursDeTest(), 3).sujet.ecrans;

    expect(ecranVerrouille({ ...ecran, titre: 'Rappel' })).toEqual({
      id: ecran.id,
      type: 'ecran-verrouille',
      titre: 'Rappel',
      duree: ecran.duree,
      interactif: false,
      donnees: {},
    });
  });

  it('SEC-1 · garde l écran corrigé d une correction verrouillée', () => {
    const [ecran] = tirer(buildCoursDeTest(), 3).sujet.ecrans;

    expect(
      ecranVerrouille({ ...ecran, ecranCorrige: 'B2-01-A2-06-POINTS' }),
    ).toMatchObject({
      type: 'ecran-verrouille',
      ecranCorrige: 'B2-01-A2-06-POINTS',
    });
  });
});

describe('projeterCatalogue (B19)', () => {
  it('sert en clair les écrans du catalogue et verrouille les écrans de séance', () => {
    const cours = lireCoursStocke(
      buildCoursDeBriques([
        buildEcranDeBrique('fp-pro', { diffusion: 'catalogue' }),
        buildEcranDeBrique('fp-recall'),
      ]),
    );
    const sujet = tirer(cours, 0).sujet;

    expect(projeterCatalogue(cours)).toEqual({
      ...sujet,
      ecrans: [sujet.ecrans[0], ecranVerrouille(sujet.ecrans[1])],
    });
  });

  it('sert la pièce jointe d un écran du catalogue, pas celle d un écran de séance', () => {
    const reprise = buildPieceJointeReservee();
    const cours = lireCoursStocke(
      buildCoursDeBriques([
        buildEcranAPieceJointe('fp-story', buildPieceJointe(), {
          diffusion: 'catalogue',
        }),
        buildEcranAPieceJointe('fp-vote', reprise),
      ]),
    );

    const [courriel, vote] = projeterCatalogue(cours).ecrans;

    expect(courriel.pieceJointe).toEqual(buildPieceJointe());
    expect(vote).not.toHaveProperty('pieceJointe');
    expect(tirer(cours, 0).sujet.ecrans[1].pieceJointe).toEqual({
      libelle: reprise.libelle,
      reservee: true,
    });
  });

  it('ne sert pas la pièce publique qu une version antérieure portait sur un écran de séance', () => {
    const cours = lireCoursStocke(
      buildCoursDeBriques([
        buildEcranAPieceJointe('fp-vote', buildPieceJointe()),
      ]),
    );

    expect(tirer(cours, 0).sujet.ecrans[0]).not.toHaveProperty('pieceJointe');
  });

  it('ne nomme jamais le classeur d une pièce réservée dans le sujet servi', () => {
    const cours = lireCoursStocke(
      buildCoursDeBriques([
        buildEcranAPieceJointe('fp-vote', buildPieceJointeReservee()),
      ]),
    );

    expect(JSON.stringify(tirer(cours, 0).sujet)).not.toContain(
      buildPieceJointeReservee().classeur,
    );
  });

  it('sert en clair toute version historique, lue en diffusion catalogue', () => {
    const cours = buildCoursDeTest();

    expect(projeterCatalogue(cours)).toEqual(tirer(cours, 0).sujet);
  });
});

describe('exemple corrigé au rythme du pilotage', () => {
  const EXERCICE = buildEcranDeBrique('fp-worked', {
    screenId: 'B2-01-A2-06-POINTS',
  });
  const cours = lireCoursStocke(
    buildCoursDeBriques([EXERCICE, buildCorrectionDExemple(EXERCICE.screenId)]),
  );
  const corrige = tirer(cours, 0).sujet.ecrans[1];

  it('garde pilote et écran corrigé, raisonnements masqués avant l étayage', () => {
    const servi = exempleAuRythmeDuPilotage(corrige, undefined);

    expect(servi.donnees).toMatchObject({
      pilote: true,
      corrigeDe: 'B2-01-A2-06-POINTS',
      etayage: 0,
      exemple: { etapes: [{ raisonnement: '' }] },
    });
  });

  it('dévoile les étapes que le formateur a corrigées', () => {
    const servi = exempleAuRythmeDuPilotage(corrige, { etayage: 1 });

    expect(servi.donnees).toMatchObject({
      pilote: true,
      etayage: 1,
      exemple: { etapes: [{ raisonnement: '25,30 − 27,60 = −2,30 points.' }] },
    });
  });

  it('R-04 · sert le rappel des formules dès l ouverture, avant toute étape corrigée', () => {
    const rappel = [
      { libelle: 'CNUM(texte)', valeur: 'convertit un texte en nombre' },
    ];
    const proprietes = buildProprietesStockees('fp-worked');
    const exemple = buildEcranDeBrique('fp-worked', {
      proprietes: {
        ...proprietes,
        exemple: { ...(proprietes.exemple as object), rappel },
      },
    });
    const [servi] = tirer(lireCoursStocke(buildCoursDeBriques([exemple])), 0)
      .sujet.ecrans;

    expect(exempleAuRythmeDuPilotage(servi, undefined).donnees).toMatchObject({
      etayage: 0,
      exemple: { rappel },
    });
  });

  it('sert tout l exemple d un écran révélé, raisonnements compris', () => {
    expect(exempleAuRythmeDuPilotage(corrige, { revele: true })).toEqual(
      corrige,
    );
  });

  it('garde dévoilée une étape corrigée même quand le formateur la masque', () => {
    const servi = exempleAuRythmeDuPilotage(corrige, {
      etayage: 0,
      etayageAtteint: 1,
    });

    expect(servi.donnees).toMatchObject({
      etayage: 1,
      exemple: { etapes: [{ raisonnement: '25,30 − 27,60 = −2,30 points.' }] },
    });
  });
});

describe('M3 · correction d un vote à deux questions révélé', () => {
  it('sert les deux questions, chacune avec sa bonne réponse et son option', () => {
    const vote = buildEcranDeVoteJumele();
    const cours = buildCoursDeTest({ ecrans: [vote] });
    const tirage = tirer(cours, 0);

    expect(
      correctionDeLEcranRevele(vote, tirage)?.questions.map(
        ({ questionId, optionId }) => ({
          questionId,
          optionId,
        }),
      ),
    ).toEqual([
      {
        questionId: 'Q-TEST-PAIRS',
        optionId: String(tirage.solutions['Q-TEST-PAIRS'].valeur),
      },
      {
        questionId: 'Q-TEST-JUMELLE',
        optionId: String(tirage.solutions['Q-TEST-JUMELLE'].valeur),
      },
    ]);
  });
});

describe('correctionServie', () => {
  const QUESTIONNAIRE = buildEcranDeBrique('questionnaire', {
    screenId: 'B2-01-A2-03-ATELIER-1',
  });
  const cours = lireCoursStocke(
    buildCoursDeBriques([
      QUESTIONNAIRE,
      buildCorrectionDExemple(QUESTIONNAIRE.screenId),
      buildEcranDeBrique('fp-cardsort'),
      buildCorrectionDExemple(
        'B2-01-A1-01-FP-CARDSORT',
        'B2-01-A1-01-CORRECTION-TRI',
      ),
    ]),
  );
  const tirage = tirer(cours, 4);

  it('sert les bonnes réponses du tirage du participant', () => {
    const correction = correctionServie(cours, cours.ecrans[1], tirage);

    expect(correction).toEqual({
      ecranId: 'B2-01-A2-03-ATELIER-1',
      questions: [
        {
          questionId: 'b2-01-a2-evolution-marge',
          bonneReponse:
            tirage.corriges['b2-01-a2-evolution-marge'].bonneReponse,
          optionId: tirage.solutions['b2-01-a2-evolution-marge'].valeur,
        },
        {
          questionId: 'b2-01-a2-part-marketplace',
          bonneReponse:
            tirage.corriges['b2-01-a2-part-marketplace'].bonneReponse,
          optionId: null,
        },
      ],
      corrige: null,
      reflexion: null,
    });
  });

  it('sert le corrigé d une production', () => {
    expect(
      correctionServie(cours, cours.ecrans[3], tirage)?.corrige?.type,
    ).toBe('classement');
  });

  it('ne sert rien pour un écran qui n est pas une correction', () => {
    expect(correctionServie(cours, cours.ecrans[0], tirage)).toBeNull();
  });
});

describe('PAR-1 · chaque écran dit sa partie', () => {
  const partiesDe = (contenu: Parameters<typeof buildCoursDuContenu>[0]) =>
    tirer(buildCoursDuContenu(contenu), 1).sujet.ecrans.map(
      ({ partie }) => partie,
    );

  it('ouvre le B1-01 sur la partie 1 de 4', () => {
    expect(partiesDe(COURS_B1_01)[0]).toEqual({ rang: 1, total: 4 });
  });

  it('ferme le B2-01 sur la partie 6 de 6', () => {
    expect(partiesDe(COURS_B2_01).at(-1)).toEqual({ rang: 6, total: 6 });
  });

  it('sert une partie à chaque écran, sans jamais revenir en arrière', () => {
    const rangs = partiesDe(COURS_B2_01).map((partie) => partie?.rang ?? 0);

    expect([...new Set(rangs)]).toEqual([1, 2, 3, 4, 5, 6]);
    expect(rangs).toEqual([...rangs].sort((a, b) => a - b));
  });

  it('garde sa partie à un écran encore verrouillé', () => {
    const [ecran] = tirer(buildCoursDuContenu(COURS_B1_01), 1).sujet.ecrans;

    expect(ecranVerrouille(ecran)).toMatchObject({
      type: 'ecran-verrouille',
      partie: { rang: 1, total: 4 },
    });
  });

  it('ne sert aucune partie pour un cours écrit sans actes', () => {
    const [ecran] = tirer(buildCoursDeTest(), 1).sujet.ecrans;

    expect(ecran).not.toHaveProperty('partie');
  });
});
