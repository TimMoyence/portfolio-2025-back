import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { EtatDeLaSynthese } from '../../../domain/contrats/contrat-de-l-api';
import type { Bareme } from '../../../domain/contrats/bareme';
import type { PilotageEcran } from '../../../domain/contrats/pilotage';
import type {
  FreeRange,
  PacingMode,
} from '../../../domain/seance/etat/PacingMode';
import type { SessionState } from '../../../domain/seance/etat/SessionState';

@Entity({ name: 'formation_sessions' })
@Check('chk_formation_session_course_version_positive', '"course_version" > 0')
@Check('chk_formation_session_capacite', '"capacite" BETWEEN 1 AND 60')
@Index('uq_formation_sessions_code_active', ['code'], {
  unique: true,
  where: `"etat" <> 'terminee'`,
})
@Index('idx_formation_sessions_teacher', ['teacherId'])
export class FormationSessionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'course_slug', type: 'varchar', length: 120 })
  courseSlug: string;

  @Column({ name: 'course_version', type: 'int', default: 1 })
  courseVersion: number;

  @Column({ name: 'teacher_id', type: 'uuid' })
  teacherId: string;

  @Column({ type: 'varchar', length: 4 })
  code: string;

  @Column({ type: 'varchar', length: 20, default: 'attente' })
  etat: SessionState;

  @Column({
    name: 'mode_rythme',
    type: 'varchar',
    length: 10,
    default: 'pilote',
  })
  modeRythme: PacingMode;

  @Column({ name: 'ecran_courant', type: 'int', default: 0 })
  ecranCourant: number;

  @Column({ name: 'intervalle_libre', type: 'jsonb', nullable: true })
  intervalleLibre: FreeRange | null;

  @Column({ name: 'pilotage_ecrans', type: 'jsonb', default: {} })
  pilotageEcrans: Readonly<Record<string, PilotageEcran>>;

  @Column({ type: 'int', default: 0 })
  revision: number;

  @Column({ type: 'smallint', default: 40 })
  capacite: number;

  @Column({ name: 'dernier_ecran_servi', type: 'boolean', default: false })
  dernierEcranServi: boolean;

  @Column({ name: 'a_clore_le', type: 'timestamptz', nullable: true })
  aCloreLe: Date | null;

  @Column({
    name: 'synthese_par_mail',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  syntheseParMail: EtatDeLaSynthese | null;

  @Column({ name: 'synthese_due_le', type: 'timestamptz', nullable: true })
  syntheseDueLe: Date | null;

  @Column({ type: 'jsonb' })
  bareme: Bareme;

  @CreateDateColumn({ name: 'ouverte_le', type: 'timestamptz' })
  ouverteLe: Date;

  @Column({ name: 'fermee_le', type: 'timestamptz', nullable: true })
  fermeeLe: Date | null;

  @Column({ name: 'maj_le', type: 'timestamptz', default: () => 'now()' })
  majLe: Date;
}
