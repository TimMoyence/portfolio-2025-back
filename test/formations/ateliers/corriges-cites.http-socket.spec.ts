import type { SupportedLocale } from '../../../src/common/domain/value-objects/LocaleCode';
import { atelierDe } from '../../../src/modules/ateliers/domain/contenus';
import { buildJugement } from '../../factories/ateliers/jugements.factory';
import { applicationDesAteliers } from '../../helpers/formations/ateliers/montage-des-ateliers';

type Passages = Readonly<Record<string, string>>;

const INSECABLE = String.fromCodePoint(0xa0);
const FINE = String.fromCodePoint(0x20_2f);

const PASSAGES_DES_CORRIGES: Readonly<
  Record<string, Readonly<Record<SupportedLocale, Passages>>>
> = {
  'automatiser-avec-ia': {
    fr: {
      source: 'Garde un message seulement s’il porte un lien vers l’article',
      rejet: 'Écarte les publicités et les messages sans lien',
      doute: 'avec la raison, sans trancher',
      controle: 'Je relis cette liste et les messages',
    },
    en: {
      source: 'Keep a message only if it carries a link to the article',
      rejet: 'Drop adverts and messages without a link',
      doute: 'with the reason, without deciding',
      controle: 'every morning before sending the note',
    },
  },
  'audit-seo-diy': {
    fr: {
      constat: `2${FINE}098${INSECABLE}impressions et aucun clic`,
      blocage: 'Le rang y est pour beaucoup, vers la dixième place',
      titre: 'Trier ses mails avec une IA sans perdre la main',
      mesure: 'Dans 28 jours, je compare le taux de clic',
    },
    en: {
      constat: '2,098 impressions and no clicks',
      blocage: 'Its rank, around tenth place, explains a lot',
      titre: 'Sort your inbox with AI and stay in control',
      mesure: 'In 28 days, I compare the click-through rate',
    },
  },
  'prouver-son-code-avec-une-ia': {
    fr: {
      exemple:
        'Ouvert de 9 h à 12 h puis de 14 h à 19 h, le calcul rend 10 heures',
      rouge:
        'Écris d’abord un test avec cet exemple, lance-le et montre-moi qu’il échoue',
      voisin:
        'Une journée sans pause, de 9 h à 17 h, doit toujours rendre 8 heures',
      preuve: 'donne-moi la commande lancée et sa sortie complète',
    },
    en: {
      exemple:
        'Open from 9:00 to 12:00 then from 14:00 to 19:00, the calculation returns 10 hours',
      rouge:
        'First write a test with this example, run it and show me that it fails',
      voisin:
        'A day with no break, from 9:00 to 17:00, must still return 8 hours',
      preuve: 'give me the command you ran and its full output',
    },
  },
  'prompt-grand-public': {
    fr: {
      faits: 'le radiateur du séjour est froid depuis le lundi 7 décembre',
      resultat:
        'pour obtenir une date de réparation du chauffage cette semaine',
      forme: 'Le mail tient en huit lignes, garde un ton cordial',
      manque:
        'S’il te manque une information, pose-moi la question avant d’écrire',
    },
    en: {
      faits: 'the living-room radiator has been cold since Monday 7 December',
      resultat: 'to get a repair date for the heating this week',
      forme: 'The email fits in eight lines, keeps a friendly tone',
      manque:
        'If you are missing a piece of information, ask me before you write',
    },
  },
  'prompt-decideurs': {
    fr: {
      decision:
        'Compare ces trois devis pour que nous choisissions lequel retenir ce mois-ci',
      criteres: `Deux limites d’abord${INSECABLE}: 12${FINE}000${INSECABLE}€ hors taxes au plus`,
      absence: 'la question à poser au fournisseur, sans la deviner',
      controle:
        'Un collègue comparera le tableau à un ancien dossier déjà tranché',
    },
    en: {
      decision:
        'Compare these three quotes so that we can choose which one to accept this month',
      criteres: 'Two limits first: €12,000 before tax at most',
      absence: 'the question to ask the supplier, without guessing',
      controle:
        'A colleague will compare the table with an older case that is already settled',
    },
  },
  'prompt-developpeurs': {
    fr: {
      exemple: `un article à 80${INSECABLE}€ et un code de −10${INSECABLE}% donnent 72${INSECABLE}€`,
      limites:
        'sans changer le calcul de la remise ni le format de la sauvegarde',
      fin: `C’est fini quand la page du panier, rechargée, affiche encore 72${INSECABLE}€`,
      question: 'pose-moi la question avant de coder',
    },
    en: {
      exemple: 'one item at €80 and a 10% discount code give €72',
      limites: 'without changing the discount calculation or the saved format',
      fin: 'It is done when the cart page, once reloaded, still shows €72',
      question: 'ask me before you code',
    },
  },
};

const CHAQUE_CORRIGE = Object.entries(PASSAGES_DES_CORRIGES).flatMap(
  ([id, parLangue]) =>
    (['fr', 'en'] as const).map((langue) => ({
      id,
      langue,
      passages: parLangue[langue],
    })),
);

const contenuDe = (id: string, langue: SupportedLocale) => {
  const contenu = atelierDe(id, langue);
  if (contenu === undefined) throw new Error(`atelier ${id} absent`);
  return contenu;
};

describe('COR-1 · chaque corrigé, cité mot pour mot, est réussi', () => {
  const { lIARend, envoyer, corpsValide } = applicationDesAteliers();

  const corrigerLeCorrige = async (
    id: string,
    langue: SupportedLocale,
    passages: Passages,
  ) => {
    lIARend(
      Object.entries(passages).map(([critere, citation]) =>
        buildJugement({ critere, citation }),
      ),
    );
    const { corrige } = contenuDe(id, langue);
    const { body } = await envoyer(
      corpsValide({ langue, reponse: corrige }, id),
      { atelier: id },
    );
    return body as unknown;
  };

  it.each(CHAQUE_CORRIGE)(
    'le corrigé de $id en $langue est réussi sur chaque critère',
    async ({ id, langue, passages }) => {
      const contenu = contenuDe(id, langue);
      expect(contenu.criteres.map((critere) => critere.id)).toEqual(
        Object.keys(passages),
      );
      for (const passage of Object.values(passages)) {
        expect(contenu.corrige).toContain(passage);
      }

      expect(await corrigerLeCorrige(id, langue, passages)).toEqual({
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

  it.each(['fr', 'en'] as const)(
    'en %s, la limite de prompt-decideurs citée sans chiffre reste à vérifier',
    async (langue) => {
      const passages = PASSAGES_DES_CORRIGES['prompt-decideurs'][langue];

      const body = (await corrigerLeCorrige('prompt-decideurs', langue, {
        ...passages,
        criteres: passages.decision,
      })) as { criteres: { id: string; etat: string }[] };

      expect(body.criteres.map(({ id, etat }) => [id, etat])).toEqual([
        ['decision', 'reussi'],
        ['criteres', 'a_verifier'],
        ['absence', 'reussi'],
        ['controle', 'reussi'],
      ]);
    },
  );
});
