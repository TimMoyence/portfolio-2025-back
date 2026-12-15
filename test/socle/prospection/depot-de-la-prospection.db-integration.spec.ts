import type { Evenement } from '../../../src/modules/prospection/domain/evenements';
import { EvenementDeProspectEntity } from '../../../src/modules/prospection/infrastructure/entities/EvenementDeProspect.entity';
import { MessageDeProspectEntity } from '../../../src/modules/prospection/infrastructure/entities/MessageDeProspect.entity';
import { ProspectEntity } from '../../../src/modules/prospection/infrastructure/entities/Prospect.entity';
import { ProspectionRepositoryTypeORM } from '../../../src/modules/prospection/infrastructure/Prospection.repository.typeORM';
import {
  baseMigreeDeLaSuite,
  describeDb,
  TOUTES_LES_ENTITES,
  TOUTES_LES_MIGRATIONS,
} from '../../helpers/base/db-integration-datasource';

const JARDINERIE = {
  siren: '479342875',
  nom: "Jardinerie Val de l'Eyre",
  slug: 'jardinerie-val-de-l-eyre',
  urlPage: 'https://timmoyence.github.io/jardinerie-val-de-l-eyre/',
};

const BOUCHERIE = {
  siren: '528095664',
  nom: 'Boucherie À la Bonne Adresse',
  slug: 'boucherie-a-la-bonne-adresse',
  urlPage: 'https://timmoyence.github.io/boucherie-a-la-bonne-adresse/',
};

const evenement = (
  prospectId: string,
  le: string,
  champs: Partial<Evenement> = {},
): Evenement => ({
  prospectId,
  type: 'passage',
  source: 'qr',
  section: null,
  canal: null,
  dureeS: null,
  ville: 'Mios',
  appareil: 'mobile · Safari',
  le: new Date(le),
  ...champs,
});

describeDb('PRO-13 dépôt de la prospection sur une base migrée', () => {
  const base = baseMigreeDeLaSuite(
    [TOUTES_LES_ENTITES],
    [TOUTES_LES_MIGRATIONS],
  );
  const depot = () =>
    new ProspectionRepositoryTypeORM(
      base().getRepository(ProspectEntity),
      base().getRepository(EvenementDeProspectEntity),
      base().getRepository(MessageDeProspectEntity),
    );

  beforeEach(async () => {
    await base().query(
      'TRUNCATE "prospects", "prospect_events", "prospect_messages"',
    );
  });

  it('retrouve un prospect publié par son code, son SIREN et son slug', async () => {
    const cree = await depot().creer(JARDINERIE, 'jve7');

    expect(cree).toEqual({
      ...JARDINERIE,
      id: expect.any(String) as string,
      code: 'jve7',
      envoyeA: null,
    });
    expect(await depot().parCode('jve7')).toEqual(cree);
    expect(await depot().parSiren(JARDINERIE.siren)).toEqual(cree);
    expect(await depot().parSlug(JARDINERIE.slug)).toEqual(cree);
    expect(await depot().parCode('zzzz')).toBeNull();
  });

  it('dit si un code est libre', async () => {
    await depot().creer(JARDINERIE, 'jve7');

    expect(await depot().codeLibre('jve7')).toBe(false);
    expect(await depot().codeLibre('bab2')).toBe(true);
  });

  it('met à jour la fiche du SIREN sans changer son code', async () => {
    await depot().creer(JARDINERIE, 'jve7');

    const misAJour = await depot().mettreAJour({
      ...JARDINERIE,
      nom: 'Jardinerie du Val de l Eyre',
      urlPage: 'https://timmoyence.github.io/jve/',
    });

    expect(misAJour).toMatchObject({
      code: 'jve7',
      nom: 'Jardinerie du Val de l Eyre',
      urlPage: 'https://timmoyence.github.io/jve/',
    });
    expect(await depot().tous()).toHaveLength(1);
  });

  it('date l envoi de la lettre', async () => {
    await depot().creer(JARDINERIE, 'jve7');
    const instant = new Date('2026-12-01T09:00:00.000Z');

    await depot().marquerEnvoye(JARDINERIE.siren, instant);

    expect((await depot().parSiren(JARDINERIE.siren))?.envoyeA).toEqual(
      instant,
    );
  });

  it('liste chaque prospect publié', async () => {
    await depot().creer(JARDINERIE, 'jve7');
    await depot().creer(BOUCHERIE, 'bab2');

    expect((await depot().tous()).map(({ code }) => code)).toEqual(
      expect.arrayContaining(['jve7', 'bab2']),
    );
    expect(await depot().tous()).toHaveLength(2);
  });

  it('refuse un second prospect au même code, au même slug ou au même SIREN', async () => {
    await depot().creer(JARDINERIE, 'jve7');

    await expect(depot().creer(BOUCHERIE, 'jve7')).rejects.toThrow();
    await expect(
      depot().creer({ ...BOUCHERIE, slug: JARDINERIE.slug }, 'bab2'),
    ).rejects.toThrow();
    await expect(
      depot().creer({ ...BOUCHERIE, siren: JARDINERIE.siren }, 'bab2'),
    ).rejects.toThrow();
  });

  it('rend les événements d un seul prospect, dans l ordre du temps, champ pour champ', async () => {
    const jardinerie = await depot().creer(JARDINERIE, 'jve7');
    const boucherie = await depot().creer(BOUCHERIE, 'bab2');
    const clic = evenement(jardinerie.id, '2026-12-02T10:05:00.000Z', {
      type: 'clic_cta',
      source: null,
      canal: 'appel',
      dureeS: 42,
    });
    const passage = evenement(jardinerie.id, '2026-12-02T10:00:00.000Z');
    const section = evenement(jardinerie.id, '2026-12-02T10:02:00.000Z', {
      type: 'section_vue',
      source: null,
      section: 'rayon-plantes',
      dureeS: 12,
      ville: 'inconnue',
      appareil: 'ordinateur · Chrome',
    });
    await depot().ajouterEvenement(clic);
    await depot().ajouterEvenement(passage);
    await depot().ajouterEvenement(section);
    await depot().ajouterEvenement(
      evenement(boucherie.id, '2026-12-02T10:01:00.000Z'),
    );

    expect(await depot().evenementsDe(jardinerie.id)).toEqual([
      passage,
      section,
      clic,
    ]);
  });

  it('garde le message du prospect', async () => {
    const jardinerie = await depot().creer(JARDINERIE, 'jve7');

    await depot().ajouterMessage({
      prospectId: jardinerie.id,
      nom: 'Marie',
      email: null,
      telephone: '05 56 00 00 00',
      message: 'Rappelez-moi',
      le: new Date('2026-12-02T10:10:00.000Z'),
    });

    expect(
      await base().query(
        'SELECT "prospect_id", "nom", "email", "telephone", "message" FROM "prospect_messages"',
      ),
    ).toEqual([
      {
        prospect_id: jardinerie.id,
        nom: 'Marie',
        email: null,
        telephone: '05 56 00 00 00',
        message: 'Rappelez-moi',
      },
    ]);
  });
});
