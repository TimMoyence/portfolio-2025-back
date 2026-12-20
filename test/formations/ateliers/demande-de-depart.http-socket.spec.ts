import {
  LOCALES_SUPPORTEES,
  type SupportedLocale,
} from '../../../src/common/domain/value-objects/LocaleCode';
import {
  ATELIERS_DU_PROMPT,
  IDS_DES_ATELIERS,
} from '../../factories/ateliers/jugements.factory';
import { contratLivre } from '../../helpers/formations/ateliers/contrat-des-ateliers';

interface AtelierLivre {
  readonly consigne: string;
  readonly demandeDeDepart: string | null;
  readonly matiere: readonly { readonly texte: string }[];
  readonly criteres: readonly {
    readonly id: string;
    readonly depart: string | null;
  }[];
}

const livres = contratLivre() as Readonly<
  Record<string, Readonly<Record<SupportedLocale, AtelierLivre>> | undefined>
>;

const departsDe = (id: string, langue: SupportedLocale) =>
  (livres[id]?.[langue].criteres ?? []).map(
    ({ id: critere, depart }) => [critere, depart] as const,
  );

const abordesAuDepart = (id: string, langue: SupportedLocale): string[] =>
  departsDe(id, langue)
    .filter(([, depart]) => depart !== null)
    .map(([critere]) => critere);

describe('PRM-2 · le contrat dit ce que disait la demande de départ', () => {
  it('cite mot pour mot ce qu’elle disait, et null quand elle n’en disait rien', () => {
    const departs = new Map(departsDe('prompt-grand-public', 'fr'));

    expect(departs.get('faits')).toBe('mon chauffage est en panne');
    expect(departs.get('resultat')).toBeNull();
  });

  describe.each(ATELIERS_DU_PROMPT)('%s', (id) => {
    it.each(LOCALES_SUPPORTEES)(
      'ne sert en %s que des passages présents dans la demande',
      (langue) => {
        const demande = livres[id]?.[langue].demandeDeDepart ?? '';
        const passages = departsDe(id, langue).flatMap(([, depart]) =>
          depart === null ? [] : [depart],
        );

        expect(demande.length).toBeGreaterThan(80);
        expect(passages.length).toBeGreaterThan(0);
        expect(passages.filter((passage) => passage.trim() === '')).toEqual([]);
        expect(
          passages.filter((passage) => !demande.includes(passage)),
        ).toEqual([]);
      },
    );

    it('aborde au départ une partie des critères, la même dans les deux langues', () => {
      const abordes = abordesAuDepart(id, 'fr');

      expect(abordes.length).toBeGreaterThan(0);
      expect(abordes.length).toBeLessThan(departsDe(id, 'fr').length);
      expect(abordesAuDepart(id, 'en')).toEqual(abordes);
    });

    it.each(LOCALES_SUPPORTEES)(
      'donne en %s des faits, sans recopier la demande',
      (langue) => {
        const atelier = livres[id]?.[langue];
        const demande = atelier?.demandeDeDepart ?? '';
        const textes = (atelier?.matiere ?? []).map(({ texte }) => texte);

        expect(textes.length).toBeGreaterThan(0);
        expect(
          [...textes, atelier?.consigne ?? ''].filter((texte) =>
            texte.includes(demande),
          ),
        ).toEqual([]);
      },
    );
  });

  it('porte null partout quand l’atelier n’est pas une réécriture', () => {
    const autres = IDS_DES_ATELIERS.filter(
      (id) => !ATELIERS_DU_PROMPT.includes(id),
    );

    expect(autres).toHaveLength(3);
    for (const id of autres) {
      for (const langue of LOCALES_SUPPORTEES) {
        expect(livres[id]?.[langue].demandeDeDepart).toBeNull();
        expect(
          departsDe(id, langue).filter(([, depart]) => depart !== null),
        ).toEqual([]);
      }
    }
  });
});
