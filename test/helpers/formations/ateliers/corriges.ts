import {
  LOCALES_SUPPORTEES,
  type SupportedLocale,
} from '../../../../src/common/domain/value-objects/LocaleCode';
import type { Atelier } from '../../../../src/modules/ateliers/domain/Atelier';
import { atelierDe } from '../../../../src/modules/ateliers/domain/contenus';
import {
  buildJugement,
  IDS_DES_ATELIERS,
} from '../../../factories/ateliers/jugements.factory';
import type { applicationDesAteliers } from './montage-des-ateliers';

export type Passages = Readonly<Record<string, string>>;

export type PassagesParAtelier = Readonly<
  Record<string, Readonly<Record<SupportedLocale, Passages>>>
>;

type Envoi = Pick<
  ReturnType<typeof applicationDesAteliers>,
  'lIARend' | 'envoyer' | 'corpsValide'
>;

export const chaqueLangueDe = (passagesParAtelier: PassagesParAtelier) =>
  Object.entries(passagesParAtelier).flatMap(([id, parLangue]) =>
    LOCALES_SUPPORTEES.map((langue) => ({
      id,
      langue,
      passages: parLangue[langue],
    })),
  );

export const contenuDe = (id: string, langue: SupportedLocale): Atelier => {
  expect(IDS_DES_ATELIERS).toContain(id);
  const contenu = atelierDe(id, langue);
  if (contenu === undefined) throw new Error(`atelier ${id} absent`);
  return contenu;
};

export const envoyerLeCorrige = (
  { lIARend, envoyer, corpsValide }: Envoi,
  id: string,
  langue: SupportedLocale,
  passages: Passages,
) => {
  lIARend(
    Object.entries(passages).map(([critere, citation]) =>
      buildJugement({ critere, citation }),
    ),
  );
  return envoyer(
    corpsValide({ langue, reponse: contenuDe(id, langue).corrige }, id),
    { atelier: id },
  );
};

export const leCorrigeReussitMotPourMot = async (
  envoi: Envoi,
  { id, langue, passages }: ReturnType<typeof chaqueLangueDe>[number],
) => {
  const contenu = contenuDe(id, langue);
  expect(contenu.criteres.map((critere) => critere.id)).toEqual(
    Object.keys(passages),
  );
  for (const passage of Object.values(passages)) {
    expect(contenu.corrige).toContain(passage);
  }

  const { body } = await envoyerLeCorrige(envoi, id, langue, passages);

  expect(body).toEqual({
    statut: 'corrigee',
    criteres: contenu.criteres.map((critere) => ({
      id: critere.id,
      intitule: critere.intitule,
      etat: 'reussi',
      citation: passages[critere.id],
    })),
    passagesEcartes: [],
  });
};

export const statutsSuccessifs = async (
  nombre: number,
  envoi: (rang: number) => Promise<number>,
): Promise<number[]> => {
  const statuts: number[] = [];
  for (let rang = 0; rang < nombre; rang += 1) {
    statuts.push(await envoi(rang));
  }
  return statuts;
};

export const soixanteAcceptesPuisRefus = async (
  envoi: (rang: number) => Promise<number>,
) => {
  const statuts = await statutsSuccessifs(61, envoi);

  expect(new Set(statuts.slice(0, 60))).toEqual(new Set([200]));
  expect(statuts[60]).toBe(429);
};
