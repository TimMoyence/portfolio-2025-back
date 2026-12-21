import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import { monterLesAteliers } from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';
import type { Atelier } from './Atelier';
import { ATELIERS, atelierDe } from './contenus';
import { PROMPT_DEVELOPPEURS } from './contenus/prompt-developpeurs';
import { PROUVER_SON_CODE_AVEC_UNE_IA } from './contenus/prouver-son-code-avec-une-ia';

const INSECABLE = String.fromCodePoint(0xa0);
const FINE = String.fromCodePoint(0x20_2f);

const ECARTS_EN_FRANCAIS: Readonly<Record<string, RegExp>> = {
  'ponctuation sans insécable':
    /(?<![\u00A0\u202F;:?!«])(?:[:;?!](?=[\s"“”«»?!)]|$)|»)/gu,
  'guillemet ouvrant sans insécable': /«(?![\u00A0\u202F])(?!$)/gu,
  'unité sans insécable': /\p{Nd} ?(?=[€%‰°]|(?:h|min)(?!\p{L}))/gu,
  'milliers sans espace fine':
    /(?<!\p{Nd})\p{Nd}{1,3}[ \u00A0]\p{Nd}{3}(?!\p{Nd})/gu,
};
const ECARTS_EN_ANGLAIS: Readonly<Record<string, RegExp>> = {
  'espace devant la ponctuation': /[ \u00A0\u202F][:;?!](?=[\s"“”]|$)/gu,
};

const textesServis = ({
  consigne,
  demandeDeDepart,
  matiere,
  criteres,
  corrige,
}: Atelier): string[] => [
  consigne,
  demandeDeDepart ?? '',
  corrige,
  ...matiere.flatMap(({ titre, texte, code }) =>
    code ? [titre] : [titre, texte],
  ),
  ...criteres.flatMap(({ intitule, attendu, depart }) => [
    intitule,
    attendu,
    depart ?? '',
  ]),
];

const ecarts = (
  textes: readonly string[],
  motifs: Readonly<Record<string, RegExp>>,
): string[] =>
  Object.entries(motifs).flatMap(([nom, motif]) =>
    textes.flatMap((texte) =>
      [...texte.matchAll(motif)].map(
        ({ index }) =>
          `${nom} : …${texte.slice(Math.max(0, index - 20), index + 12)}…`,
      ),
    ),
  );

const LANGUES = [...ATELIERS].flatMap(([id, { fr, en }]) => [
  [id, fr, en] as const,
]);

describe('TYP-1 · les textes servis en français portent leurs espaces insécables', () => {
  it.each(LANGUES)('%s : le français porte ses insécables', (_id, fr) => {
    expect(ecarts(textesServis(fr), ECARTS_EN_FRANCAIS)).toEqual([]);
  });

  it.each(LANGUES)(
    '%s : l’anglais ne met aucune espace devant la ponctuation',
    (_id, _fr, en) => {
      expect(ecarts(textesServis(en), ECARTS_EN_ANGLAIS)).toEqual([]);
    },
  );

  it.each(LANGUES)(
    '%s : chaque départ reste une partie de sa demande de départ',
    (_id, fr, en) => {
      for (const { demandeDeDepart, criteres } of [fr, en]) {
        for (const { depart } of criteres) {
          if (depart !== undefined) {
            expect(demandeDeDepart).toContain(depart);
          }
        }
      }
    },
  );

  it.each([
    ['automatiser-avec-ia', `Message 1${INSECABLE}: une newsletter`],
    ['automatiser-avec-ia', 'https://exemple.fr/version-3.'],
    ['prompt-decideurs', `Devis A${INSECABLE}: 11${FINE}400${INSECABLE}€`],
    [
      'prompt-developpeurs',
      `Un article à 80${INSECABLE}€, un code de −10${INSECABLE}%${INSECABLE}: le panier affiche 72${INSECABLE}€.`,
    ],
    ['prompt-decideurs', `écris «${INSECABLE}non précisé${INSECABLE}»`],
  ])('%s sert « %s »', (id, attendu) => {
    expect(textesServis(atelierDe(id, 'fr') as Atelier).join('\n')).toContain(
      attendu,
    );
  });

  it.each([
    ['prompt-developpeurs', PROMPT_DEVELOPPEURS],
    ['prouver-son-code-avec-une-ia', PROUVER_SON_CODE_AVEC_UNE_IA],
  ])('%s sert son code tel que la source l’écrit', (id, source) => {
    for (const langue of ['fr', 'en'] as const) {
      const code = ({ matiere }: Atelier) =>
        matiere.filter((piece) => piece.code).map(({ texte }) => texte);
      expect(code(atelierDe(id, langue) as Atelier)).toEqual(
        code(source[langue]),
      );
    }
  });
});

describe('TYP-1 · le conseil d’une page en français suit la même ponctuation', () => {
  const { avisSurLeCritere } = monterLesAteliers();
  const DEVIS =
    'Compare les trois devis selon le prix et la livraison, sans rien ajouter.';
  const NON_PRECISE =
    'Compare les trois devis ; s’il manque une valeur, écris « non précisé » sans deviner.';
  const HORAIRES =
    'Le magasin affiche 9 h : ouvert le samedi, et ferme à midi pour le déjeuner.';

  const conseilRendu = async (
    reponse: string,
    conseil: string,
    langue: 'fr' | 'en' = 'fr',
  ) => {
    const avis = await avisSurLeCritere(
      'criteres',
      [
        buildJugement({
          critere: 'criteres',
          rempli: false,
          citation: '',
          conseil,
        }),
      ],
      reponse,
      { atelier: 'prompt-decideurs', langue },
    );
    expect(avis).toEqual(expect.objectContaining({ etat: 'a_revoir' }));
    return avis?.etat === 'a_revoir' ? avis.conseil : undefined;
  };

  it.each([
    [
      DEVIS,
      'Vous écrivez « selon le prix et la livraison » : il manque la limite.',
      `Vous écrivez «${INSECABLE}selon le prix et la livraison${INSECABLE}»${INSECABLE}: il manque la limite.`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis » ; il manque la date ; laquelle ?',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}; il manque la date${INSECABLE}; laquelle${INSECABLE}?`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis »; il manque la date; laquelle?',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}; il manque la date${INSECABLE}; laquelle${INSECABLE}?`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis » : ajoutez le lien https://exemple.fr à 9:00.',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}: ajoutez le lien https://exemple.fr à 9:00.`,
    ],
    [
      NON_PRECISE,
      'Vous écrivez « écris « non précisé » sans deviner » : il manque la question.',
      `Vous écrivez «${INSECABLE}écris « non précisé » sans deviner${INSECABLE}»${INSECABLE}: il manque la question.`,
    ],
    [
      HORAIRES,
      'Vous écrivez « 9 h : ouvert le samedi » : il manque la fermeture.',
      `Vous écrivez «${INSECABLE}9 h : ouvert le samedi${INSECABLE}»${INSECABLE}: il manque la fermeture.`,
    ],
    [
      DEVIS,
      'Vous écrivez «les trois devis», il manque la date.',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}», il manque la date.`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis ». Pourquoi?!',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}». Pourquoi${INSECABLE}?!`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis » (voir le devis): il manque la date.',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}» (voir le devis)${INSECABLE}: il manque la date.`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis »; plafonnez à 12 000 €: c’est la limite.',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}; plafonnez à 12${FINE}000${INSECABLE}€${INSECABLE}: c’est la limite.`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis »; une remise de 10 %? Précisez.',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}; une remise de 10${INSECABLE}%${INSECABLE}? Précisez.`,
    ],
    [
      DEVIS,
      'Vous écrivez « les trois devis »; le délai…? Précisez.',
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}; le délai…${INSECABLE}? Précisez.`,
    ],
    [
      DEVIS,
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}: il manque la date${INSECABLE}?`,
      `Vous écrivez «${INSECABLE}les trois devis${INSECABLE}»${INSECABLE}: il manque la date${INSECABLE}?`,
    ],
  ])(
    'dans « %s », « %s » devient « %s »',
    async (reponse, conseil, attendu) => {
      expect(await conseilRendu(reponse, conseil)).toBe(attendu);
    },
  );

  it('laisse le conseil d’une page en anglais tel que le modèle l’écrit', async () => {
    const conseil = 'You write “by price and delivery”: a date is missing.';
    expect(
      await conseilRendu(
        'Compare the three quotes by price and delivery, nothing else.',
        conseil,
        'en',
      ),
    ).toBe(conseil);
  });
});
