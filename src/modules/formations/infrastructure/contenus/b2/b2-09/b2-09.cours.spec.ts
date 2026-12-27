import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import { motsHorsProgramme } from '../../../../../../../test/helpers/formations/cours/lecture-de-cours';
import * as recit from '../../../../../../../test/helpers/formations/cours/recit-en-images';
import { auMillionieme } from '../../../../../../common/domain/nombres/arrondi';
import { projeterCatalogue } from '../../../../domain/cours/diffusion/Diffusion';
import { questionsDe } from '../../../../domain/cours/structure/Cours';
import { COURS_B2_09 } from './b2-09.cours';

const COURS = buildCoursDuContenu(COURS_B2_09);

const commandes = { total: 1000, lettre: 300, sac: 0.35, sacSinon: 0.2 };
const ARBRE = /^B2-09-A\d-\d{2}-ARBRE-/u;

interface Branche {
  readonly evenement: string;
  readonly probabilite: number | '?';
  readonly produit?: number | '?';
  readonly branches?: readonly Branche[];
}

const arbres = (): string[] =>
  COURS.ecrans.map(({ id }) => id).filter((id) => ARBRE.test(id));

const branchesDe = (screenId: string): readonly Branche[] =>
  feuille.proprietesV2(COURS_B2_09, screenId).branches as readonly Branche[];

const corrigeDuTableau = () => {
  const corrige = fiche.corrigeDe(COURS, 'b2-09-a2-tableau-croise');
  if (corrige.type !== 'tableau') {
    throw new Error('le tableau croisé n’a pas de corrigé de tableau');
  }
  return corrige;
};

fiche.decrireLaFicheDuCours('B2-09', COURS, {
  gabarit: 'v4',
  ecrans: 28,
  dureeMinutes: 135,
  minutesParActe: [16, 43, 35, 33, 8, 0],
  rythme: { expositionContinueMax: 5, interactives: 114, exposition: 21 },
  ateliersNotes: [
    'A2-06 (9)',
    'A2-08 (9)',
    'A3-05 (11)',
    'A3-06 (9)',
    'A4-06 (9)',
    'A4-07 (9)',
  ],
  noteesParType: [10, 10, 0, 0, 1],
  enigmes: 0,
  rappels: 12,
  remediations: 11,
  options: 30,
  catalogue: [
    'A1-01',
    'A1-02',
    'A1-05',
    'A2-02',
    'A2-03',
    'A2-04',
    'A3-02',
    'A3-03',
    'A4-02',
    'A4-03',
    'A4-04',
    'A5-02',
  ],
  corrigesSurPlace: [
    'B2-09-A2-06-EXERCICE',
    'B2-09-A2-07-TABLEAU-CROISE',
    'B2-09-A2-08-CAS-NEUF',
    'B2-09-A3-05-EXERCICE',
    'B2-09-A3-06-CAS-NEUF',
    'B2-09-A4-06-EXERCICE',
    'B2-09-A4-07-CAS-NEUF',
  ],
});

describe('B2-09 — le lycée repris, puis deux images', () => {
  it('B209-01 · reprend le contraire et la réunion avant la première notion, sans question notée', () => {
    const rappel = feuille.texteDeLEcran(
      COURS_B2_09,
      'B2-09-A1-05-RAPPEL-LYCEE',
    );

    expect(rappel).toContain('P(Ā) = 1 − P(A)');
    expect(rappel).toContain('P(A ∪ B) = P(A) + P(B) − P(A ∩ B)');
    expect(
      COURS.ecrans
        .filter(({ id }) => id.startsWith('B2-09-A1-'))
        .flatMap((ecran) => questionsDe(ecran))
        .filter(({ noteCompte }) => noteCompte),
    ).toEqual([]);
  });

  it('IMG-01 · montre les ruisseaux et la pièce, décrits pour qui ne les voit pas', () => {
    expect(
      COURS.ecrans.map(({ id }) => id).filter(recit.estUnEcranDImage),
    ).toEqual(['B2-09-A2-02-ENFANT-RUISSEAUX', 'B2-09-A4-02-ENFANT-PIECE']);
    expect(recit.imagesMalDecrites(COURS, COURS_B2_09)).toEqual([]);
  });
});

