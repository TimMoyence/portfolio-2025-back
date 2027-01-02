import { Cron, type CronOptions } from '@nestjs/schedule';
import { signaler } from './signalement';

export function TachePlanifiee(expression: string, options?: CronOptions) {
  return <T extends () => Promise<unknown>>(
    cible: object,
    nom: string,
    descripteur: TypedPropertyDescriptor<T>,
  ): void => {
    const tache = descripteur.value as T;
    descripteur.value = async function (this: unknown) {
      try {
        return await tache.call(this);
      } catch (erreur) {
        signaler(erreur, `tâche ${cible.constructor.name}.${nom}`);
        throw erreur;
      }
    } as T;
    Cron(expression, options)(cible, nom, descripteur);
  };
}
