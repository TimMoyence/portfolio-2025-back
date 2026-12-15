import {
  ACCEPTEE_DES_DEUX_COTES,
  REFUSEE_DES_DEUX_COTES,
  recitDuMatin,
  verdicts,
} from '../../../../../test/helpers/depot/schema-d-ingestion-partage';

type Bloc = { kind: string; histoires?: unknown[]; breves?: unknown[] };
type Enveloppe = { article: { sections: Bloc[] } };

const allonger =
  (kind: 'shot' | 'a_part_ca', liste: 'histoires' | 'breves', total: number) =>
  (e: Enveloppe) => {
    const bloc = e.article.sections.find((s) => s.kind === kind) as Bloc;
    const modele = (bloc[liste] as unknown[])[0];
    bloc[liste] = Array.from({ length: total }, () => modele);
  };

describe("LON-B · l'édition plus longue du morning-brief", () => {
  it.each([
    ['6 histoires au Shot', allonger('shot', 'histoires', 6)],
    ['10 brèves', allonger('a_part_ca', 'breves', 10)],
  ])('accepte %s, comme le schéma partagé', (_cas, modifier) => {
    expect(verdicts(recitDuMatin(modifier))).toEqual(ACCEPTEE_DES_DEUX_COTES);
  });

  it.each([
    ['7 histoires au Shot', allonger('shot', 'histoires', 7)],
    ['11 brèves', allonger('a_part_ca', 'breves', 11)],
  ])('refuse %s, comme le schéma partagé', (_cas, modifier) => {
    expect(verdicts(recitDuMatin(modifier))).toEqual(REFUSEE_DES_DEUX_COTES);
  });
});
