import { Column, Entity, Generated, PrimaryGeneratedColumn } from 'typeorm';
import { ColonneDeCreation } from '../../../../common/infrastructure/typeorm/colonnes/ColonnesDeTrace';

@Entity({ name: 'espaces' })
export class EspaceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  client: string;

  @Column({ name: 'mise_en_ligne_le', type: 'date', nullable: true })
  miseEnLigneLe: string | null;

  @Column({ type: 'date', nullable: true })
  echeance: string | null;

  @Column({ type: 'varchar', length: 64, unique: true })
  empreinte: string;

  @Column({ name: 'code_de_recommandation', type: 'uuid', unique: true })
  @Generated('uuid')
  codeDeRecommandation: string;

  @ColonneDeCreation()
  createdAt: Date;
}
