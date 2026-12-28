import { schemasDesModeles } from '../../../../../../test/helpers/http/saisies-validees';
import { ETATS_DE_LA_SYNTHESE } from '../../../domain/contrats/contrat-de-l-api';
import { SessionResultsResponseDto } from './session-results.response.dto';

describe('HEU-2 · le rapport d’une séance sans mail se lit', () => {
  it('publie null parmi les états du mail, à côté des trois autres', async () => {
    const schemas = (await schemasDesModeles([SessionResultsResponseDto])).get(
      SessionResultsResponseDto,
    );

    expect(
      schemas?.SessionResultsResponseDto.properties?.syntheseParMail,
    ).toMatchObject({ enum: [...ETATS_DE_LA_SYNTHESE, null], nullable: true });
  });
});
