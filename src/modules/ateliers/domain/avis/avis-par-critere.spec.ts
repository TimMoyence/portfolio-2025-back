import {
  buildJugement,
  PASSAGE,
  REPONSE,
} from '../../../../../test/factories/ateliers/jugements.factory';
import type { JugementDUnCritere } from '../Correction';
import { ecarterLesConsignes } from './ecarter-les-consignes';
import { rendreLAvis } from './rendre-l-avis';

const CRITERE = { id: 'source', intitule: 'La source', attendu: 'Un lien' };
const A_VERIFIER = {
  id: 'source',
  intitule: 'La source',
  etat: 'a_verifier',
};
const ESPACE_INSECABLE = String.fromCodePoint(0xa0);
const ESPACE_SANS_CHASSE = String.fromCodePoint(0x20_0b);

const avisSur = (
  jugement: Partial<JugementDUnCritere>,
  reponse: string = REPONSE,
) =>
  rendreLAvis(
    [CRITERE],
    [buildJugement(jugement)],
    ecarterLesConsignes(reponse),
  );

describe('ATL-1 · un critère n’est réussi que sur un passage de la réponse', () => {
  it.each([
    ['le passage exact', PASSAGE, PASSAGE],
    [
      'une casse et des blancs différents',
      'une source  sans lien est écartée',
      PASSAGE,
    ],
    [
      'des guillemets et un point aux bords',
      '« je relis en cas de doute. »',
      'je relis en cas de doute',
    ],
    [
      'une espace insécable',
      `Une${ESPACE_INSECABLE}source sans lien est écartée`,
      PASSAGE,
    ],
    [
      'un caractère invisible',
      `Une sour${ESPACE_SANS_CHASSE}ce sans lien est écartée`,
      PASSAGE,
    ],
    [
      'un accent décomposé',
      'Une source sans lien est écartée'.normalize('NFD'),
      PASSAGE,
    ],
  ])('retrouve %s et montre le texte du lecteur', (_cas, citation, montre) => {
    expect(avisSur({ citation })).toEqual([
      { id: 'source', intitule: 'La source', etat: 'reussi', citation: montre },
    ]);
  });

  it.each([
    [
      'l’apostrophe droite d’une apostrophe courbe',
      'Je relis l’article avant l’envoi, puis je garde la date.',
      "je relis l'article avant l'envoi",
      'Je relis l’article avant l’envoi',
    ],
    [
      'un passage coupé par un retour à la ligne',
      'Je garde les liens\net les dates, le reste est écarté.',
      'je garde les liens et les dates',
      'Je garde les liens\net les dates',
    ],
    [
      'une première occurrence prise au milieu d’un mot',
      'Elle revend la liste triée, puis il vend la liste triée à part.',
      'Vend la liste triée',
      'vend la liste triée',
    ],
    [
      'guillemets omis devant une virgule',
      'Range le message dans « à vérifier », sans trancher, puis relis.',
      'Range le message dans à vérifier, sans trancher',
      'Range le message dans « à vérifier », sans trancher',
    ],
    [
      'guillemets omis après une parenthèse et une élision',
      'Écarte l’« offre du jour » (« publicité ») puis relis la liste.',
      'Écarte l’offre du jour (publicité) puis relis',
      'Écarte l’« offre du jour » (« publicité ») puis relis',
    ],
    [
      'l’emoji collé devant',
      '✔️Je garde les liens datés, le reste est écarté.',
      'Je garde les liens datés',
      'Je garde les liens datés',
    ],
  ])('compare sans tenir compte de %s', (_cas, reponse, citation, attendue) => {
    expect(avisSur({ citation }, reponse)).toEqual([
      {
        id: 'source',
        intitule: 'La source',
        etat: 'reussi',
        citation: attendue,
      },
    ]);
  });

  it.each(['⚠️ ⚠️ ⚠️', '1️⃣ 2️⃣ 3️⃣'])(
    'ne compte pas les emojis de « %s » comme des mots',
    (emojis) => {
      expect(
        avisSur({ citation: emojis }, `Je relis chaque source ${emojis} ici.`),
      ).toEqual([A_VERIFIER]);
    },
  );

  it('laisse à revoir un critère non rempli, avec le conseil de l’IA', () => {
    expect(
      avisSur({
        rempli: false,
        citation: '',
        conseil:
          ' Vous écrivez « je relis en cas de doute » : dites qui relit. ',
      }),
    ).toEqual([
      {
        id: 'source',
        intitule: 'La source',
        etat: 'a_revoir',
        conseil: 'Vous écrivez « je relis en cas de doute » : dites qui relit.',
      },
    ]);
  });

  it('laisse à vérifier un conseil qui reprend l’intitulé', () => {
    expect(
      avisSur({
        rempli: false,
        citation: '',
        conseil: 'Vous écrivez « Une source sans lien » : il manque la source.',
      }),
    ).toEqual([A_VERIFIER]);
  });

  it.each([
    ['inventée', 'chaque source est vérifiée deux fois'],
    ['vide', ''],
    ['réduite à un point', '.'],
    ['d’un mot', 'Une'],
    ['de deux mots', 'Une source'],
    ['de deux mots et un tiret', 'Une source —'],
    ['commencée au milieu d’un mot', 'ource sans lien est'],
    ['finie au milieu d’un mot', 'Une source sans lien est écart'],
    ['trouée', 'Une source … en cas de doute'],
    ['sans ses accents', 'Une source sans lien est ecartee'],
  ])('laisse à vérifier une citation %s, sans la montrer', (_cas, citation) => {
    expect(avisSur({ citation, conseil: 'Bravo.' })).toEqual([A_VERIFIER]);
  });

  it.each(['', '   '])(
    'laisse à vérifier un critère non rempli sans conseil (%p)',
    (conseil) => {
      expect(avisSur({ rempli: false, conseil })).toEqual([A_VERIFIER]);
    },
  );
});
