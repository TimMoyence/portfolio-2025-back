import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import { ecranDuContenu } from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { verifierStructure } from '../../../../domain/cours/structure/StructureCours';
import { COURS_B2_08 } from './b2-08.cours';

const COURS = buildCoursDuContenu(COURS_B2_08);

const budgetDe = (contenu: ContenuDeCours): string[] =>
  verifierStructure(buildCoursDuContenu(contenu))
    .filter(({ regle }) => regle === 'gabarit-budget')
    .map(({ raison }) => raison);

const demande = (p: number): number => 900 * Math.exp(-0.04 * p);
const coutMarginal = (q: number): number => 3 * q ** 2 - 12 * q + 20;
const coutMoyen = (q: number): number =>
  (q ** 3 - 6 * q ** 2 + 20 * q + 100) / q;
const abonnes = (t: number): number => 3000 / (1 + 29 * Math.exp(-0.5 * t));
const formel = (x: number): number => (x ** 2 + 1) * Math.exp(-x);
const machine = (t: number): number => 500 + 8000 * Math.exp(-0.2 * t);

const pente = (f: (x: number) => number, x: number): number =>
  (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;

const auDixiemePres = (
  franchi: (valeur: number) => boolean,
  depart: number,
): number => {
  let rang = depart * 10;
  while (!franchi((rang + 1) / 10)) {
    rang += 1;
  }
  return rang / 10;
};

const quatriemeMilieu = (trop: (t: number) => boolean): number => {
  let [gauche, droite] = [0, 20];
  for (let coupe = 1; coupe <= 3; coupe += 1) {
    const milieu = (gauche + droite) / 2;
    [gauche, droite] = trop(milieu) ? [milieu, droite] : [gauche, milieu];
  }
  return (gauche + droite) / 2;
};

const texteDe = (screenId: string): string =>
  JSON.stringify(ecranDuContenu(COURS_B2_08, screenId));

const leconDe = (confusion: string): string =>
  texteDe(
    String(
      new Map(Object.entries(COURS_B2_08.remediations ?? {})).get(confusion),
    ),
  );

const moisDeLaPlusForteCroissance = (): number => {
  const mois = Array.from({ length: 2001 }, (_, rang) => rang / 100);
  return mois.reduce(
    (meilleur, t) =>
      pente(abonnes, t) > pente(abonnes, meilleur) ? t : meilleur,
    0,
  );
};

describe('B208-1 · le cours se recalcule', () => {
  it('tient en 28 écrans et 135 minutes, et passe tous les contrôles de publication', () => {
    expect(COURS.gabarit).toBe('v4');
    expect(COURS.ecrans.length).toBeLessThanOrEqual(28);
    expect(COURS.dureeMinutes).toBeLessThanOrEqual(135);
    expect(verifierStructure(COURS)).toEqual([]);
  });

  it('refuse 29 écrans, ou 136 minutes', () => {
    const [premier, ...suite] = COURS_B2_08.ecrans;
    const ajoutes = Array.from(
      { length: 29 - COURS_B2_08.ecrans.length },
      (_, rang) => ({
        ...ecranDuContenu(COURS_B2_08, 'B2-08-A4-02-GRAPHE-DROITE-K'),
        screenId: `B2-08-A1-9${rang}-GRAPHE`,
      }),
    );

    expect(
      budgetDe({ ...COURS_B2_08, ecrans: [premier, ...ajoutes, ...suite] }),
    ).toEqual(['le gabarit v4 tient une séance : 29 écrans pour 28 au plus.']);
    expect(budgetDe({ ...COURS_B2_08, dureeMinutes: 136 })).toEqual([
      'le gabarit v4 tient une séance : 136 min de travail pour 135 au plus, pause non comprise.',
    ]);
  });

  it('recalcule chaque solution et chaque piège depuis les seuls énoncés', () => {
    const f = (x: number): number => (3 * x - 2) * Math.exp(0.5 * x);
    const g = (x: number): number => (2 * x + 1) / (x + 3);
    const h = (x: number): number => Math.log(x ** 2 + 5);
    const valeurDuStock = auDixiemePres((t) => machine(t) < 2000, 0);
    const moisDesAbonnes = auDixiemePres((t) => abonnes(t) > 2500, 0);

    fiche.attendreLesNumeriques(COURS, {
      'b2-08-a2-produit-valeur': [pente(f, 2), 1.5 * Math.exp(1), f(2)],
      'b2-08-a2-quotient-valeur': [pente(g, 1), -pente(g, 1), 5 / 4, g(1)],
      'b2-08-a2-ln-valeur': [pente(h, 3), 1 / 14, h(3)],
      'b2-08-a2-formel-en-0': [pente(formel, 0), formel(0)],
      'b2-08-a2-calcul-formel-valeur': [pente(formel, 2), formel(2)],
      'b2-08-a3-cout-marginal': [coutMarginal(3), coutMoyen(3)],
      'b2-08-a3-cout-moyen-minimal': [coutMoyen(5), 5, coutMarginal(2)],
      'b2-08-a3-prix-equilibre': [Math.log(9) / 0.09, Math.log(9) / 0.01],
      'b2-08-a3-recette-maximale': [25 * demande(25), 25, demande(25)],
      'b2-08-a4-dichotomie': [
        quatriemeMilieu((t) => abonnes(t) < 2500),
        (5 + 7.5) / 2,
      ],
      'b2-08-a4-croissance': [moisDeLaPlusForteCroissance(), 29 / 0.5],
      'b2-08-a4-valeur-approchee': [moisDesAbonnes, moisDesAbonnes + 0.1],
      'b2-08-a4-machine': [valeurDuStock, valeurDuStock + 0.1],
    });
  });

  it('annonce le vrai coût d’une voile de plus au niveau 3', () => {
    const coutTotal = (q: number): number => coutMoyen(q) * q;
    const uneVoileDePlus = (coutTotal(3.1) - coutTotal(3)) * 100;

    expect(uneVoileDePlus).toBeCloseTo(113.1, 1);
    expect(Math.abs(coutMarginal(3) * 10 - uneVoileDePlus)).toBeLessThan(5);
    expect(texteDe('B2-08-A3-05-EXERCICE')).toContain(
      'une voile de plus coûte environ 110 €',
    );
  });

  it('enseigne « par défaut » et « par excès » avant de les demander', () => {
    expect(texteDe('B2-08-A4-03-COURS')).toMatch(/par défaut.*par excès/u);
  });

  it('renvoie chaque erreur à une leçon qui l’explique', () => {
    expect(leconDe('u-prime-oublie')).toContain('(ln u)′');
    expect(leconDe('u-prime-oublie')).toContain('(e^u)′');
    expect(leconDe('produit-derive-terme-a-terme')).toContain('(uv)′');
    expect(leconDe('produit-derive-terme-a-terme')).toContain('(u/v)′');
    expect(leconDe('signe-de-k-ignore')).toMatch(/tableur.*regroupe/u);
  });

  it('dit continue toute fonction sans formule dont on compte les solutions', () => {
    const enonces = ['B2-08-A4-01-QUESTION', 'B2-08-A5-01-RAPPEL']
      .flatMap((id) => texteDe(id).match(/"enonce":"[^"]*"/gu) ?? [])
      .filter((enonce) => enonce.includes('Combien de solutions'));

    expect(enonces).toHaveLength(2);
    expect(enonces.filter((e) => !e.includes('continue'))).toEqual([]);
  });

  it('fait balayer au tableur un seuil que rien n’a encore donné', () => {
    expect(abonnes(12)).toBeLessThan(2800);
    expect(abonnes(12.1)).toBeGreaterThan(2800);
    expect(texteDe('B2-08-A4-06-TABLEUR')).toContain('entre 12 et 12,1');
    expect(texteDe('B2-08-A4-06-TABLEUR')).not.toContain('2 500');
  });

  it('dit vrai sur les abonnés : l’arrivée accélère jusqu’à 6,7 mois environ, puis ralentit', () => {
    const texte = JSON.stringify(COURS_B2_08);

    expect(moisDeLaPlusForteCroissance()).toBeCloseTo(6.7, 1);
    expect(abonnes(moisDeLaPlusForteCroissance())).toBeCloseTo(1500, -1);
    expect(texte).not.toMatch(/arrivent vite, puis/u);
    expect(feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A1-02-DOSSIER')).toContain(
      'de plus en plus vite, puis de moins en moins vite',
    );
  });

  it('cherche le coût moyen minimal sur une autre fonction que l’exemple, sans l’avoir donné avant', () => {
    const exemple = feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A3-04-EXEMPLE');
    const avant = COURS_B2_08.ecrans
      .filter(({ screenId }) => /-A3-0[123]-/u.test(screenId))
      .map((ecran) => JSON.stringify(ecran))
      .join(' ');

    expect(exemple).toContain('q³/12 − 1,5q² + 20q + 72');
    expect(
      feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A3-05-EXERCICE'),
    ).toContain('q³ − 6q² + 20q + 100');
    expect(avant).toContain('coût moyen');
    expect(avant).not.toMatch(/q = 12\b|20 €|q³\/12|x\^3\/12/u);
  });
});
