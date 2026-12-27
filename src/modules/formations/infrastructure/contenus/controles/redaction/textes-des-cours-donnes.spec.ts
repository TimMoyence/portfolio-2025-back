import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import {
  proprietesV2,
  texteDeLEcran,
} from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import { ecranDuContenu } from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import {
  ecranDuCours,
  solutionsNumeriques,
} from '../../../../../../../test/helpers/formations/cours/lecture-de-cours';
import { arrondi } from '../../../../../../common/domain/nombres/arrondi';
import { avecVirgule } from '../../../../../../common/domain/nombres/ecriture-francaise';
import { somme } from '../../../../../../common/domain/nombres/statistiques';
import type {
  Question,
  QuestionProduction,
} from '../../../../domain/contrats/cours';
import { cueillirDansArbre } from '../../../../domain/cours/confidentialite/ArbreDeValeurs';
import { questionsDe } from '../../../../domain/cours/structure/Cours';
import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { tirer } from '../../../../domain/cours/tirage/Tirage';
import { COURS_B1_01 } from '../../b1/b1-01/b1-01.cours';
import { COURS_B1_02 } from '../../b1/b1-02/b1-02.cours';
import { COURS_B1_03 } from '../../b1/b1-03/b1-03.cours';
import { COURS_B1_04 } from '../../b1/b1-04/b1-04.cours';
import { ESPERANCES_DE_VIE } from '../../b1/b1-04/b1-04.donnees';
import { COURS_B2_01 } from '../../b2/b2-01/b2-01.cours';
import { COURS_B2_02 } from '../../b2/b2-02.cours';
import { COURS_B2_03 } from '../../b2/b2-03.cours';
import { COURS_B2_04 } from '../../b2/b2-04.cours';
import { COURS_B2_05 } from '../../b2/b2-05/b2-05.cours';
import { COURS_B2_06 } from '../../b2/b2-06/b2-06.cours';
import { COURS_B2_07 } from '../../b2/b2-07/b2-07.cours';

const COURS_DONNES = [
  COURS_B1_01,
  COURS_B1_02,
  COURS_B1_03,
  COURS_B1_04,
  COURS_B2_01,
  COURS_B2_02,
  COURS_B2_03,
  COURS_B2_04,
  COURS_B2_05,
  COURS_B2_06,
  COURS_B2_07,
].map((contenu) => [contenu.slug, contenu] as const);

