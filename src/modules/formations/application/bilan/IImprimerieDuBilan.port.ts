import type { BilanEtudiant } from './bilan-etudiant';

export interface IImprimerieDuBilan {
  imprimerLeBilan(bilan: BilanEtudiant): Promise<Buffer>;
}
