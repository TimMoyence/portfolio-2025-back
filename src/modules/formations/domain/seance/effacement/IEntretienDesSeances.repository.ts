export interface SeanceOubliee {
  readonly id: string;
  readonly teacherId: string;
}

export interface IEntretienDesSeancesRepository {
  listerLesOubliees(maintenant: Date): Promise<readonly SeanceOubliee[]>;
  listerLesSynthesesDues(maintenant: Date): Promise<readonly string[]>;
  reserverLaSynthese(
    sessionId: string,
    maintenant: Date,
    expiration: Date,
  ): Promise<boolean>;
  noterLaRemise(sessionId: string): Promise<void>;
  noterLEchec(
    sessionId: string,
    reservation: Date,
    prochainEssai: Date,
  ): Promise<void>;
  effacerLesRemises(closesAvant: Date): Promise<number>;
}
