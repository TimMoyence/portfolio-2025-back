import type { Writable } from 'node:stream';
import { setImmediate as rendreLaMain } from 'node:timers/promises';
import { stringStream, type CheerioAPI } from 'cheerio';

const CALCUL_MAX_MS = 2000;
const TRANCHE_MS = 20;
const TAILLE_D_UN_MORCEAU = 1024;
const PROFONDEUR_MAX = 512;
const NOEUDS_MAX = 400_000;

interface Analyseur {
  readonly openElements: { readonly stackTop: number };
  treeAdapter: {
    createElement(
      nom: string,
      espace: string,
      attributs: readonly unknown[],
    ): unknown;
    createCommentNode(texte: string): unknown;
  };
}

export class PageTropComplexeError extends Error {
  constructor() {
    super('Page trop complexe pour être lue.');
  }
}

function calculMs(): number {
  const { user, system } = process.cpuUsage();
  return (user + system) / 1000;
}

function bornerLArbre(analyseur: Analyseur): void {
  const { treeAdapter } = analyseur;
  let noeuds = 0;
  const compter = (nombre: number) => {
    noeuds += nombre;
    if (noeuds > NOEUDS_MAX) throw new PageTropComplexeError();
  };
  analyseur.treeAdapter = {
    ...treeAdapter,
    createElement: (nom, espace, attributs) => {
      compter(1 + attributs.length);
      return treeAdapter.createElement(nom, espace, attributs);
    },
    createCommentNode: (texte) => {
      compter(1);
      return treeAdapter.createCommentNode(texte);
    },
  };
}

export async function chargerHtml(
  html: string,
  signal?: AbortSignal,
): Promise<CheerioAPI> {
  let terminer: (erreur: Error | null | undefined, $: CheerioAPI) => void;
  const page = new Promise<CheerioAPI>((resoudre, rejeter) => {
    terminer = (erreur, $) => (erreur ? rejeter(erreur) : resoudre($));
  });
  const flux = stringStream({}, (erreur, $) =>
    terminer(erreur, $),
  ) as Writable & { readonly parser: Analyseur };
  bornerLArbre(flux.parser);
  let calcul = 0;
  let tranche = 0;
  for (let debut = 0; debut < html.length; debut += TAILLE_D_UN_MORCEAU) {
    const depart = calculMs();
    flux.write(html.slice(debut, debut + TAILLE_D_UN_MORCEAU));
    const duree = calculMs() - depart;
    calcul += duree;
    tranche += duree;
    if (
      calcul > CALCUL_MAX_MS ||
      flux.parser.openElements.stackTop > PROFONDEUR_MAX
    ) {
      throw new PageTropComplexeError();
    }
    if (tranche > TRANCHE_MS) {
      tranche = 0;
      await rendreLaMain();
      signal?.throwIfAborted();
    }
  }
  flux.end();
  return page;
}
