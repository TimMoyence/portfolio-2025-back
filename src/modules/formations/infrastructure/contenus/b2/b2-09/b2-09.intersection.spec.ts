import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import { ecranDuContenu } from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import { COURS_B2_09 } from './b2-09.cours';

const ECRAN = 'B2-09-A4-06-EXERCICE';

const intersectionDeLEnonce = (): number => {
  const [, tous, sacsSurMobile] =
    /Sur (\d+) clients : .*? sur mobile \(M\), dont (\d+) achètent un sac/u.exec(
      feuille.texteDeLEcran(COURS_B2_09, ECRAN),
    ) ?? [];
  return Number(sacsSurMobile) / Number(tous);
};

const piegesDeLaQuestion = (id: string): unknown => {
  const trouvees: unknown[] = [];
  const parcourir = (noeud: unknown): void => {
    if (typeof noeud !== 'object' || noeud === null) {
      return;
    }
    if ('id' in noeud && noeud.id === id && 'pieges' in noeud) {
      trouvees.push(noeud.pieges);
    }
    Object.values(noeud).forEach(parcourir);
  };
  parcourir(ecranDuContenu(COURS_B2_09, ECRAN));
  return trouvees[0];
};

describe('B2-09 — le piège de l’intersection vient de l’énoncé', () => {
  it('B209-06 · à l’exercice 4, confondre P_M(B) et P(M ∩ B) fait répondre l’intersection que donnent les effectifs de l’énoncé', () => {
    expect(intersectionDeLEnonce()).toBeCloseTo(0.12);
    expect(piegesDeLaQuestion('b2-09-a4-mobile')).toContainEqual({
      valeur: intersectionDeLEnonce(),
      confusion: 'intersection-pour-conditionnelle',
    });
  });
});
