import { SynchroniserCoursUseCase } from '../../../src/modules/formations/application/cours/SynchroniserCours.useCase';
import type { ContenuAPublier } from '../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import { CONTENUS } from '../../../src/modules/formations/infrastructure/contenus';
import { SynchronisationAuDemarrageService } from '../../../src/modules/formations/infrastructure/cours/SynchronisationAuDemarrage.service';
import {
  buildContenuB3Retire,
  COURS_RETIRE,
} from '../../factories/formations/cours-temoins/cours-b3-retire.factory';
import { buildContenuAPublierB2_01 } from '../../factories/formations/cours/cours-b2-01.factory';
import { describeDb } from '../../helpers/base/db-integration-datasource';
import {
  attendreRefus,
  CODE_HTTP,
  installerBancDeSeance,
  type SeanceDeTest,
} from '../../helpers/formations/seance/formations-banc-seance';

const { OK, CREE, SANS_CONTENU, INTROUVABLE } = CODE_HTTP;
const {
  slug: SLUG,
  question,
  ecranDeLaQuestion,
  ecranDuClasseur,
} = COURS_RETIRE;
const COURS_DU_DEPOT = buildContenuAPublierB2_01();
const DELAI_TEST_MS = 60_000;

jest.setTimeout(DELAI_TEST_MS);

