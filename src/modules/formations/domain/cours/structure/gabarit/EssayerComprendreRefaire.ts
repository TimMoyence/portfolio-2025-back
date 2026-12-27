import { nombreSansArrondi } from '../../../../../../common/domain/nombres/ecriture-francaise';
import { compterMots } from '../../../../../../common/domain/texte/formats/compter-mots';
import { sansEspacesNiMoinsTypographiques } from '../../../../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import type { Cours, Ecran, Question } from '../../../contrats/cours';
import { cueillirDansArbre } from '../../confidentialite/ArbreDeValeurs';
import type { Manquement } from '../../confidentialite/GardeConfidentialite';
import { lireNombreSaisi } from '../../formule/Formule';
import { tirer } from '../../tirage/Tirage';
import { presentationDe, questionsDe } from '../Cours';

const NOTIONS_MAXIMUM = 3;
const MOTS_MAXIMUM_D_UNE_PAGE = 60;
const DISTRACTEURS_MINIMUM = 2;
const CLES_EN_MOTS: readonly string[] = ['title', 'text', 'steps'];
const GRAINE_DE_CONTROLE = 0;
const TEMPS_D_UNE_NOTION = [
  ['QUESTION', 'question'],
  ['COURS', 'cours'],
  ['EXEMPLE', 'exemple'],
  ['EXERCICE', 'exercice'],
  ['CAS-NEUF', 'cas neuf'],
] as const;
const ORDRE_ATTENDU = TEMPS_D_UNE_NOTION.map(([, nom]) => nom).join(', ');
const ECRAN_D_UNE_NOTION =
  /-A\d+-\d+-(?<temps>QUESTION|COURS|EXEMPLE|EXERCICE|CAS-NEUF)$/u;
const ACTE_D_UN_ECRAN = /^.+-A\d+(?=-)/u;
const RENDUS_DESSINES: readonly string[] = [
  'chart',
  'effectifs',
  'boxplot',
  'scatter',
  'courbe',
  'arbre',
];
const NOMBRE_ECRIT = String.raw`-?\d+(?:\s\d{3})*(?:,\d+)?`;
const NOMBRES = new RegExp(NOMBRE_ECRIT, 'gu');
const SUITE_D_UN_CALCUL = String.raw`[\d,]*[\d\p{L}(²³]|\s\d{3}|\s*[×÷*/+^-]`;
const CALCUL_QUI_CONTINUE = new RegExp(`^(?:${SUITE_D_UN_CALCUL})`, 'u');
const NOMBRE_SEUL = `(${NOMBRE_ECRIT})(?!${SUITE_D_UN_CALCUL})`;
const RESULTATS = new RegExp(
  String.raw`(?:=|≈|\bvaut|\bvalent|\bdonne|\best de|\bsoit)\s*(?:environ\s*)?${NOMBRE_SEUL}`,
  'gu',
);
const RESULTATS_D_UN_ENONCE = new RegExp(
  String.raw`(?<=\d\s*[)€%]?\s*)[=≈]\s*(?:environ\s*)?${NOMBRE_SEUL}`,
  'gu',
);
const CHOIX_CHIFFRE = new RegExp(
  String.raw`^(?:\D*(?:=|≈|environ)\s*)?${NOMBRE_SEUL}\D*$`,
  'iu',
);
const CLES_D_ENONCE: readonly string[] = ['enonce', 'consigne', 'consignes'];
const DECIMALES_D_UNE_CELLULE_ECRITE = 2;
const DONNEES_COMMUNES_D_UN_MEME_JEU = 2;
const CLES_HORS_ECRAN: readonly string[] = [
  'options',
  'notes',
  ...CLES_D_ENONCE,
];

type Temps = (typeof TEMPS_D_UNE_NOTION)[number][0];

interface EcranDeNotion {
  readonly ecran: Ecran;
  readonly temps: Temps;
}

interface Notion {
  readonly nom: string;
  readonly ecrans: readonly Ecran[];
  readonly etapes: readonly EcranDeNotion[];
}

const estUneLecon = (ecran: Ecran): boolean =>
  presentationDe(ecran)?.renderer === 'lesson';

