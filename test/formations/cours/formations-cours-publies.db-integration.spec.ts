import type { Cours } from '../../../src/modules/formations/domain/contrats/cours';
import type {
  CorrigeFeuille,
  CorrigeProduction,
  CorrigeTableau,
} from '../../../src/modules/formations/domain/cours/correction/Corrige';
import {
  corrigerFeuille,
  corrigerTableau,
} from '../../../src/modules/formations/domain/cours/correction/CorrectionProduction';
import { questionsDuCours } from '../../../src/modules/formations/domain/cours/structure/Cours';
import {
  evaluerFeuille,
  type ValeurFormule,
} from '../../../src/modules/formations/domain/cours/formule/Formule';
import { ouvrirTirages } from '../../../src/modules/formations/domain/cours/tirage/OuvertureTirages';
import { verifierStructure } from '../../../src/modules/formations/domain/cours/structure/StructureCours';
import { CONTENUS } from '../../../src/modules/formations/infrastructure/contenus';
import {
  buildCoursDuContenu,
  prefixeDuCours,
} from '../../factories/formations/cours/contenus-de-cours.factory';
import { tireurSequentiel } from '../../factories/formations/cours/cours.factory';
import { describeDb } from '../../helpers/base/db-integration-datasource';
import { formulesDuCorrige } from '../../helpers/formations/cours/feuille-de-cours';
import {
  empreinteServie,
  lireLInstantane,
} from '../../helpers/formations/cours/instantane-de-cours';
import {
  DELAI_OUVERTURE_CONTEXTE_MS,
  ouvrirContexteFormations,
  type ContexteFormations,
} from '../../helpers/formations/seance/formations-db';

const DECIMALES_COMPAREES = 5;

function attendreLaMemeValeur(
  recalculee: ValeurFormule | null,
  attendue: ValeurFormule,
): void {
  if (typeof recalculee === 'number' && typeof attendue === 'number') {
    expect(recalculee).toBeCloseTo(attendue, DECIMALES_COMPAREES);
    return;
  }
  expect(recalculee).toEqual(attendue);
}

const CELLULES_DE_LA_FEUILLE: Readonly<Partial<Record<string, number>>> = {
  'b2-01-traitement-information-chiffree': 17,
  'b2-02-series-statistiques': 6,
  'b2-03-logique': 10,
  'b2-04-suites': 5,
  'b2-05-mathematiques-financieres': 10,
  'b2-06-exponentielle-logarithme': 13,
  'b2-07-derivee-optimisation': 16,
  'b2-08-derivees-composees-fonctions-economiques': 11,
  'b1-01-proportions-pourcentages': 6,
  'b1-02-evolutions-coefficients-indices': 7,
  'b1-03-tcd-serie-une-variable': 12,
  'b1-04-series-deux-variables': 4,
  'b1-05-logique-conditions': 12,
  'b1-07-seuils-cumuls-algorithmes': 15,
  'b1-08-placer-de-l-argent': 11,
  'b1-09-emprunter': 15,
};

const TABLEAUX_SANS_FEUILLE: Readonly<Partial<Record<string, number>>> = {
  'b2-09-probabilites-conditionnelles': 1,
};

