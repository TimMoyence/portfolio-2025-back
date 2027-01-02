import { ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { EspacesEnMemoire } from '../../../../test/helpers/espaces/espaces-en-memoire';
import {
  BILAN,
  le,
  monterLesEspaces,
} from '../../../../test/helpers/espaces/montage-des-espaces';
import {
  figerLaDate,
  JETONS_REFUSES,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { ESPACES_REPOSITORY } from '../domain/ports';
import { EffacementDesEspacesClos } from '../infrastructure/EffacementDesEspacesClos.service';

describe('ESP-4 · un espace clos s’efface douze mois après', () => {
  const montage = monterLesEspaces();

  const nuitDu = async (jour: string) => {
    figerLaDate(`${jour}T03:00:00+01:00`);
    await montage.effacement().effacer();
  };

  it('reste lisible jusqu’à l’échéance, puis disparaît la nuit suivante', async () => {
    const clos = await montage.ouvrir();
    const ouvert = await montage.ouvrir('Garage Pau');
    await montage.ajouter(clos.id, 'bilans', BILAN);
    le('2027-01-02');

    expect(await montage.clore(clos.id)).toMatchObject({
      clos: true,
      echeance: '2028-01-02',
    });
    await nuitDu('2028-01-02');
    expect((await montage.carnet(clos.jeton)).entrees).toHaveLength(1);

    await nuitDu('2028-01-03');
    expect((await montage.lire(clos.jeton)).status).toBe(404);
    expect(montage.depot.gardes.map(({ espace }) => espace.id)).toEqual([
      ouvert.id,
    ]);
  });

  it.each(['01:00', '23:00'])(
    'donne la même échéance à une clôture de %s',
    async (heure) => {
      const { id } = await montage.ouvrir();
      figerLaDate(`2027-01-02T${heure}:00+01:00`);

      expect((await montage.clore(id)).echeance).toBe('2028-01-02');
    },
  );

  it('ramène le 29 février au 28', async () => {
    const { id } = await montage.ouvrir();
    le('2028-02-29');

    expect((await montage.clore(id)).echeance).toBe('2029-02-28');
  });

  it('garde la première clôture, et en fixe une neuve après réouverture', async () => {
    const { id } = await montage.ouvrir();
    le('2027-01-02');
    expect(await montage.rouvrir(id)).toMatchObject({ id, echeance: null });
    await montage.clore(id);
    le('2027-03-05');

    expect((await montage.clore(id)).echeance).toBe('2028-01-02');
    expect(await montage.rouvrir(id)).toMatchObject({
      clos: false,
      echeance: null,
    });
    expect((await montage.clore(id)).echeance).toBe('2028-03-05');
  });

  it('rattrape une nuit manquée', async () => {
    const { id } = await montage.ouvrir();
    le('2027-01-02');
    await montage.clore(id);

    await nuitDu('2028-01-05');

    expect(montage.depot.gardes).toEqual([]);
  });

  it('se lance chaque nuit à trois heures, à Paris', async () => {
    const module = await Test.createTestingModule({
      imports: [ScheduleModule.forRoot()],
      providers: [
        EffacementDesEspacesClos,
        { provide: ESPACES_REPOSITORY, useValue: new EspacesEnMemoire() },
      ],
    }).compile();
    await module.init();
    const taches = [
      ...module.get(SchedulerRegistry).getCronJobs().values(),
    ].map(({ cronTime }) => [cronTime.source, cronTime.timeZone]);
    await module.close();

    expect(taches).toEqual([['0 03 * * *', 'Europe/Paris']]);
  });

  it.each(JETONS_REFUSES)('le compte %s reçoit %s', async (compte, attendu) => {
    const { id } = await montage.ouvrir();

    for (const geste of ['cloture', 'reouverture']) {
      const essai = montage.enAdmin(
        'post',
        `/${id}/${geste}`,
        undefined,
        compte,
      );
      expect((await essai).status).toBe(attendu);
    }
    expect(montage.depot.gardes[0].espace.echeance).toBeNull();
  });
});
