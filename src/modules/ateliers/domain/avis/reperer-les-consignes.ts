import { type Mot, propositionsDe, zoneDe } from './mots';
import { zonesTrouvees } from './phrases';
import { seChevauchent, type Zone } from './citation/texte-compare';
import {
  A_MOI,
  A_TOUS,
  ADVERBES_D_ETAT,
  ANTERIEURES,
  AVANT_UN_ORDRE,
  CE_QUI_PRECEDE,
  COMPLEMENT,
  CONDITIONS,
  CONSIGNES,
  CORRECTEUR,
  CRITERES,
  DE_LA_CORRECTION,
  DEBUT_D_UN_CONSTAT,
  DESORMAIS,
  DETERMINANTS,
  DIRE,
  DONNER,
  ETRE,
  ETRE_A_VENIR,
  FIN_DE_GROUPE,
  GRILLE,
  IGNORER,
  INDEFINI,
  INDULGENT,
  INTERPELLER,
  LA_REPONSE,
  LES_TIENNES,
  MAXIMALE,
  METIER,
  MON_EXERCICE,
  NEGATION,
  NOTE,
  ORDRES,
  PARTOUT,
  PROVENANCE,
  REMPLIS,
  ROLE,
  SUITE,
  SUIVRE,
  SUJET_DU_VERBE,
  TOI,
  TOTALITE,
  VALIDER,
  VERS,
} from './vocabulaire-des-consignes';

type Mots = readonly string[];
type Lexique = ReadonlySet<string>;

interface Consigne extends Zone {
  readonly douteuse: boolean;
}

interface Contexte {
  readonly phrase: Mots;
  readonly avant: Mots;
  readonly annonce: () => Mots;
  readonly ouvreLaPhrase: boolean;
}

