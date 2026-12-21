import {
  LOCALES_SUPPORTEES,
  type SupportedLocale,
} from '../../../src/common/domain/value-objects/LocaleCode';
import type { Atelier } from '../../../src/modules/ateliers/domain/Atelier';
import { atelierDe } from '../../../src/modules/ateliers/domain/contenus';
import {
  ATELIERS_DU_PROMPT,
  buildJugement,
  IDS_DES_ATELIERS,
} from '../../factories/ateliers/jugements.factory';
import { applicationDesAteliers } from '../../helpers/formations/ateliers/montage-des-ateliers';

type Passages = Readonly<Record<string, string>>;

const INSECABLE = String.fromCodePoint(0xa0);
const FINE = String.fromCodePoint(0x20_2f);

const ORIGINES = [
  'automatiser-avec-ia',
  'audit-seo-diy',
  'prouver-son-code-avec-une-ia',
  'prompt-grand-public',
  'prompt-decideurs',
  'prompt-developpeurs',
];
const aRefaire = (id: string): string => `${id}-refaire`;

const PASSAGES_DES_REFAIRE: Readonly<
  Record<string, Readonly<Record<SupportedLocale, Passages>>>
> = {
  'automatiser-avec-ia-refaire': {
    fr: {
      source:
        'Transmets une demande seulement si elle porte un téléphone ou une adresse mail',
      rejet:
        'Écarte les offres commerciales et les demandes sans aucun contact',
      doute:
        'mets la demande de côté avec ce qui te fait hésiter, sans la classer',
      controle:
        'Je relis cette liste et les demandes mises de côté chaque soir',
    },
    en: {
      source:
        'Pass a request on only if it carries a phone number or an email address',
      rejet: 'Drop sales pitches and requests with no contact at all',
      doute:
        'set the request aside with what makes you hesitate, without ranking it',
      controle: 'I read that list and the requests set aside every evening',
    },
  },
  'audit-seo-diy-refaire': {
    fr: {
      constat: `1${FINE}540 impressions pour 4 clics`,
      blocage:
        'la description raconte notre histoire au lieu de dire comment commander',
      titre: 'Commander sa galette des rois en ligne, à Rezé',
      mesure: 'Dans 28 jours, je compare le taux de clic',
    },
    en: {
      constat: '1,540 impressions for 4 clicks',
      blocage: 'the description tells our story instead of saying how to order',
      titre: 'Order your king cake online in Rezé',
      mesure: 'In 28 days, I compare the click-through rate',
    },
  },
  'prouver-son-code-avec-une-ia-refaire': {
    fr: {
      exemple: `cet exemple${INSECABLE}: 50${INSECABLE}€ donne 0${INSECABLE}€ de livraison`,
      rouge: 'Lance-le et montre-moi qu’il échoue',
      voisin: `Un panier de 49,99${INSECABLE}€ doit toujours payer 4,90${INSECABLE}€`,
      preuve: 'donne-moi la commande lancée et ce qu’elle affiche',
    },
    en: {
      exemple: 'this example: €50 gives €0 delivery',
      rouge: 'Run it and show me that it fails',
      voisin: 'A cart of €49.99 must still pay €4.90',
      preuve: 'give me the command you ran and what it prints',
    },
  },
  'prompt-grand-public-refaire': {
    fr: {
      faits: `commande passée le 2 décembre, 64${INSECABLE}€ payés`,
      resultat:
        'pour obtenir un nouvel envoi ou un remboursement de ma commande',
      forme: 'Le message tient en six lignes, garde un ton poli et ferme',
      manque: 'laisse un blanc entre crochets et dis-le-moi',
    },
    en: {
      faits: 'order placed on 2 December, €64 paid',
      resultat: 'to get a new shipment or a refund for my order',
      forme: 'The message fits in six lines, keeps a polite but firm tone',
      manque: 'leave a blank in square brackets and tell me',
    },
  },
  'prompt-decideurs-refaire': {
    fr: {
      decision:
        'Compare ces trois offres de ménage pour que nous choisissions laquelle signer',
      criteres: `Deux limites d’abord${INSECABLE}: 1${FINE}500${INSECABLE}€ hors taxes par mois au plus`,
      absence: 'la question à poser au prestataire, sans la deviner',
      controle:
        'Une collègue relira chaque valeur du tableau dans l’offre d’origine',
    },
    en: {
      decision:
        'Compare these three cleaning offers so that we can choose which one to sign',
      criteres: 'Two limits first: €1,500 before tax per month at most',
      absence: 'the question to ask the provider, without guessing',
      controle:
        'A colleague will check every value of the table against the original offer',
    },
  },
  'prompt-developpeurs-refaire': {
    fr: {
      exemple: `lea+news@exemple.fr reçoit «${INSECABLE}adresse invalide${INSECABLE}», alors que lea@exemple.fr passe${INSECABLE}; les deux doivent être acceptées`,
      limites: 'sans changer le passage en minuscules ni le format de la liste',
      fin: 'C’est fini quand le formulaire de la page accepte lea+news@exemple.fr',
      question: 'demande-moi la règle avant de coder',
    },
    en: {
      exemple:
        'lea+news@exemple.fr gets “invalid address”, while lea@exemple.fr goes through; both must be accepted',
      limites: 'without changing the lowercasing or the list format',
      fin: 'It is done when the form on the page accepts lea+news@exemple.fr',
      question: 'ask me for the rule before you code',
    },
  },
};