describeDb(
  'B3R-1 · un cours retiré ne s’ouvre plus, ses bilans restent',
  () => {
    const banc = installerBancDeSeance({ slug: SLUG });

    const demarrer = (contenus: readonly ContenuAPublier[] = CONTENUS) =>
      new SynchronisationAuDemarrageService(
        new SynchroniserCoursUseCase(banc.contexte().publication),
        contenus,
      ).onApplicationBootstrap();

    const compter = async (requete: string): Promise<number> => {
      const [{ n }]: { n: number }[] = await banc
        .contexte()
        .dataSource.query(`SELECT count(*)::int AS n FROM ${requete}`, [SLUG]);
      return n;
    };
    const publications = () =>
      compter(`"formation_course_publications" WHERE "slug" = $1`);
    const versions = () =>
      compter(`"formation_course_contents" WHERE "slug" = $1`);
    const ecrans = () =>
      compter(
        `"formation_screen_contents" e JOIN "formation_course_contents" c ON c."id" = e."course_id" WHERE c."slug" = $1`,
      );

    const repondre = ({ sessionId, jeton }: SeanceDeTest, valeur = 45.5) =>
      banc
        .avecJeton('post', `/sessions/${sessionId}/answers`, jeton)
        .send({ questionId: question, valeur, dureeMs: 4_000 });

    const clore = ({ sessionId }: SeanceDeTest) =>
      banc.formateur('post', `/sessions/${sessionId}/close`);

    const bilanDe = async ({ sessionId }: SeanceDeTest) => {
      const lire = (chemin: string) =>
        banc.formateur('get', `/sessions/${sessionId}/${chemin}`).expect(OK);
      return {
        resultats: (await lire('results')).body as unknown,
        deroule: (await lire('deroule')).body as unknown,
        csv: Buffer.from(
          (await lire('report.csv').responseType('blob')).body as Buffer,
        ).toString('utf8'),
      };
    };

    beforeEach(async () => {
      await banc
        .contexte()
        .publication.publier(buildContenuB3Retire(), 'empreinte-du-b3');
    });

    it('ne l’ouvre plus, ne le sert plus au catalogue ni en livret, et garde le B2-08', async () => {
      await banc.ouvrirSeance();

      await demarrer();

      attendreRefus(
        await banc.formateur('post', '/sessions').send({ courseSlug: SLUG }),
        INTROUVABLE,
        'COURS_INTROUVABLE',
      );
      await banc.anonyme('get', `/catalogue/${SLUG}`).expect(INTROUVABLE);
      await banc.formateur('get', `/livrets/${SLUG}`).expect(INTROUVABLE);
      await banc
        .anonyme(
          'get',
          '/catalogue/b2-08-derivees-composees-fonctions-economiques',
        )
        .expect(OK);
    });

    it('rend à l’identique les résultats, le déroulé et l’export d’une séance close avant', async () => {
      const seance = await banc.ouvrirSeance({ ecran: 0 });
      await repondre(seance, 219.9).expect(CREE);
      await clore(seance).expect(SANS_CONTENU);
      const avant = await bilanDe(seance);

      await demarrer();

      expect(await publications()).toBe(0);
      expect(await bilanDe(seance)).toEqual(avant);
      expect(JSON.stringify(avant.resultats)).toContain(
        COURS_RETIRE.libelleDuConcept,
      );
      expect(avant.csv).toContain(`"${COURS_RETIRE.concept}";"219,9";"non"`);
      expect(avant.csv).not.toContain(question);
    });

    it('laisse finir la séance ouverte pendant le démarrage', async () => {
      const seance = await banc.ouvrirSeance({ ecran: 0 });

      await demarrer();

      expect(await publications()).toBe(0);
      await repondre(seance).expect(CREE);
      await clore(seance).expect(SANS_CONTENU);
      await banc
        .formateur('get', `/sessions/${seance.sessionId}/results`)
        .expect(OK);
    });

    it('dit introuvable le classeur parti du dépôt, au poste comme au pupitre', async () => {
      const seance = await banc.ouvrirSeance({ ecran: 1 });
      await banc
        .piloter(seance.sessionId, {
          pilotage: { screenId: ecranDeLaQuestion, revele: true },
        })
        .expect(SANS_CONTENU);

      for (const reponse of [
        await banc.avecJeton(
          'get',
          `/sessions/${seance.sessionId}/pieces-jointes/${ecranDuClasseur}`,
          seance.jeton,
        ),
        await banc.formateur(
          'get',
          `/sessions/${seance.sessionId}/deroule/pieces-jointes/${ecranDuClasseur}`,
        ),
      ]) {
        attendreRefus(reponse, INTROUVABLE, 'PIECE_JOINTE_INTROUVABLE');
        expect(reponse.body).toMatchObject({
          detail: `Le classeur ${COURS_RETIRE.nomDuClasseur} n’est plus disponible.`,
        });
      }
    });

    it('retire la seule publication, une fois, et la version revient sous un numéro neuf', async () => {
      const avant = { versions: await versions(), ecrans: await ecrans() };

      await demarrer();
      await demarrer();

      expect(await publications()).toBe(0);
      expect({ versions: await versions(), ecrans: await ecrans() }).toEqual(
        avant,
      );

      const revenue = await banc
        .contexte()
        .publication.publier(buildContenuB3Retire(), 'empreinte-du-b3');

      expect(revenue).toBe(avant.versions + 1);
      expect(await publications()).toBe(1);
    });

    it('nomme chaque cours qu’il retire', async () => {
      const retires = await banc
        .contexte()
        .publication.retirerSauf(CONTENUS.map(({ slug }) => slug));

      expect(retires).toEqual([SLUG]);
    });

    it('ne retire rien quand un contenu du dépôt est refusé', async () => {
      await demarrer([
        { ...COURS_DU_DEPOT, dureeMinutes: COURS_DU_DEPOT.dureeMinutes + 1 },
      ]);

      expect(await publications()).toBe(1);
    });

    it('garde publié un cours du dépôt dont la nouvelle version échoue', async () => {
      const { publication, catalogue } = banc.contexte();
      jest
        .spyOn(publication, 'publier')
        .mockRejectedValueOnce(new Error('base indisponible'));

      await demarrer([{ ...COURS_DU_DEPOT, titre: 'Titre corrigé' }]);

      expect(await publications()).toBe(0);
      expect(
        (await catalogue.trouverCourant(COURS_DU_DEPOT.slug))?.cours.titre,
      ).toBe(COURS_DU_DEPOT.titre);
      await banc.contexte().synchroniser(CONTENUS);
    });
  },
);
