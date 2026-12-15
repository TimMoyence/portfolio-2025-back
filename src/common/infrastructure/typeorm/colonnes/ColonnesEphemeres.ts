import { PrimaryGeneratedColumn } from 'typeorm';
import { ColonnesDeTrace } from './ColonnesDeTrace';

export abstract class ColonnesEphemeres extends ColonnesDeTrace {
  @PrimaryGeneratedColumn('uuid')
  id: string;
}
