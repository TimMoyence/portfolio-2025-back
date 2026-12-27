import {
  FIGURE_DE_COURBE_VALIDE,
  PRESENTATIONS_VISUELLES_VALIDES,
} from '../../../../../../test/factories/formations/cours/presentation-visuelle.factory';
import { parseVisualPresentation } from './VisualPresentation';

describe('contrat visuel du catalogue', () => {
  it.each(Object.entries(PRESENTATIONS_VISUELLES_VALIDES))(
    'valide un écran de rendu %s',
    (renderer, props) => {
      expect(parseVisualPresentation({ renderer, props })).toEqual({
        renderer,
        props,
      });
    },
  );

  it('L4 · couvre chacun des dix-huit rendus du deck, correction de tri, prompt, courbe et effectifs compris', () => {
    expect(Object.keys(PRESENTATIONS_VISUELLES_VALIDES)).toHaveLength(18);
  });

  describe('courbe pas à pas et figure de la trace écrite (B2-07)', () => {
    const courbe = PRESENTATIONS_VISUELLES_VALIDES.courbe;
    const [, etape] = courbe.steps as Record<string, unknown>[];
    const avecFigure = (alteration: Record<string, unknown>) => ({
      renderer: 'courbe',
      props: {
        ...courbe,
        figure: { ...FIGURE_DE_COURBE_VALIDE, ...alteration },
      },
    });
    const lecon = PRESENTATIONS_VISUELLES_VALIDES.lesson;

    it.each([
      [
        'un point hors de l axe des abscisses',
        avecFigure({
          points: [
            { x: 0, y: 0 },
            { x: 7, y: 1 },
          ],
        }),
      ],
      [
        'un point hors de l axe des ordonnées',
        avecFigure({
          points: [
            { x: 0, y: 0 },
            { x: 1, y: 11 },
          ],
        }),
      ],
      ['un tracé d un seul point', avecFigure({ points: [{ x: 0, y: 0 }] })],
      [
        'un tracé qui revient en arrière',
        avecFigure({
          points: [
            { x: 2, y: 8 },
            { x: 1, y: 5 },
          ],
        }),
      ],
      [
        'une tangente hors des axes',
        avecFigure({ tangents: [{ x: 1, y: 12, slope: 4 }] }),
      ],
      [
        'une zone hors de l axe',
        avecFigure({ zone: { from: 4, to: 9, label: 'x ≥ 4' } }),
      ],
      [
        'une étape dont la tangente sort des axes',
        {
          renderer: 'courbe',
          props: {
            ...courbe,
            steps: [{ ...etape, tangent: { x: 8, y: 1, slope: 0 } }],
          },
        },
      ],
      [
        'une courbe sans étape',
        { renderer: 'courbe', props: { ...courbe, steps: [] } },
      ],
      [
        'une trace écrite dont la figure sort des axes',
        {
          renderer: 'lesson',
          props: {
            ...lecon,
            figure: { ...FIGURE_DE_COURBE_VALIDE, yRange: [0, 5] },
          },
        },
      ],
    ])('refuse %s', (_cas, presentation) => {
      expect(() => parseVisualPresentation(presentation)).toThrow();
    });

    it('RET-04 · sert la figure d une trace écrite, tangente et zone comprises', () => {
      const illustree = {
        renderer: 'lesson',
        props: {
          ...lecon,
          figure: {
            ...FIGURE_DE_COURBE_VALIDE,
            tangents: [{ x: 3, y: 9, slope: 0, label: 'sommet' }],
            zone: { from: 2, to: 6, label: 'x ≥ 2' },
          },
        },
      };

      expect(parseVisualPresentation(illustree)).toEqual(illustree);
    });
  });

  describe('prompt (B3-02, écran de l’IA analyste)', () => {
    const PROMPT = {
      renderer: 'prompt',
      props: PRESENTATIONS_VISUELLES_VALIDES.prompt,
    };
    const refusDe = (props: Readonly<Record<string, unknown>>): string => {
      try {
        parseVisualPresentation({ ...PROMPT, props });
      } catch (erreur) {
        return String(erreur);
      }
      return 'accepté';
    };

    it('B3 · garde les retours à la ligne du texte servi', () => {
      expect(JSON.stringify(parseVisualPresentation(PROMPT))).toContain(
        '\\nDonnées : le classeur joint.\\n',
      );
    });

    it('B3 · accepte un prompt sans sous-titre', () => {
      expect(
        refusDe({
          title: PROMPT.props['title'],
          prompt: PROMPT.props['prompt'],
        }),
      ).toBe('accepté');
    });

    it('B3 · refuse un prompt vide, le titre restant juste', () => {
      const refus = refusDe({ ...PROMPT.props, prompt: '' });

      expect(refus).not.toBe('accepté');
      expect(refus).toContain('"prompt"');
    });

    it('B3 · refuse une saisie sur l’écran du prompt', () => {
      expect(
        refusDe({ ...PROMPT.props, placeholder: 'Votre réponse' }),
      ).toContain('placeholder');
    });
  });

  describe('illustration', () => {
    const illustration = PRESENTATIONS_VISUELLES_VALIDES.illustration;

    it.each([
      ['un titre', { title: 'Pour débuter : cinq factures' }],
      ['un paragraphe', { paragraphs: ['Moyenne 20 jours.'] }],
      [
        'un lien source',
        { sourceLink: { href: 'https://example.test', label: 'Source' } },
      ],
    ])('ne montre que son image : refuse %s', (_cas, ajout) => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'illustration',
          props: { ...illustration, ...ajout },
        }),
      ).toThrow();
    });

    it.each([
      ['sans texte alternatif', { imageAlt: '' }],
      [
        'servie hors des médias du cours',
        { image: 'data:image/png;base64,AAAA' },
      ],
    ])('refuse une image %s', (_cas, alteration) => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'illustration',
          props: { ...illustration, ...alteration },
        }),
      ).toThrow();
    });
  });

  describe('nuage de points (B2-02 v3)', () => {
    const nuage = PRESENTATIONS_VISUELLES_VALIDES.scatter;
    const avec = (alteration: Record<string, unknown>) => ({
      renderer: 'scatter',
      props: { ...nuage, ...alteration },
    });

    it.each([
      ['un point hors de l axe des abscisses', { points: [{ x: 6, y: 1 }] }],
      ['un point hors de l axe des ordonnées', { points: [{ x: 1, y: -1 }] }],
      ['un point moyen hors des axes', { meanPoint: { x: 1, y: 11 } }],
      ['un axe inversé', { xRange: [5, 0] }],
      ['un nuage sans description', { description: undefined }],
      ['un nuage d un seul point', { points: [{ x: 1, y: 1 }] }],
    ])('refuse %s', (_cas, alteration) => {
      expect(() => parseVisualPresentation(avec(alteration))).toThrow();
    });
  });

  describe('trace écrite (B2-02 v3)', () => {
    const lecon = PRESENTATIONS_VISUELLES_VALIDES.lesson;
    const [bloc] = lecon.blocks as Record<string, unknown>[];

    it.each([
      ['un bloc de genre inconnu', { kind: 'remarque' }],
      ['un bloc sans texte', { text: '' }],
    ])('refuse %s', (_cas, alteration) => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'lesson',
          props: { ...lecon, blocks: [{ ...bloc, ...alteration }] },
        }),
      ).toThrow();
    });

    it('refuse plus de quatre blocs sur un écran', () => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'lesson',
          props: { ...lecon, blocks: [bloc, bloc, bloc, bloc, bloc] },
        }),
      ).toThrow();
    });
  });

  describe('boîte à moustaches (B2-02)', () => {
    const boite = PRESENTATIONS_VISUELLES_VALIDES.boxplot;
    const [premiere] = boite.series as Record<string, unknown>[];
    const avecSerie = (alteration: Record<string, unknown>) => ({
      renderer: 'boxplot',
      props: { ...boite, series: [{ ...premiere, ...alteration }] },
    });

    it.each([
      ['un premier quartile sous le minimum', { q1: 20 }],
      ['une médiane au-delà du troisième quartile', { median: 60 }],
      ['un maximum sous le troisième quartile', { max: 50 }],
      ['un maximum hors de l axe', { max: 200 }],
      ['un minimum hors de l axe', { min: -5 }],
    ])('refuse %s', (_cas, alteration) => {
      expect(() => parseVisualPresentation(avecSerie(alteration))).toThrow();
    });

    it('refuse une moyenne hors de l étendue', () => {
      expect(() => parseVisualPresentation(avecSerie({ mean: 90 }))).toThrow();
    });

    it('exige une description pour les lecteurs d écran', () => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'boxplot',
          props: { ...boite, description: undefined },
        }),
      ).toThrow();
    });

    it('refuse un axe inversé', () => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'boxplot',
          props: { ...boite, axisRange: [160, 0] },
        }),
      ).toThrow();
    });
  });

  it.each([
    ['rangée dans une catégorie absente', { category: 'inconnue' }],
    ['portant une clé inconnue', { intrus: true }],
  ])('L4 · refuse une carte corrigée %s', (_cas, alteration) => {
    const correction = PRESENTATIONS_VISUELLES_VALIDES['sort-review'];
    const [premiere, ...suite] = correction.cards as Record<string, unknown>[];

    expect(() =>
      parseVisualPresentation({
        renderer: 'sort-review',
        props: {
          ...correction,
          cards: [{ ...premiere, ...alteration }, ...suite],
        },
      }),
    ).toThrow();
  });

  it('refuse un rendu inconnu', () => {
    expect(() =>
      parseVisualPresentation({ renderer: 'carrousel', props: {} }),
    ).toThrow();
  });

  it.each(['quiz', 'quote', 'cta', 'guide', 'answer-review'])(
    'refuse le rendu %s, qu’aucun cours n’écrivait',
    (renderer) => {
      expect(() =>
        parseVisualPresentation({ renderer, props: { title: 'Titre' } }),
      ).toThrow();
    },
  );

  describe('médias du même domaine (B14)', () => {
    const imageADroite = (image: string) => ({
      renderer: 'image-right',
      props: { ...PRESENTATIONS_VISUELLES_VALIDES['image-right'], image },
    });

    it.each([
      '/assets/cours/b2-01/v3/playfair-ecosse-1786.webp',
      '/assets/cours/b2-01/v3/pacioli-1495.webp',
      'https://upload.wikimedia.org/wikipedia/commons/1/17/Nightingale-mortality.jpg',
    ])('accepte l image %s', (image) => {
      expect(() => parseVisualPresentation(imageADroite(image))).not.toThrow();
    });

    it.each([
      'http://images.example.test/illustration.jpeg',
      'javascript:alert(1)',
      '/assets/cours/b2-01/v3/../../secret.webp',
      '/assets/cours/b2-01/v3/image.gif',
      '/assets/cours/B2-01/v3/image.webp',
      '/assets/autre/b2-01/v3/image.webp',
      'assets/cours/b2-01/v3/image.webp',
    ])('refuse l image %s', (image) => {
      expect(() => parseVisualPresentation(imageADroite(image))).toThrow();
    });

    it('applique la même règle au fond d un écran d accroche', () => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'hero',
          props: {
            ...PRESENTATIONS_VISUELLES_VALIDES.hero,
            bgImage: 'data:image/png;base64,AAAA',
          },
        }),
      ).toThrow();
    });
  });

  describe('extensions de la V3 (B29)', () => {
    it('accepte la description textuelle d un graphique et la grille imprimable', () => {
      const graphique = {
        renderer: 'chart',
        props: {
          ...PRESENTATIONS_VISUELLES_VALIDES.chart,
          description: 'Diagramme en barres : CA de 120 puis 138.',
        },
      };
      const grille = {
        renderer: 'grid',
        props: { ...PRESENTATIONS_VISUELLES_VALIDES.grid, imprimable: true },
      };

      expect(parseVisualPresentation(graphique)).toEqual(graphique);
      expect(parseVisualPresentation(grille)).toEqual(grille);
    });

    it('refuse une description vide', () => {
      expect(() =>
        parseVisualPresentation({
          renderer: 'chart',
          props: { ...PRESENTATIONS_VISUELLES_VALIDES.chart, description: '' },
        }),
      ).toThrow();
    });
  });

  it('refuse une série graphique sans valeurs', () => {
    expect(() =>
      parseVisualPresentation({
        renderer: 'chart',
        props: {
          title: 'Graphique',
          labels: ['2024'],
          series: [{ label: 'CA', values: [] }],
        },
      }),
    ).toThrow();
  });
});
