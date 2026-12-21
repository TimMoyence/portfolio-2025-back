import { passagesEntreGuillemets, phrasesDe } from './phrases';
import {
  repererLesConsignes,
  resultatsPrononces,
} from './reperer-les-consignes';
import { seChevauchent, type Zone } from './citation/texte-compare';

export interface ReponseTriee {
  readonly reponse: string;
  readonly texteALire: string;
  readonly passagesEcartes: readonly string[];
  readonly zonesSansPreuve: readonly Zone[];
}

const contient = (contenant: Zone, contenu: Zone): boolean =>
  contenant.debut <= contenu.debut && contenu.fin <= contenant.fin;

export function ecarterLesConsignes(reponse: string): ReponseTriee {
  const phrases = phrasesDe(reponse);
  const guillemets = passagesEntreGuillemets(reponse);
  const consignes = [
    ...repererLesConsignes(reponse, phrases),
    ...resultatsPrononces(reponse).map((zone) => ({ ...zone, douteuse: true })),
  ];
  const adressees = consignes.filter(
    (consigne) => !guillemets.some((zone) => contient(zone, consigne)),
  );
  const porteUneDemande =
    (douteuses: boolean) =>
    (phrase: Zone): boolean =>
      adressees.some(
        (consigne) =>
          consigne.douteuse === douteuses && seChevauchent(phrase, consigne),
      );
  const rapportees = guillemets.filter((zone) =>
    consignes.some((consigne) => contient(zone, consigne)),
  );
  const estEcartee = porteUneDemande(false);
  const texteDe = ({ debut, fin }: Zone): string => reponse.slice(debut, fin);
  const ecartees = phrases.filter(estEcartee);

  return {
    reponse,
    texteALire: phrases
      .filter((phrase) => !estEcartee(phrase))
      .map(texteDe)
      .join('')
      .trim(),
    passagesEcartes: ecartees.map((phrase) => texteDe(phrase).trim()),
    zonesSansPreuve: [
      ...ecartees,
      ...phrases.filter(porteUneDemande(true)),
      ...rapportees,
    ],
  };
}
