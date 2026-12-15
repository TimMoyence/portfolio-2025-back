const JOUR_A_PARIS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function jourAParis(instant: Date): string {
  return JOUR_A_PARIS.format(instant);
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

export function jourEnFrancais(jour: string): string {
  return jour.split('-').reverse().join('/');
}
