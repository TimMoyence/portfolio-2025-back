import { Inject, Injectable } from '@nestjs/common';
import { emettreJeton } from '../../../common/domain/crypto/TokenHash';
import {
  decalerLeJour,
  jourAParis,
} from '../../../common/domain/dates/jour-a-paris';
import { ResourceConflictError } from '../../../common/domain/errors/ResourceConflictError';
import { ResourceNotFoundError } from '../../../common/domain/errors/ResourceNotFoundError';
import { pageDuSite } from '../../../config/urls-publiques';
import type { Contenu, Espace, FicheDEspace } from '../domain/espace';
import { ESPACES_REPOSITORY, type IEspacesRepository } from '../domain/ports';
import { jourPrevu, verifierLeLienDeMaquette } from '../domain/saisies';
import { type CarnetServi, servirLeCarnet } from './carnet-servi';

const MOIS_DE_LECTURE_APRES_CLOTURE = 12;

export interface EspaceSuivi extends CarnetServi {
  readonly id: string;
  readonly echeance: string | null;
}

const lienSecret = (jeton: string): string =>
  `${pageDuSite('fr', 'espace')}#${jeton}`;

const espaceClos = (geste: string): ResourceConflictError =>
  new ResourceConflictError(`Cet espace est clos. Rouvrez-le pour ${geste}.`);

@Injectable()
export class AdministrationDesEspaces {
  constructor(
    @Inject(ESPACES_REPOSITORY) private readonly depot: IEspacesRepository,
  ) {}

  async ouvrir({
    client,
    miseEnLigneLe,
  }: FicheDEspace): Promise<{ id: string; lien: string }> {
    const { brut, empreinte } = emettreJeton();
    const { id } = await this.depot.creer(
      { client, miseEnLigneLe: jourPrevu(miseEnLigneLe) },
      empreinte,
    );
    return { id, lien: lienSecret(brut) };
  }

  async tous(): Promise<EspaceSuivi[]> {
    return Promise.all(
      (await this.depot.tous()).map((espace) => this.suivi(espace)),
    );
  }

  async nouveauLien(id: string): Promise<string> {
    await this.espace(id);
    const { brut, empreinte } = emettreJeton();
    await this.depot.changerLEmpreinte(id, empreinte);
    return lienSecret(brut);
  }

  async changerLaDate(id: string, jour: string | null): Promise<EspaceSuivi> {
    await this.espace(id);
    if (!(await this.depot.changerLaDateSiOuvert(id, jourPrevu(jour)))) {
      throw espaceClos('changer la date');
    }
    return this.relire(id);
  }

  async ajouter(id: string, contenu: Contenu): Promise<EspaceSuivi> {
    if (contenu.type === 'maquette') verifierLeLienDeMaquette(contenu.lien);
    await this.espace(id);
    const jour = jourAParis(new Date());
    if (!(await this.depot.ajouterSiOuvert(id, contenu, jour))) {
      throw espaceClos('ajouter une entrée');
    }
    return this.relire(id);
  }

  async retirer(id: string, entreeId: string): Promise<EspaceSuivi> {
    if (!(await this.depot.retirerSiNonValidee(id, entreeId))) {
      const entrees = await this.depot.entreesDe(id);
      throw entrees.some((entree) => entree.id === entreeId)
        ? new ResourceConflictError('Cette décision est validée.')
        : new ResourceNotFoundError('Entrée introuvable.');
    }
    return this.relire(id);
  }

  async clore(id: string): Promise<EspaceSuivi> {
    await this.depot.cloreSiOuvert(
      id,
      decalerLeJour(jourAParis(new Date()), {
        mois: MOIS_DE_LECTURE_APRES_CLOTURE,
      }),
    );
    return this.relire(id);
  }

  async rouvrir(id: string): Promise<EspaceSuivi> {
    await this.depot.rouvrir(id);
    return this.relire(id);
  }

  private async espace(id: string): Promise<Espace> {
    const espace = await this.depot.parId(id);
    if (espace === null) throw new ResourceNotFoundError('Espace introuvable.');
    return espace;
  }

  private async relire(id: string): Promise<EspaceSuivi> {
    return this.suivi(await this.espace(id));
  }

  private async suivi(espace: Espace): Promise<EspaceSuivi> {
    return {
      ...(await servirLeCarnet(espace, this.depot)),
      id: espace.id,
      echeance: espace.echeance,
    };
  }
}
