import { auCentime } from '../../../../../src/common/domain/nombres/arrondi';
import type { ContenuDeCours } from '../../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import { presentationDe } from '../../../../../src/modules/formations/domain/cours/structure/Cours';
import { buildCoursDuContenu } from '../../../../factories/formations/cours/contenus-de-cours.factory';
import { proprietesV2, texteDeLEcran } from '../feuille-de-cours';
import * as fiche from '../fiche-de-cours';
import {
  attendreDesEgalitesJustes,
  attendreLesJugements,
} from '../relecture-des-reponses';
import { enFrancais } from './suites-de-cours';

interface CoursAAnnale {
  readonly enonce: readonly string[];
  readonly donnees: Readonly<Record<string, string>>;
  readonly jugements: Parameters<typeof attendreLesJugements>[1];
  readonly numeriques: Parameters<typeof fiche.attendreLesNumeriques>[1];
}

export function attendreLesDonnees(
  contenu: ContenuDeCours,
  donnees: Readonly<Record<string, string>>,
): void {
  const absentes = Object.entries(donnees).flatMap(([screenId, nombres]) => {
    const texte = texteDeLEcran(contenu, screenId);
    return nombres
      .split(' | ')
      .filter(
        (nombre) =>
          !new RegExp(`(?<![\\d,])${nombre}(?!,?\\d)`, 'u').test(texte),
      )
      .map((nombre) => `${screenId} : ${nombre}`);
  });

  expect(absentes).toEqual([]);
}

export function attendreLesCalculs(
  { ecrans }: ContenuDeCours,
  calculs: readonly string[],
): void {
  const texte = JSON.stringify(ecrans);

  expect(calculs.filter((calcul) => !texte.includes(calcul))).toEqual([]);
}

export const seriesTracees = (
  contenu: ContenuDeCours,
  screenId: string,
): readonly (readonly number[])[] =>
  (
    proprietesV2(contenu, screenId).series as readonly {
      readonly values: readonly number[];
    }[]
  ).map(({ values }) => values);

export function attendreLaColline(
  contenu: ContenuDeCours,
  screenId: string,
  racine: number,
): void {
  const { points, description } = proprietesV2(contenu, screenId).figure as {
    readonly points: readonly { readonly x: number; readonly y: number }[];
    readonly description: string;
  };
  const hauteurEn = (x: number): number => auCentime(-(x ** 2) + racine * x);

  expect(points.at(-1)?.x).toBe(racine);
  expect(points.map(({ y }) => y)).toEqual(points.map(({ x }) => hauteurEn(x)));
  expect(description).toContain(
    `jusqu’à ${hauteurEn(racine / 2)} en x = ${racine / 2}`,
  );
}

const BRIQUES_A_DONNEES = ['questionnaire', 'fp-worked', 'fp-sheet', 'fp-pro'];

function attendreLesFormulesDansLaFicheMemo(contenu: ContenuDeCours): void {
  const memo = texteDeLEcran(
    contenu,
    contenu.ecrans.at(-1)?.screenId ?? '',
  ).toLowerCase();
  const formules = contenu.ecrans.flatMap((ecran) => {
    const presentation = presentationDe(ecran);
    return presentation?.renderer === 'lesson'
      ? (
          presentation.props as {
            readonly blocks: readonly { readonly formula?: string }[];
          }
        ).blocks
          .flatMap(({ formula }) => formula ?? [])
          .filter((formula) => !formula.includes('←'))
          .flatMap((formula) => formula.split('\n'))
          .map((ligne) => ligne.split(' : ').at(-1) ?? ligne)
      : [];
  });

  expect(formules).not.toEqual([]);
  expect(
    formules.filter((formule) => !memo.includes(formule.toLowerCase())),
  ).toEqual([]);
}

export function attendreLesPiegesDesVotes(
  contenu: ContenuDeCours,
  attendus: Readonly<Record<string, readonly string[]>>,
): void {
  const votes = fiche.votesDuContenu(contenu);

  Object.entries(attendus).forEach(([id, pieges]) =>
    expect([
      id,
      new Set(
        votes
          .find((vote) => vote.id === id)
          ?.options.filter(({ confusion }) => confusion !== null)
          .map(({ libelle }) => libelle),
      ),
    ]).toEqual([id, new Set(pieges)]),
  );
}

