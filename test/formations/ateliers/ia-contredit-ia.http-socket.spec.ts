import {
  ESPACE_FINE_INSECABLE as FINE,
  ESPACE_INSECABLE as INSECABLE,
} from '../../../src/common/domain/texte/nettoyage/sans-espaces-typographiques';
import { LOCALES_SUPPORTEES } from '../../../src/common/domain/value-objects/LocaleCode';
import {
  ATELIERS_DU_PROMPT,
  IDS_DES_ATELIERS,
} from '../../factories/ateliers/jugements.factory';
import {
  chaqueLangueDe,
  contenuDe,
  leCorrigeReussitMotPourMot,
  type PassagesParAtelier,
} from '../../helpers/formations/ateliers/corriges';
import { applicationDesAteliers } from '../../helpers/formations/ateliers/montage-des-ateliers';

const LIMITES_DES_CRITERES: Readonly<Record<string, readonly string[]>> = {
  'ia-contredit-ia-developpeurs': [],
  'ia-contredit-ia-developpeurs-refaire': [],
  'ia-contredit-ia-decideurs': ['seuil'],
  'ia-contredit-ia-decideurs-refaire': ['seuil'],
};
const IDS = Object.keys(LIMITES_DES_CRITERES);

const PASSAGES: PassagesParAtelier = {
  'ia-contredit-ia-developpeurs': {
    fr: {
      preuve:
        'écris un test qui échoue à cause de lui, avec la commande lancée et sa sortie',
      tri: 'Sépare les défauts prouvés par un test des remarques de style',
      faux: 'Si tu ne trouves aucun défaut prouvé, dis-le simplement, sans en chercher d’autres',
      humain:
        'je lance chaque test, et je ne retiens que les défauts dont le test échoue chez moi',
    },
    en: {
      preuve:
        'write a test that fails because of it, with the command you ran and its output',
      tri: 'Keep the defects proven by a test apart from style remarks',
      faux: 'If you find no proven defect, just say so, without looking for more',
      humain:
        'I run each test, and I only keep the defects whose test fails on my machine',
    },
  },
  'ia-contredit-ia-decideurs': {
    fr: {
      source:
        'Compare chaque phrase de ce résumé, fait par une autre IA, au texte du contrat joint',
      citation:
        'Pour chaque écart, cite l’article du contrat et la phrase du résumé qui le contredit',
      absent: 'écris qu’elle est absente du contrat au lieu de la confirmer',
      seuil: `un montant de plus de 1${FINE}000${INSECABLE}€ par an, notre juriste relit l’article`,
    },
    en: {
      source:
        'Compare each sentence of this summary, made by another AI, with the text of the attached contract',
      citation:
        'For each gap, quote the article of the contract and the sentence of the summary that contradicts it',
      absent:
        'write that it is missing from the contract instead of confirming it',
      seuil:
        'an amount of more than €1,000 a year, our lawyer reads the article again',
    },
  },
  'ia-contredit-ia-developpeurs-refaire': {
    fr: {
      preuve: 'un test qui échoue avec la commande lancée et sa sortie',
      tri: 'Garde à part les remarques de lisibilité, sans test',
      faux: 'S’il n’y a aucun défaut prouvé, dis-le, sans en ajouter pour remplir la liste',
      humain:
        'je rejoue chaque test, et je garde seulement les défauts que je vois échouer',
    },
    en: {
      preuve: 'a test that fails with the command you ran and its output',
      tri: 'Keep readability remarks apart, without a test',
      faux: 'If there is no proven defect, say so, without adding any to fill the list',
      humain: 'I run each test again, and I only keep the defects I see fail',
    },
  },
  'ia-contredit-ia-decideurs-refaire': {
    fr: {
      source:
        'Vérifie chaque ligne de ce résumé d’assurance, fait par une autre IA, contre les articles du contrat joint',
      citation:
        'Pour chaque écart, donne le numéro de l’article et la ligne du résumé qui ne lui correspond pas',
      absent: 'écris qu’elle n’y figure pas au lieu de la garder',
      seuil: `un montant de 300${INSECABLE}€ ou plus par sinistre, notre courtière relit l’article`,
    },
    en: {
      source:
        'Check each line of this insurance summary, made by another AI, against the articles of the attached contract',
      citation:
        'For each gap, give the article number and the line of the summary that does not match it',
      absent: 'write that it is not there instead of keeping it',
      seuil:
        'an amount of €300 or more per claim, our broker reads the article again',
    },
  },
};

const CHAQUE_ATELIER = chaqueLangueDe(PASSAGES);

describe('ICI-1 · les ateliers de l’IA qui contredit l’IA sont servis', () => {
  const app = applicationDesAteliers();

  it.each(IDS)('sert une épreuve à %s', async (id) => {
    expect(IDS_DES_ATELIERS).toContain(id);

    expect((await app.demanderUneEpreuve(id)).status).toBe(200);
  });

  it.each(CHAQUE_ATELIER)(
    'fait de $id en $langue une réécriture, limite chiffrée sur ses seuls critères nommés',
    ({ id, langue }) => {
      const contenu = contenuDe(id, langue);

      expect(ATELIERS_DU_PROMPT).toContain(id);
      expect(contenu.demandeDeDepart).toEqual(expect.any(String));
      expect(
        contenu.criteres
          .filter(({ exigeUneLimite }) => exigeUneLimite === true)
          .map((critere) => critere.id),
      ).toEqual(LIMITES_DES_CRITERES[id]);
    },
  );

  it.each(['ia-contredit-ia-developpeurs', 'ia-contredit-ia-decideurs'])(
    'donne à refaire un cas neuf sur les mêmes critères que %s',
    (id) => {
      for (const langue of LOCALES_SUPPORTEES) {
        const origine = contenuDe(id, langue);
        const refaire = contenuDe(`${id}-refaire`, langue);

        expect(refaire.criteres.map((critere) => critere.id)).toEqual(
          origine.criteres.map((critere) => critere.id),
        );
        expect(refaire.consigne).not.toBe(origine.consigne);
        expect(refaire.demandeDeDepart).not.toBe(origine.demandeDeDepart);
        expect(refaire.corrige).not.toBe(origine.corrige);
        expect(refaire.matiere).not.toEqual(origine.matiere);
      }
    },
  );

  it.each(CHAQUE_ATELIER)(
    'réussit chaque critère du corrigé de $id en $langue, cité mot pour mot',
    (cas) => leCorrigeReussitMotPourMot(app, cas),
  );

  it.each([
    [
      'fr',
      'Un premier essai de relecture',
      `six «${INSECABLE}problèmes${INSECABLE}»`,
    ],
    ['en', 'A first review attempt', 'six “problems”'],
  ] as const)(
    'annonce en %s autant de problèmes de relecture que son détail en compte',
    (langue, titre, decompte) => {
      const piece = contenuDe(
        'ia-contredit-ia-developpeurs',
        langue,
      ).matiere.find((morceau) => morceau.titre === titre);

      expect(piece?.texte).toContain(decompte);
    },
  );
});