const estNotee = (ecran: Ecran): boolean =>
  questionsDe(ecran).some(({ noteCompte }) => noteCompte);

function etapeDe(ecran: Ecran): readonly EcranDeNotion[] {
  const temps = ECRAN_D_UNE_NOTION.exec(ecran.id)?.groups?.temps;
  return temps === undefined ? [] : [{ ecran, temps: temps as Temps }];
}

function notionsDe(cours: Cours): readonly Notion[] {
  const actes = new Map<string, Ecran[]>();
  for (const ecran of cours.ecrans) {
    const nom = ACTE_D_UN_ECRAN.exec(ecran.id)?.[0];
    if (nom !== undefined) {
      actes.set(nom, [...(actes.get(nom) ?? []), ecran]);
    }
  }
  return [...actes]
    .map(([nom, ecrans]) => ({ nom, ecrans, etapes: ecrans.flatMap(etapeDe) }))
    .filter(
      ({ ecrans, etapes }) =>
        etapes.length > 0 ||
        (ecrans.some(estUneLecon) && ecrans.some(estNotee)),
    );
}

const texteLisible = (ecran: Ecran): string =>
  sansEspacesNiMoinsTypographiques(
    cueillirDansArbre(ecran, (cle, element) => {
      if (CLES_HORS_ECRAN.includes(cle)) {
        return [];
      }
      return typeof element === 'string' ? [element] : null;
    }).join(' | '),
  );

const nombresLus = (textes: Iterable<string>): readonly number[] =>
  [...textes]
    .map((texte) => lireNombreSaisi(texte))
    .filter((nombre) => nombre !== null);

const resultatsEcrits = (texte: string, forme: RegExp): readonly number[] =>
  nombresLus([...texte.matchAll(forme)].map(([, nombre]) => nombre));

const estEcrit = (libelle: string, lu: string): boolean => {
  const auBoutDuCalcul = /\d[\s€%]*[=≈] ([^=≈]*)$/u.exec(libelle)?.[1];
  const resultats = [
    libelle.replace(/^[^=≈]*[=≈] /u, ''),
    ...(auBoutDuCalcul === undefined ? [] : [auBoutDuCalcul]),
  ];
  return resultats.some(
    (resultat) =>
      /\d/u.test(resultat) &&
      ['= ', '≈ ', 'vaut '].some((signe) =>
        lu
          .split(signe + resultat)
          .slice(1)
          .some((suite) => !CALCUL_QUI_CONTINUE.test(suite)),
      ),
  );
};

function enoncesDe(cours: Cours, ecran: Ecran): string {
  const { sujet } = tirer(cours, GRAINE_DE_CONTROLE);
  const enonces =
    ecran.brique === 'fp-worked'
      ? [ecran.proprietes.exemple.enonce]
      : cueillirDansArbre(
          sujet.ecrans.find(({ id }) => id === ecran.id),
          (cle, element) =>
            CLES_D_ENONCE.includes(cle) && typeof element === 'string'
              ? [element]
              : null,
        );
  return sansEspacesNiMoinsTypographiques(enonces.join(' | '));
}

const donneesDe = (cours: Cours, ecran: Ecran): ReadonlySet<number> =>
  new Set(
    nombresLus(enoncesDe(cours, ecran).match(NOMBRES) ?? []).map(Math.abs),
  );

function controlerPage(
  { nom, etapes }: Notion,
  cours: Cours,
): readonly Manquement[] {
  const [, { ecran: page }, { ecran: exemple }] = etapes;
  const props: Readonly<Record<string, unknown>> =
    presentationDe(page)?.props ?? {};
  const mots = cueillirDansArbre(props.blocks, (cle, element) =>
    typeof element === 'string' && CLES_EN_MOTS.includes(cle)
      ? [element]
      : null,
  ).reduce((total, texte) => total + compterMots(texte), 0);
  const avantLExemple = cours.ecrans
    .slice(0, cours.ecrans.indexOf(exemple))
    .filter(({ id }) => id.startsWith(`${nom}-`));
  const dessine =
    props.figure !== undefined ||
    avantLExemple.some(
      (ecran) =>
        ecran.brique === 'fp-plot' ||
        RENDUS_DESSINES.includes(presentationDe(ecran)?.renderer ?? ''),
    );
  return [
    ...(mots > MOTS_MAXIMUM_D_UNE_PAGE
      ? [
          `une page de cours tient en ${MOTS_MAXIMUM_D_UNE_PAGE} mots hors formules : celle-ci en compte ${mots}.`,
        ]
      : []),
    ...(dessine
      ? []
      : [
          `la notion « ${nom} » n’a aucun schéma, ni sur sa page de cours ni sur un écran avant son exemple.`,
        ]),
  ].map((raison) => ({ ecran: page.id, raison }));
}