type Votes = ReturnType<typeof fiche.votesDuContenu>;

const nombres = (texte: string): readonly string[] =>
  texte.match(/\d+(?:,\d+)?/gu) ?? [];

function reponsesDonneesAilleurs(
  votes: Votes,
  enonce: readonly string[],
): string[] {
  const donnes = new Set(enonce.flatMap(nombres));
  const partoutDans = (vote: Votes[number], nombre: string): boolean =>
    vote.options.every(({ libelle }) => nombres(libelle).includes(nombre));

  return votes.flatMap((vote) => {
    const juste = vote.options.find(({ confusion }) => confusion === null);
    const autres = votes.filter(({ id }) => id !== vote.id);
    return nombres(juste?.libelle ?? '')
      .filter((nombre) => !donnes.has(nombre))
      .filter((nombre) => autres.some((autre) => partoutDans(autre, nombre)))
      .map((nombre) => `${vote.id} : ${nombre}`);
  });
}

const ecransDeLAnnale = (
  contenu: ContenuDeCours,
): ContenuDeCours['ecrans'][number][] =>
  contenu.ecrans.filter(({ screenId }) =>
    /-A4-(?:06-SUJET|07-CAS-NEUF|\d+-PARTIE-\d)$/u.test(screenId),
  );

export function texteDeLAnnale(contenu: ContenuDeCours): string {
  return ecransDeLAnnale(contenu)
    .flatMap((ecran) => {
      const texte = texteDeLEcran(contenu, ecran.screenId);
      const props = presentationDe(ecran)?.props as
        | {
            readonly columns: readonly { readonly label: string }[];
            readonly rows: readonly Readonly<Record<string, string>>[];
          }
        | undefined;
      return props === undefined
        ? [texte]
        : [
            texte,
            props.columns.map(({ label }) => label).join(' | '),
            ...props.rows.map((ligne) => Object.values(ligne).join(' | ')),
          ];
    })
    .join('\n')
    .replaceAll(String.raw`\n`, '\n');
}

export function attendreUnExerciceDApres(
  contenu: ContenuDeCours,
  origine: string,
): void {
  const texte = texteDeLAnnale(contenu);

  ecransDeLAnnale(contenu).forEach(({ titre }) =>
    expect(titre).toContain(`D’après ${origine}`),
  );
  expect(texte).toContain('Données fictives');
  expect(texte).not.toMatch(/énoncé officiel|[Aa]nnale :/u);
}

