import type { EpreuveEmise } from '../../../src/modules/ateliers/application/EpreuvesDeCalcul';
import { EpreuvesDeCalcul } from '../../../src/modules/ateliers/application/EpreuvesDeCalcul';
import {
  applicationDesAteliers,
  bitsANulEnTete,
  resoudre,
  solutionFausse,
} from '../../helpers/formations/ateliers/montage-des-ateliers';
import { avancerLaDateDe, dateSeuleSimulee } from '../../helpers/temps/horloge';

const DIX_MINUTES_MS = 10 * 60_000;
const AUTRE_ATELIER = 'audit-seo-diy';

const resolue = (epreuve: EpreuveEmise) => ({
  epreuve: epreuve.jeton,
  solution: resoudre(epreuve),
});

const avecLaChargeModifiee = (
  epreuve: EpreuveEmise,
  champ: RegExp,
  valeur: string,
): EpreuveEmise => {
  const [charge, signature] = epreuve.jeton.split('.');
  const texte = Buffer.from(charge, 'base64url').toString('utf8');
  const modifiee = texte.replace(champ, valeur);
  expect(modifiee).not.toBe(texte);
  return {
    ...epreuve,
    jeton: `${Buffer.from(modifiee).toString('base64url')}.${signature}`,
  };
};

