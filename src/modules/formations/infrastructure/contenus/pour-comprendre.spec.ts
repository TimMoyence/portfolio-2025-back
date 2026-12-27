import { buildCoursDuContenu } from '../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import { texteDeLImage } from '../../../../../test/helpers/formations/cours/feuille-de-cours';
import { estUnEcranDImage } from '../../../../../test/helpers/formations/cours/recit-en-images';
import { solutionsDansLesTextes } from '../../../../../test/helpers/formations/cours/relecture-de-cours';
import { presentationDe } from '../../domain/cours/structure/Cours';
import { COURS_B1_03 } from './b1/b1-03/b1-03.cours';
import { COURS_B1_04 } from './b1/b1-04/b1-04.cours';
import { COURS_B1_05 } from './b1/b1-05/b1-05.cours';
import { COURS_B2_07 } from './b2/b2-07/b2-07.cours';
import { COURS_B2_08 } from './b2/b2-08/b2-08.cours';
import { COURS_B2_09 } from './b2/b2-09/b2-09.cours';

const CONSIGNE_DE_L_ECRAN = /faire décrire l’image/u;
const REGLE_DE_LA_NOTION = /^En maths, on écrit : \S/u;
const PREFIXE_RETIRE = /^(?:Comme à cinq ans|Pour comprendre) : /u;
const TITRE_EN_MAJUSCULE = /^(?:\p{Lu}|ln\b)/u;

const COURS = [
  ['B2-07', COURS_B2_07, 12],
  ['B2-08', COURS_B2_08, 8],
  ['B2-09', COURS_B2_09, 8],
  ['B1-03', COURS_B1_03, 5],
  ['B1-04', COURS_B1_04, 5],
  ['B1-05', COURS_B1_05, 6],
] as const;

interface EcranDImage {
  readonly id: string;
  readonly titre: string;
  readonly notes: string;
  readonly paragraphes: string[];
  readonly correspondances: string[];
  readonly conclusion: string;
}

function ecransDImage(contenu: (typeof COURS)[number][1]): EcranDImage[] {
  return contenu.ecrans
    .filter(
      (ecran) =>
        estUnEcranDImage(ecran.screenId) &&
        presentationDe(ecran)?.renderer === 'image-left',
    )
    .map(({ screenId, titre, notes }) => {
      return {
        id: screenId,
        titre: String(titre),
        notes: String(notes),
        ...texteDeLImage(contenu, screenId),
      };
    });
}

function textesEcrits({
  titre,
  paragraphes,
  correspondances,
  conclusion,
}: EcranDImage) {
  return [titre, ...paragraphes, ...correspondances, conclusion];
}

describe.each(COURS)(
  'Les écrans d’image du %s : une image, puis le cours en face',
  (_cours, contenu, nombre) => {
    const ecrans = ecransDImage(contenu);

    it('IMG-1 · titre chaque écran sans préfixe, avec une majuscule sauf devant une notation', () => {
      expect(ecrans).toHaveLength(nombre);
      expect(
        ecrans
          .filter(
            ({ titre }) =>
              PREFIXE_RETIRE.test(titre) || !TITRE_EN_MAJUSCULE.test(titre),
          )
          .map(({ id, titre }) => `${id} : ${titre}`),
      ).toEqual([]);
    });

    it('PC-1 · sert le titre, l’image et un seul paragraphe « En maths, on écrit : … », ni items ni conclusion', () => {
      expect(ecrans.length).toBeGreaterThan(0);
      expect(
        ecrans
          .filter(
            ({ paragraphes, correspondances, conclusion }) =>
              paragraphes.length !== 1 ||
              !REGLE_DE_LA_NOTION.test(paragraphes[0] ?? '') ||
              correspondances.length > 0 ||
              conclusion !== '',
          )
          .map(({ id, paragraphes }) => `${id} : ${paragraphes[0]}`),
      ).toEqual([]);
    });

    it('RET-09 · ne dicte au formateur aucune consigne automatique de description de l’image', () => {
      expect(
        ecrans
          .filter(({ notes }) => CONSIGNE_DE_L_ECRAN.test(notes))
          .map(({ id }) => id),
      ).toEqual([]);
    });

    it('IMG-2 · n’écrit « enfant » ni dans le titre, ni dans le texte, ni dans les notes', () => {
      expect(
        ecrans
          .filter((ecran) =>
            [...textesEcrits(ecran), ecran.notes].some((texte) =>
              /enfant/iu.test(texte),
            ),
          )
          .map(({ id }) => id),
      ).toEqual([]);
    });

    it('IMG-6 · n’écrit dans aucun de ces textes la solution d’une question numérique du cours', () => {
      const cours = buildCoursDuContenu(contenu);

      expect(
        ecrans.flatMap((ecran) =>
          solutionsDansLesTextes(cours, textesEcrits(ecran)).map(
            (solution) => `${solution} dans ${ecran.id}`,
          ),
        ),
      ).toEqual([]);
    });
  },
);

describe('Le B2-07 sans « comme à cinq ans »', () => {
  it('IMG-1 · ne sert « cinq ans » dans aucun texte du cours', () => {
    expect(JSON.stringify(COURS_B2_07)).not.toMatch(/cinq ans/iu);
  });
});