export function decrireUnCoursAAnnale(
  contenu: ContenuDeCours,
  { enonce, donnees, jugements, numeriques }: CoursAAnnale,
): void {
  const code = contenu.slug.slice(0, 5).toUpperCase();
  const lire = (screenId: string): string =>
    texteDeLEcran(contenu, screenId).replaceAll(String.raw`\n`, '\n');
  const estFictif = (screenId: string): boolean =>
    lire(screenId).includes('Données fictives');

  const cours = buildCoursDuContenu(contenu);

  fiche.decrireUnCoursPubliable(cours, {
    ecrans: 26,
    minutes: 121,
  });

  it('finit par l’annale, le rappel et la fiche mémo', () => {
    const annale = ecransDeLAnnale(contenu).map(({ screenId }) => screenId);

    expect(annale.length).toBeGreaterThan(2);
    expect(
      contenu.ecrans.slice(-annale.length - 2).map(({ screenId }) => screenId),
    ).toEqual([...annale, `${code}-A5-01-RAPPEL`, `${code}-A5-02-FICHE-MEMO`]);
  });

  it('écrit sur chaque écran les nombres que le calcul reprend', () => {
    attendreLesDonnees(contenu, donnees);
  });

  it('reprend l’énoncé de l’annale mot pour mot', () => {
    const texte = texteDeLAnnale(contenu);

    enonce.forEach((phrase) => expect(texte).toContain(phrase));
  });

  it('dit fictives les données de chaque écran inventé, et d’un exercice d’après une annale, jamais celles de l’annale', () => {
    const inventes = contenu.ecrans
      .filter(
        (ecran) =>
          BRIQUES_A_DONNEES.includes(ecran.brique ?? '') &&
          !ecransDeLAnnale(contenu).includes(ecran),
      )
      .map(({ screenId }) => screenId);

    expect(inventes).not.toEqual([]);
    expect(inventes.filter((screenId) => !estFictif(screenId))).toEqual([]);
    const annale = texteDeLAnnale(contenu);

    expect(annale.includes('Données fictives')).toBe(
      annale.includes('non officiel'),
    );
  });

  it('propose deux mauvaises réponses au moins à chaque vote, et juge chaque bonne réponse', () => {
    fiche.attendreDeuxPiegesParVote(fiche.votesDuContenu(contenu));
    attendreLesJugements(contenu, jugements);
  });

  it('pose quatre questions au plus à côté du sujet, sur chaque écran de l’annale', () => {
    const parties = fiche
      .votesDuContenu(contenu)
      .filter(({ id }) => id.includes('-a4-annale-'));

    expect(parties).not.toEqual([]);
    ecransDeLAnnale(contenu)
      .slice(1)
      .forEach(({ screenId, proprietes }) => {
        expect(proprietes).toMatchObject({ renvoi: `${code}-A4-06-SUJET` });
        expect([
          screenId,
          'questions' in proprietes && proprietes.questions.length <= 4,
        ]).toEqual([screenId, true]);
      });
  });

  it('ne cite dans une note que les questions de son écran, ou nomme l’écran où revenir', () => {
    const annale = ecransDeLAnnale(contenu);
    const perdues = annale.flatMap((ecran) =>
      [
        ...ecran.notes.matchAll(
          /(?:l’écran « (?<nom>[^»]+) », )?question (?<numero>\d\. [a-z]\.)/gu,
        ),
      ]
        .map(({ groups }) => ({
          nom: groups?.nom,
          numero: groups?.numero ?? '',
        }))
        .filter(({ nom, numero }) => {
          const vise =
            nom === undefined
              ? ecran
              : annale.find(({ titre }) => titre?.includes(nom));
          return !JSON.stringify(vise?.proprietes ?? {}).includes(numero);
        })
        .map(({ nom, numero }) => `${ecran.screenId} : ${nom ?? ''} ${numero}`),
    );

    expect(perdues).toEqual([]);
  });

  it('ne donne aucune réponse de l’annale dans toutes les options d’une autre question', () => {
    const votes = fiche
      .votesDuContenu(contenu)
      .filter(({ id }) => id.includes('-a4-annale-'));

    expect(votes.length).toBeGreaterThan(1);
    expect(reponsesDonneesAilleurs(votes, enonce)).toEqual([]);
  });

  it('recalcule chaque réponse numérique et ses pièges, terme par terme', () => {
    fiche.attendreLesNumeriques(cours, numeriques);
  });

  it('écrit dans la description de chaque graphique toutes les valeurs tracées', () => {
    const graphiques = contenu.ecrans
      .filter((ecran) => presentationDe(ecran)?.renderer === 'chart')
      .map(({ screenId }) => ({
        screenId,
        description: String(proprietesV2(contenu, screenId).description),
      }));
    const oubliees = graphiques.flatMap(({ screenId, description }) =>
      seriesTracees(contenu, screenId)
        .flat()
        .map((valeur) => enFrancais(valeur, Number.isInteger(valeur) ? 0 : 2))
        .filter((valeur) => !description.includes(valeur)),
    );

    expect(graphiques.length).toBeGreaterThan(0);
    expect(oubliees).toEqual([]);
  });

  it('recalcule chaque égalité écrite dans le cours', () => {
    attendreDesEgalitesJustes(contenu);
  });

  it('reprend dans la fiche mémo chaque formule des pages de cours', () => {
    attendreLesFormulesDansLaFicheMemo(contenu);
  });
}
