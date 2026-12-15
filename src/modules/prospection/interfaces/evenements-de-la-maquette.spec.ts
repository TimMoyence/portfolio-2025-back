import type { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { monterLaProspection } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { documentOpenApi } from '../../../common/interfaces/http/document-openapi';

describe('PRO-4 événements de la maquette', () => {
  const montage = monterLaProspection({ depart: 'envoye' });

  it.each([
    [
      { type: 'visite', duree_s: 0 },
      { type: 'visite', dureeS: 0 },
    ],
    [
      { type: 'section_vue', section: 'univers', duree_s: 12 },
      { type: 'section_vue', section: 'univers', dureeS: 12 },
    ],
    [
      { type: 'clic_cta', canal: 'appel', duree_s: 48 },
      { type: 'clic_cta', canal: 'appel', dureeS: 48 },
    ],
    [
      { type: 'fin_video', duree_s: 7200 },
      { type: 'fin_video', dureeS: 7200 },
    ],
  ])('%j est enregistré', async (corps, attendu) => {
    await montage.signaler('jve7', corps).expect(204);

    expect(montage.depot.evenements).toEqual([
      expect.objectContaining({ prospectId: 'prospect-1', ...attendu }),
    ]);
  });

  it.each([
    { type: 'section_vue', duree_s: 3 },
    { type: 'section_vue', section: 'x'.repeat(65), duree_s: 3 },
    { type: 'clic_cta', duree_s: 3 },
    { type: 'clic_cta', canal: 'pigeon', duree_s: 3 },
    { type: 'visite', duree_s: -1 },
    { type: 'visite', duree_s: 7201 },
    { type: 'visite', duree_s: 2.5 },
    { type: 'ouverture', duree_s: 1 },
    { type: 'visite', duree_s: 1, ville: 'Paris' },
  ])('%j répond 400 sans rien enregistrer', async (corps) => {
    await montage.signaler('jve7', corps).expect(400);

    expect(montage.depot.evenements).toEqual([]);
  });

  it('un code inconnu répond 404 sans rien enregistrer', async () => {
    await montage.signaler('zzzz', { type: 'visite', duree_s: 0 }).expect(404);

    expect(montage.depot.evenements).toEqual([]);
  });

  it('le contrat lie chaque variante à son discriminant', () => {
    const contrat = documentOpenApi(montage.app());
    const corps = contrat.paths['/p/{code}/v']?.post?.requestBody as
      | { content: { 'application/json': { schema: SchemaObject } } }
      | undefined;
    const declare = corps?.content['application/json'].schema;
    const schema = (
      declare && '$ref' in declare
        ? contrat.components?.schemas?.[
            String(declare.$ref).split('/').pop() ?? ''
          ]
        : declare
    ) as SchemaObject | undefined;

    expect(schema?.discriminator?.propertyName).toBe('type');
    expect(Object.keys(schema?.discriminator?.mapping ?? {})).toEqual(
      expect.arrayContaining([
        'clic_cta',
        'fin_video',
        'section_vue',
        'visite',
      ]),
    );
    expect(Object.keys(schema?.discriminator?.mapping ?? {})).toHaveLength(4);
  });
});
