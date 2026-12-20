import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';
import type { EtatDUnCritere } from '../../domain/Correction';

@Entity({ name: 'corrections_d_atelier' })
export class CorrectionDAtelierEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 60 })
  atelier: string;

  @Column({ type: 'varchar', length: 2 })
  langue: SupportedLocale;

  @Column({ type: 'date' })
  jour: string;

  @Column({ type: 'jsonb' })
  etats: Record<string, EtatDUnCritere>;
}
