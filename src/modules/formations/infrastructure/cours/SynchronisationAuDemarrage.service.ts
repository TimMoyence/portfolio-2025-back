import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import {
  type IssueDeSynchronisation,
  SynchroniserCoursUseCase,
} from '../../application/cours/SynchroniserCours.useCase';
import type { ContenuAPublier } from '../../domain/cours/stockage/CoursStocke';
import { CONTENUS_DES_COURS } from '../../domain/token';

@Injectable()
export class SynchronisationAuDemarrageService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SynchronisationAuDemarrageService.name);

  constructor(
    private readonly synchroniser: SynchroniserCoursUseCase,
    @Inject(CONTENUS_DES_COURS)
    private readonly contenus: readonly ContenuAPublier[],
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const publies = await this.journaliser(
      `Synchronisation des cours refusée, aucun cours publié (${this.contenus.map(({ slug }) => slug).join(', ')})`,
      () => this.synchroniser.execute(this.contenus),
    );
    if (publies) {
      await this.journaliser('Retrait des cours absents du dépôt échoué', () =>
        this.synchroniser.retirerLesAbsents(this.contenus),
      );
    }
  }

  private async journaliser(
    echec: string,
    etape: () => Promise<readonly IssueDeSynchronisation[]>,
  ): Promise<boolean> {
    try {
      this.dire(await etape());
      return true;
    } catch (erreur) {
      const cause =
        erreur instanceof Error ? erreur : new Error(String(erreur));
      this.logger.error(
        `${echec} : ${cause.message}`,
        cause.stack ?? cause.message,
      );
      return false;
    }
  }

  private dire(issues: readonly IssueDeSynchronisation[]): void {
    for (const issue of issues) {
      switch (issue.statut) {
        case 'publie':
          this.logger.log(
            `Cours ${issue.slug} publié en version ${String(issue.version)}`,
          );
          break;
        case 'a-jour':
          this.logger.log(`Cours ${issue.slug} déjà à jour`);
          break;
        case 'retire':
          this.logger.log(`Cours ${issue.slug} retiré, ses séances restent`);
          break;
        case 'echec':
          this.logger.error(
            `Cours ${issue.slug} non publié : ${issue.cause.message}`,
            issue.cause.stack ?? issue.cause.message,
          );
      }
    }
  }
}
