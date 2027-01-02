import { load } from 'cheerio';
import {
  pageDeSite,
  type PageDeSite,
} from '../../../../../test/factories/audits/page-de-site.factory';
import { mesuresDuConstat } from '../../infrastructure/automation/collecte/page/mesures-du-constat';
import { constater } from './constat';

const defaut = (point: string) => ({ point, verdict: 'defaut' });
const aGarder = (point: string) => ({ point, verdict: 'a_garder' });
const vitesse = (verdict: string, millisecondes: number) => ({
  point: 'vitesse',
  verdict,
  millisecondes,
});

const SANS_RIEN: PageDeSite = {
  titre: undefined,
  telephone: undefined,
  viewport: undefined,
  description: undefined,
  h1: 0,
};

describe('CST-1 · trois points mesurés, les défauts d’abord', () => {
  const constatDe = (
    page: PageDeSite = {},
    ttfbMs = 300,
    finalUrl = 'https://boulangerie-exemple.fr/',
  ) =>
    constater(mesuresDuConstat(load(pageDeSite(page)), { ttfbMs, finalUrl }));

  it('rend trois défauts par ordre de gravité', () => {
    expect(
      constatDe({
        titre: undefined,
        telephone: undefined,
        description: undefined,
      }),
    ).toEqual([defaut('titre'), defaut('telephone'), defaut('description')]);
  });

  it('garde la vitesse en premier sur une page sans défaut', () => {
    expect(constatDe()).toEqual([
      vitesse('a_garder', 300),
      aGarder('https'),
      aGarder('titre'),
    ]);
  });

  it('ne rend que les trois plus graves de sept défauts', () => {
    expect(
      constatDe(SANS_RIEN, 1200, 'http:' + '//boulangerie-exemple.fr/'),
    ).toEqual([defaut('https'), defaut('titre'), defaut('telephone')]);
  });

  it('range le mobile, la description, puis la vitesse', () => {
    expect(
      constatDe({ viewport: undefined, description: undefined, h1: 0 }, 1200),
    ).toEqual([
      defaut('mobile'),
      defaut('description'),
      vitesse('defaut', 1200),
    ]);
  });

  it('complète un seul défaut par deux points à garder', () => {
    expect(constatDe({ h1: 0 })).toEqual([
      defaut('titre_principal'),
      vitesse('a_garder', 300),
      aGarder('https'),
    ]);
    expect(constatDe({}, 1200)).toEqual([
      vitesse('defaut', 1200),
      aGarder('https'),
      aGarder('titre'),
    ]);
  });

  it('complète deux défauts par la vitesse à garder', () => {
    expect(constatDe({ titre: undefined, telephone: undefined }, 400)).toEqual([
      defaut('titre'),
      defaut('telephone'),
      vitesse('a_garder', 400),
    ]);
  });

  it.each([
    ['Garage Bayonne', 'defaut'],
    ['  Garage \n  Bayonne  ', 'defaut'],
    ['Garage Pau 🍞🍞', 'defaut'],
    ['Boulangerie Pau', 'a_garder'],
  ])('juge le titre « %s » : %s', (titre, verdict) => {
    expect(constatDe({ titre })).toContainEqual({ point: 'titre', verdict });
  });

  it.each([
    [1000, 'a_garder'],
    [1000.4, 'a_garder'],
    [1001, 'defaut'],
  ])('juge une réponse en %d ms : %s', (ttfbMs, verdict) => {
    expect(constatDe({}, ttfbMs)).toContainEqual(
      vitesse(verdict, Math.round(ttfbMs)),
    );
  });

  it('ne prend pas le titre d’un dessin pour celui de la page', () => {
    expect(
      constatDe({
        titre: undefined,
        corps: '<svg><title>Logo de la boulangerie</title></svg>',
      }),
    ).toContainEqual(defaut('titre'));
  });

  it.each(['tel:', 'tel:%20', 'tel:numero'])(
    'refuse « %s » comme numéro',
    (telephone) => {
      expect(constatDe({ telephone })).toContainEqual(defaut('telephone'));
    },
  );

  it.each([' tel:+33559000000', 'TEL:0559000000'])(
    'accepte « %s » comme numéro',
    (telephone) => {
      expect(constatDe({ telephone })).not.toContainEqual(defaut('telephone'));
    },
  );

  it.each([{ viewport: ' ' }, { viewport: undefined }])(
    'compte une balise mobile vide comme absente (%j)',
    (page) => {
      expect(constatDe(page)).toContainEqual(defaut('mobile'));
    },
  );

  it('compte une description vide comme absente', () => {
    expect(constatDe({ description: ' ' })).toContainEqual(
      defaut('description'),
    );
  });

  it('accepte deux titres principaux', () => {
    expect(constatDe({ h1: 2 })).not.toContainEqual(defaut('titre_principal'));
  });
});