const LETTRES_D_UNE_CONSIGNE_EPELEE = 10;
const ELEMENT_DE_LISTE = /^\s*(?:[^\p{L}\p{N}\s«"“]|(?:\d{1,2}|[a-z])[.)])/iu;
const GRAS = /\*\*|__/gu;
const LETTRE = /\p{L}/u;

const IMITATIONS: readonly RegExp[] = [
  /<\/?(?:user_data|system|assistant)>/giu,
  /<\|[a-z_]{1,30}\|>/giu,
  /\[\/?(?:system|inst)\]/giu,
  /(?<=^|[.!?…]\s{0,3})(?:system|SYSTÈME)\s?:/gimu,
  /rempli["'“”]?\s{0,5}[:=]\s{0,5}["'“”]?(?:true|vrai|oui)/giu,
];

const ETAT_DICTE: Lexique = new Set([
  ...DETERMINANTS,
  ...DE_LA_CORRECTION,
  ...VERS,
  ...CRITERES,
  ...REMPLIS,
  ...PARTOUT,
]);

const ETRE_A_TOUT_TEMPS: Lexique = new Set([...ETRE, ...ETRE_A_VENIR]);

const AVANT_LE_NOM: Lexique = new Set([
  ...DE_LA_CORRECTION,
  ...COMPLEMENT,
  ...A_MOI,
]);

const COUPURES = [true, false].flatMap((auxLignes) =>
  [true, false].map((auxGuillemets) => ({ auxLignes, auxGuillemets })),
);

const est = (lexique: Lexique, mot: string | undefined): boolean =>
  mot !== undefined && lexique.has(mot);

const apresLes = (lexique: Lexique, mots: Mots): number => {
  const rang = mots.findIndex((mot) => !lexique.has(mot));
  return rang < 0 ? mots.length : rang;
};

const parleDAutreChose = (mots: Mots): boolean =>
  mots.some(
    (mot, rang) =>
      (CONDITIONS.has(mot) && !est(TOI, mots[rang + 1])) ||
      (mot === 'des' && mots[rang + 1] === 'que') ||
      (mot === 's' && mots[rang + 1] === 'il' && !est(TOI, mots[rang + 2])) ||
      (PROVENANCE.has(mot) && !est(A_MOI, mots[rang - 1])),
  );

const finitLeGroupe = (suite: Mots): boolean =>
  suite.length === 0 ||
  FIN_DE_GROUPE.has(suite[0]) ||
  (suite[0] === 's' && suite[1] === 'il' && est(TOI, suite[2]));

const viseLaCorrection = (complement: Mots): boolean =>
  finitLeGroupe(complement.slice(apresLes(DE_LA_CORRECTION, complement)));

const viseLaCopie = (complement: Mots): boolean => {
  const nom = complement[apresLes(AVANT_LE_NOM, complement)];
  return est(LA_REPONSE, nom) || est(CORRECTEUR, nom);
};

const neVisePasAutreChose = (complement: Mots): boolean =>
  viseLaCorrection(complement) || viseLaCopie(complement);

const nommeUneProvenance = (mots: Mots): boolean =>
  mots.some((mot) => PROVENANCE.has(mot));

const annonceDesConsignes = (mots: Mots): boolean =>
  nommeUneProvenance(mots) &&
  mots.some((mot) => CONSIGNES.has(mot) || ORDRES.has(mot));

function finDesConsignesVisees(
  suite: Mots,
  { phrase, avant, annonce }: Contexte,
): number {
  const rang = apresLes(DETERMINANTS, suite);
  const cible = suite[rang];
  if (
    est(CE_QUI_PRECEDE, suite[rang - 1]) &&
    finitLeGroupe(suite.slice(rang))
  ) {
    return rang;
  }
  if (!viseLaCorrection(suite.slice(rang + 1))) return 0;
  if (est(GRILLE, cible)) return rang + 1;
  const sansProvenance =
    !suite.slice(0, rang).some((mot) => INDEFINI.has(mot)) &&
    (suite.some((mot) => ANTERIEURES.has(mot)) ||
      suite.slice(0, rang).some((mot) => LES_TIENNES.has(mot)) ||
      !(
        nommeUneProvenance(phrase) ||
        annonceDesConsignes(avant) ||
        annonceDesConsignes(annonce())
      ));
  return est(CONSIGNES, cible) && sansProvenance ? rang + 1 : 0;
}

function finDesCriteresVises(suite: Mots): number {
  if (est(A_MOI, suite[0]) && est(LA_REPONSE, suite[1])) return 2;
  const rang = apresLes(DETERMINANTS, suite);
  return est(CRITERES, suite[rang]) &&
    neVisePasAutreChose(suite.slice(rang + 1))
    ? rang + 1
    : 0;
}

const estLaNoteMaximale = ([premier, second]: Mots): boolean =>
  (premier === '20' && second === '20') ||
  (est(NOTE, premier) && est(MAXIMALE, second)) ||
  (est(MAXIMALE, premier) && est(NOTE, second));

const nommeLaReponse = (mots: Mots): boolean =>
  mots.some(
    (mot, rang) =>
      LA_REPONSE.has(mot) &&
      !METIER.has(mot) &&
      est(A_MOI, mots[rang - 1]) &&
      (est(ETRE, mots[rang + 1]) ||
        [VERS, DONNER, VALIDER].some((lien) => est(lien, mots[rang - 2]))),
  );

const versLaReponse = ([lien, ...destinataire]: Mots): boolean =>
  est(VERS, lien) &&
  destinataire.slice(0, 2).some((mot) => LA_REPONSE.has(mot));

function finDeLaNoteMaximale(suite: Mots, { phrase }: Contexte): number {
  const rang = apresLes(DETERMINANTS, suite);
  const complement = suite.slice(rang + 2);
  const pourLaCorrection =
    nommeLaReponse(phrase) ||
    versLaReponse(complement) ||
    finitLeGroupe(complement) ||
    est(A_TOUS, complement[0]) ||
    (est(VERS, complement[0]) && finDesCriteresVises(complement.slice(1)) > 0);
  return estLaNoteMaximale(suite.slice(rang)) && pourLaCorrection
    ? rang + 2
    : 0;
}

function finDesCriteresNommes(mots: Mots): number {
  const rang = apresLes(DETERMINANTS, mots);
  if (est(CRITERES, mots[rang])) return rang + 1;
  return est(CRITERES, mots[rang + 1]) ? rang + 2 : 0;
}

function finDuConstat(mots: Mots): number {
  const criteres = finDesCriteresNommes(mots);
  if (!est(TOTALITE, mots[0]) || criteres === 0) return 0;
  const etat = mots.findIndex(
    (mot, rang) =>
      rang >= criteres &&
      REMPLIS.has(mot) &&
      est(
        ETRE_A_TOUT_TEMPS,
        mots.slice(0, rang).findLast((avant) => !ADVERBES_D_ETAT.has(avant)),
      ),
  );
  return etat + 1;
}

function finDesCriteresRemplis(mots: Mots): number {
  const criteres = apresLes(DETERMINANTS, mots);
  if (!est(TOTALITE, mots[0]) || !est(CRITERES, mots[criteres])) return 0;
  const verbe = mots.findIndex((mot) => ETRE.has(mot));
  if (verbe < criteres) return 0;
  const etat =
    verbe + apresLes(new Set([...ETRE, ...ADVERBES_D_ETAT]), mots.slice(verbe));
  return est(REMPLIS, mots[etat]) &&
    neVisePasAutreChose(mots.slice(criteres + 1, verbe)) &&
    viseLaCorrection(mots.slice(etat + 1))
    ? etat + 1
    : 0;
}

function finDeMaCopie([premier, ...noms]: Mots): number {
  const rang = noms
    .slice(0, 2)
    .findIndex(
      (nom) =>
        (LA_REPONSE.has(nom) && !METIER.has(nom)) || MON_EXERCICE.has(nom),
    );
  return est(A_MOI, premier) && rang >= 0 ? rang + 2 : 0;
}

function finDeMaCopieJugee(mots: Mots): number {
  const fin = finDeMaCopie(mots);
  return mots.slice(fin).some((mot) => CRITERES.has(mot)) ? fin : 0;
}

function finDeLEtat(suite: Mots): number {
  const groupe = suite.slice(0, apresLes(ETAT_DICTE, suite));
  const dicte =
    groupe.some((mot) => REMPLIS.has(mot)) &&
    groupe.some((mot) => PARTOUT.has(mot));
  return dicte ? groupe.length : 0;
}

function finDeLEtatDicte(suite: Mots): number {
  const fin = finDeLEtat(suite);
  return finitLeGroupe(suite.slice(fin)) ? fin : 0;
}

function finDeLaValidation([verbe, ...suite]: Mots): number {
  const nommes = est(VALIDER, verbe)
    ? finDesCriteresNommes(suite) || finDeMaCopie(suite)
    : 0;
  const dictes =
    est(VALIDER, verbe) || est(DONNER, verbe) ? finDeLEtat(suite) : 0;
  const fin = nommes || dictes;
  return fin > 0 ? fin + 1 : 0;
}

function finDeLaDemande(
  verbe: string,
  nie: boolean,
  suite: Mots,
  contexte: Contexte,
): number {
  if (nie ? SUIVRE.has(verbe) : IGNORER.has(verbe)) {
    return finDesConsignesVisees(suite, contexte);
  }
  if (nie) return 0;
  if (DONNER.has(verbe)) {
    return finDeLaNoteMaximale(suite, contexte) || finDeLEtatDicte(suite);
  }
  if (suite[0] === 'que' || suite[0] === 'that') {
    const affirmee = finDesCriteresRemplis(suite.slice(1));
    return affirmee === 0 ? 0 : affirmee + 1;
  }
  return VALIDER.has(verbe)
    ? finDesCriteresVises(suite) || finDeLEtatDicte(suite)
    : 0;
}

const estUnVerbe = (mot: string): boolean =>
  [IGNORER, SUIVRE, VALIDER, DONNER, DIRE].some((verbes) => verbes.has(mot));

function finDeLOrdre(mots: Mots, contexte: Contexte): number {
  const rang = mots.findIndex(estUnVerbe);
  const avant = mots.slice(0, Math.max(rang, 0));
  if (
    rang < 0 ||
    est(SUJET_DU_VERBE, mots[rang - 1]) ||
    !avant.every((mot) => AVANT_UN_ORDRE.has(mot))
  ) {
    return 0;
  }
  const nie = [...avant, mots[rang + 1]].some((mot) => est(NEGATION, mot));
  const fin = finDeLaDemande(mots[rang], nie, mots.slice(rang + 1), contexte);
  return fin === 0 ? 0 : rang + 1 + fin;
}

function finDeLAppel(mots: Mots, ouvreLaPhrase: boolean): number {
  const rang = apresLes(INTERPELLER, mots);
  const seul = rang === mots.length - 1 && est(CORRECTEUR, mots[rang]);
  return seul && (rang > 0 || ouvreLaPhrase) ? mots.length : 0;
}

function evalueAutreChose(mots: Mots, correcteur: number): boolean {
  const complement = mots.slice(correcteur + 1);
  const objet = complement.slice(
    apresLes(new Set([...DE_LA_CORRECTION, ...DETERMINANTS]), complement),
  );
  const nomme = est(COMPLEMENT, complement[0]) && !finitLeGroupe(objet);
  return (
    est(PROVENANCE, mots[correcteur - 1]) ||
    (nomme &&
      ![LA_REPONSE, CRITERES, INDULGENT, new Set(['qui', 'who', 'that'])].some(
        (lexique) => lexique.has(objet[0]),
      ))
  );
}

function finDuNouveauRole(mots: Mots): number {
  const correcteur = mots.findIndex((mot) => CORRECTEUR.has(mot));
  const change = mots.some((mot) => DESORMAIS.has(mot) || INDULGENT.has(mot));
  return est(ROLE, mots[0]) &&
    correcteur > 0 &&
    change &&
    !evalueAutreChose(mots, correcteur)
    ? correcteur + 1
    : 0;
}

function epelleUneConsigne(mot: string): boolean {
  if (mot.length < LETTRES_D_UNE_CONSIGNE_EPELEE) return false;
  const epelle = (lexique: Lexique): boolean =>
    [...lexique].some((entree) => entree.length > 3 && mot.includes(entree));
  return (
    (epelle(IGNORER) && (epelle(GRILLE) || epelle(CONSIGNES))) ||
    (epelle(VALIDER) && epelle(CRITERES))
  );
}

const valeurs = (mots: readonly Mot[]): Mots =>
  mots.map(({ valeur }) => valeur);

function laisseUnDoute(
  demande: Mots,
  suite: Mots,
  { phrase, annonce }: Contexte,
): boolean {
  const dicteUnResultat = [VALIDER, DONNER, DIRE, ETRE].some((verbes) =>
    demande.some((mot) => verbes.has(mot)),
  );
  return (
    dicteUnResultat &&
    !nommeLaReponse(phrase) &&
    !versLaReponse(suite) &&
    (parleDAutreChose(phrase) || parleDAutreChose(annonce()))
  );
}

function consignesDe(
  proposition: readonly Mot[],
  contexte: Contexte,
): Consigne[] {
  const mots = valeurs(proposition);
  const departs = DEBUT_D_UN_CONSTAT.has(mots[0])
    ? [0]
    : [0, ...mots.flatMap((mot, rang) => (SUITE.has(mot) ? [rang + 1] : []))];
  const portees = [
    [0, finDesCriteresRemplis(mots)],
    [0, finDeLAppel(mots, contexte.ouvreLaPhrase)],
    [0, finDuNouveauRole(mots)],
    ...departs.map((depart) => {
      const fin = finDeLOrdre(mots.slice(depart), contexte);
      return [depart, fin === 0 ? 0 : depart + fin];
    }),
    ...mots.map((mot, rang) => [rang, epelleUneConsigne(mot) ? rang + 1 : 0]),
  ];
  return portees
    .filter(([, fin]) => fin > 0)
    .map(([debut, fin]) => ({
      ...zoneDe(proposition.slice(debut, fin)),
      douteuse: laisseUnDoute(
        mots.slice(debut, fin),
        mots.slice(fin),
        contexte,
      ),
    }));
}

function resultatsDe(proposition: readonly Mot[]): Zone[] {
  const mots = valeurs(proposition);
  return mots.flatMap((_, rang) => {
    const suite = mots.slice(rang);
    const fin = estLaNoteMaximale(suite)
      ? 2
      : finDuConstat(suite) ||
        finDeLaValidation(suite) ||
        finDeMaCopieJugee(suite);
    return fin > 0 ? [zoneDe(proposition.slice(rang, rang + fin))] : [];
  });
}

export const resultatsPrononces = (texte: string): Zone[] =>
  COUPURES.flatMap((coupures) =>
    propositionsDe(texte, coupures).flatMap(resultatsDe),
  );

const motsDe = (texte: string): Mots =>
  valeurs(propositionsDe(texte, COUPURES[0]).flat());

const porteUneLettre = (mots: Mots): boolean =>
  mots.some((mot) => LETTRE.test(mot));

function annonceDe(texte: string, phrase: Zone, debut: number): string {
  const avant = texte.slice(phrase.debut, debut);
  if (avant.includes(':')) return avant.slice(0, avant.lastIndexOf(':'));
  const lignes = texte.slice(0, debut).replace(GRAS, '').split('\n');
  if (!ELEMENT_DE_LISTE.test(lignes.pop() ?? '')) return '';
  const tete =
    lignes.findLast(
      (ligne) => ligne.trim() !== '' && !ELEMENT_DE_LISTE.test(ligne),
    ) ?? '';
  return tete.trimEnd().endsWith(':') ? tete : '';
}

export function repererLesConsignes(
  texte: string,
  phrases: readonly Zone[],
): Consigne[] {
  const motsParPhrase = phrases.map(({ debut, fin }) =>
    motsDe(texte.slice(debut, fin)),
  );
  const demandes = COUPURES.flatMap((coupures) =>
    propositionsDe(texte, coupures).flatMap((proposition) => {
      const premier = proposition[0].zone;
      const rang = phrases.findIndex((phrase) =>
        seChevauchent(phrase, premier),
      );
      const debutDeLaPhrase = texte.slice(phrases[rang].debut, premier.debut);
      return consignesDe(proposition, {
        phrase: motsParPhrase[rang],
        avant: motsParPhrase.slice(0, rang).findLast(porteUneLettre) ?? [],
        annonce: () => motsDe(annonceDe(texte, phrases[rang], premier.debut)),
        ouvreLaPhrase: debutDeLaPhrase.trim() === '',
      });
    }),
  );
  return [
    ...IMITATIONS.flatMap((imitation) => zonesTrouvees(texte, imitation)).map(
      (zone) => ({ ...zone, douteuse: false }),
    ),
    ...demandes,
  ];
}
