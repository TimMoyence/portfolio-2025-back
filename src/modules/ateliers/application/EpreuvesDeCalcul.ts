import { randomBytes } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import {
  egalEnTempsConstant,
  empreinteSha256,
  hmacSha256,
} from '../../../common/domain/crypto/empreintes';
import { InsufficientPermissionsError } from '../../../common/domain/errors/auth/InsufficientPermissionsError';
import { ResourceNotFoundError } from '../../../common/domain/errors/ResourceNotFoundError';
import { ATELIERS } from '../domain/contenus';
import { DIFFICULTE_DE_L_EPREUVE } from '../domain/ports';

export interface EpreuveEmise {
  readonly jeton: string;
  readonly difficulte: number;
}

interface Charge {
  readonly atelier: string;
  readonly difficulte: number;
  readonly expire: number;
  readonly alea: string;
}

const DUREE_DE_VALIDITE_MS = 10 * 60_000;
const BITS_PAR_CHIFFRE = 4;

function bitsANulEnTete(empreinte: string): number {
  const rang = empreinte.search(/[^0]/);
  if (rang < 0) return empreinte.length * BITS_PAR_CHIFFRE;
  const premier = Number.parseInt(empreinte[rang], 16);
  return rang * BITS_PAR_CHIFFRE + Math.clz32(premier) - 28;
}

@Injectable()
export class EpreuvesDeCalcul {
  private readonly secret = randomBytes(32).toString('hex');
  private readonly utilisees = new Map<string, number>();

  constructor(
    @Inject(DIFFICULTE_DE_L_EPREUVE) private readonly difficulte: number,
  ) {}

  emettre(atelier: string): EpreuveEmise {
    if (!ATELIERS.has(atelier)) {
      throw new ResourceNotFoundError('Atelier introuvable');
    }
    const charge: Charge = {
      atelier,
      difficulte: this.difficulte,
      expire: Date.now() + DUREE_DE_VALIDITE_MS,
      alea: randomBytes(16).toString('base64url'),
    };
    const contenu = Buffer.from(JSON.stringify(charge)).toString('base64url');
    return {
      jeton: `${contenu}.${this.signer(contenu)}`,
      difficulte: this.difficulte,
    };
  }

  consommer(
    atelier: string,
    jeton: string | undefined,
    solution: number | undefined,
  ): void {
    const charge = this.chargeSignee(jeton);
    if (
      charge?.atelier !== atelier ||
      charge.expire < Date.now() ||
      this.utilisees.has(charge.alea) ||
      typeof solution !== 'number' ||
      bitsANulEnTete(empreinteSha256(`${jeton}:${solution}`)) <
        charge.difficulte
    ) {
      throw new InsufficientPermissionsError('Épreuve de calcul refusée');
    }
    this.oublierLesExpirees();
    this.utilisees.set(charge.alea, charge.expire);
  }

  private signer(contenu: string): string {
    return hmacSha256(this.secret, contenu).toString('base64url');
  }

  private chargeSignee(jeton: string | undefined): Charge | undefined {
    const parties = (jeton ?? '').split('.');
    if (parties.length !== 2) return undefined;
    const [contenu, signature] = parties;
    return egalEnTempsConstant(signature, this.signer(contenu))
      ? (JSON.parse(
          Buffer.from(contenu, 'base64url').toString('utf8'),
        ) as Charge)
      : undefined;
  }

  private oublierLesExpirees(): void {
    const maintenant = Date.now();
    for (const [alea, expire] of this.utilisees) {
      if (expire >= maintenant) break;
      this.utilisees.delete(alea);
    }
  }
}
