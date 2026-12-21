import { sansDiacritiques } from '../../../../common/domain/texte/nettoyage/sans-diacritiques';
import { passagesEntreGuillemets } from './phrases';
import {
  estUnSigneDeMot,
  graphemesDe,
  GUILLEMET,
  INVISIBLES,
  type Zone,
} from './citation/texte-compare';

export interface Mot {
  readonly valeur: string;
  readonly zone: Zone;
}

export interface Coupures {
  readonly auxLignes: boolean;
  readonly auxGuillemets: boolean;
}

type Role = 'mot' | 'muet' | 'blanc' | 'coupure';

const LETTRES_ESPACEES = 4;
const PONCTUATION_FORTE = /[.,;:!?…()[\]{}<>|—–•]/u;
const FIN_DE_LIGNE = /[\n\r\u2028\u2029]/u;

export const zoneDe = (mots: readonly Mot[]): Zone => ({
  debut: mots[0].zone.debut,
  fin: mots[mots.length - 1].zone.fin,
});

const couper = (coupe: boolean): Role => (coupe ? 'coupure' : 'blanc');

function roleDe(signe: string, precedent: Role, coupures: Coupures): Role {
  if (signe === '') return 'muet';
  if (estUnSigneDeMot(signe)) return 'mot';
  if (FIN_DE_LIGNE.test(signe)) return couper(coupures.auxLignes);
  if (GUILLEMET.test(signe)) return couper(coupures.auxGuillemets);
  if (signe === '-') return couper(precedent !== 'mot');
  return couper(PONCTUATION_FORTE.test(signe));
}

function recollerLesLettres(mots: readonly Mot[]): Mot[] {
  const recolles: Mot[] = [];
  let lettres: Mot[] = [];
  const vider = (): void => {
    if (lettres.length >= LETTRES_ESPACEES) {
      recolles.push({
        valeur: lettres.map(({ valeur }) => valeur).join(''),
        zone: zoneDe(lettres),
      });
    } else {
      recolles.push(...lettres);
    }
    lettres = [];
  };
  for (const mot of mots) {
    if (mot.valeur.length === 1) {
      lettres.push(mot);
    } else {
      vider();
      recolles.push(mot);
    }
  }
  vider();
  return recolles;
}

export function propositionsDe(texte: string, coupures: Coupures): Mot[][] {
  const propositions: Mot[][] = [[]];
  const bords = new Set(
    passagesEntreGuillemets(texte).flatMap(({ debut, fin }) => [
      debut,
      fin - 1,
    ]),
  );
  let role: Role = 'coupure';
  for (const { signe, zone } of graphemesDe(texte)) {
    const visible = signe.replace(INVISIBLES, '');
    const suivant: Role = bords.has(zone.debut)
      ? couper(coupures.auxGuillemets)
      : roleDe(visible, role, coupures);
    if (suivant === 'muet') continue;
    const mots = propositions[propositions.length - 1];
    if (suivant === 'coupure') {
      propositions.push([]);
    } else if (suivant === 'mot') {
      const valeur = sansDiacritiques(visible.normalize('NFKC')).toLowerCase();
      const dernier = role === 'mot' ? mots.pop() : undefined;
      mots.push({
        valeur: `${dernier?.valeur ?? ''}${valeur}`,
        zone: { debut: dernier?.zone.debut ?? zone.debut, fin: zone.fin },
      });
    }
    role = suivant;
  }
  return propositions.map(recollerLesLettres).filter((mots) => mots.length > 0);
}
