import { nombresCalculesPar } from './DessinsCalcules';

const presentation = (renderer: string, props: object) => ({
  version: 2,
  screenId: 'B1-01-A1-01',
  renderer,
  props: { title: 'Un dessin', description: 'Sa lecture.', ...props },
});

const barres = (kind: string) =>
  presentation('chart', {
    labels: ['Année 1', 'Année 2'],
    series: [
      { label: 'Intérêts', values: [0.1, 0] },
      { label: 'Capital', values: [0.2, 5] },
    ],
    kind,
  });

describe('nombresCalculesPar', () => {
  it('rend les totaux et les restes d’un dessin en points', () => {
    expect(
      nombresCalculesPar(
        presentation('effectifs', {
          groups: [
            { label: 'A', size: 10, marked: { label: 'Reçus', size: 4 } },
            { label: 'B', size: 5 },
          ],
        }),
      ),
    ).toEqual([15, 4, 11, 6, 5]);
  });

  it('rend la hauteur de chaque barre empilée, sans bruit de virgule flottante', () => {
    expect(nombresCalculesPar(barres('stacked'))).toEqual([0.3, 5]);
  });

  it.each([
    ['des barres simples', barres('bars')],
    ['un autre rendu', presentation('hero', {})],
    ['une présentation absente', undefined],
  ])('ne calcule rien pour %s', (_cas, valeur) => {
    expect(nombresCalculesPar(valeur)).toEqual([]);
  });
});
