import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ColonnesDeTrace } from '../../../../common/infrastructure/typeorm/colonnes/ColonnesDeTrace';
import { LONGUEUR_DU_CODE } from '../../domain/code-court';

@Entity({ name: 'prospects' })
export class ProspectEntity extends ColonnesDeTrace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 9, unique: true })
  siren: string;

  @Column('text')
  nom: string;

  @Column({ type: 'text', unique: true })
  slug: string;

  @Column({ name: 'url_page', type: 'text' })
  urlPage: string;

  @Column({ type: 'varchar', length: LONGUEUR_DU_CODE, unique: true })
  code: string;

  @Column({
    name: 'envoye_a',
    type: 'timestamp with time zone',
    nullable: true,
  })
  envoyeA: Date | null;
}
