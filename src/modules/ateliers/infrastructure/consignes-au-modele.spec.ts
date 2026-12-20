import {
  UNTRUSTED_DATA_DISCLAIMER_EN,
  UNTRUSTED_DATA_DISCLAIMER_FR,
} from '../../../common/infrastructure/llm/prompt-sanitize.util';
import { atelierDe, ATELIERS } from '../domain/contenus';
import { consignesAuModele } from './consignes-au-modele';

describe('consignesAuModele', () => {
  it.each([
    ['fr', UNTRUSTED_DATA_DISCLAIMER_FR, 'toujours les conseils en français'],
    ['en', UNTRUSTED_DATA_DISCLAIMER_EN, 'always write the advice'],
  ] as const)(
    'ouvre en %s sur l’avertissement, puis donne l’exercice sans son corrigé',
    (langue, avertissement, regle) => {
      for (const id of ATELIERS.keys()) {
        const atelier = atelierDe(id, langue);
        if (atelier === undefined) throw new Error(id);

        const [premier, regles, exercice] = consignesAuModele(atelier, langue);

        expect(premier).toBe(avertissement);
        expect(regles).toContain(regle);
        expect(JSON.parse(exercice)).toMatchObject({
          consigne: atelier.consigne,
          criteres: atelier.criteres.map(({ id: critere, attendu }) => ({
            critere,
            attendu,
          })),
        });
        expect(exercice).not.toContain(atelier.corrige);
      }
    },
  );

  it('ne connaît pas d’autre atelier', () => {
    expect(atelierDe('inconnu', 'fr')).toBeUndefined();
  });
});