const CODE_DE_COURS = /\bB[12]-\d{2}\b(?!-)|\bM\d\b/u;
const NOMBRE = /\d+(?:\s\d{3})*(?:,\d+)?/gu;
const ANNONCE_D_UN_RESULTAT = /(?:[=≈:]|soit)$/u;
const SIGNE_FINAL = /[+−]$/u;
const OPERATION = /^[×÷+−^(]/u;
const PLUS_GRAND_REPERE = 9;
const HORS_DU_TEXTE_LU = ['notes', 'medias', 'fragment', 'transcript'];

const textesLus = (valeur: unknown, cle = ''): string[] => {
  if (HORS_DU_TEXTE_LU.includes(cle)) {
    return [];
  }
  if (typeof valeur === 'string') {
    return [valeur];
  }
  return typeof valeur === 'object' && valeur !== null
    ? Object.entries(valeur).flatMap(([nom, enfant]) => textesLus(enfant, nom))
    : [];
};

const estCalcule = (texte: string, debut: number, fin: number): boolean =>
  ANNONCE_D_UN_RESULTAT.test(
    texte.slice(0, debut).trimEnd().replace(SIGNE_FINAL, '').trimEnd(),
  ) && !OPERATION.test(texte.slice(fin).trimStart());

const nombresNotables = (
  texte: string,
  retenir: typeof estCalcule = () => true,
): string[] =>
  Array.from(texte.matchAll(NOMBRE))
    .filter(({ 0: ecrit, index }) =>
      retenir(texte, index, index + ecrit.length),
    )
    .map(([ecrit]) => ecrit.replaceAll(/\s/gu, ''))
    .filter(
      (ecrit) => ecrit.includes(',') || Number(ecrit) > PLUS_GRAND_REPERE,
    );

function resultatsDevoilesParUneInvite(contenu: ContenuDeCours): string[] {
  return contenu.ecrans.flatMap((ecran) => {
    if (ecran.brique !== 'fp-worked') {
      return [];
    }
    const { enonce, etapes } = ecran.proprietes.exemple;
    const donnes = nombresNotables(enonce);
    return etapes.flatMap(({ invite }, rang) => {
      const trouves = etapes
        .slice(0, rang)
        .flatMap(({ raisonnement }) =>
          nombresNotables(raisonnement, estCalcule),
        )
        .filter((nombre) => !donnes.includes(nombre));
      return nombresNotables(invite ?? '')
        .filter((nombre) => trouves.includes(nombre))
        .map((nombre) => `${nombre} dans ${ecran.screenId} : ${invite}`);
    });
  });
}

const CLES_DES_ENONCES = ['enonce', 'consigne', 'consignes', 'question'];
const CLES_DES_DONNEES_CHIFFREES = ['cellules', 'valeurs'];
const CLES_DES_PARTIES = ['questions', 'enigmes'];
const CHIFFRES_D_UN_RESULTAT = 3;
const ANNEE = /^(?:19|20)\d{2}$/u;

interface Lecture {
  readonly lieu: string;
  readonly enonces: readonly string[];
  readonly lus: readonly string[];
  readonly resultats: readonly number[];
}

const nombreEcrit = (ecrit: string): number =>
  Number(ecrit.replaceAll(/\s/gu, '').replace(',', '.'));

const partiesDe = (valeur: unknown): unknown[] =>
  cueillirDansArbre(valeur, (cle, element) =>
    CLES_DES_PARTIES.includes(cle) ? [element].flat() : null,
  );

const enoncesDe = (valeur: unknown): string[] =>
  cueillirDansArbre(valeur, (cle, element) => {
    const textes = [element].flat();
    return CLES_DES_ENONCES.includes(cle) &&
      textes.every((texte) => typeof texte === 'string')
      ? textes
      : null;
  });

const donneesChiffreesDe = (valeur: unknown): string[] =>
  cueillirDansArbre(valeur, (cle, element) =>
    CLES_DES_DONNEES_CHIFFREES.includes(cle) ? ecritsDans(element) : null,
  );

const sansLesParties = (valeur: unknown): unknown =>
  JSON.parse(
    JSON.stringify(valeur, (cle, element: unknown) =>
      CLES_DES_PARTIES.includes(cle) ? undefined : element,
    ),
  );

const ecritsDans = (valeur: unknown): string[] => {
  if (typeof valeur === 'number') {
    return [avecVirgule(valeur)];
  }
  return typeof valeur === 'string'
    ? [valeur]
    : Object.values(valeur ?? {}).flatMap(ecritsDans);
};

function valeursDuCorrige({ corrige }: QuestionProduction): unknown[] {
  if (corrige.type === 'feuille' || corrige.type === 'tableau') {
    return corrige.attendus.map(({ valeur }) => valeur);
  }
  return corrige.type === 'enigme' && corrige.solution.type === 'nombre'
    ? [corrige.solution.valeur]
    : [];
}

function resultatsDe(
  question: Question,
  tirage: ReturnType<typeof tirer>,
): number[] {
  const valeurs =
    'corrige' in question
      ? valeursDuCorrige(question)
      : [tirage.solutions[question.id]?.valeur];
  return valeurs.filter((valeur) => typeof valeur === 'number');
}

function resultatsDeLExemple(
  ecran: ContenuDeCours['ecrans'][number],
): number[] {
  return ecran.brique === 'fp-worked'
    ? ecran.proprietes.exemple.etapes.flatMap(({ raisonnement }) =>
        nombresNotables(raisonnement, estCalcule).map(nombreEcrit),
      )
    : [];
}

function lecturesDe(contenu: ContenuDeCours): Lecture[] {
  const cours = buildCoursDuContenu(contenu);
  const tirage = tirer(cours, 0);
  return tirage.sujet.ecrans.flatMap(({ id, donnees }, rang) => {
    const questions = questionsDe(cours.ecrans[rang]);
    const parties = partiesDe(donnees);
    const tronc = sansLesParties(donnees ?? {});
    const trouvesAuTableau = resultatsDeLExemple(contenu.ecrans[rang]);
    const lire = (valeur: unknown, resultats: readonly number[]): Lecture => ({
      lieu: id,
      enonces: [...enoncesDe(valeur), ...donneesChiffreesDe(valeur)],
      lus: ecritsDans(valeur),
      resultats,
    });
    return parties.length === 0
      ? [
          lire(tronc, [
            ...trouvesAuTableau,
            ...questions.flatMap((question) => resultatsDe(question, tirage)),
          ]),
        ]
      : [
          lire(tronc, trouvesAuTableau),
          ...questions.map((question, position) =>
            lire(parties[position], resultatsDe(question, tirage)),
          ),
        ];
  });
}

const estLeResultat = (
  ecrit: string,
  donnes: ReadonlySet<number>,
  trouves: readonly number[],
): boolean => {
  const valeur = nombreEcrit(ecrit);
  const decimales = ecrit.split(',')[1]?.length ?? 0;
  const chiffres = String(valeur).replace('.', '').replace(/^0+/u, '');
  return (
    !ANNEE.test(ecrit) &&
    chiffres.length >= CHIFFRES_D_UN_RESULTAT &&
    !donnes.has(valeur) &&
    trouves.some((trouve) => arrondi(trouve, decimales) === valeur)
  );
};

function resultatsRepris(contenu: ContenuDeCours): string[] {
  const donnes = new Set<number>();
  const trouves: number[] = [];
  return lecturesDe(contenu).flatMap(({ lieu, enonces, lus, resultats }) => {
    const repris = enonces.flatMap((enonce) =>
      nombresNotables(enonce)
        .filter((ecrit) => estLeResultat(ecrit, donnes, trouves))
        .map((ecrit) => `${ecrit} dans ${lieu} : ${enonce}`),
    );
    for (const ecrit of lus.flatMap((texte) => nombresNotables(texte))) {
      donnes.add(nombreEcrit(ecrit));
    }
    trouves.push(...resultats);
    return repris;
  });
}

function correlation(points: readonly (readonly [number, number])[]): number {
  const mx = somme(points.map(([x]) => x)) / points.length;
  const my = somme(points.map(([, y]) => y)) / points.length;
  const produits = somme(points.map(([x, y]) => (x - mx) * (y - my)));
  const carres =
    somme(points.map(([x]) => (x - mx) ** 2)) *
    somme(points.map(([, y]) => (y - my) ** 2));
  return produits / Math.sqrt(carres);
}

describe('ERR-3 · les textes disent le vrai', () => {
  it.each(COURS_DONNES)(
    'ERR-3 · %s ne montre à l’étudiant ni code de cours ni code de média',
    (_slug, contenu) => {
      expect(
        textesLus(contenu.ecrans).filter((texte) => CODE_DE_COURS.test(texte)),
      ).toEqual([]);
    },
  );

  it.each(COURS_DONNES)(
    'ERR-3 · %s ne donne dans aucune invite le résultat d’une étape précédente',
    (_slug, contenu) => {
      expect(resultatsDevoilesParUneInvite(contenu)).toEqual([]);
    },
  );

  it.each(COURS_DONNES)(
    'ERR-3 · %s ne donne dans aucun énoncé le résultat demandé à un écran précédent',
    (_slug, contenu) => {
      expect(resultatsRepris(contenu)).toEqual([]);
    },
  );

  it.each([
    [COURS_B2_02, 'B2-02-A2-06-ECARTS-POINT-MOYEN', /3,5|718/u, 'exercice 2'],
    [COURS_B2_07, 'B2-07-A3-06-ATELIER-VARIATIONS', /24x|19/u, 'exercice 1'],
    [COURS_B2_07, 'B2-07-A4-06-ATELIER-PRIX', /\b19\b/u, 'exercice 3'],
    [COURS_B2_07, 'B2-07-A4-01-REFLEXION-CAPACITE', /\b19\b/u, 'monte'],
    [
      COURS_B2_07,
      'B2-07-A4-05-EXEMPLE-OPTIMUM',
      /\b(?:52|25|77)\b/u,
      'tableau',
    ],
    [COURS_B2_04, 'B2-04-A3-05-EXEMPLE-SEUIL', /0,95/u, '− 5 % par an'],
    [
      COURS_B1_04,
      'B1-04-A3-04-EXEMPLE-SOIREES',
      /1,45|2,3\b/u,
      'exemple guidé',
    ],
  ])(
    'ERR-3 · %# : le résultat trouvé avant se rappelle sans sa valeur',
    (contenu, screenId, resultat, rappel) => {
      const { donnees } = ecranDuCours(
        tirer(buildCoursDuContenu(contenu), 0).sujet,
        screenId,
      );
      const enonces = enoncesDe(donnees).join('\n');

      expect(enonces).not.toMatch(resultat);
      expect(enonces).toContain(rappel);
    },
  );

  it('ERR-3 · B2-05 : le comité social et économique place, plus le comité d’entreprise', () => {
    const texte = JSON.stringify(COURS_B2_05);

    expect(texte).not.toMatch(/comité d.entreprise/iu);
    expect(texte).toContain('comité social et économique (CSE)');
  });

  it('ERR-3 · B2-05 : VPM dit le sens de l’argent', () => {
    const lecon = texteDeLEcran(COURS_B2_05, 'B2-05-A3-04-COURS-COUT-TABLEUR');

    expect(lecon).toMatch(/capital reçu[^.]*positif/u);
    expect(lecon).toMatch(/annuité versée[^.]*négatif/u);
    expect(lecon).toContain(
      'le signe moins devant le capital rend l’annuité positive',
    );
  });

  it('ERR-3 · B2-06 : les 200 abonnés et les 50 actifs sont deux comptes', () => {
    expect(texteDeLEcran(COURS_B2_06, 'B2-06-A1-09-EXEMPLE-ABONNES')).toContain(
      '200 abonnés inscrits',
    );
    const actifs = texteDeLEcran(COURS_B2_06, 'B2-06-A3-05-EXEMPLE-AJUSTEMENT');

    expect(actifs).toContain('50, 61, 74 et 91');
    expect(actifs).toMatch(/abonnés actifs[^.]*ceux qui ouvrent/u);
    expect(actifs).toContain('un autre compte que les 200 inscrits');
  });

  it('ERR-3 · B1-01 : l’exercice 4 ne donne pas le taux trouvé à l’exercice 3', () => {
    const exercice = texteDeLEcran(COURS_B1_01, 'B1-01-A2-06-ATELIER-FIDELITE');

    expect(exercice).not.toMatch(/54 ?%|0,54/u);
    expect(exercice).toContain(
      'Le taux global est plus bas que la moyenne des quatre taux. Pourquoi ?',
    );
    expect(exercice).toContain('3 000 clients, dont 52 % avec la carte');
  });

  it('ERR-3 · B1-01 : les corrigés de l’exercice 4 suivent son nouveau taux', () => {
    const porteurs = 3000 * 0.52;

    expect(solutionsNumeriques(buildCoursDuContenu(COURS_B1_01))).toMatchObject(
      {
        'b1-01-a2-part-reservation': [arrondi(52 * 0.4, 1), 40, 52 + 40],
        'b1-01-a2-clients-reservation': [porteurs * 0.4, 3000 * 0.4, porteurs],
      },
    );
    const exercice = texteDeLEcran(COURS_B1_01, 'B1-01-A2-06-ATELIER-FIDELITE');

    expect(exercice).toContain('0,52 × 0,40 = 0,208, soit 20,8 %');
    expect(exercice).toContain('0,208 × 3 000 = 624 clients');
    expect(exercice).toContain('des 1 560 porteurs');
  });

  it('ERR-3 · B1-02 : l’étape 5 demande pourquoi, sans donner la hausse', () => {
    expect(texteDeLEcran(COURS_B1_02, 'B1-02-A3-04-EXEMPLE-CLIENTS')).toContain(
      'Pourquoi ne pas diviser la hausse totale par 3 ?',
    );
  });

  it('ERR-3 · B2-04 : l’exercice 6 ne redonne pas les termes calculés aux exercices 1 et 2', () => {
    const { proprietes } = ecranDuContenu(
      COURS_B2_04,
      'B2-04-A3-07-ATELIER-SEUIL',
    );
    const termes = [1, 2, 3, 4, 5].map((n) => 826 + 44 * n);

    expect(proprietes).toMatchObject({
      consigne: expect.stringContaining('A : u₀ = 826, puis + 44 k€ par an'),
    });
    expect(
      termes.filter((terme) =>
        'consigne' in proprietes
          ? String(proprietes.consigne)
              .replaceAll(/\s/gu, '')
              .includes(`${terme}`)
          : true,
      ),
    ).toEqual([]);
  });

  it('ERR-3 · B1-03 : la série se coupe par les rangs, Q₁ = 10 et Q₃ = 14', () => {
    const lecon = texteDeLEcran(
      COURS_B1_03,
      'B1-03-A2-02-COURS-MEDIANE-QUARTILES',
    );

    expect(lecon).toContain('on coupe par les rangs');
    expect(lecon).toContain('Q₁ = 10');
    expect(lecon).toContain('Q₃ = 14');
    expect(JSON.stringify(COURS_B1_03)).not.toContain(
      'au milieu de chaque moitié',
    );
  });

  it.each([
    ['B1-03-A1-06-ENFANT-TAS', 'B1-03-A1-06-COURS-TCD', /bonbons/iu],
    [
      'B1-03-A1-07-ENFANT-LIMONADE',
      'B1-03-A1-07-COURS-CHAMP-CALCULE',
      /limonade/iu,
    ],
  ])(
    'ERR-3 · %s et sa leçon parlent du même exemple',
    (image, lecon, exemple) => {
      const { paragraphs, image: fichier } = proprietesV2(COURS_B1_03, image);
      const { blocks } = proprietesV2(COURS_B1_03, lecon);

      expect(fichier).toMatch(/\.webp$/u);
      expect(JSON.stringify(paragraphs)).toMatch(exemple);
      expect(JSON.stringify(blocks)).toMatch(exemple);
      expect(JSON.stringify(blocks)).not.toMatch(/crêpes|Léa/u);
    },
  );

  it('ERR-3 · B1-04 : r se recalcule sur les trois semaines de Léa, et le second nuage reste le mieux aligné', () => {
    const lecon = texteDeLEcran(COURS_B1_04, 'B1-04-A2-02-COURS-CORRELATION');
    const revisions = arrondi(
      correlation([
        [2, 9],
        [4, 11],
        [6, 16],
      ]),
      2,
    );

    expect(revisions).toBeCloseTo(0.97, 5);
    expect(lecon).toContain('note : r ≈ 0,97');
    expect(lecon).toContain('jeux vidéo et note : r = −0,99');
    expect(lecon).toContain('|−0,99| = 0,99');
    expect(lecon).toContain('Le second est le mieux aligné');
    expect(lecon).not.toMatch(/0,93|0,96/u);
  });

  it('ERR-3 · B1-04 : la source de l’annale couvre 2016, ses nombres ne changent pas', () => {
    const { source, points } = proprietesV2(
      COURS_B1_04,
      'B1-04-A3-05-NUAGE-ANNALE',
    );

    expect(source).toBe(
      'Insee, Tableaux de l’économie française, édition 2017.',
    );
    expect(ESPERANCES_DE_VIE).toEqual([
      84.2, 84.4, 84.3, 84.4, 84.6, 85, 84.8, 85, 85.4, 85.1, 85.4,
    ]);
    expect(points).toHaveLength(ESPERANCES_DE_VIE.length);
    expect(
      ecranDuContenu(COURS_B1_04, 'B1-04-A3-06-ATELIER-ANNALE').titre,
    ).toContain('Annale');
  });
});
