import type { DataSource, FindOperator } from 'typeorm';
import { ColonnesDeRequete } from './ColonnesDeProvenance';
import { ColonnesDeTrace } from './ColonnesDeTrace';
import { ColonnesEphemeres } from './ColonnesEphemeres';
import { EffacementDesProvenancesService } from './EffacementDesProvenances.service';

class DemandeTemoin extends ColonnesDeRequete {}
class EvenementTemoin extends ColonnesEphemeres {}
class MessageTemoin extends ColonnesEphemeres {}
class ProspectTemoin extends ColonnesDeTrace {}

const metadonnee = (target: object, ...parents: object[]) => ({
  target,
  inheritanceTree: [target, ...parents],
});

function baseTemoin() {
  const supprimees: { entite: unknown; critere: unknown }[] = [];
  const miseAJour = {
    set: () => ({
      where: () => ({ execute: () => Promise.resolve({ affected: 0 }) }),
    }),
  };
  const suppression = (entite: unknown) => ({
    where: (critere: unknown) => {
      supprimees.push({ entite, critere });
      return { execute: () => Promise.resolve({ affected: 3 }) };
    },
  });
  const dataSource = {
    entityMetadatas: [
      metadonnee(DemandeTemoin, ColonnesDeRequete, ColonnesDeTrace),
      metadonnee(EvenementTemoin, ColonnesEphemeres, ColonnesDeTrace),
      metadonnee(MessageTemoin, ColonnesEphemeres, ColonnesDeTrace),
      metadonnee(ProspectTemoin, ColonnesDeTrace),
    ],
    createQueryBuilder: () => ({
      update: () => miseAJour,
      delete: () => ({ from: suppression }),
    }),
  } as unknown as DataSource;
  return { dataSource, supprimees };
}

describe('PRO-12 effacement des traces éphémères', () => {
  const effacees = async () => {
    const { dataSource, supprimees } = baseTemoin();
    await new EffacementDesProvenancesService(dataSource).effacer();
    return supprimees;
  };

  it('supprime les traces éphémères plus anciennes que la durée de conservation', async () => {
    const supprimees = await effacees();

    expect(supprimees.map(({ entite }) => entite)).toEqual([
      EvenementTemoin,
      MessageTemoin,
    ]);
    for (const { critere } of supprimees) {
      const { createdAt } = critere as { createdAt: FindOperator<unknown> };
      expect(createdAt.getSql?.('"created_at"')).toBe(
        '"created_at" < LOCALTIMESTAMP - make_interval(months => :ancienneteEnMois)',
      );
      expect(createdAt.objectLiteralParameters).toEqual({
        ancienneteEnMois: 6,
      });
    }
  });

  it('ne supprime jamais une entité qui n est pas éphémère', async () => {
    const entites = (await effacees()).map(({ entite }) => entite);

    expect(entites).not.toContain(ProspectTemoin);
    expect(entites).not.toContain(DemandeTemoin);
  });
});
