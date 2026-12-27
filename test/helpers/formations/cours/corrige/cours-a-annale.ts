import type { ContenuDeCours } from '../../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import { buildCoursDuContenu } from '../../../../factories/formations/cours/contenus-de-cours.factory';
import { texteDeLEcran } from '../feuille-de-cours';
import * as fiche from '../fiche-de-cours';
import {
  attendreDesEgalitesJustes,
  attendreLesJugements,
} from '../relecture-des-reponses';

interface CoursAAnnale {
  readonly enonceOfficiel: readonly string[];
  readonly donnees: readonly (readonly [string, readonly string[]])[];
  readonly inventes: readonly string[];
  readonly jugements: Parameters<typeof attendreLesJugements>[1];
  readonly numeriques: Parameters<typeof fiche.attendreLesNumeriques>[1];
  readonly egalites: number;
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

export function decrireUnCoursAAnnale(
  contenu: ContenuDeCours,
  {
    enonceOfficiel,
    donnees,
    inventes,
    jugements,
    numeriques,
    egalites,
  }: CoursAAnnale,
): void {
  const code = contenu.slug.slice(0, 5).toUpperCase();
  const annale = `${code}-A4-06-CAS-NEUF`;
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
    expect(contenu.ecrans.slice(-3).map(({ screenId }) => screenId)).toEqual([
      annale,
      `${code}-A5-01-RAPPEL`,
      `${code}-A5-02-FICHE-MEMO`,
    ]);
  });

  it('cite l’énoncé officiel mot pour mot', () => {
    const texte = lire(annale);

    enonceOfficiel.forEach((phrase) => expect(texte).toContain(phrase));
  });

  it.each(donnees)(
    'écrit à %s les données que le calcul reprend',
    (screenId, phrases) => {
      const texte = lire(screenId);

      phrases.forEach((phrase) => expect(texte).toContain(phrase));
    },
  );

  it('dit fictives les données de chaque écran inventé, jamais celles de l’annale', () => {
    expect(inventes.filter((screenId) => !estFictif(screenId))).toEqual([]);
    expect(estFictif(annale)).toBe(false);
  });

  it('propose deux mauvaises réponses au moins à chaque vote, et juge chaque bonne réponse', () => {
    fiche.attendreDeuxPiegesParVote(fiche.votesDuContenu(contenu));
    attendreLesJugements(contenu, jugements);
  });

  it('ne donne aucune réponse de l’annale dans toutes les options d’une autre question', () => {
    const votes = fiche
      .votesDuContenu(contenu)
      .filter(({ id }) => id.includes('-a4-annale-'));

    expect(votes.length).toBeGreaterThan(1);
    expect(reponsesDonneesAilleurs(votes, enonceOfficiel)).toEqual([]);
  });

  it('recalcule chaque réponse numérique et ses pièges, terme par terme', () => {
    fiche.attendreLesNumeriques(cours, numeriques);
  });

  it('recalcule chaque égalité écrite dans le cours', () => {
    attendreDesEgalitesJustes(contenu, egalites);
  });
}