const CHAQUE_REFAIRE = Object.entries(PASSAGES_DES_REFAIRE).flatMap(
  ([id, parLangue]) =>
    LOCALES_SUPPORTEES.map((langue) => ({
      id,
      langue,
      passages: parLangue[langue],
    })),
);

const contenuDe = (id: string, langue: SupportedLocale): Atelier => {
  expect(IDS_DES_ATELIERS).toContain(id);
  const contenu = atelierDe(id, langue);
  if (contenu === undefined) throw new Error(`atelier ${id} absent`);
  return contenu;
};

describe('REF-1 · chaque formation sert un atelier à refaire', () => {
  const { invoke, garder, lIARend, envoyer, corpsValide, demanderUneEpreuve } =
    applicationDesAteliers();

  it('compte chaque atelier à refaire parmi les ateliers servis', () => {
    expect(IDS_DES_ATELIERS.slice(0, ORIGINES.length * 2)).toEqual([
      ...ORIGINES,
      ...ORIGINES.map(aRefaire),
    ]);
  });

  it.each(ORIGINES)(
    'sert une épreuve à l’atelier à refaire de %s',
    async (id) => {
      const { status, body } = await demanderUneEpreuve(aRefaire(id));

      expect(status).toBe(200);
      expect(body).toEqual(
        expect.objectContaining({ jeton: expect.any(String) }),
      );
    },
  );

  it.each(['inconnu-refaire', 'prompt-grand-public-refaire-refaire'])(
    'répond 404 à la demande d’épreuve de %s',
    async (id) => {
      expect((await demanderUneEpreuve(id)).status).toBe(404);
    },
  );

  describe.each(ORIGINES)('%s', (id) => {
    it.each(LOCALES_SUPPORTEES)(
      'garde en %s les critères dans le même ordre, sur un cas neuf',
      (langue) => {
        const origine = contenuDe(id, langue);
        const refaire = contenuDe(aRefaire(id), langue);
        const exigences = ({ criteres }: Atelier) =>
          criteres.map(({ id: critere, exigeUneLimite }) => [
            critere,
            exigeUneLimite === true,
          ]);

        expect(exigences(refaire)).toEqual(exigences(origine));
        expect(refaire.consigne).not.toBe(origine.consigne);
        expect(refaire.corrige).not.toBe(origine.corrige);
        expect(refaire.matiere).not.toEqual(origine.matiere);
      },
    );

    it.each(LOCALES_SUPPORTEES)(
      'porte en %s une demande de départ neuve si et seulement si son atelier en porte une',
      (langue) => {
        const origine = contenuDe(id, langue);
        const refaire = contenuDe(aRefaire(id), langue);

        expect(refaire.demandeDeDepart === undefined).toBe(
          origine.demandeDeDepart === undefined,
        );
        expect(ATELIERS_DU_PROMPT.includes(aRefaire(id))).toBe(
          ATELIERS_DU_PROMPT.includes(id),
        );
        if (origine.demandeDeDepart !== undefined) {
          expect(refaire.demandeDeDepart).not.toBe(origine.demandeDeDepart);
          for (const { depart } of refaire.criteres) {
            if (depart !== undefined) {
              expect(refaire.demandeDeDepart).toContain(depart);
            }
          }
        }
      },
    );
  });

  it('refuse en 403 une épreuve émise pour l’atelier de départ', async () => {
    const corps = corpsValide({}, 'prompt-grand-public');

    const { status, body } = await envoyer(corps, {
      atelier: aRefaire('prompt-grand-public'),
    });

    expect(status).toBe(403);
    expect(body).toEqual(
      expect.objectContaining({ detail: 'Épreuve de calcul refusée' }),
    );
    expect(invoke).not.toHaveBeenCalled();
  });

  it('garde la correction sous l’id de l’atelier à refaire', async () => {
    const id = aRefaire('prouver-son-code-avec-une-ia');
    const { corrige } = contenuDe(id, 'fr');
    lIARend(
      Object.entries(PASSAGES_DES_REFAIRE[id].fr).map(([critere, citation]) =>
        buildJugement({ critere, citation }),
      ),
    );

    const { status } = await envoyer(
      corpsValide({ langue: 'fr', reponse: corrige }, id),
      { atelier: id },
    );

    expect(status).toBe(200);
    expect(garder).toHaveBeenCalledWith(
      expect.objectContaining({ atelier: id, langue: 'fr' }),
    );
  });

  it('laisse à vérifier un critère à limite cité sans chiffre ni mois', async () => {
    const id = aRefaire('prompt-decideurs');
    const { corrige } = contenuDe(id, 'fr');
    const citation =
      'Entre les offres qui restent, préfère celle qui prévoit un remplaçant';
    expect(corrige).toContain(citation);
    lIARend([buildJugement({ critere: 'criteres', citation })]);

    const { body } = await envoyer(
      corpsValide({ langue: 'fr', reponse: corrige }, id),
      { atelier: id },
    );

    expect(body).toEqual(
      expect.objectContaining({
        criteres: expect.arrayContaining([
          expect.objectContaining({ id: 'criteres', etat: 'a_verifier' }),
        ]),
      }),
    );
  });

  it.each(CHAQUE_REFAIRE)(
    'réussit chaque critère du corrigé de $id en $langue, cité mot pour mot',
    async ({ id, langue, passages }) => {
      const contenu = contenuDe(id, langue);
      expect(contenu.criteres.map((critere) => critere.id)).toEqual(
        Object.keys(passages),
      );
      for (const passage of Object.values(passages)) {
        expect(contenu.corrige).toContain(passage);
      }
      lIARend(
        Object.entries(passages).map(([critere, citation]) =>
          buildJugement({ critere, citation }),
        ),
      );

      const { body } = await envoyer(
        corpsValide({ langue, reponse: contenu.corrige }, id),
        { atelier: id },
      );

      expect(body).toEqual({
        statut: 'corrigee',
        criteres: contenu.criteres.map((critere) => ({
          id: critere.id,
          intitule: critere.intitule,
          etat: 'reussi',
          citation: passages[critere.id],
        })),
        passagesEcartes: [],
      });
    },
  );

  it('répartit 60 envois d’une adresse sur les ateliers, puis refuse le 61e', async () => {
    const ip = '203.0.113.40';
    const ids = ORIGINES.map(aRefaire);
    expect(IDS_DES_ATELIERS).toEqual(expect.arrayContaining(ids));
    const statuts: number[] = [];
    for (let rang = 0; rang < 61; rang += 1) {
      const id = ids[rang % ids.length];
      statuts.push(
        (await envoyer(corpsValide({}, id), { atelier: id, ip })).status,
      );
    }

    expect(new Set(statuts.slice(0, 60))).toEqual(new Set([200]));
    expect(statuts[60]).toBe(429);
  });
});
