import {
  corrigeSurPlace,
  enPiege,
  figureDeLaColline,
  pourComprendreDans,
  puces,
  pulsation,
  vote,
} from './briques';

describe('enPiege', () => {
  it('écrit un piège chiffré en objet, sa valeur puis sa confusion', () => {
    expect(enPiege([12.5, 'base-inversee'])).toStrictEqual({
      valeur: 12.5,
      confusion: 'base-inversee',
    });
  });

  it('porte l’indice propre à ce piège quand il est écrit', () => {
    expect(enPiege([12.5, 'base-inversee', 'Relisez la base.'])).toStrictEqual({
      valeur: 12.5,
      confusion: 'base-inversee',
      indice: 'Relisez la base.',
    });
  });

  it('garde une valeur nulle ou négative telle quelle', () => {
    expect(enPiege([-0.5, 'base-inversee'])).toStrictEqual({
      valeur: -0.5,
      confusion: 'base-inversee',
    });
  });
});

describe('vote', () => {
  it('porte l’indice sur la seule option qui en a un', () => {
    const { options } = vote(
      'q',
      'proportion',
      false,
      'Quelle part ?',
      '20 %',
      [
        ['40 %', 'base-inversee', 'Relisez la base.'],
        ['500 %', 'base-inversee'],
      ],
    );

    expect(options.map(({ indice }) => indice)).toEqual([
      undefined,
      'Relisez la base.',
      undefined,
    ]);
    expect(options[2]).not.toHaveProperty('indice');
  });
});

const pourComprendre = pourComprendreDans('/assets/cours/b2-99/v1');
const SOCLE_D_IMAGE: Parameters<typeof pourComprendre>[0] = {
  screenId: 'B2-99-A1-02-ENFANT-VELO',
  titre: 'La pente sous le vélo',
  concepts: ['fonction-derivee'],
};
const SCENE: Parameters<typeof pourComprendre>[1] = {
  fichier: 'velo.webp',
  imageAlt: 'Un vélo monte une colline, roule à plat au sommet, puis descend.',
  regle: 'f′(a) est la pente de la tangente.',
};

describe('pourComprendreDans', () => {
  it('PC-1 · sert le titre, l’image et la règle en un seul paragraphe, ni items ni conclusion', () => {
    const ecran = pourComprendre(
      SOCLE_D_IMAGE,
      SCENE,
      'Question : la pente en haut ?',
    );

    expect(ecran).toMatchObject({
      notes: '• Question : la pente en haut ?',
      proprietes: {
        presentation: {
          renderer: 'image-left',
          props: {
            title: 'La pente sous le vélo',
            image: '/assets/cours/b2-99/v1/velo.webp',
            imageAlt:
              'Un vélo monte une colline, roule à plat au sommet, puis descend.',
            paragraphs: [
              'En maths, on écrit : f′(a) est la pente de la tangente.',
            ],
          },
        },
      },
    });
    expect(
      Object.keys(ecran.proprietes.presentation?.props ?? {}),
    ).toStrictEqual(['title', 'image', 'imageAlt', 'paragraphs']);
  });

  it('RET-09 · ne sert aucune note quand l’écran n’a pas de relance', () => {
    expect(pourComprendre(SOCLE_D_IMAGE, SCENE).notes).toBe('');
  });
});

const SOCLE: Parameters<typeof pulsation>[0] = {
  screenId: 'B2-99-A1-09-JALON',
  titre: 'Jalon 1 : lire un tableau',
  concepts: ['contrat-de-lecture'],
};
const SONDAGE = { id: 'b2-99-a1-jalon', invite: 'Je sais lire un tableau.' };

describe('pulsation', () => {
  it('projette en séance un sondage anonyme d une minute', () => {
    const ecran = pulsation(SOCLE, SONDAGE);

    expect(ecran).toEqual({
      ...SOCLE,
      diffusion: 'seance',
      brique: 'fp-pulse',
      dureeMinutes: 1,
      notes: '',
      proprietes: { sondage: SONDAGE },
    });
  });

  it('RET-09 · ne sert que les notes écrites pour le jalon', () => {
    const { notes } = pulsation(SOCLE, SONDAGE, 'Reprendre la fiche A1-06.');

    expect(notes).toBe('• Reprendre la fiche A1-06.');
  });
});

describe('corrigeSurPlace', () => {
  it('RET-09 · ajoute la durée de la correction sans écrire de note d’office', () => {
    const corrige = corrigeSurPlace(pulsation(SOCLE, SONDAGE), { minutes: 3 }, [
      ['A1', 'Lire la ligne 1.'],
    ]);

    expect([corrige.dureeMinutes, corrige.notes]).toEqual([4, '']);
  });

  it('fait suivre les notes de l’exercice de celles de sa correction', () => {
    const corrige = corrigeSurPlace(
      pulsation(SOCLE, SONDAGE, 'Relancer les binômes.'),
      { minutes: 3, notes: ['Corriger au tableau.'] },
      [['A1', 'Lire la ligne 1.']],
    );

    expect(corrige.notes).toBe(
      '• Relancer les binômes.\n• Corriger au tableau.',
    );
  });
});

describe('puces', () => {
  it('met une puce devant chaque ligne et saute les lignes vides', () => {
    expect(puces('Leibniz, 1684.', '', 'Newton, 1665.')).toBe(
      '• Leibniz, 1684.\n• Newton, 1665.',
    );
  });

  it('rend une note vide quand aucune ligne n’apporte rien', () => {
    expect(puces()).toBe('');
    expect(puces('', '')).toBe('');
  });
});

describe('figureDeLaColline', () => {
  it('trace f(x) = −x² + 10x de 0 à 10, un point tous les 0,4', () => {
    const { formula, xRange, yRange, points } = figureDeLaColline(
      10,
      30,
      'une colline',
    );

    expect(formula).toBe('f(x) = −x² + 10x');
    expect([xRange, yRange]).toEqual([
      [0, 10],
      [0, 30],
    ]);
    expect(points).toHaveLength(26);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points[1]).toEqual({ x: 0.4, y: 3.84 });
    expect(points[13]).toEqual({ x: 5.2, y: 24.96 });
    expect(points.at(-1)).toEqual({ x: 10, y: 0 });
  });
});
