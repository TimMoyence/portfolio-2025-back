import {
  baseMigreeDeLaSuite,
  describeDb,
  TOUTES_LES_ENTITES,
  TOUTES_LES_MIGRATIONS,
} from '../../helpers/base/db-integration-datasource';
import { ProspectEntity } from '../../../src/modules/prospection/infrastructure/entities/Prospect.entity';
import { EvenementDeProspectEntity } from '../../../src/modules/prospection/infrastructure/entities/EvenementDeProspect.entity';
import { MessageDeProspectEntity } from '../../../src/modules/prospection/infrastructure/entities/MessageDeProspect.entity';
import { ProspectionRepositoryTypeORM } from '../../../src/modules/prospection/infrastructure/Prospection.repository.typeORM';
import { ResourceConflictError } from '../../../src/common/domain/errors/ResourceConflictError';

const SIREN = '479342875';
const PREMIER = new Date('2026-12-01T09:00:00.000Z');
const SECOND = new Date('2026-12-02T09:00:00.000Z');
const JARDINERIE = {
  siren: SIREN,
  nom: "Jardinerie Val de l'Eyre",
  slug: 'jardinerie-val-de-l-eyre',
  urlPage: 'https://timmoyence.github.io/jardinerie-val-de-l-eyre/',
};
const AUTRE = {
  siren: '528095664',
  nom: 'Boucherie À la Bonne Adresse',
  slug: 'boucherie-a-la-bonne-adresse',
  urlPage: 'https://timmoyence.github.io/boucherie-a-la-bonne-adresse/',
};
const CONFLIT = 'Publication concurrente : relancez la publication';

describeDb('écritures du dépôt de la prospection', () => {
  const base = baseMigreeDeLaSuite(
    [TOUTES_LES_ENTITES],
    [TOUTES_LES_MIGRATIONS],
  );
  let depot: ProspectionRepositoryTypeORM;

  beforeEach(async () => {
    await base().query('TRUNCATE "prospects" CASCADE');
    depot = new ProspectionRepositoryTypeORM(
      ...([
        ProspectEntity,
        EvenementDeProspectEntity,
        MessageDeProspectEntity,
      ].map((entite) => base().getRepository(entite)) as ConstructorParameters<
        typeof ProspectionRepositoryTypeORM
      >),
    );
    await depot.creer(JARDINERIE, 'jve7');
  });

  describe('PRO-17 marquage atomique de l envoi', () => {
    it('un second marquage rend le premier instant sans le réécrire', async () => {
      expect(await depot.marquerEnvoye(SIREN, PREMIER)).toEqual(PREMIER);
      expect(await depot.marquerEnvoye(SIREN, SECOND)).toEqual(PREMIER);
      expect((await depot.parSiren(SIREN))?.envoyeA).toEqual(PREMIER);
    });

    it('deux marquages simultanés retiennent le même instant', async () => {
      const retenus = await Promise.all([
        depot.marquerEnvoye(SIREN, PREMIER),
        depot.marquerEnvoye(SIREN, SECOND),
      ]);

      const enBase = (await depot.parSiren(SIREN))?.envoyeA;
      expect(enBase).toBeInstanceOf(Date);
      expect(retenus).toEqual([enBase, enBase]);
    });
  });

  describe('PRO-22 republication pendant le marquage de l envoi', () => {
    it('un envoi marqué pendant la republication reste en base', async () => {
      const prospects = base().getRepository(ProspectEntity);
      const pendantLaLecture = new Proxy(prospects, {
        get: (cible, nom, recepteur) =>
          nom === 'findOneByOrFail'
            ? async (...args: Parameters<typeof cible.findOneByOrFail>) => {
                const lu = await cible.findOneByOrFail(...args);
                await cible.update({ siren: SIREN }, { envoyeA: PREMIER });
                return lu;
              }
            : Reflect.get(cible, nom, recepteur),
      });
      const republieur = new ProspectionRepositoryTypeORM(
        pendantLaLecture,
        base().getRepository(EvenementDeProspectEntity),
        base().getRepository(MessageDeProspectEntity),
      );

      await republieur.mettreAJour({ ...JARDINERIE, nom: 'Jardinerie du Val' });

      expect(await depot.parSiren(SIREN)).toEqual(
        expect.objectContaining({ nom: 'Jardinerie du Val', envoyeA: PREMIER }),
      );
    });
  });

  describe('PRO-19 collision d unicité à la création', () => {
    it.each([
      ['le même code', AUTRE, 'jve7'],
      ['le même slug', { ...AUTRE, slug: JARDINERIE.slug }, 'bab2'],
      ['le même SIREN', { ...AUTRE, siren: SIREN }, 'bab2'],
    ])('%s rend un conflit de publication', async (_cas, fiche, code) => {
      const creation = depot.creer(fiche, code);

      await expect(creation).rejects.toBeInstanceOf(ResourceConflictError);
      await expect(creation).rejects.toThrow(CONFLIT);
    });
  });

  describe('PRO-21 republication sous un autre slug', () => {
    it('le slug suit la republication et l ancien se libère', async () => {
      const republie = await depot.mettreAJour({ ...JARDINERIE, slug: 'jve' });

      expect(republie).toEqual(
        expect.objectContaining({ code: 'jve7', slug: 'jve' }),
      );
      expect(await depot.parSlug(JARDINERIE.slug)).toBeNull();
      await expect(
        depot.creer({ ...AUTRE, slug: JARDINERIE.slug }, 'bab2'),
      ).resolves.toEqual(expect.objectContaining({ code: 'bab2' }));
    });

    it('un slug pris entre-temps rend un conflit de publication', async () => {
      await depot.creer(AUTRE, 'bab2');

      const republication = depot.mettreAJour({
        ...JARDINERIE,
        slug: AUTRE.slug,
      });

      await expect(republication).rejects.toBeInstanceOf(ResourceConflictError);
      await expect(republication).rejects.toThrow(CONFLIT);
    });
  });
});
