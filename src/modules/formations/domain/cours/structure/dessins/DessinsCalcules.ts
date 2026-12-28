import { z } from 'zod';
import { auMillionieme } from '../../../../../../common/domain/nombres/arrondi';
import { avecVirgule } from '../../../../../../common/domain/nombres/ecriture-francaise';
import { somme } from '../../../../../../common/domain/nombres/statistiques';
import {
  auMoinsUn,
  signaleurDe,
  strict,
  texte,
  textes,
  titled,
} from '../../stockage/SchemasCommuns';

const POINTS_MAXIMUM = 240;

const serie = strict({
  label: texte,
  values: auMoinsUn(z.number()),
  tone: z.enum(['teal', 'gold', 'ink']).optional(),
});

export const graphique = strict({
  title: texte,
  caption: texte.optional(),
  context: texte.optional(),
  labels: textes,
  series: auMoinsUn(serie),
  axisRanges: z.array(z.tuple([z.number(), z.number()])).optional(),
  axisLabels: textes.optional(),
  unit: texte.optional(),
  formula: texte.optional(),
  reading: texte.optional(),
  source: texte.optional(),
  kind: z.enum(['bars', 'line', 'stacked']).optional(),
  description: texte.optional(),
}).superRefine(({ kind, labels, series }, contexte) => {
  if (kind !== 'stacked') {
    return;
  }
  const signaler = signaleurDe(contexte);
  for (const [position, { label, values }] of series.entries()) {
    if (values.length !== labels.length) {
      signaler(
        ['series', position, 'values'],
        `série « ${label} » : ${values.length} valeurs pour ${labels.length} étiquettes`,
      );
    }
    if (values.some((valeur) => valeur < 0)) {
      signaler(
        ['series', position, 'values'],
        `série « ${label} » : une barre empilée n’a que des valeurs positives ou nulles`,
      );
    }
  }
});

const hauteursEmpilees = ({
  labels,
  series,
}: z.infer<typeof graphique>): number[] =>
  labels.map((_, rang) =>
    auMillionieme(somme(series.map(({ values }) => values[rang]))),
  );

const groupe = strict({
  label: texte,
  size: z.number().int().min(1),
  marked: strict({ label: texte, size: z.number().int().min(0) }).optional(),
});

export const effectifs = strict({
  ...titled,
  groups: auMoinsUn(groupe),
  total: z.number().optional(),
  reading: texte.optional(),
  source: texte.optional(),
  description: texte,
}).superRefine(({ groups, total }, contexte) => {
  const signaler = signaleurDe(contexte);
  const dessines = somme(groups.map(({ size }) => size));
  if (dessines > POINTS_MAXIMUM) {
    signaler(
      ['groups'],
      `${dessines} points à dessiner, ${POINTS_MAXIMUM} au plus`,
    );
  }
  if (total !== undefined && auMillionieme(total) !== dessines) {
    signaler(
      ['total'],
      `le total écrit vaut ${avecVirgule(total)}, les groupes en comptent ${dessines}`,
    );
  }
  for (const [position, { label, size, marked }] of groups.entries()) {
    if (marked !== undefined && marked.size > size) {
      signaler(
        ['groups', position, 'marked'],
        `groupe « ${label} » : ${marked.size} marqués sur ${size}`,
      );
    }
  }
});

const effectifsCaches = ({ groups }: z.infer<typeof effectifs>): number[] => {
  const marques = groups.map(({ marked }) => marked?.size ?? 0);
  const restes = groups.map(({ size }, position) => size - marques[position]);
  return [
    somme(groups.map(({ size }) => size)),
    somme(marques),
    somme(restes),
    ...restes,
  ];
};

export function nombresCalculesPar(presentation: unknown): number[] {
  const dessin = z
    .discriminatedUnion('renderer', [
      z.object({ renderer: z.literal('effectifs'), props: effectifs }),
      z.object({ renderer: z.literal('chart'), props: graphique }),
    ])
    .safeParse(presentation).data;
  if (dessin?.renderer === 'effectifs') {
    return effectifsCaches(dessin.props);
  }
  return dessin?.props.kind === 'stacked' ? hauteursEmpilees(dessin.props) : [];
}
