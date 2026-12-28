import { z } from 'zod';
import { empreinteSha256 } from '../../../../../common/domain/crypto/empreintes';
import { enSlug } from '../../../../../common/domain/texte/nettoyage/en-slug';
import type { NumeriqueStockee, VoteStockee } from '../../contrats/cours';
import type { ConfusionId } from '../banque/confusions';
import {
  questionNumerique,
  questionVote,
  type QuestionNumerique,
  type QuestionVote,
} from '../structure/Cours';
import {
  auMoinsUn,
  concept,
  confusion,
  identifiantDeQuestion,
  signalerDoublons,
  signaleurDe,
  texte,
  tolerance,
} from './SchemasCommuns';
import { sansTypographie } from '../../../../../common/domain/texte/formats/typographie-de-la-prose';

const LONGUEUR_MAX_DU_SLUG = 40;
const LONGUEUR_DE_L_EMPREINTE = 8;
const SYMBOLES_NOMMES: readonly (readonly [RegExp, string])[] = [
  [/\+/g, ' plus '],
  [/−/g, ' moins '],
  [/%/g, ' pct '],
  [/€/g, ' eur '],
];

export function slugOption(libelle: string): string {
  const brut = sansTypographie(libelle);
  const lisible = SYMBOLES_NOMMES.reduce(
    (courant, [symbole, mot]) => courant.replace(symbole, mot),
    brut,
  );
  const tronque = enSlug(lisible, LONGUEUR_MAX_DU_SLUG);
  const empreinte = empreinteSha256(brut.normalize('NFC')).slice(
    0,
    LONGUEUR_DE_L_EMPREINTE,
  );
  return `${tronque}-${empreinte}`;
}

const LONGUEUR_MAX_D_UN_INDICE = 110;

const indice = texte
  .max(
    LONGUEUR_MAX_D_UN_INDICE,
    `un indice tient en ${LONGUEUR_MAX_D_UN_INDICE} signes`,
  )
  .optional();

const MOTS_ET_NOMBRES = /[\p{L}\p{N}%€+−-]+(?:[.,][\p{L}\p{N}%€+−-]+)*/gu;

function signalerIndicesBavards(
  pieges: readonly { readonly indice?: string }[],
  bonneReponse: string,
  chemin: string,
  signaler: ReturnType<typeof signaleurDe>,
): void {
  const reponse = motsDe(bonneReponse);
  for (const [rang, piege] of pieges.entries()) {
    if (piege.indice !== undefined && motsDe(piege.indice).includes(reponse)) {
      signaler([chemin, rang, 'indice'], 'l’indice contient la bonne réponse');
    }
  }
}

function motsDe(texteLu: string): string {
  const mots = sansTypographie(texteLu).toLowerCase().match(MOTS_ET_NOMBRES);
  return ` ${(mots ?? []).join(' ')} `;
}

const optionStockee = z
  .object({
    id: texte,
    libelle: texte,
    confusion: confusion.nullable(),
    indice,
  })
  .strict();

export const voteStocke = z
  .object({
    type: z.literal('vote'),
    id: identifiantDeQuestion,
    concept,
    noteCompte: z.boolean(),
    enonce: texte,
    options: z.tuple([optionStockee, optionStockee], optionStockee),
    segments: z.array(texte),
  })
  .strict()
  .superRefine((vote, contexte) => {
    const signaler = signaleurDe(contexte);
    const bonnes = vote.options.filter((option) => option.confusion === null);
    if (bonnes.length !== 1) {
      signaler(
        ['options'],
        `une seule bonne option est attendue, ${bonnes.length} lue(s)`,
      );
    }
    signalerDoublons(
      vote.options.map((option) => option.id),
      ['options'],
      signaler,
    );
    signalerDoublons(
      vote.options.map((option) => option.libelle),
      ['options'],
      signaler,
    );
    for (const bonne of bonnes) {
      signalerIndicesBavards(vote.options, bonne.libelle, 'options', signaler);
    }
  });

const piegeNumerique = z
  .object({ valeur: z.number(), confusion, indice })
  .strict();

export const numeriqueStockee = z
  .object({
    type: z.literal('numeric'),
    id: identifiantDeQuestion,
    concept,
    noteCompte: z.boolean(),
    enonce: texte,
    unite: texte.nullable(),
    solution: z.number(),
    tolerance,
    formePubliee: texte,
    pieges: auMoinsUn(piegeNumerique),
  })
  .strict()
  .superRefine((question, contexte) => {
    signalerIndicesBavards(
      question.pieges,
      question.formePubliee,
      'pieges',
      signaleurDe(contexte),
    );
  });

interface OptionPiege {
  readonly id: string;
  readonly libelle: string;
  readonly confusion: ConfusionId;
  readonly indice?: string;
}

function estPiege(
  option: VoteStockee['options'][number],
): option is OptionPiege {
  return option.confusion !== null;
}

function definitionFixe(stockee: VoteStockee | NumeriqueStockee) {
  return {
    id: stockee.id,
    concept: stockee.concept,
    noteCompte: stockee.noteCompte,
    donnees: () => undefined,
    enonce: () => stockee.enonce,
  };
}

export function questionDeVote(stockee: VoteStockee): QuestionVote {
  const bonne = stockee.options.find((option) => option.confusion === null);
  const pieges = stockee.options.filter(estPiege);
  const [premier, ...suite] = pieges;
  if (bonne === undefined || pieges.length === 0) {
    throw new RangeError(
      `Vote ${stockee.id} sans bonne option ou sans piège : il n'a pas été validé à la lecture`,
    );
  }
  const versPiege = (piege: OptionPiege) => ({
    confusion: piege.confusion,
    libelle: () => piege.libelle,
    optionId: () => piege.id,
    indice: piege.indice,
  });
  return {
    ...questionVote({
      ...definitionFixe(stockee),
      bonne: () => bonne.id,
      bonneLibelle: () => bonne.libelle,
      pieges: [versPiege(premier), ...suite.map(versPiege)],
    }),
    segments: stockee.segments,
  };
}

export function questionDeNumerique(
  stockee: NumeriqueStockee,
): QuestionNumerique {
  const [premier, ...suite] = stockee.pieges;
  const versPiege = (piege: NumeriqueStockee['pieges'][number]) => ({
    confusion: piege.confusion,
    valeur: () => piege.valeur,
    indice: piege.indice,
  });
  return {
    ...questionNumerique({
      ...definitionFixe(stockee),
      unite: stockee.unite,
      solution: () => stockee.solution,
      tolerance: stockee.tolerance,
      pieges: [versPiege(premier), ...suite.map(versPiege)],
    }),
    formePubliee: stockee.formePubliee,
  };
}
