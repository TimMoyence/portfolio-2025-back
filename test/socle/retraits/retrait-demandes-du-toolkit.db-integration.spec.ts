import { randomUUID } from 'node:crypto';
import { RetireLesDemandesDuToolkit1797715037295 } from '../../../src/migrations/1797715037295-RetireLesDemandesDuToolkit';
import {
  baseMigreeDeLaSuite,
  describeDb,
  jouerLaMigration,
  migrationsAnterieuresA,
  tablesPresentes,
} from '../../helpers/base/db-integration-datasource';

const DEMANDES = 'lead_magnet_requests';
const VOISINES = ['audit_requests', 'contacts', 'newsletter_subscribers'];

const COLONNES = [
  'access_token uuid YES',
  'boite text NO',
  'created_at timestamp with time zone NO',
  'email character varying(255) NO',
  'first_name character varying(50) NO',
  'formation_slug character varying(100) NO',
  'id uuid NO',
  'terms_accepted_at timestamp with time zone NO',
  'terms_locale character varying(10) NO',
  'terms_version character varying(50) NO',
];

describeDb(
  'RET-2 · retrait des demandes du toolkit sur une base migree',
  () => {
    const base = baseMigreeDeLaSuite(
      [],
      migrationsAnterieuresA('1797715037295-RetireLesDemandesDuToolkit'),
    );
    const jouer = (sens: 'up' | 'down') =>
      jouerLaMigration(
        base(),
        new RetireLesDemandesDuToolkit1797715037295(),
        sens,
      );

    const formeDeLaTable = async (table: string) => {
      const colonnes: { forme: string; defaut: string | null }[] =
        await base().query(
          `SELECT a.attname || ' ' || format_type(a.atttypid, a.atttypmod)
              || CASE WHEN a.attnotnull THEN ' NO' ELSE ' YES' END AS forme,
              pg_get_expr(d.adbin, d.adrelid) AS defaut
         FROM pg_attribute a
         LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
        WHERE a.attrelid = to_regclass($1) AND a.attnum > 0 AND NOT a.attisdropped
        ORDER BY a.attname`,
          [table],
        );
      const index: { indexdef: string }[] = await base().query(
        `SELECT indexdef FROM pg_indexes WHERE tablename = $1 AND indexname LIKE 'idx_%' ORDER BY indexname`,
        [table],
      );
      return { colonnes, index: index.map(({ indexdef }) => indexdef) };
    };

    const nombreDeDemandes = async (): Promise<number> => {
      const [{ n }]: { n: number }[] = await base().query(
        `SELECT count(*)::int AS n FROM ${DEMANDES}`,
      );
      return n;
    };

    const adressesVoisines = () =>
      base().query<unknown[]>(
        `SELECT "contactValue" AS adresse FROM audit_requests
       UNION ALL SELECT email FROM contacts
       UNION ALL SELECT email FROM newsletter_subscribers
       ORDER BY 1`,
      );

    const inscrireUneDemande = () =>
      base().query(
        `INSERT INTO ${DEMANDES}
         (first_name, email, boite, formation_slug, terms_version, terms_locale, terms_accepted_at)
       VALUES ('Marie', 'marie@example.com', 'marie@example.com', 'ia-solopreneurs', '2026-04-10', 'fr', now())`,
      );

    const inscrireLesVoisines = async () => {
      await base().query(
        `INSERT INTO audit_requests ("requestId", "websiteName", "contactMethod", "contactValue", "boite")
       VALUES ($1, 'example.com', 'EMAIL', 'audit@example.com', 'audit@example.com')`,
        [randomUUID()],
      );
      await base().query(
        `INSERT INTO contacts
         ("requestId", name, email, message, "firstName", "lastName", subject, role, terms)
       VALUES ($1, 'Marie Martin', 'contact@example.com', 'Bonjour', 'Marie', 'Martin', 'Un site', 'PME', true)`,
        [randomUUID()],
      );
      await base().query(
        `INSERT INTO newsletter_subscribers
         (email, boite, locale, status, unsubscribe_token, terms_version, terms_accepted_at)
       VALUES ('lettre@example.com', 'lettre@example.com', 'fr', 'confirmed', $1, '2026-04-10', now())`,
        [randomUUID()],
      );
    };

    let formeAvant: Awaited<ReturnType<typeof formeDeLaTable>>;
    let formesVoisines: unknown;
    const formesDesVoisines = () => Promise.all(VOISINES.map(formeDeLaTable));

    it('supprime la table et ses lignes, sans toucher aux tables voisines', async () => {
      formeAvant = await formeDeLaTable(DEMANDES);
      formesVoisines = await formesDesVoisines();
      await inscrireUneDemande();
      await inscrireLesVoisines();
      const adresses = await adressesVoisines();
      expect(adresses).toHaveLength(3);

      await jouer('up');

      expect(await tablesPresentes(base(), [DEMANDES, ...VOISINES])).toEqual(
        VOISINES,
      );
      expect(await formesDesVoisines()).toEqual(formesVoisines);
      expect(await adressesVoisines()).toEqual(adresses);
    });

    it('recree au retour arriere la meme table, vide et sans profil', async () => {
      await jouer('down');

      const forme = await formeDeLaTable(DEMANDES);
      expect(forme).toEqual(formeAvant);
      expect(forme.colonnes.map(({ forme: colonne }) => colonne)).toEqual(
        COLONNES,
      );
      expect(forme.index).toHaveLength(3);
      expect(await nombreDeDemandes()).toBe(0);
    });
  },
);
