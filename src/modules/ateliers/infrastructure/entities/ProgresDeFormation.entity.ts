import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'progres_de_formation' })
export class ProgresDeFormationEntity {
  @PrimaryColumn({ type: 'date' })
  jour: string;

  @PrimaryColumn({ type: 'varchar', length: 60 })
  formation: string;

  @PrimaryColumn({ type: 'varchar', length: 40 })
  question: string;

  @Column({ type: 'integer' })
  essais: number;

  @Column({ type: 'integer' })
  avant: number;

  @Column({ type: 'integer' })
  apres: number;
}