for (const contenu of CONTENUS) {
  const cellulesDeLaFeuille = CELLULES_DE_LA_FEUILLE[contenu.slug];
  const tableauxSansFeuille = TABLEAUX_SANS_FEUILLE[contenu.slug];
  const prefixe = prefixeDuCours(contenu);

  describeDb(`cours ${prefixe} publié en base`, () => {
    let contexte: ContexteFormations;
    let cours: Cours;

    beforeAll(async () => {
      contexte = await ouvrirContexteFormations();
      const publie = await contexte.catalogue.trouverCourant(contenu.slug);
      if (publie === null) {
        throw new Error(`la synchronisation n’a pas publié le ${prefixe}`);
      }
      cours = publie.cours;
    }, DELAI_OUVERTURE_CONTEXTE_MS);

    afterAll(async () => contexte.fermer());

    function corrigesDesProductions(): CorrigeProduction[] {
      return questionsDuCours(cours).flatMap((question) =>
        question.type === 'feuille' || question.type === 'tableau'
          ? [question.corrige]
          : [],
      );
    }

    function corrigeDeLaFeuille(): CorrigeFeuille {
      const corrige = corrigesDesProductions().find(
        (candidat) => candidat.type === 'feuille',
      );
      if (corrige?.type !== 'feuille') {
        throw new Error(
          `la feuille du ${prefixe} n’a pas été relue de la base`,
        );
      }
      return corrige;
    }

    function saisiesJustesDu(tableau: CorrigeTableau) {
      const rangs = [
        ...new Set(tableau.attendus.map((attendu) => attendu.rang)),
      ];
      return rangs.map((rang) =>
        Object.fromEntries(
          tableau.attendus
            .filter((attendu) => attendu.rang === rang)
            .map((attendu) => [attendu.cle, attendu.valeur]),
        ),
      );
    }

    function corrigerAvecLesAttendus(corrige: CorrigeProduction) {
      if (corrige.type === 'feuille') {
        return corrigerFeuille(corrige, formulesDuCorrige(corrige));
      }
      if (corrige.type === 'tableau') {
        return corrigerTableau(corrige, saisiesJustesDu(corrige));
      }
      throw new Error(`production ${corrige.type} hors feuille et tableau`);
    }

    it('relit tous les écrans du fichier, dans l’ordre, avec leur titre public', () => {
      expect(cours.ecrans.map((ecran) => ecran.id)).toEqual(
        contenu.ecrans.map((ecran) => ecran.screenId),
      );
      expect(cours.dureeMinutes).toBe(contenu.dureeMinutes);
      expect(cours.ecrans.filter((ecran) => ecran.titre === null)).toEqual([]);
    });

    it('relit le gabarit déclaré par le fichier', () => {
      expect(cours.gabarit).toBe(contenu.gabarit);
    });

    it('relit les remédiations et les médias persistés en jsonb', () => {
      expect(cours.remediations).toEqual(contenu.remediations);
      expect(cours.medias).toEqual(contenu.medias);
    });

    it('ne lève aucune violation de structure sur le cours relu de la base', () => {
      expect(verifierStructure(cours)).toEqual([]);
    });

    it('ouvre un barème v2 et sert le même instantané que le fichier livré', () => {
      expect(ouvrirTirages(cours, tireurSequentiel(1)).version).toBe(2);
      expect(empreinteServie(cours)).toBe(lireLInstantane(contenu).empreinte);
    });

    it('relit la pièce jointe de chaque écran telle que le fichier la déclare', () => {
      expect(cours.ecrans.map((ecran) => ecran.pieceJointe ?? null)).toEqual(
        buildCoursDuContenu(contenu).ecrans.map(
          (ecran) => ecran.pieceJointe ?? null,
        ),
      );
    });

    if (
      cellulesDeLaFeuille === undefined &&
      tableauxSansFeuille === undefined
    ) {
      it('ne déclare aucune production feuille ou tableau à recalculer', () => {
        expect(corrigesDesProductions()).toEqual([]);
      });
    }

    if (tableauxSansFeuille !== undefined) {
      it('relit des tableaux, sans aucune feuille de calcul', () => {
        expect(corrigesDesProductions().map(({ type }) => type)).toEqual(
          Array.from({ length: tableauxSansFeuille }, () => 'tableau'),
        );
      });
    }

    if (cellulesDeLaFeuille !== undefined) {
      it('recalcule depuis la base chaque valeur du corrigé de la feuille (AC-11)', () => {
        const corrige = corrigeDeLaFeuille();
        const formules = formulesDuCorrige(corrige);

        const resultats = evaluerFeuille({
          lignes: corrige.plan.lignes,
          colonnes: corrige.plan.colonnes,
          cellules: { ...corrige.plan.cellules, ...formules },
        });

        expect(corrige.attendus).toHaveLength(cellulesDeLaFeuille);
        for (const attendu of corrige.attendus) {
          attendreLaMemeValeur(
            resultats.get(attendu.reference)?.valeur ?? null,
            attendu.valeur,
          );
        }
      });
    }

    if (
      cellulesDeLaFeuille !== undefined ||
      tableauxSansFeuille !== undefined
    ) {
      it('corrige chaque feuille et chaque tableau relus de la base sans aucune case à revoir', () => {
        const corrections = corrigesDesProductions().map(
          corrigerAvecLesAttendus,
        );

        expect(corrections.length).toBeGreaterThan(0);
        expect(
          corrections.flatMap(({ verdicts }) =>
            verdicts.filter((verdict) => !verdict.juste),
          ),
        ).toEqual([]);
        expect(corrections.map(({ correcte }) => correcte)).toEqual(
          corrections.map(() => true),
        );
      });
    }

    it('refuse en base une diffusion hors catalogue et séance', async () => {
      const [{ id }]: { id: string }[] = await contexte.dataSource.query(
        `SELECT "id" FROM "formation_course_contents" WHERE "slug" = $1`,
        [contenu.slug],
      );

      await expect(
        contexte.dataSource.query(
          `INSERT INTO "formation_screen_contents"
           ("course_id", "position", "screen_id", "titre", "diffusion", "brique", "duree_minutes", "concepts", "notes", "proprietes")
         VALUES ($1, 99, $2, 'Diffusion inconnue', 'partout', 'fp-pro', 1, '["proportion"]'::jsonb, 'Action : projeter.', '{}'::jsonb)`,
          [id, `${prefixe}-A9-99-DIFFUSION`],
        ),
      ).rejects.toThrow('chk_formation_screen_diffusion');
    });
  });
}
