import {
  Column,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Contenu } from '../../domain/espace';
import { EspaceEntity } from './Espace.entity';

@Entity({ name: 'entrees_d_espace' })
export class EntreeDEspaceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'espace_id', type: 'uuid' })
  espaceId: string;

  @ManyToOne(() => EspaceEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'espace_id' })
  espace?: EspaceEntity;

  @Column({ type: 'int' })
  @Generated('increment')
  rang: number;

  @Column({ type: 'jsonb' })
  contenu: Contenu;

  @Column({ name: 'ajoutee_le', type: 'date' })
  ajouteeLe: string;

  @Column({ name: 'validee_le', type: 'date', nullable: true })
  valideeLe: string | null;
}