describe('ATL-4 · un envoi sans épreuve résolue n’atteint jamais l’IA', () => {
  dateSeuleSimulee(new Date('2026-12-19T09:00:00.000Z'));
  const { invoke, epreuves, envoyer, corpsValide, demanderUneEpreuve } =
    applicationDesAteliers();

  const statutDe = async (corps: Record<string, unknown>): Promise<number> =>
    (await envoyer(corps)).status;

  it('sert une épreuve résoluble, jamais mise en cache, différente à chaque demande', async () => {
    const premiere = await demanderUneEpreuve().expect(200);
    const seconde = await demanderUneEpreuve().expect(200);

    expect(premiere.headers['cache-control']).toBe('no-store');
    expect(premiere.body.jeton).not.toBe(seconde.body.jeton);
    const epreuve = premiere.body as EpreuveEmise;
    const { solution } = resolue(epreuve);
    expect(bitsANulEnTete(`${epreuve.jeton}:${solution}`)).toBeGreaterThan(
      epreuve.difficulte - 1,
    );
    expect(await statutDe(corpsValide(resolue(epreuve)))).toBe(200);
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('répond 404 à la demande d’épreuve d’un atelier inconnu', async () => {
    const { status } = await demanderUneEpreuve('inconnu');

    expect(status).toBe(404);
  });

  it('corrige la 301e réponse du jour', async () => {
    for (let envoi = 0; envoi < 300; envoi += 1) {
      await envoyer(corpsValide());
    }

    expect(await statutDe(corpsValide())).toBe(200);
    expect(invoke).toHaveBeenCalledTimes(301);
  });

  it.each([
    ['sans épreuve ni solution', { epreuve: undefined, solution: undefined }],
    ['sans solution', { solution: undefined }],
    ['avec une épreuve inventée', { epreuve: 'bm9u.bm9u' }],
    ['avec une épreuve sans signature', { epreuve: 'bm9u' }],
  ])('refuse en 403 un envoi %s', async (_cas, surcharge) => {
    expect(await statutDe(corpsValide(surcharge))).toBe(403);
    expect(invoke).not.toHaveBeenCalled();
  });

  it.each([undefined, null])(
    'refuse en 403 une solution %p, même quand son écriture a assez de zéros',
    async (solution) => {
      const epreuve = Array.from({ length: 1_000 }, () =>
        epreuves.emettre('automatiser-avec-ia'),
      ).find(
        ({ jeton, difficulte }) =>
          bitsANulEnTete(`${jeton}:${solution}`) >= difficulte,
      );
      expect(epreuve).toBeDefined();

      expect(
        await statutDe(corpsValide({ epreuve: epreuve?.jeton, solution })),
      ).toBe(403);
      expect(invoke).not.toHaveBeenCalled();
    },
  );

  it('refuse en 403 une solution fausse', async () => {
    const epreuve = epreuves.emettre('automatiser-avec-ia');

    expect(
      await statutDe(
        corpsValide({
          epreuve: epreuve.jeton,
          solution: solutionFausse(epreuve),
        }),
      ),
    ).toBe(403);
    expect(invoke).not.toHaveBeenCalled();
  });

  it('refuse en 403 l’épreuve d’un autre atelier', async () => {
    expect(
      await statutDe(corpsValide(resolue(epreuves.emettre(AUTRE_ATELIER)))),
    ).toBe(403);
    expect(invoke).not.toHaveBeenCalled();
  });

  it('refuse en 403 une épreuve signée avant un redémarrage du serveur', async () => {
    const avant = new EpreuvesDeCalcul(4);

    expect(
      await statutDe(
        corpsValide(resolue(avant.emettre('automatiser-avec-ia'))),
      ),
    ).toBe(403);
    expect(invoke).not.toHaveBeenCalled();
  });

  it.each([
    ['la difficulté', /"difficulte":4/, '"difficulte":0', 0],
    ['l’échéance', /"expire":\d+/, '"expire":9999999999999', 4],
    ['l’atelier', /audit-seo-diy/, 'automatiser-avec-ia', 4],
  ])(
    'refuse en 403 une épreuve dont %s a été modifiée',
    async (_cas, champ, valeur, difficulte) => {
      const modifiee = {
        ...avecLaChargeModifiee(epreuves.emettre(AUTRE_ATELIER), champ, valeur),
        difficulte,
      };
      const atelier = valeur === 'automatiser-avec-ia' ? valeur : AUTRE_ATELIER;

      const { status } = await envoyer(corpsValide(resolue(modifiee)), {
        atelier,
      });

      expect(status).toBe(403);
      expect(invoke).not.toHaveBeenCalled();
    },
  );

  it('accepte une épreuve émise il y a exactement 10 minutes, une seule fois', async () => {
    const corps = corpsValide();
    avancerLaDateDe(DIX_MINUTES_MS);

    expect([await statutDe(corps), await statutDe(corps)]).toEqual([200, 403]);
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('refuse en 403 une épreuve émise il y a 10 minutes et 1 seconde', async () => {
    const corps = corpsValide();
    avancerLaDateDe(DIX_MINUTES_MS + 1_000);

    expect(await statutDe(corps)).toBe(403);
    expect(invoke).not.toHaveBeenCalled();
  });

  it('marque l’épreuve, pas la solution : deux solutions justes ne la servent qu’une fois', async () => {
    const epreuve = epreuves.emettre('automatiser-avec-ia');
    const premiere = resoudre(epreuve);
    const seconde = resoudre(epreuve, premiere);

    expect([
      await statutDe(
        corpsValide({ epreuve: epreuve.jeton, solution: premiere }),
      ),
      await statutDe(
        corpsValide({ epreuve: epreuve.jeton, solution: seconde }),
      ),
    ]).toEqual([200, 403]);
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('n’appelle l’IA qu’une fois pour deux envois simultanés de la même épreuve', async () => {
    const corps = corpsValide();

    const statuts = await Promise.all([statutDe(corps), statutDe(corps)]);

    expect([...statuts].sort((a, b) => a - b)).toEqual([200, 403]);
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('garde l’épreuve valable après un refus 400', async () => {
    const corps = corpsValide();

    expect([
      await statutDe({ ...corps, reponse: 'trop court' }),
      await statutDe(corps),
    ]).toEqual([400, 200]);
  });

  it.each([
    ['le champ piège rempli', { website: 'https://spam.test' }],
    ['une saisie de 1,1 seconde', { formFillDurationMs: 1_100 }],
  ])('refuse en 400 %s', async (_cas, surcharge) => {
    expect(await statutDe(corpsValide(surcharge))).toBe(400);
    expect(invoke).not.toHaveBeenCalled();
  });
});
