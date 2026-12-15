export function estRenseigne(valeur: unknown): valeur is string {
  return typeof valeur === 'string' && valeur.trim().length > 0;
}