type TirageDeControle = ReturnType<typeof tirer>;

function reponsesDe(
  question: Question,
  { solutions, libellesOptions }: TirageDeControle,
): { readonly nombres: readonly number[]; readonly libelle: string } {
  switch (question.type) {
    case 'numeric':
      return { nombres: [Number(solutions[question.id].valeur)], libelle: '' };
    case 'vote': {
      const bonne = String(solutions[question.id].valeur);
      const libelle = sansEspacesNiMoinsTypographiques(
        libellesOptions[question.id][bonne],
      );
      const chiffre = CHOIX_CHIFFRE.exec(libelle)?.[1];
      return {
        nombres: nombresLus(chiffre === undefined ? [] : [chiffre]),
        libelle,
      };
    }
    default:
      return {
        nombres:
          'attendus' in question.corrige
            ? question.corrige.attendus.flatMap((attendu) =>
                'valeur' in attendu && typeof attendu.valeur === 'number'
                  ? [attendu.valeur]
                  : [],
              )
            : [],
        libelle: '',
      };
  }
}

const redit =
  ({ type }: Question, reponse: number) =>
  (connu: number): boolean => {
    const decimales = nombreSansArrondi(connu).split(',')[1]?.length ?? 0;
    return (
      connu === reponse ||
      (['feuille', 'tableau'].includes(type) &&
        decimales >= DECIMALES_D_UNE_CELLULE_ECRITE &&
        connu === Number(reponse.toFixed(decimales)))
    );
  };

function controlerResultats(
  { ecrans }: Notion,
  cours: Cours,
): readonly Manquement[] {
  const tirage = tirer(cours, GRAINE_DE_CONTROLE);
  const connus = new Set<number>();
  let lu = '';
  return ecrans.flatMap((ecran) => {
    const demandes = questionsDe(ecran).map((question) => ({
      question,
      ...reponsesDe(question, tirage),
    }));
    const manquements = demandes.flatMap(({ question, nombres, libelle }) => {
      const repris = nombres.flatMap((nombre) =>
        [...connus].filter(redit(question, nombre)),
      );
      const reecrit = nombres.length === 0 && estEcrit(libelle, lu);
      if (repris.length === 0 && !reecrit) {
        return [];
      }
      const resultat = libelle === '' ? nombreSansArrondi(repris[0]) : libelle;
      return [
        {
          ecran: ecran.id,
          raison: `la question « ${question.id} » demande ${resultat}, un résultat déjà écrit ou déjà demandé dans sa notion.`,
        },
      ];
    });
    const texte = texteLisible(ecran);
    const enonces = enoncesDe(cours, ecran);
    lu += ` | ${texte} | ${enonces}`;
    [
      ...resultatsEcrits(texte, RESULTATS),
      ...resultatsEcrits(enonces, RESULTATS_D_UN_ENONCE),
      ...demandes.flatMap(({ nombres }) => nombres),
    ].forEach((resultat) => connus.add(resultat));
    return manquements;
  });
}

function controlerCasNeuf(
  { etapes }: Notion,
  cours: Cours,
): readonly Manquement[] {
  const [, , exemple, exercice, casNeuf] = etapes.map(({ ecran }) => ecran);
  const neuves = [...donneesDe(cours, casNeuf)];
  return [exemple, exercice]
    .filter((source) => {
      const connues = donneesDe(cours, source);
      const communes = neuves.filter((donnee) => connues.has(donnee)).length;
      return (
        communes >= DONNEES_COMMUNES_D_UN_MEME_JEU &&
        communes === Math.min(neuves.length, connues.size)
      );
    })
    .map((source) => ({
      ecran: casNeuf.id,
      raison: `le cas neuf reprend le jeu de données de « ${source.id} ».`,
    }));
}

