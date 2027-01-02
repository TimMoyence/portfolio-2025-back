import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'vues_par_jour' })
export class VuesDUnePageEntity {
  @PrimaryColumn({ type: 'date' })
  jour: string;

  @PrimaryColumn({ type: 'text' })
  page: string;

  @PrimaryColumn({ type: 'varchar', length: 253 })
  origine: string;

  @Column({ type: 'integer' })
  nombre: number;
}
