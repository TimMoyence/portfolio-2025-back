import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import { monterLesAteliers } from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';
import { atelierDe } from '../domain/contenus';

const PROUVER = 'prouver-son-code-avec-une-ia';
const CORRIGE_PROUVER = atelierDe(PROUVER, 'fr')?.corrige ?? '';
const CORRIGE_DECIDEURS = atelierDe('prompt-decideurs', 'fr')?.corrige ?? '';
const DEVIS = 'Compare les trois devis selon le prix et la livraison.';
const ANCRE_1 =
  'Vous écrivez « selon le prix et la livraison » : il manque la limite.';
const ANCRE_2 =
  'Vous écrivez « Compare les trois devis » : il manque un montant.';
const INSECABLE = String.fromCodePoint(0xa0);
const FINE = String.fromCodePoint(0x20_2f);
const ANCRE_1_SERVIE = `Vous écrivez «${INSECABLE}selon le prix et la livraison${INSECABLE}»${INSECABLE}: il manque la limite.`;

describe('PRV-3 · le même verdict rendu deux fois tient', () => {
  const { avisSurLeCritere } = monterLesAteliers();

  const rendus = (
    critere: string,
    surcharges: readonly Parameters<typeof buildJugement>[0][],
  ) => surcharges.map((surcharge) => buildJugement({ critere, ...surcharge }));

  it('garde le premier passage retrouvé', async () => {
    expect(
      await avisSurLeCritere(
        'voisin',
        rendus('voisin', [
          { citation: 'une semaine sans aucune pause' },
          { citation: 'Une journée sans pause, de 9 h à 17 h' },
        ]),
        CORRIGE_PROUVER,
        { atelier: PROUVER },
      ),
    ).toEqual(
      expect.objectContaining({
        etat: 'reussi',
        citation: `Une journée sans pause, de 9${INSECABLE}h à 17${INSECABLE}h`,
      }),
    );
  });

  it.each([
    ['deux conseils ancrés', [ANCRE_1, ANCRE_2], ANCRE_1_SERVIE],
    ['un conseil vague puis un ancré', ['Précisez.', ANCRE_1], ANCRE_1_SERVIE],
  ])(
    'garde, sur %s, le premier conseil ancré',
    async (_cas, conseils, garde) => {
      expect(
        await avisSurLeCritere(
          'criteres',
          rendus(
            'criteres',
            conseils.map((conseil) => ({
              rempli: false,
              citation: '',
              conseil,
            })),
          ),
          DEVIS,
          { atelier: 'prompt-decideurs' },
        ),
      ).toEqual(expect.objectContaining({ etat: 'a_revoir', conseil: garde }));
    },
  );

  it('garde le premier rendu qui porte la limite exigée', async () => {
    expect(
      await avisSurLeCritere(
        'criteres',
        rendus('criteres', [
          { citation: 'Compare ces trois devis pour que nous choisissions' },
          { citation: 'Deux limites d’abord : 12 000 € hors taxes au plus' },
        ]),
        CORRIGE_DECIDEURS,
        { atelier: 'prompt-decideurs' },
      ),
    ).toEqual(
      expect.objectContaining({
        etat: 'reussi',
        citation: `Deux limites d’abord${INSECABLE}: 12${FINE}000${INSECABLE}€ hors taxes au plus`,
      }),
    );
  });

  it.each([
    [
      'trois rendus sans passage retrouvé',
      [
        { citation: 'une semaine sans aucune pause' },
        { citation: 'un mois entier sans pause' },
        { citation: 'une année sans aucune pause' },
      ],
    ],
    [
      'des verdicts contraires',
      [
        { citation: 'Une journée sans pause, de 9 h à 17 h' },
        { rempli: false, citation: '', conseil: ANCRE_1 },
      ],
    ],
  ])('laisse à vérifier %s', async (_cas, surcharges) => {
    expect(
      await avisSurLeCritere(
        'voisin',
        rendus('voisin', surcharges),
        CORRIGE_PROUVER,
        { atelier: PROUVER },
      ),
    ).toEqual(expect.objectContaining({ etat: 'a_verifier' }));
  });
});
