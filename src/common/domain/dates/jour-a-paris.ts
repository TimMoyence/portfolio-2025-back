const JOUR_A_PARIS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const HEURE_MS = 3_600_000;

export function jourAParis(instant: Date): string {
  return JOUR_A_PARIS.format(instant);
}

export function debutDuJourAParis(jour: string): Date {
  const minuitUtc = Date.parse(`${jour}T00:00:00.000Z`);
  const enEte = new Date(minuitUtc - 2 * HEURE_MS);
  return jourAParis(enEte) === jour ? enEte : new Date(minuitUtc - HEURE_MS);
}

export function decalerLeJour(
  jour: string,
  decalage: { readonly jours?: number; readonly mois?: number },
): string {
  const [annee, mois, quantieme] = jour.split('-').map(Number);
  const date = new Date(Date.UTC(annee, mois - 1 + (decalage.mois ?? 0), 1));
  const dernierJour = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(quantieme, dernierJour) + (decalage.jours ?? 0));
  return date.toISOString().slice(0, 10);
}

export function estUnJour(valeur: string): boolean {
  return (
    /^\d{4}-\d\d-\d\d$/.test(valeur) && decalerLeJour(valeur, {}) === valeur
  );
}

export function jourEnFrancais(jour: string): string {
  return jour.split('-').reverse().join('/');
}