describe('B2-09 — les arbres pondérés, dessinés par le code', () => {
  it('B209-02 · sert au catalogue trois arbres à deux générations, chaque chemin portant son produit calculé', () => {
    const { ecrans } = projeterCatalogue(COURS);

    expect(arbres()).toEqual([
      'B2-09-A2-03-ARBRE-PAIEMENTS',
      'B2-09-A3-02-ARBRE-RETOURS',
      'B2-09-A4-03-ARBRE-LETTRE',
    ]);
    expect(
      ecrans.filter((ecran) => ARBRE.test(ecran.id)).map((ecran) => ecran.type),
    ).not.toContain('ecran-verrouille');
    for (const screenId of arbres()) {
      const branches = branchesDe(screenId);

      expect(branches).toHaveLength(2);
      expect(
        branches.flatMap((branche) =>
          (branche.branches ?? []).map((feuilleDeLArbre) =>
            feuilleDeLArbre.produit ===
            auMillionieme(
              Number(branche.probabilite) * Number(feuilleDeLArbre.probabilite),
            )
              ? 'juste'
              : `${screenId} : ${branche.evenement} → ${feuilleDeLArbre.evenement}`,
          ),
        ),
      ).toEqual(['juste', 'juste', 'juste', 'juste']);
    }
  });

  it('B209-05 · dessine l’arbre indépendant avec la même probabilité sous chaque branche', () => {
    const [premiere, seconde] = branchesDe('B2-09-A4-03-ARBRE-LETTRE');

    expect(premiere.branches?.[0].probabilite).toBe(
      seconde.branches?.[0].probabilite,
    );
  });

  it('CONF-01 · ne sert dans aucun arbre un nombre égal, au centième, à une réponse ou à un piège d’exercice', () => {
    recit.attendreDesSchemasSansReponse(COURS, corrigeDuTableau().attendus, {
      motif: ARBRE,
      nombre: 3,
    });
  });

  it('CONF-03 · n’écrit au catalogue aucune réponse ni aucun piège d’exercice, effectifs du tableau croisé compris', () => {
    expect(
      recit.reponsesAuCatalogue(COURS, corrigeDuTableau().attendus),
    ).toEqual([]);
  });
});

describe('B2-09 — chaque notion porte sa règle', () => {
  it('B209-02 · multiplie le long d’un chemin et lit P_A(B) sur une branche', () => {
    const lecon = feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A2-04-COURS');

    expect(lecon).toContain('P(A ∩ B) = P(A) × P_A(B)');
    expect(lecon).toContain('somme à 1');
  });

  it('B209-03 · lit P_A(B) dans un tableau croisé, en divisant par l’effectif de A', () => {
    const lecon = feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A2-04-COURS');

    expect(lecon).toContain('P_A(B) = P(A ∩ B) ÷ P(A)');
    expect(lecon).toContain('effectif de A ∩ B ÷ effectif de A');
    expect(
      feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A5-02-FICHE-MEMO'),
    ).toContain('on divise par le total de la condition, ligne ou colonne');
  });

  it('B209-04 · somme les chemins d’une partition, puis remonte l’arbre', () => {
    expect(feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A3-03-COURS')).toContain(
      'P(B) = P(A) × P_A(B) + P(Ā) × P_Ā(B)',
    );
    expect(feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A3-03-COURS')).toContain(
      'P_B(A) = P(A ∩ B) ÷ P(B)',
    );
  });

  it('B209-05 · justifie l’indépendance par le calcul et la distingue de l’incompatibilité', () => {
    const lecon = feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A4-04-COURS');

    expect(lecon).toContain('P(A ∩ B) = P(A) × P(B)');
    expect(lecon).toContain('Incompatibles');
    expect(lecon).toContain('Ils n’arrivent jamais ensemble.');
    expect(lecon).toContain('ils ne sont pas indépendants');
  });
});

describe('B2-09 — recalcul des corrigés depuis les seuls paramètres', () => {
  it('B209-06 · recalcule les quatre effectifs du tableau croisé, chacun avec son piège du mauvais total', () => {
    const autres = commandes.total - commandes.lettre;
    const sac = Math.round(commandes.lettre * commandes.sac);
    const sacSinon = Math.round(autres * commandes.sacSinon);
    const surLeTotal = (part: number) => [
      [Math.round(commandes.total * part), 'mauvais-total-du-tableau'],
    ];

    expect(
      corrigeDuTableau().attendus.map(({ rang, cle, valeur, pieges }) => [
        rang,
        cle,
        valeur,
        pieges.map((piege) => [piege.valeur, piege.confusion]),
      ]),
    ).toEqual([
      [0, 'sac', sac, surLeTotal(commandes.sac)],
      [0, 'sansSac', commandes.lettre - sac, surLeTotal(1 - commandes.sac)],
      [1, 'sac', sacSinon, surLeTotal(commandes.sacSinon)],
      [1, 'sansSac', autres - sacSinon, surLeTotal(1 - commandes.sacSinon)],
    ]);
  });
});

describe('B2-09 — retours de relecture', () => {
  it('écrit la probabilité conditionnelle P_A(B), jamais P(B|A)', () => {
    const texte = JSON.stringify(COURS_B2_09);

    expect(texte).toContain('P_A(B)');
    expect(texte).not.toMatch(/P\([^)]*\|/u);
    expect(motsHorsProgramme(COURS_B2_09)).toEqual([]);
  });
});
