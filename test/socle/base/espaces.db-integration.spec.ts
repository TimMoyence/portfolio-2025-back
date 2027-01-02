import { FORME_D_UN_UUID } from '../../../src/common/domain/liens/lien-avec-jeton';
import type {
  Contenu,
  Entree,
} from '../../../src/modules/espaces/domain/espace';
import { EntreeDEspaceEntity } from '../../../src/modules/espaces/infrastructure/entities/EntreeDEspace.entity';
import { EspaceEntity } from '../../../src/modules/espaces/infrastructure/entities/Espace.entity';
import { EspacesRepositoryTypeORM } from '../../../src/modules/espaces/infrastructure/Espaces.repository.typeORM';
import {
  baseMigreeDeLaSuite,
  describeDb,
  TOUTES_LES_ENTITES,
  TOUTES_LES_MIGRATIONS,
} from '../../helpers/base/db-integration-datasource';

const DECISION: Contenu = {
  type: 'decision',
  question: 'Photo ou dessin ?',
  recommandation: 'La photo.',
};
const BILAN: Contenu = { type: 'bilan', texte: 'En ligne.' };
const FICHE = { client: 'Boulangerie', miseEnLigneLe: '2027-02-12' };

describeDb.each(['UTC', 'America/New_York'])(
  'ESP · les espaces sur une base migrée, en %s',
  (fuseau) => {
    const base = baseMigreeDeLaSuite(
      [TOUTES_LES_ENTITES],
      [TOUTES_LES_MIGRATIONS],
      fuseau,
    );
    const depot = () =>
      new EspacesRepositoryTypeORM(
        base().getRepository(EspaceEntity),
        base().getRepository(EntreeDEspaceEntity),
      );
    const contenus = (entrees: readonly Entree[]) =>
      entrees.map(({ contenu }) => contenu);

    beforeEach(async () => {
      await base().query('TRUNCATE "espaces" CASCADE');
    });

    it('rend l’espace par son empreinte, ses entrées de la dernière à la première', async () => {
      const espace = await depot().creer(FICHE, 'a'.repeat(64));
      await depot().ajouterSiOuvert(espace.id, DECISION, '2027-01-21');
      await depot().ajouterSiOuvert(espace.id, BILAN, '2027-01-21');

      expect(await depot().parEmpreinte('a'.repeat(64))).toEqual({
        ...FICHE,
        id: espace.id,
        echeance: null,
        codeDeRecommandation: espace.codeDeRecommandation,
      });
      const entrees = await depot().entreesDe(espace.id);
      expect(contenus(entrees)).toEqual([BILAN, DECISION]);
      expect(entrees[0].ajouteeLe).toBe('2027-01-21');

      await depot().changerLEmpreinte(espace.id, 'b'.repeat(64));
      expect(await depot().parEmpreinte('a'.repeat(64))).toBeNull();
    });

    it('tire un code de recommandation propre à chaque espace', async () => {
      const boulangerie = await depot().creer(FICHE, 'a'.repeat(64));
      const garage = await depot().creer(FICHE, 'b'.repeat(64));

      expect(boulangerie.codeDeRecommandation).toMatch(FORME_D_UN_UUID);
      expect(garage.codeDeRecommandation).not.toBe(
        boulangerie.codeDeRecommandation,
      );
      expect(
        await depot().parCodeDeRecommandation(garage.codeDeRecommandation),
      ).toEqual(garage);
    });

    it('ne valide qu’une fois, même en douze demandes croisées', async () => {
      const { id } = await depot().creer(FICHE, 'a'.repeat(64));
      await depot().ajouterSiOuvert(id, BILAN, '2027-01-21');
      await depot().ajouterSiOuvert(id, DECISION, '2027-01-21');
      const [decision, bilan] = await depot().entreesDe(id);

      const issues = await Promise.all(
        Array.from({ length: 12 }, () =>
          depot().validerSiOuvert(id, decision.id, '2027-01-22'),
        ),
      );

      expect(issues.filter(Boolean)).toHaveLength(1);
      expect(await depot().validerSiOuvert(id, bilan.id, '2027-01-22')).toBe(
        false,
      );
      expect(await depot().retirerSiNonValidee(id, decision.id)).toBe(false);
      expect(await depot().retirerSiNonValidee(id, bilan.id)).toBe(true);
      expect(await depot().entreesDe(id)).toEqual([
        { ...decision, valideeLe: '2027-01-22' },
      ]);
    });

    it('garde chaque espace à l’écart des autres, et rouvre un espace clos', async () => {
      const boulangerie = await depot().creer(FICHE, 'a'.repeat(64));
      const garage = await depot().creer(FICHE, 'b'.repeat(64));
      await depot().ajouterSiOuvert(boulangerie.id, DECISION, '2027-01-21');
      const [decision] = await depot().entreesDe(boulangerie.id);

      expect(
        await depot().validerSiOuvert(garage.id, decision.id, '2027-01-22'),
      ).toBe(false);
      expect(await depot().retirerSiNonValidee(garage.id, decision.id)).toBe(
        false,
      );
      expect(await depot().entreesDe(boulangerie.id)).toEqual([decision]);

      await depot().cloreSiOuvert(garage.id, '2028-01-02');
      await depot().rouvrir(garage.id);
      expect(await depot().changerLaDateSiOuvert(garage.id, '2027-02-20')).toBe(
        true,
      );
      await depot().changerLEmpreinte(garage.id, 'c'.repeat(64));
      expect(await depot().parEmpreinte('c'.repeat(64))).toEqual({
        ...garage,
        miseEnLigneLe: '2027-02-20',
      });
    });

    it('garde un texte coupé au milieu d’un emoji', async () => {
      const { id } = await depot().creer(FICHE, 'a'.repeat(64));
      const coupe: Contenu = { type: 'bilan', texte: 'Merci \ud83d' };

      await depot().ajouterSiOuvert(id, coupe, '2027-01-21');

      expect(contenus(await depot().entreesDe(id))).toEqual([
        { type: 'bilan', texte: 'Merci \ufffd' },
      ]);
    });

    it('ne change plus un espace clos, puis l’efface avec ses entrées', async () => {
      const clos = await depot().creer(FICHE, 'a'.repeat(64));
      const ouvert = await depot().creer(FICHE, 'b'.repeat(64));
      await depot().ajouterSiOuvert(clos.id, DECISION, '2027-01-01');
      const [decision] = await depot().entreesDe(clos.id);
      await depot().cloreSiOuvert(clos.id, '2028-01-02');
      await depot().cloreSiOuvert(clos.id, '2028-03-05');

      expect((await depot().parId(clos.id))?.echeance).toBe('2028-01-02');
      expect(await depot().ajouterSiOuvert(clos.id, BILAN, '2027-01-03')).toBe(
        false,
      );
      expect(
        await depot().validerSiOuvert(clos.id, decision.id, '2027-01-03'),
      ).toBe(false);
      expect(await depot().changerLaDateSiOuvert(clos.id, null)).toBe(false);

      expect(await depot().effacerLesEchusAvant('2028-01-02')).toBe(0);
      expect(await depot().effacerLesEchusAvant('2028-01-03')).toBe(1);
      expect((await depot().tous()).map(({ id }) => id)).toEqual([ouvert.id]);
      expect(await base().getRepository(EntreeDEspaceEntity).count()).toBe(0);
    });
  },
);
