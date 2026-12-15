const FENETRE_D_UNE_VISITE_MS = 30 * 60 * 1000;

export function ouvreUneVisite(precedent: Date | null, instant: Date): boolean {
  return (
    precedent === null ||
    instant.getTime() - precedent.getTime() >= FENETRE_D_UNE_VISITE_MS
  );
}

export function compterLesVisites(instants: readonly Date[]): number {
  return [...instants]
    .sort((a, b) => a.getTime() - b.getTime())
    .filter((instant, rang, tries) =>
      ouvreUneVisite(rang === 0 ? null : tries[rang - 1], instant),
    ).length;
}

export function estUnEssai(envoyeA: Date | null, instant: Date): boolean {
  return envoyeA === null || instant < envoyeA;
}
