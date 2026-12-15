import { Column, Entity, ForeignKey, Index } from 'typeorm';
import { ColonnesEphemeres } from '../../../../common/infrastructure/typeorm/colonnes/ColonnesEphemeres';
import type { Canal, Source, TypeDEvenement } from '../../domain/evenements';
import { ProspectEntity } from './Prospect.entity';

@Entity({ name: 'prospect_events' })
@Index(['prospectId', 'le'])
export class EvenementDeProspectEntity extends ColonnesEphemeres {
  @ForeignKey(() => ProspectEntity, {
    name: 'FK_prospect_event_prospect',
    onDelete: 'CASCADE',
  })
  @Column({ name: 'prospect_id', type: 'uuid' })
  prospectId: string;

  @Column({ type: 'varchar', length: 20 })
  type: TypeDEvenement;

  @Column({ type: 'varchar', length: 10, nullable: true })
  source: Source | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  section: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  canal: Canal | null;

  @Column({ name: 'duree_s', type: 'integer', nullable: true })
  dureeS: number | null;

  @Column('text')
  ville: string;

  @Column('text')
  appareil: string;

  @Column({ type: 'timestamp with time zone' })
  le: Date;
}
