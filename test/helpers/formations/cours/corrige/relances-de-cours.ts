import {
  phraseEtudiante,
  type ConfusionId,
} from '../../../../../src/modules/formations/domain/cours/banque/confusions';
import type { ContenuDeCours } from '../../../../../src/modules/formations/domain/cours/stockage/CoursStocke';

interface PiegeEcrit {
  readonly libelle?: string;
  readonly valeur?: number;
  readonly confusion: ConfusionId | null;
  readonly indice?: string;
}

function relancesDe(
  contenu: ContenuDeCours,
): ReadonlyMap<string, ReadonlyMap<string, string>> {
  const relances = new Map<string, ReadonlyMap<string, string>>();
  JSON.parse(
    JSON.stringify(contenu.ecrans),
    (
      _cle,
      noeud: {
        readonly id?: string;
        readonly options?: readonly PiegeEcrit[];
        readonly pieges?: readonly PiegeEcrit[];
      } | null,
    ) => {
      const pieges = noeud?.options ?? noeud?.pieges;
      if (noeud?.id !== undefined && pieges !== undefined) {
        relances.set(
          noeud.id,
          new Map<string, string>(
            pieges.map(({ libelle, valeur, confusion, indice }) => [
              libelle ?? String(valeur),
              indice ??
                (confusion === null ? null : phraseEtudiante(confusion)) ??
                '',
            ]),
          ),
        );
      }
      return noeud;
    },
  );
  return relances;
}

export function attendreLesRelances(
  contenu: ContenuDeCours,
  attendues: readonly (readonly [string, string, string])[],
): void {
  const relances = relancesDe(contenu);

  attendues.forEach(([id, reponse, relance]) =>
    expect([id, reponse, relances.get(id)?.get(reponse)]).toEqual([
      id,
      reponse,
      expect.stringContaining(relance),
    ]),
  );
}
