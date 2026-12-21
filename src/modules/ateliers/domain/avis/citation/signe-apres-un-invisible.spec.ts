import { laSourceMontre } from '../../../../../../test/helpers/formations/ateliers/citations';

const ESPACE_SANS_CHASSE = String.fromCodePoint(0x20_0b);

describe('CIT-3 · un signe invisible ne détache pas le signe de son mot', () => {
  it.each([
    [
      `la marge mot${ESPACE_SANS_CHASSE}-5 % ce mois`,
      '5 % ce mois',
      '5 % ce mois',
    ],
    [
      `la marge passe à ${ESPACE_SANS_CHASSE}-5 % ce mois`,
      '5 % ce mois',
      '-5 % ce mois',
    ],
  ])('dans « %s », « %s » montre « %s »', laSourceMontre);
});
