import { RefusDuDestinataire } from '../../../src/common/domain/errors/RefusDuDestinataire';
import { SessionNotFoundError } from '../../../src/modules/formations/domain/errors/FormationErrors';
import { describeDb } from '../../helpers/base/db-integration-datasource';
import {
  ECRAN_DU_COURS,
  ETUDIANTS,
  installerBancDeLEffacement,
  SYNTHESE_A,
} from '../../helpers/formations/seance/banc-de-l-effacement';
import { promesseSuspendue } from '../../helpers/temps/plancher-de-latence';

const DELAI_TEST_MS = 60_000;
const REPONSE_LIBRE = 'une remise de vingt pour cent sur le panier';

describeDb('EFF-1 · la séance close disparaît', () => {
  jest.setTimeout(DELAI_TEST_MS);
  const banc = installerBancDeLEffacement();

  const ouvrirEtClore = async (etudiants?: number): Promise<string> => {
    const seance = await banc.ouvrir({ etudiants });
    await banc.clore(seance).expect(204);
    return seance;
  };
  const existe = async (seance: string): Promise<boolean> =>
    (await banc.etatDe(seance)) !== null;
  const exigerGardeeSansMail = async (seance: string): Promise<void> => {
    expect(await existe(seance)).toBe(true);
    expect(await banc.syntheseDe(seance)).toBe('non-partie');
    expect(await banc.effacementAnnonce(seance)).toBeNull();
  };

  it('reste lisible 14 minutes après la clôture, puis s efface de chaque table', async () => {
    const seance = await banc.ouvrir();
    await banc.annoter(seance).expect(201);
    const pleines = await banc.lignesDe(seance);
    const maitrise = await banc.totalDe('formation_mastery');
    const cours = await banc.totalDe('formation_course_contents');
    await banc.clore(seance).expect(204);

    await banc.passer(14);
    expect(await banc.lignesDe(seance)).toEqual(pleines);

    await banc.passer(16);
    expect(pleines).toMatchObject({
      formation_sessions: 1,
      formation_participants: 2,
      formation_answers: 2,
      formation_incidents: 2,
      formation_teacher_annotations: 1,
    });
    expect(await banc.lignesDe(seance)).toEqual(
      Object.fromEntries(Object.keys(pleines).map((table) => [table, 0])),
    );
    expect(maitrise).toBeGreaterThan(0);
    expect(await banc.totalDe('formation_mastery')).toBe(maitrise);
    expect(await banc.totalDe('formation_course_contents')).toBe(cours);
  });

  it('annonce l effacement quinze minutes après la clôture, une fois la synthèse remise', async () => {
    const seance = await banc.ouvrir();
    expect(await banc.effacementAnnonce(seance)).toBeNull();

    await banc.clore(seance).expect(204);
    await banc.passer(1);

    expect(await banc.syntheseDe(seance)).toBe('envoyee');
    expect(await banc.effacementAnnonce(seance)).toBe(15);
  });

  it('efface aussi une séance sans aucun participant', async () => {
    const seance = await ouvrirEtClore(0);

    await banc.passer(16);

    expect(await existe(seance)).toBe(false);
  });

  it('retente une heure après un mail refusé, et n efface rien avant l accord', async () => {
    banc.envois().mockRejectedValueOnce(new Error('421 relais'));
    const seance = await ouvrirEtClore();

    await banc.passer(30);
    expect(banc.envois()).toHaveBeenCalledTimes(1);
    await exigerGardeeSansMail(seance);

    await banc.passer(61);
    expect(banc.envois()).toHaveBeenCalledTimes(2);
    expect(banc.envois()).toHaveBeenLastCalledWith(
      SYNTHESE_A,
      expect.objectContaining({
        participants: [expect.anything(), expect.anything()],
      }),
    );
    expect(await existe(seance)).toBe(false);
  });

  it('n envoie qu un mail quand un passage arrive pendant l envoi de la clôture', async () => {
    const envoi = promesseSuspendue<boolean>();
    banc.envois().mockReturnValueOnce(envoi.promesse);
    const seance = await ouvrirEtClore();

    await banc.passer(1);
    expect(await banc.syntheseDe(seance)).toBe('en-attente');
    envoi.liberer(true);
    await banc.passer(2);

    expect(banc.envois()).toHaveBeenCalledTimes(1);
  });

  it('renvoie la synthèse quand le back s est arrêté avant l accord, sans rien effacer entre-temps', async () => {
    banc.envois().mockReturnValueOnce(new Promise(() => undefined));
    const seance = await ouvrirEtClore();

    await banc.passer(9);
    expect(banc.envois()).toHaveBeenCalledTimes(1);

    banc.envois().mockReturnValueOnce(Promise.resolve(false));
    await banc.passer(20);
    expect(banc.envois()).toHaveBeenCalledTimes(2);
    expect(await existe(seance)).toBe(true);
  });

  it('garde la séance d un destinataire refusé, un essai par heure au plus', async () => {
    banc.envois().mockRejectedValue(new RefusDuDestinataire('550 inconnu'));
    const seance = await ouvrirEtClore();

    for (const minutes of [10, 30, 59, 61, 90, 119]) {
      await banc.passer(minutes);
    }

    expect(banc.envois()).toHaveBeenCalledTimes(2);
    await exigerGardeeSansMail(seance);
  });

  it('garde la séance et dit le mail non parti quand le courrier n est pas configuré', async () => {
    banc.envoyerParLeVraiService();
    const seance = await ouvrirEtClore();

    await banc.passer(16);

    await exigerGardeeSansMail(seance);
  });

  it('n efface ni une séance en attente, ni une séance en cours', async () => {
    const enAttente = await banc.ouvrir({ demarree: false, etudiants: 0 });
    const enCours = await banc.ouvrir();

    await banc.passer(120);

    expect(await banc.etatDe(enAttente)).toBe('attente');
    expect(await banc.etatDe(enCours)).toBe('en_cours');
    expect(banc.envois()).not.toHaveBeenCalled();
  });

  it('laisse intacte une séance close avant la mise en service', async () => {
    const ancienne = await banc.ouvrirSansSuivi('7311');
    await banc.contexte().sessions.update(ancienne, {
      etat: 'terminee',
      fermeeLe: new Date('2026-01-10T10:00:00.000Z'),
    });

    await banc.passer(16);

    expect(await banc.etatDe(ancienne)).toBe('terminee');
    expect(banc.envois()).not.toHaveBeenCalled();
    expect(await banc.syntheseDe(ancienne)).toBeNull();
  });

  it('n envoie qu un mail et n efface qu une fois quand deux passages se croisent', async () => {
    banc.envois().mockRejectedValueOnce(new Error('421 relais'));
    const seance = await ouvrirEtClore();

    await expect(
      Promise.all([banc.passer(61), banc.passer(61)]),
    ).resolves.toBeDefined();
    await banc.passer(62);

    expect(banc.envois()).toHaveBeenCalledTimes(2);
    expect(await existe(seance)).toBe(false);
  });

  it('garde la synthèse remise quand un premier envoi, trop lent, échoue après coup', async () => {
    const lent = promesseSuspendue<boolean>();
    banc.envois().mockReturnValueOnce(lent.promesse);
    const seance = await ouvrirEtClore();

    await banc.passer(11);
    lent.rompre(new Error('Timeout tardif'));
    await banc.attendreAuJournal('Timeout tardif');

    expect(await banc.syntheseDe(seance)).toBe('envoyee');
    await banc.passer(16);
    expect(await existe(seance)).toBe(false);
    await banc.passer(75);
    expect(banc.envois()).toHaveBeenCalledTimes(2);
  });

  it('ne journalise ni nom, ni mail, ni réponse d étudiant', async () => {
    banc.envois().mockRejectedValueOnce(new Error('421 relais'));
    const seance = await banc.ouvrir();
    const { participants, freeResponses } = banc.contexte();
    const [{ id }] = await participants.listBySession(seance);
    await freeResponses.save({
      sessionId: seance,
      participantId: id,
      screenId: ECRAN_DU_COURS,
      activityId: 'A-LIBRE',
      response: REPONSE_LIBRE,
      dureeMs: 1000,
    });
    await banc.clore(seance).expect(204);
    await banc.passer(61);

    const journal = banc.journal.join('\n');
    expect(journal).toContain('421 relais');
    expect(journal).not.toContain(REPONSE_LIBRE);
    for (const { prenom, nom, email } of ETUDIANTS) {
      expect(journal).not.toContain(prenom);
      expect(journal).not.toContain(nom);
      expect(journal).not.toContain(email);
    }
  });

  it('dit la séance introuvable à une annotation arrivée après l effacement', async () => {
    const seance = await ouvrirEtClore();
    await banc.passer(16);

    await banc.annoter(seance).expect(404);
    await expect(
      banc.contexte().annotations.save({
        sessionId: seance,
        teacherId: seance,
        screenId: ECRAN_DU_COURS,
        note: 'écrite pendant l effacement',
      }),
    ).rejects.toThrow(SessionNotFoundError);
  });

  it('dit la séance introuvable à des rappels figés pendant l effacement', async () => {
    const seance = await banc.ouvrir();
    const { participants, rappels } = banc.contexte();
    const [{ id }] = await participants.listBySession(seance);
    await banc.clore(seance).expect(204);
    await banc.passer(16);

    await expect(
      rappels.figer({
        sessionId: seance,
        participantId: id,
        questionIds: ['Q-RAPPEL'],
      }),
    ).rejects.toThrow(SessionNotFoundError);
  });
});
