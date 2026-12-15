import { isBlockedIpAddress } from '../../../common/infrastructure/reseau/adresses-non-publiques';
import type { ILocalisateur } from '../domain/ports';

interface ResultatDeVille {
  readonly city?: {
    readonly names?: { readonly fr?: string; readonly en?: string };
  };
}

export interface LecteurDeVilles {
  get(ip: string): ResultatDeVille | null;
}

const VILLE_INCONNUE = 'inconnue';

export class LocalisateurDbIp implements ILocalisateur {
  constructor(private readonly lecteur: LecteurDeVilles | null) {}

  villeDe(ip: string | null): string {
    if (ip === null || this.lecteur === null || isBlockedIpAddress(ip)) {
      return VILLE_INCONNUE;
    }
    const noms = this.lecteur.get(ip)?.city?.names;
    return noms?.fr ?? noms?.en ?? VILLE_INCONNUE;
  }
}
