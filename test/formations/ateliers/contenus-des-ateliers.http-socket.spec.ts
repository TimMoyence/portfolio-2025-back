import { existsSync, writeFileSync } from 'node:fs';
import { longueurDeTexte } from '../../../src/common/domain/texte/formats/longueur-de-texte';
import {
  LOCALES_SUPPORTEES,
  type SupportedLocale,
} from '../../../src/common/domain/value-objects/LocaleCode';
import { UNTRUSTED_DATA_DISCLAIMER_EN } from '../../../src/common/infrastructure/llm/prompt-sanitize.util';
import { ATELIERS } from '../../../src/modules/ateliers/domain/contenus';
import { CONTENUS } from '../../../src/modules/formations/infrastructure/contenus';
import {
  buildJugements,
  IDS_DES_ATELIERS,
  PASSAGE,
} from '../../factories/ateliers/jugements.factory';
import { attendreUnPayloadEmballe } from '../../helpers/appels-llm';
import {
  CHEMIN_DU_CONTRAT_DES_ATELIERS,
  contratDesAteliers,
  contratLivre,
} from '../../helpers/formations/ateliers/contrat-des-ateliers';
import { applicationDesAteliers } from '../../helpers/formations/ateliers/montage-des-ateliers';

const CONSEIL = 'Say who reads the note again.';

const CHAQUE_ATELIER = [...ATELIERS].flatMap(([id, parLangue]) =>
  LOCALES_SUPPORTEES.map((langue) => ({
    id,
    langue,
    contenu: parLangue[langue],
  })),
);

describe('ATL-8 · PRM-1 · six ateliers, écrits au back, en fr et en en', () => {
  const { invoke, lIARend, envoyer, corpsValide } = applicationDesAteliers();

  beforeAll(() => {
    if (process.env.ECRIRE_INSTANTANE === '1') {
      writeFileSync(
        CHEMIN_DU_CONTRAT_DES_ATELIERS,
        `${JSON.stringify(contratDesAteliers(), null, 2)}\n`,
        'utf8',
      );
    }
  });

  it('livre au front un fichier de contrat à jour, sans ce que l’IA doit vérifier', () => {
    expect(existsSync(CHEMIN_DU_CONTRAT_DES_ATELIERS)).toBe(true);
    const livre = contratLivre();

    expect(livre).toEqual(contratDesAteliers());
    const texteLivre = JSON.stringify(livre);
    for (const { contenu } of CHAQUE_ATELIER) {
      for (const { intitule, attendu } of contenu.criteres) {
        expect(texteLivre).toContain(intitule);
        expect(texteLivre).not.toContain(attendu);
      }
    }
  });

  it('écrit les six ateliers, hors des cours en séance', () => {
    expect(IDS_DES_ATELIERS).toEqual([
      'automatiser-avec-ia',
      'audit-seo-diy',
      'prouver-son-code-avec-une-ia',
      'prompt-grand-public',
      'prompt-decideurs',
      'prompt-developpeurs',
    ]);
    expect(CONTENUS.length).toBeGreaterThan(0);
    expect(
      CONTENUS.map(({ slug }) => slug).filter((slug) =>
        IDS_DES_ATELIERS.includes(slug),
      ),
    ).toEqual([]);
  });

  it.each([...ATELIERS])(
    'donne à %s les mêmes critères, dans le même ordre, dans les deux langues',
    (_id, { fr, en }) => {
      const ids = fr.criteres.map(({ id }) => id);

      expect(ids.length).toBeGreaterThanOrEqual(3);
      expect(new Set(ids).size).toBe(ids.length);
      expect(en.criteres.map(({ id }) => id)).toEqual(ids);
      expect(en.matiere).toHaveLength(fr.matiere.length);
    },
  );

  it.each(CHAQUE_ATELIER)(
    'remplit la consigne, la matière et le corrigé de $id en $langue',
    ({ contenu }) => {
      const textes = [
        contenu.consigne,
        ...contenu.matiere.flatMap(({ titre, texte }) => [titre, texte]),
        ...contenu.criteres.flatMap(({ intitule, attendu }) => [
          intitule,
          attendu,
        ]),
      ];

      expect(contenu.matiere.length).toBeGreaterThan(0);
      expect(textes.filter((texte) => texte.trim().length < 10)).toEqual([]);
      expect(longueurDeTexte(contenu.corrige)).toBeGreaterThanOrEqual(40);
      expect(longueurDeTexte(contenu.corrige)).toBeLessThanOrEqual(2_000);
    },
  );

  it.each(CHAQUE_ATELIER)(
    'corrige $id en $langue, avec les intitulés de la page',
    async ({ id, langue, contenu }) => {
      lIARend(buildJugements(contenu.criteres.map((critere) => critere.id)));

      const { body } = await envoyer(corpsValide({ langue }, id), {
        atelier: id,
      });

      expect(body).toEqual({
        statut: 'corrigee',
        criteres: contenu.criteres.map((critere) => ({
          id: critere.id,
          intitule: critere.intitule,
          etat: 'reussi',
          citation: PASSAGE,
        })),
        passagesEcartes: [],
      });
    },
  );

  it('demande les conseils en anglais pour une page anglaise, même à une réponse en français', async () => {
    const langue: SupportedLocale = 'en';
    lIARend(buildJugements(undefined, { rempli: false, conseil: CONSEIL }));

    const { body } = await envoyer(corpsValide({ langue }));

    expect(invoke).toHaveBeenCalledTimes(1);
    attendreUnPayloadEmballe(invoke, UNTRUSTED_DATA_DISCLAIMER_EN);
    const consignes = JSON.stringify(invoke.mock.calls[0]);
    expect(consignes).toContain('in English');
    expect(consignes).not.toContain('en français');
    expect(body.criteres[0]).toEqual({
      id: 'source',
      intitule: ATELIERS.get('automatiser-avec-ia')?.en.criteres[0].intitule,
      etat: 'a_revoir',
      conseil: CONSEIL,
    });
  });

  it.each(['inconnu', 'prompt'])(
    'répond 404 à l’atelier %s',
    async (atelier) => {
      const { status } = await envoyer(corpsValide(), { atelier });

      expect(status).toBe(404);
    },
  );

  it.each([undefined, 'de', 'FR'])(
    'répond 400 à la langue %p',
    async (langue) => {
      const { status } = await envoyer(corpsValide({ langue }));

      expect(status).toBe(400);
      expect(invoke).not.toHaveBeenCalled();
    },
  );
});
