import { describeDb } from '../../helpers/base/db-integration-datasource';
import {
  installerBancDeLEffacement,
  SYNTHESE_A,
} from '../../helpers/formations/seance/banc-de-l-effacement';

const DELAI_TEST_MS = 60_000;
const DOUZE_HEURES = 12 * 60;

describeDb('EFF-3 · une séance oubliée se clôt', () => {
  jest.setTimeout(DELAI_TEST_MS);
  const banc = installerBancDeLEffacement();

  it('reste en cours une minute avant 12 heures, puis se clôt, envoie sa synthèse et s efface', async () => {
    const seance = await banc.ouvrir();

    await banc.passer(DOUZE_HEURES - 1);
    expect(await banc.etatDe(seance)).toBe('en_cours');
    expect(banc.envois()).not.toHaveBeenCalled();

    await banc.passer(DOUZE_HEURES + 1);
    expect(await banc.etatDe(seance)).toBe('terminee');
    expect(banc.envois()).toHaveBeenCalledTimes(1);
    expect(banc.envois()).toHaveBeenCalledWith(SYNTHESE_A, expect.anything());

    await banc.passer(DOUZE_HEURES + 15);
    expect(await banc.etatDe(seance)).toBe('terminee');

    await banc.passer(DOUZE_HEURES + 17);
    expect(await banc.etatDe(seance)).toBeNull();
  });

  it('clôt de même une séance jamais démarrée', async () => {
    const seance = await banc.ouvrir({ demarree: false, etudiants: 0 });

    await banc.passer(DOUZE_HEURES + 1);

    expect(await banc.etatDe(seance)).toBe('terminee');
  });

  it('n accepte qu une clôture et qu un mail quand le formateur clôt pendant le passage', async () => {
    const seance = await banc.ouvrir();

    const [, cloture] = await Promise.all([
      banc.passer(DOUZE_HEURES + 1),
      banc.clore(seance),
    ]);

    expect([204, 409]).toContain(cloture.status);
    expect(await banc.etatDe(seance)).toBe('terminee');
    expect(banc.envois()).toHaveBeenCalledTimes(1);
  });

  it('ne clôt jamais seule une séance ouverte avant la mise en service', async () => {
    const ancienne = await banc.ouvrirSansSuivi('7312');
    const suivie = await banc.ouvrir();

    await banc.passer(DOUZE_HEURES * 4);

    expect(await banc.etatDe(ancienne)).toBe('attente');
    expect(await banc.etatDe(suivie)).not.toBe('en_cours');
  });
});
