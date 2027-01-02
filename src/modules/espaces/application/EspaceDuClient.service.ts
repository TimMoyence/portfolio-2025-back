import { Inject, Injectable, Logger } from '@nestjs/common';
import { enArrierePlan } from '../../../common/application/en-arriere-plan';
import { TokenHash } from '../../../common/domain/crypto/TokenHash';
import { jourAParis } from '../../../common/domain/dates/jour-a-paris';
import { LienInvalideError } from '../../../common/domain/errors/auth/LienInvalideError';
import { ResourceConflictError } from '../../../common/domain/errors/ResourceConflictError';
import { ResourceNotFoundError } from '../../../common/domain/errors/ResourceNotFoundError';
import { type Carnet, carnetDe } from '../domain/carnet';
import type { Espace } from '../domain/espace';
import {
  ESPACES_REPOSITORY,
  type IEspacesRepository,
  type INotificateurDesEspaces,
  NOTIFICATEUR_DES_ESPACES,
} from '../domain/ports';

@Injectable()
export class EspaceDuClient {
  private readonly logger = new Logger(EspaceDuClient.name);

  constructor(
    @Inject(ESPACES_REPOSITORY) private readonly depot: IEspacesRepository,
    @Inject(NOTIFICATEUR_DES_ESPACES)
    private readonly notificateur: INotificateurDesEspaces,
  ) {}

  async lire(jeton: string): Promise<Carnet> {
    const espace = await this.espaceDuLien(jeton);
    return carnetDe(espace, await this.depot.entreesDe(espace.id));
  }

  async valider(jeton: string, entreeId: string): Promise<Carnet> {
    const espace = await this.espaceDuLien(jeton);
    const entree = (await this.depot.entreesDe(espace.id)).find(
      ({ id }) => id === entreeId,
    );
    if (entree?.contenu.type !== 'decision') {
      throw new ResourceNotFoundError('Décision introuvable.');
    }
    if (entree.valideeLe !== null) return this.lire(jeton);
    if (espace.echeance !== null) {
      throw new ResourceConflictError('Ce projet est clos.');
    }

    const premiere = await this.depot.validerSiOuvert(
      espace.id,
      entreeId,
      jourAParis(new Date()),
    );
    if (!premiere) return this.valider(jeton, entreeId);

    enArrierePlan(
      this.notificateur.signalerUneValidation({
        client: espace.client,
        question: entree.contenu.question,
      }),
      'Validation non signalée',
      this.logger,
    );
    return this.lire(jeton);
  }

  private async espaceDuLien(jeton: string): Promise<Espace> {
    const espace = await this.depot.parEmpreinte(
      TokenHash.fromRaw(jeton).value,
    );
    if (espace === null) throw new LienInvalideError();
    return espace;
  }
}
