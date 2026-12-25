import { writeFileSync } from 'node:fs';
import {
  CHEMIN_DES_HYPOTHESES_SERVIES,
  hypothesesLivrees,
  hypothesesServies,
} from '../../../../../test/helpers/formations/ateliers/hypotheses-servies';
import { QUESTIONS_SERVIES, questionsDe } from './hypotheses';

describe('PRG-1 · les questions comptées sont une liste fermée', () => {
  beforeAll(() => {
    if (process.env.ECRIRE_INSTANTANE === '1') {
      writeFileSync(
        CHEMIN_DES_HYPOTHESES_SERVIES,
        `${JSON.stringify(hypothesesServies(), null, 2)}\n`,
        'utf8',
      );
    }
  });

  it('livre au front la liste à jour', () => {
    expect(hypothesesLivrees()).toEqual(hypothesesServies());
  });

  it('donne les questions d’une formation, aucune à une autre', () => {
    expect(questionsDe('prompt-developpeurs')).toContain('fini-quand');
    expect(questionsDe('automatiser-avec-ia')).toEqual([]);
    expect(questionsDe('constructor')).toEqual([]);
  });

  it('ne répète aucune question dans le contrat', () => {
    expect(new Set(QUESTIONS_SERVIES).size).toBe(QUESTIONS_SERVIES.length);
  });
});
