import {
  attendreUnExerciceDApres,
  attendreLaColline,
  attendreLesCalculs,
  attendreLesPiegesDesVotes,
  decrireUnCoursAAnnale,
  seriesTracees,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import {
  droiteDesMoindresCarres,
  droiteParDeuxPoints,
  retirer,
  sommetDe,
  valeurEn,
  type Trinome,
} from '../../../../../../../test/helpers/formations/cours/corrige/fonctions-de-cours';
import {
  enFrancais,
  entiers,
  euros,
} from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import { auCentime } from '../../../../../../common/domain/nombres/arrondi';
import {
  CONFUSIONS,
  libelleDeConfusion,
} from '../../../../domain/cours/banque/confusions';
import { libelleDeConcept } from '../../../../domain/cours/banque/concepts';
import { COURS_B1_10 } from './b1-10.cours';

const NANTES = droiteParDeuxPoints([8, 90], [12, 66]);
const TOURS = droiteParDeuxPoints([10, 70], [14, 50]);
const IMPRIMEUR: Trinome = [0, 3.2, 240];
const LE_MANS: Trinome = [-4, 96, 0];
const ANGERS: Trinome = [-5, 172, 0];
const STOCK: Trinome = [0.25, -23, 1500];
const RENNES = retirer([-2, 80, 0], [0, -12, 500]);
const RECETTE_DU_TOURNOI: Trinome = [-4, 150, 0];
const TOURNOI = retirer(RECETTE_DU_TOURNOI, [0, -20, 780]);

const PRIX = [40, 60, 80, 100, 120, 140];
const DEMANDES = [310, 268, 205, 171, 112, 84];
const DROITE = droiteDesMoindresCarres(PRIX, DEMANDES);
const DROITE_INVERSEE = droiteDesMoindresCarres(DEMANDES, PRIX);
const DEMANDE: Trinome = [0, -2.3, 400];
const RECETTE: Trinome = [DEMANDE[1], DEMANDE[2], 0];
const BENEFICE = retirer(RECETTE, [0, 30 * DEMANDE[1], 30 * DEMANDE[2]]);
const PRIX_DE_LA_RECETTE = Math.round(sommetDe(RECETTE));

const demandeA = (prix: number): number => Math.round(valeurEn(DEMANDE, prix));

const ENONCE = [
  'non officiel',
  `xᵢ | ${PRIX.join(' | ')}`,
  `yᵢ | ${DEMANDES.join(' | ')}`,
  'y = −2,3x + 400',
  'R(x) = −2,3x² + 400x, pour x de 40 à 140',
  'C(x) = −69x + 12 000',
  '30 €',
  '110 €',
  'au moins 250 parties',
];

const DONNEES_DES_ECRANS = {
  'B1-10-A1-02-MISSION': '8 € | 90 | 12 € | 66',
  'B1-10-A2-04-EXEMPLE': '10 € | 70 | 14 € | 50 | 40',
  'B1-10-A2-05-EXERCICE': '8 € | 90 | 12 € | 66 | 75',
  'B1-10-A2-06-CAS-NEUF': '240 € | 3,20 € | 500 | 1 300 €',
  'B1-10-A3-04-EXEMPLE': '4 | 96',
  'B1-10-A3-05-EXERCICE': '5 | 172',
  'B1-10-A3-06-CAS-NEUF': '0,25 | 23 | 1 500 | 10 | 80',
  'B1-10-A4-04-EXEMPLE': '2 | 80 | 12 | 500',
  'B1-10-A4-05-EXERCICE': '4 | 150 | 20 | 780',
};

const JUGEMENTS = {
  'b1-10-a2-vote-club': `${valeurEn([0, 15, 20], 4)} €`,
  'b1-10-a2-vote-baisse': 'Il en vient 2 de moins',
  'b1-10-a2-seuil': `${euros((75 - NANTES[2]) / NANTES[1])} € ou moins`,
  'b1-10-a2-neuf-formule': '=A5*$B$1+$B$2',
  'b1-10-a3-vote-recette': `${valeurEn([-1, 10, 0], 2)} €`,
  'b1-10-a3-vote-sommet': `${sommetDe([-1, 10, 0])} €`,
  'b1-10-a3-formule': '−5x² + 172x',
  'b1-10-a3-neuf-forme': 'Le plus bas',
  'b1-10-a4-vote-benefice': `${500 - 420} €`,
  'b1-10-a4-vote-meme-prix': 'Pas toujours',
  'b1-10-a4-formule': `−4x² + ${TOURNOI[1]}x − ${-TOURNOI[2]}`,
  'b1-10-a4-annale-sommet': '−400 ÷ (2 × (−2,3))',
  'b1-10-a4-annale-formule': `−2,3x² + ${auCentime(BENEFICE[1])}x − ${entiers(-BENEFICE[2])}`,
  'b1-10-r-image': String(valeurEn([0, 7, 30], 4)),
  'b1-10-r-pente': `−${-droiteParDeuxPoints([2, 80], [12, 50])[1]}`,
  'b1-10-r-sens': 'Elle baisse',
  'b1-10-r-inequation': `x ≤ ${-50 / -2}`,
  'b1-10-r-recette': `${9 * 60} €`,
  'b1-10-r-formule-recette': '100x − 2x²',
  'b1-10-r-sommet': String(sommetDe([-1, 18, 0])),
  'b1-10-r-haut-ou-bas': 'Sa plus petite valeur',
  'b1-10-r-valeur': String(valeurEn([-2, 20, 0], 5)),
  'b1-10-r-benefice': `${900 - 650} €`,
  'b1-10-r-soustraire': `${50 - 20}x − 300`,
  'b1-10-r-figer': '=A4*$F$1+$F$2',
} as const;

const prixEtPieges = (fonction: Trinome): number[] =>
  [sommetDe(fonction), 2 * sommetDe(fonction), -sommetDe(fonction)].map(
    auCentime,
  );

describe('B110-1 · le cours se recalcule', () => {
  decrireUnCoursAAnnale(COURS_B1_10, {
    enonce: ENONCE,
    donnees: DONNEES_DES_ECRANS,
    jugements: JUGEMENTS,
    numeriques: {
      'b1-10-a2-pente': [NANTES[1], -NANTES[1], NANTES[2]],
      'b1-10-a2-ordonnee': [NANTES[2], 90, 90 + NANTES[1] * 8],
      'b1-10-a2-neuf-facture': [
        valeurEn(IMPRIMEUR, 500),
        3.2 * 500,
        240 * 500 + 3.2,
      ].map(auCentime),
      'b1-10-a2-neuf-budget': [
        Math.floor((1300 - 240) / 3.2),
        Math.ceil((1300 - 240) / 3.2),
        Math.floor(1300 / 3.2),
      ],
      'b1-10-a3-prix': prixEtPieges(ANGERS),
      'b1-10-a3-recette': [
        valeurEn(ANGERS, sommetDe(ANGERS)),
        sommetDe(ANGERS),
        -5 * sommetDe(ANGERS) + 172,
      ].map(auCentime),
      'b1-10-a3-neuf-commandes': prixEtPieges(STOCK),
      'b1-10-a3-neuf-cout': [
        valeurEn(STOCK, sommetDe(STOCK)),
        sommetDe(STOCK),
        valeurEn([0.25, 23, 1500], sommetDe(STOCK)),
      ],
      'b1-10-a4-prix': [
        sommetDe(TOURNOI),
        sommetDe(RECETTE_DU_TOURNOI),
        2 * sommetDe(TOURNOI),
      ],
      'b1-10-a4-benefice': [
        valeurEn(TOURNOI, sommetDe(TOURNOI)),
        sommetDe(TOURNOI),
        valeurEn(RECETTE_DU_TOURNOI, sommetDe(TOURNOI)),
      ],
      'b1-10-a4-annale-a': [
        DROITE.pente,
        DROITE_INVERSEE.pente,
        DROITE.ordonnee,
      ].map(auCentime),
      'b1-10-a4-annale-b': [
        DROITE.ordonnee,
        DROITE_INVERSEE.ordonnee,
        DROITE.pente,
      ].map(auCentime),
      'b1-10-a4-annale-demande': [
        demandeA(110),
        400 + 253,
        demandeA(110) - 400,
      ],
      'b1-10-a4-annale-ca': [
        110 * demandeA(110),
        demandeA(110),
        110 + demandeA(110),
      ],
      'b1-10-a4-annale-prix-max': [
        Math.floor((400 - 250) / 2.3),
        Math.ceil((400 - 250) / 2.3),
        Math.floor(250 / 2.3),
      ],
      'b1-10-a4-annale-prix': [
        PRIX_DE_LA_RECETTE,
        Math.round(2 * sommetDe(RECETTE)),
        -PRIX_DE_LA_RECETTE,
      ],
      'b1-10-a4-annale-recette': [
        valeurEn(RECETTE, PRIX_DE_LA_RECETTE),
        PRIX_DE_LA_RECETTE,
        valeurEn(DEMANDE, PRIX_DE_LA_RECETTE),
      ].map(auCentime),
      'b1-10-a4-annale-benefice': [
        Math.round(sommetDe(BENEFICE)),
        PRIX_DE_LA_RECETTE,
        Math.round(2 * sommetDe(BENEFICE)),
      ],
    },
  });

  it('dit « d’après » et jamais « annale » pour le dernier exercice, et garde les prix trouvés dans l’enquête', () => {
    attendreUnExerciceDApres(COURS_B1_10, 'Métropole 2025');
    [PRIX_DE_LA_RECETTE, Math.round(sommetDe(BENEFICE))].forEach((prix) => {
      expect(prix).toBeGreaterThan(PRIX[0]);
      expect(prix).toBeLessThan(PRIX[PRIX.length - 1]);
    });
    expect(BENEFICE.map(auCentime)).toEqual([-2.3, 469, -12000]);
  });

  it('nomme les notions de fonction affine et de second degré, et leurs erreurs', () => {
    expect(libelleDeConcept('fonction-affine')).toBe('Fonction affine');
    expect(libelleDeConcept('second-degre')).toBe('Second degré et sommet');
    expect(CONFUSIONS).toMatchObject({
      'sommet-sans-le-deux': { concept: 'second-degre' },
      'signe-au-sommet': { concept: 'second-degre' },
      'cout-mal-retire': { concept: 'fonctions-economiques' },
      'maximum-arrondi-au-dessus': { concept: 'fonction-affine' },
    });
    expect(libelleDeConfusion('cout-mal-retire')).toContain(
      '−(cx + d) = −cx − d',
    );
    expect(libelleDeConfusion('sommet-sans-le-deux')).toContain(
      'x = −b ÷ (2a)',
    );
  });

  it('recalcule les mauvaises réponses chiffrées des votes depuis leur erreur', () => {
    const attendus: Record<string, readonly string[]> = {
      'b1-10-a2-vote-club': [`${15 * 4} €`, `${20 * 4 + 15} €`],
      'b1-10-a2-seuil': [
        `${euros((75 - NANTES[2]) / NANTES[1])} € ou plus`,
        `${euros(75 / -NANTES[1])} € ou moins`,
      ],
      'b1-10-a3-vote-recette': [`${10 - 2} €`, `${2 + (10 - 2)} €`],
      'b1-10-a3-vote-sommet': [`${valeurEn([-1, 10, 0], 5)} €`, '1 €'],
      'b1-10-a4-vote-benefice': ['500 €', `${500 + 420} €`],
      'b1-10-a4-formule': [
        `−4x² + ${150 - 20}x − 780`,
        `−4x² + ${150 - 20}x + 780`,
      ],
      'b1-10-a4-annale-formule': [
        `−2,3x² + ${400 - 69}x − 12 000`,
        `−2,3x² + ${400 - 69}x + 12 000`,
      ],
      'b1-10-r-image': [String(7 + 30 * 4), String(7 * 4)],
      'b1-10-r-recette': ['60 €', `${9 + 60} €`],
      'b1-10-r-sommet': ['18', '−9'],
      'b1-10-r-valeur': ['5', String(2 * 5 ** 2 + 20 * 5)],
      'b1-10-r-benefice': ['900 €', `${enFrancais(900 + 650, 0)} €`],
      'b1-10-r-soustraire': ['30x + 300', `${50 + 20}x + 300`],
    };
    attendreLesPiegesDesVotes(COURS_B1_10, attendus);
  });

  it('recalcule les exemples, les corrections et les notes que les égalités ne lisent pas', () => {
    attendreLesCalculs(COURS_B1_10, [
      `la demande est −${-TOURS[1]}x + ${TOURS[2]}`,
      `Il faut ${(40 - TOURS[2]) / TOURS[1]} € au plus`,
      `à 17 €, il ne viendrait que ${valeurEn(TOURS, 17)} joueurs`,
      `à 9 €, il viendrait ${valeurEn(NANTES, 9)} joueurs`,
      `= ${sommetDe(LE_MANS)} €`,
      `= ${valeurEn(LE_MANS, sommetDe(LE_MANS))} €`,
      `B(x) = −2x² + ${RENNES[1]}x − ${-RENNES[2]}`,
      `= ${sommetDe(RENNES)} €`,
      `= ${valeurEn(RENNES, sommetDe(RENNES))} €`,
      `plus grande recette à ${euros(sommetDe(RECETTE_DU_TOURNOI))} €, plus grand bénéfice à ${euros(sommetDe(TOURNOI))} €`,
      `à 66 €, il n’y aurait plus que ${demandeA(66)} parties`,
      `a ≈ −${enFrancais(-DROITE.pente, 3)}`,
      `b ≈ ${enFrancais(DROITE.ordonnee, 3)}`,
      `≈ ${euros(sommetDe(RECETTE))}, soit ${PRIX_DE_LA_RECETTE} €`,
      `≈ ${euros(sommetDe(BENEFICE))}, soit ${Math.round(sommetDe(BENEFICE))} €`,
      '5 places à 5 €, soit 25 €. À 4 € et à 6 € : 24 €.',
    ]);
    expect([4, 5, 6].map((prix) => valeurEn([-1, 10, 0], prix))).toEqual([
      24, 25, 24,
    ]);
  });

  it('mène chaque erreur à une page qui en parle, et ne souffle pas une réponse par un titre', () => {
    const page = feuille.texteDeLEcran(COURS_B1_10, 'B1-10-A2-03-COURS');

    ['reference-relative-non-figee', 'maximum-arrondi-au-dessus'].forEach(
      (confusion) =>
        expect(COURS_B1_10.remediations).toHaveProperty(
          confusion,
          'B1-10-A2-03-COURS',
        ),
    );
    expect(page).toContain('on fige a et b avec des $');
    expect(page).toContain('« au plus », on arrondit en dessous');
    expect(
      feuille.texteDeLEcran(COURS_B1_10, 'B1-10-A3-06-CAS-NEUF'),
    ).not.toContain('le moins cher');
    expect(
      feuille.texteDeLEcran(COURS_B1_10, 'B1-10-A1-01-ACCROCHE'),
    ).not.toContain('Trop cher');
  });

  it('dessine les valeurs que ses légendes annoncent', () => {
    const prix = [4, 6, 8, 10, 12, 14, 16];
    const recette: Trinome = [-1, 20, 0];
    const benefice = retirer(recette, [0, -4, 80]);
    const colline: Trinome = [-1, 12, 0];
    const textes = feuille.texteDeLEcran(
      COURS_B1_10,
      'B1-10-A3-02-COURBE-SOMMET',
    );

    expect(seriesTracees(COURS_B1_10, 'B1-10-A2-02-GRAPHE-DROITE')).toEqual([
      [0, 1, 2, 3, 4, 5].map((x) => valeurEn([0, -8, 50], x)),
    ]);
    expect(
      seriesTracees(COURS_B1_10, 'B1-10-A4-02-GRAPHE-DEUX-SOMMETS'),
    ).toEqual([
      prix.map((x) => valeurEn(recette, x)),
      prix.map((x) => valeurEn(benefice, x)),
    ]);
    expect([sommetDe(recette), sommetDe(benefice)]).toEqual([10, 12]);
    attendreLaColline(COURS_B1_10, 'B1-10-A3-02-COURBE-SOMMET', 12);
    expect(textes).toContain(
      `En x = 4 et en x = 8, même hauteur : ${valeurEn(colline, 4)}.`,
    );
    expect(valeurEn(colline, 8)).toBe(valeurEn(colline, 4));
  });
});
