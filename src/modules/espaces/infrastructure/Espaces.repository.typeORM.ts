import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type EntityManager,
  type FindOptionsWhere,
  IsNull,
  LessThan,
  Raw,
  type Repository,
} from 'typeorm';
import {
  aAffecte,
  lignesAffectees,
} from '../../../common/infrastructure/typeorm/depots/lignes-affectees';
import type { Contenu, Entree, Espace, FicheDEspace } from '../domain/espace';
import type { IEspacesRepository } from '../domain/ports';
import { EntreeDEspaceEntity } from './entities/EntreeDEspace.entity';
import { EspaceEntity } from './entities/Espace.entity';

const espaceDe = ({
  id,
  client,
  miseEnLigneLe,
  echeance,
  codeDeRecommandation,
}: EspaceEntity): Espace => ({
  id,
  client,
  miseEnLigneLe,
  echeance,
  codeDeRecommandation,
});

const entreeDe = ({
  id,
  ajouteeLe,
  valideeLe,
  contenu,
}: EntreeDEspaceEntity): Entree => ({ id, ajouteeLe, valideeLe, contenu });

const sansEmojiCoupe = (contenu: Contenu): Contenu =>
  JSON.parse(JSON.stringify(contenu), (_cle, valeur: unknown) =>
    typeof valeur === 'string' ? Buffer.from(valeur).toString() : valeur,
  ) as Contenu;

const estUneDecision = () =>
  Raw((colonne) => `${colonne}->>'type' = 'decision'`);

@Injectable()
export class EspacesRepositoryTypeORM implements IEspacesRepository {
  constructor(
    @InjectRepository(EspaceEntity)
    private readonly espaces: Repository<EspaceEntity>,
    @InjectRepository(EntreeDEspaceEntity)
    private readonly entrees: Repository<EntreeDEspaceEntity>,
  ) {}

  async creer(fiche: FicheDEspace, empreinte: string): Promise<Espace> {
    return espaceDe(
      await this.espaces.save(
        this.espaces.create({ ...fiche, empreinte, echeance: null }),
      ),
    );
  }

  async tous(): Promise<Espace[]> {
    return (await this.espaces.find({ order: { createdAt: 'DESC' } })).map(
      espaceDe,
    );
  }

  parId(id: string): Promise<Espace | null> {
    return this.unSeul({ id });
  }

  parEmpreinte(empreinte: string): Promise<Espace | null> {
    return this.unSeul({ empreinte });
  }

  parCodeDeRecommandation(code: string): Promise<Espace | null> {
    return this.unSeul({ codeDeRecommandation: code });
  }

  async entreesDe(espaceId: string): Promise<Entree[]> {
    return (
      await this.entrees.find({ where: { espaceId }, order: { rang: 'DESC' } })
    ).map(entreeDe);
  }

  async changerLEmpreinte(id: string, empreinte: string): Promise<void> {
    await this.espaces.update({ id }, { empreinte });
  }

  async changerLaDateSiOuvert(
    id: string,
    jour: string | null,
  ): Promise<boolean> {
    return aAffecte(
      await this.espaces.update(
        { id, echeance: IsNull() },
        { miseEnLigneLe: jour },
      ),
    );
  }

  ajouterSiOuvert(
    espaceId: string,
    contenu: Contenu,
    jour: string,
  ): Promise<boolean> {
    return this.siOuvert(espaceId, async (base) => {
      await base.insert(EntreeDEspaceEntity, {
        espaceId,
        contenu: sansEmojiCoupe(contenu),
        ajouteeLe: jour,
      });
      return true;
    });
  }

  async retirerSiNonValidee(
    espaceId: string,
    entreeId: string,
  ): Promise<boolean> {
    return aAffecte(
      await this.entrees.delete({
        id: entreeId,
        espaceId,
        valideeLe: IsNull(),
      }),
    );
  }

  validerSiOuvert(
    espaceId: string,
    entreeId: string,
    jour: string,
  ): Promise<boolean> {
    return this.siOuvert(espaceId, async (base) =>
      aAffecte(
        await base.update(
          EntreeDEspaceEntity,
          {
            id: entreeId,
            espaceId,
            valideeLe: IsNull(),
            contenu: estUneDecision(),
          },
          { valideeLe: jour },
        ),
      ),
    );
  }

  async cloreSiOuvert(id: string, echeance: string): Promise<void> {
    await this.espaces.update({ id, echeance: IsNull() }, { echeance });
  }

  async rouvrir(id: string): Promise<void> {
    await this.espaces.update({ id }, { echeance: null });
  }

  async effacerLesEchusAvant(jour: string): Promise<number> {
    return lignesAffectees(
      await this.espaces.delete({ echeance: LessThan(jour) }),
    );
  }

  private siOuvert(
    id: string,
    geste: (base: EntityManager) => Promise<boolean>,
  ): Promise<boolean> {
    return this.espaces.manager.transaction(async (base) => {
      const ouvert = await base.findOne(EspaceEntity, {
        where: { id, echeance: IsNull() },
        lock: { mode: 'pessimistic_write' },
      });
      return ouvert !== null && geste(base);
    });
  }

  private async unSeul(
    critere: FindOptionsWhere<EspaceEntity>,
  ): Promise<Espace | null> {
    const trouve = await this.espaces.findOneBy(critere);
    return trouve === null ? null : espaceDe(trouve);
  }
}