function controlerNotion(notion: Notion, cours: Cours): readonly Manquement[] {
  const [ouverture] = notion.ecrans;
  const noms = new Map<Temps, string>(TEMPS_D_UNE_NOTION);
  const lus = notion.etapes.map(({ temps }) => noms.get(temps)).join(', ');
  if (lus !== ORDRE_ATTENDU) {
    return [
      {
        ecran: ouverture.id,
        raison: `la notion « ${notion.nom} » enchaîne question, cours, exemple, exercice et cas neuf, une fois chacun et dans cet ordre : on lit ${lus}.`,
      },
    ];
  }
  const [question, page, exemple, exercice, casNeuf] = notion.etapes.map(
    ({ ecran }) => ecran,
  );
  const autresLecons = notion.ecrans.filter(
    (ecran) => estUneLecon(ecran) && ecran !== page,
  );
  const muets = [
    [question, 'une question d’ouverture'],
    [exercice, 'un exercice'],
    [casNeuf, 'un cas neuf'],
  ] as const;
  return [
    ...autresLecons.map(({ id }) => ({
      ecran: id,
      raison: `la notion « ${notion.nom} » tient sur une seule page de cours, après sa question.`,
    })),
    ...(estUneLecon(page)
      ? []
      : [
          {
            ecran: page.id,
            raison: 'la page de cours d’une notion est une leçon.',
          },
        ]),
    ...(exemple.brique === 'fp-worked'
      ? []
      : [
          {
            ecran: exemple.id,
            raison: 'l’exemple d’une notion est guidé, étape par étape.',
          },
        ]),
    ...muets
      .filter(([ecran]) => questionsDe(ecran).length === 0)
      .map(([{ id }, nom]) => ({
        ecran: id,
        raison: `${nom} pose au moins une question.`,
      })),
    ...(estNotee(question)
      ? [
          {
            ecran: question.id,
            raison:
              'la question qui ouvre une notion ne compte pas dans la note.',
          },
        ]
      : []),
    ...controlerPage(notion, cours),
    ...controlerResultats(notion, cours),
    ...controlerCasNeuf(notion, cours),
  ];
}

function controlerDistracteurs(cours: Cours): readonly Manquement[] {
  const { libellesOptions } = tirer(cours, GRAINE_DE_CONTROLE);
  return cours.ecrans.flatMap((ecran) =>
    questionsDe(ecran)
      .filter(
        ({ id, type }) =>
          type === 'vote' &&
          Object.keys(libellesOptions[id] ?? {}).length <= DISTRACTEURS_MINIMUM,
      )
      .map(({ id }) => ({
        ecran: ecran.id,
        raison: `la question « ${id} » propose un seul distracteur : il en faut deux au moins.`,
      })),
  );
}

function controlerImages({ medias }: Cours): readonly Manquement[] {
  return medias
    .filter(({ pageSource }) => pageSource === null)
    .flatMap(({ chemins: [chemin], nombres }) => {
      if (nombres === undefined) {
        return [
          `l’image générée « ${chemin} » ne déclare pas ses nombres : la liste, vide, est obligatoire.`,
        ];
      }
      return nombres.length === 0
        ? []
        : [
            `l’image générée « ${chemin} » porte des nombres (${nombres.join(', ')}) : un nombre se dessine en code.`,
          ];
    })
    .map((raison) => ({ ecran: null, raison }));
}

export function controlerEssayerComprendreRefaire(
  cours: Cours,
): readonly Manquement[] {
  const notions = notionsDe(cours);
  return [
    ...(notions.length >= 1 && notions.length <= NOTIONS_MAXIMUM
      ? notions.flatMap((notion) => controlerNotion(notion, cours))
      : [
          {
            ecran: null,
            raison: `un cours porte une à trois notions : celui-ci en porte ${notions.length}.`,
          },
        ]),
    ...controlerDistracteurs(cours),
    ...controlerImages(cours),
  ];
}
