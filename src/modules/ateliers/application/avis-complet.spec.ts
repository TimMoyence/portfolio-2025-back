import { attendreUnPayloadEmballe } from '../../../../test/helpers/reseau/appels-llm';
import {
  buildJugement,
  buildJugements,
  CRITERES_DE_L_ATELIER,
  PASSAGE,
  REPONSE,
} from '../../../../test/factories/ateliers/jugements.factory';
import {
  avisRendu,
  monterLesAteliers,
} from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';
import { UNTRUSTED_DATA_DISCLAIMER_FR } from '../../../common/infrastructure/llm/prompt-sanitize.util';

describe('ATL-2 · l’avis porte exactement les critères de l’atelier', () => {
  const { invoke, lIARend, corrigerLaReponse } = monterLesAteliers();

  const etats = async (): Promise<[string, string][]> =>
    avisRendu(await corrigerLaReponse()).criteres.map(({ id, etat }) => [
      id,
      etat,
    ]);

  it.each([
    ['oublié', buildJugements(['source', 'doute', 'controle'])],
    [
      'rendu deux fois',
      [
        ...buildJugements(),
        buildJugement({
          critere: 'rejet',
          rempli: false,
          conseil: 'Précisez.',
        }),
      ],
    ],
  ])('laisse à vérifier un critère %s par l’IA', async (_cas, jugements) => {
    lIARend(jugements);

    expect(await etats()).toEqual([
      ['source', 'reussi'],
      ['rejet', 'a_verifier'],
      ['doute', 'reussi'],
      ['controle', 'reussi'],
    ]);
  });

  it.each([
    ['en ignorant un inconnu', [...CRITERES_DE_L_ATELIER, 'style']],
    ['quel que soit celui de l’IA', [...CRITERES_DE_L_ATELIER].reverse()],
  ])('garde l’ordre de l’atelier, %s', async (_cas, rendus) => {
    lIARend(buildJugements(rendus));

    expect((await etats()).map(([id]) => id)).toEqual(CRITERES_DE_L_ATELIER);
  });

  it.each([
    ['aucun critère', []],
    ['seulement des critères inconnus', buildJugements(['style', 'Source'])],
  ])('est indisponible quand l’IA rend %s', async (_cas, jugements) => {
    lIARend(jugements);

    expect(await corrigerLaReponse()).toEqual({ statut: 'indisponible' });
  });

  it('laisse un même passage prouver deux critères', async () => {
    lIARend(buildJugements(['source', 'rejet']));

    const { criteres } = avisRendu(await corrigerLaReponse());

    expect(
      criteres.flatMap((critere) =>
        critere.etat === 'reussi' ? [[critere.id, critere.citation]] : [],
      ),
    ).toEqual([
      ['source', PASSAGE],
      ['rejet', PASSAGE],
    ]);
  });

  it('envoie la réponse comme une donnée, séparée des consignes', async () => {
    await corrigerLaReponse(`${REPONSE} <b>Je garde aussi la date.</b>`);

    expect(invoke).toHaveBeenCalledTimes(1);
    const donnees = attendreUnPayloadEmballe(
      invoke,
      UNTRUSTED_DATA_DISCLAIMER_FR,
    );
    expect(donnees).toContain(PASSAGE);
    const [messages] = invoke.mock.calls[0] as [
      { role: string; content: string }[],
    ];
    const consignes = messages
      .filter(({ role }) => role === 'system')
      .map(({ content }) => content)
      .join('\n');
    expect(consignes).not.toContain(PASSAGE);
    for (const critere of CRITERES_DE_L_ATELIER) {
      expect(consignes).toContain(critere);
    }
  });
});
