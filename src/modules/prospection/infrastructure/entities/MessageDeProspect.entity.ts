import { Column, Entity, ForeignKey } from 'typeorm';
import { ColonnesEphemeres } from '../../../../common/infrastructure/typeorm/colonnes/ColonnesEphemeres';
import { ProspectEntity } from './Prospect.entity';

@Entity({ name: 'prospect_messages' })
export class MessageDeProspectEntity extends ColonnesEphemeres {
  @ForeignKey(() => ProspectEntity, {
    name: 'FK_prospect_message_prospect',
    onDelete: 'CASCADE',
  })
  @Column({ name: 'prospect_id', type: 'uuid' })
  prospectId: string;

  @Column('text')
  nom: string;

  @Column({ type: 'text', nullable: true })
  email: string | null;

  @Column({ type: 'text', nullable: true })
  telephone: string | null;

  @Column('text')
  message: string;

  @Column({ type: 'timestamp with time zone' })
  le: Date;
}
