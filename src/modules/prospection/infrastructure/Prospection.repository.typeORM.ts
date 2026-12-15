import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { FindOptionsWhere, Repository } from 'typeorm';
import { ResourceConflictError } from '../../../common/domain/errors/ResourceConflictError';
import { PostgresErrorClassifier } from '../../../common/infrastructure/typeorm/PostgresErrorClassifier';
import type { Evenement, MessageDuProspect } from '../domain/evenements';
import type { IProspectionRepository } from '../domain/ports';
import type { FicheDePublication, Prospect } from '../domain/Prospect';
import { EvenementDeProspectEntity } from './entities/EvenementDeProspect.entity';
import { MessageDeProspectEntity } from './entities/MessageDeProspect.entity';
import { ProspectEntity } from './entities/Prospect.entity';

const prospectDe = ({
  id,
  siren,
  nom,
  slug,
  urlPage,
  code,
  envoyeA,
}: ProspectEntity): Prospect => ({
  id,
  siren,
  nom,
  slug,
  urlPage,
  code,
  envoyeA,
});

const evenementDe = ({
  prospectId,
  type,
  source,
  section,
  canal,
  dureeS,
  ville,
  appareil,
  le,
}: EvenementDeProspectEntity): Evenement => ({
  prospectId,
  type,
  source,
  section,
  canal,
  dureeS,
  ville,
  appareil,
  le,
});

@Injectable()
export class ProspectionRepositoryTypeORM
  extends PostgresErrorClassifier
  implements IProspectionRepository
{
  constructor(
    @InjectRepository(ProspectEntity)
    private readonly prospects: Repository<ProspectEntity>,
    @InjectRepository(EvenementDeProspectEntity)
    private readonly evenements: Repository<EvenementDeProspectEntity>,
    @InjectRepository(MessageDeProspectEntity)
    private readonly messages: Repository<MessageDeProspectEntity>,
  ) {
    super();
  }

  parCode(code: string): Promise<Prospect | null> {
    return this.unSeul({ code });
  }

  parSiren(siren: string): Promise<Prospect | null> {
    return this.unSeul({ siren });
  }

  parSlug(slug: string): Promise<Prospect | null> {
    return this.unSeul({ slug });
  }

  async codeLibre(code: string): Promise<boolean> {
    return !(await this.prospects.existsBy({ code }));
  }

  async creer(fiche: FicheDePublication, code: string): Promise<Prospect> {
    return prospectDe(
      await this.ecrire(() =>
        this.prospects.save(this.prospects.create({ ...fiche, code })),
      ),
    );
  }

  async mettreAJour({
    siren,
    nom,
    slug,
    urlPage,
  }: FicheDePublication): Promise<Prospect> {
    await this.ecrire(() =>
      this.prospects.update({ siren }, { nom, slug, urlPage }),
    );
    return prospectDe(await this.prospects.findOneByOrFail({ siren }));
  }

  private ecrire<T>(ecriture: () => Promise<T>): Promise<T> {
    return this.sansDoublon(
      ecriture,
      () =>
        new ResourceConflictError(
          'Publication concurrente : relancez la publication',
        ),
    );
  }

  async marquerEnvoye(siren: string, instant: Date): Promise<Date> {
    const resultat = await this.prospects
      .createQueryBuilder()
      .update()
      .set({ envoyeA: () => 'COALESCE("envoye_a", :instant)' })
      .setParameter('instant', instant)
      .where({ siren })
      .returning('envoye_a')
      .execute();
    return (resultat.raw as { envoye_a: Date }[])[0].envoye_a;
  }

  async tous(): Promise<Prospect[]> {
    return (await this.prospects.find({ order: { createdAt: 'ASC' } })).map(
      prospectDe,
    );
  }

  async ajouterEvenement(evenement: Evenement): Promise<void> {
    await this.evenements.insert({ ...evenement });
  }

  async evenementsDe(prospectId: string): Promise<Evenement[]> {
    return (
      await this.evenements.find({
        where: { prospectId },
        order: { le: 'ASC' },
      })
    ).map(evenementDe);
  }

  async ajouterMessage(message: MessageDuProspect): Promise<void> {
    await this.messages.insert({ ...message });
  }

  private async unSeul(
    critere: FindOptionsWhere<ProspectEntity>,
  ): Promise<Prospect | null> {
    const trouve = await this.prospects.findOneBy(critere);
    return trouve === null ? null : prospectDe(trouve);
  }
}
