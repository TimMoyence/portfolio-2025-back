import {
  CONCEPTS,
  CONCEPTS_DU_B2_01,
  CONCEPTS_DU_B2_02,
  CONCEPTS_DU_B2_03,
  CONCEPTS_DU_B2_04,
  CONCEPTS_DU_B2_05,
  CONCEPTS_DU_B2_06,
  CONCEPTS_DU_B3_01,
  CONCEPTS_DU_B3_02,
  CONCEPTS_DU_B2_07,
  libelleDeConcept,
} from './concepts';
import {
  CONFUSIONS,
  detailsLisibles,
  libelleDeConfusion,
  libelleLisible,
  phraseDeConfusion,
} from './confusions';
import { sansTypographie } from '../../../../../common/domain/texte/formats/typographie-de-la-prose';
import { typographierEnProfondeur } from '../formule/Typographie';

const ERREURS_CITEES_PAR_LES_PIEGES = {
  'negation-comparaison': [
    'le contraire de « x > a » est « x ≤ a » et non « x < a »',
    'celui de « x ≥ a » est « x < a » et non « x ≤ a »',
    'celui de « x < a » est « x ≥ a » et non « x > a »',
  ],
  'point-moyen-confondu': [
    'le point du milieu du tableau',
    'la somme des valeurs',
    'la moyenne de l’autre série',
  ],
  'pente-ordonnee-inversees': [
    'Inverser les deux séries dans PENTE ou ORDONNEE.ORIGINE',
    'confondre le coefficient de x (la pente) et la valeur pour x = 0 (l’ordonnée à l’origine), dans un sens ou dans l’autre',
  ],
  'rang-pris-pour-annee': ['par l’année, ou par l’écart à l’année de départ'],
  'seuil-mal-arrondi': [
    'en gardant la solution non entière d’une inéquation',
    'en l’arrondissant à l’entier inférieur',
    'en arrêtant une boucle un passage trop tôt',
  ],
  'variance-confondue-avec-ecart-type': [
    'Donner pour écart-type la variance',
    'ou un nombre tiré d’elle sans racine carrée, comme sa moitié',
  ],
  'extrapolation-sans-reserve': [
    'sans signaler la limite de la prévision',
    'l’écart entre ce que prévoit le modèle et ce qui est observé',
  ],
  'correlation-prise-pour-causalite': [
    'deux évolutions simultanées',
    'un coefficient de corrélation proche de 1',
    'une cause, l’absence de cause ou la poursuite de la tendance',
  ],
  'controle-non-discriminant': [
    'un contrôle ou d’un calcul qui ne localise ni ne tranche l’anomalie',
    'en jugeant un écart négligeable',
    'en ne calculant que l’effet de l’écart',
  ],
  'total-concordant-vaut-preuve': [
    'croire qu’un total exact garantit chaque ligne',
    'conclure à l’absence d’erreur malgré un écart entre deux totaux',
  ],
  'raisonnement-additif': [
    'ajouter un écart constant',
    'additionner les taux de plusieurs composantes pour obtenir un taux global',
  ],
  'axe-tronque-lu-comme-ecart': [
    'juger un écart à la hauteur des barres',
    'tronquer l’axe ou supprimer ses graduations',
    'renoncer à lire un écart que les graduations permettent de mesurer',
  ],
  'rythme-confondu-avec-niveau': [
    'des prix stables ou en baisse',
    'les prix continuent de monter',
  ],
  'sens-de-variation': [
    'oublier le signe moins d’une baisse',
    'le coefficient 1 + t au lieu de 1 − t',
    'juger croissante une suite géométrique de raison positive',
  ],
  'annuite-confondue-avec-amortissement': [
    'prendre l’annuité pour l’amortissement',
    'le capital emprunté divisé par la durée pour l’annuité',
  ],
  'signe-de-k-ignore': [
    'le croire toujours croissant',
    'oublier le moins de k dans un calcul',
  ],
  'k-confondu-avec-taux': [
    'en prenant k pour le taux ou le taux pour k',
    'k = ln(1 + taux)',
  ],
  'nature-de-suite-confondue': [
    '(suite géométrique), dans un sens ou dans l’autre',
    'ajouter un taux au lieu de multiplier par lui',
  ],
  'part-douteuse-estimee-sans-mesure': [
    'Se tromper sur l’ordre de grandeur de la part des lignes fausses ou douteuses',
  ],
  'lignes-comptees-pour-commandes': [
    'autant de lignes que de commandes, voire moins',
  ],
  'periode-mal-delimitee': [
    'la table entière au lieu des seuls mois demandés',
    'toutes les ventes d’une agence au lieu de celles de la catégorie et de la période demandées',
  ],
  'taux-moyen-arithmetique': [
    'le taux global divisé par le nombre de périodes',
    'la moyenne des taux de chaque période',
  ],
  'reciproque-meme-taux': [
    'le même pourcentage en sens inverse',
    'la somme de taux successifs',
  ],
} as const;

const CONFUSIONS_AJOUTEES_PAR_LA_V3 = {
  'proportion-confondue-avec-evolution': {
    concept: 'pourcentage',
    libelle:
      'Confondre un pourcentage de proportion (part d’un total) et un pourcentage d’évolution (variation par rapport à une valeur de départ).',
  },
  'points-confondus-avec-pourcentage': {
    concept: 'point-de-pourcentage',
    libelle:
      'Confondre l’écart entre deux taux, qui se mesure en points, et un pourcentage, part d’un total ou évolution relative, qui se mesure en %.',
  },
  'population-reference-ignoree': {
    concept: 'proportion',
    libelle:
      'Comparer ou confondre deux proportions calculées sur des populations de référence différentes.',
  },
  'base-inversee': {
    concept: 'proportion',
    libelle:
      'Diviser le total par la partie au lieu de la partie par le total.',
  },
  'sens-de-variation': {
    concept: 'taux-evolution',
    libelle:
      'Se tromper sur le sens d’une variation : oublier le signe moins d’une baisse, traduire une baisse par le coefficient 1 + t au lieu de 1 − t, ou juger croissante une suite géométrique de raison positive, qui ne croît que si sa raison dépasse 1.',
  },
  'coefficient-global-mal-interprete': {
    concept: 'evolutions-successives',
    libelle:
      'Mal traduire un coefficient global en taux (0,99 correspond à une baisse de 1 %).',
  },
  'rythme-confondu-avec-niveau': {
    concept: 'indice-base-100',
    libelle:
      'Confondre désinflation et des prix stables ou en baisse : quand la hausse des prix ralentit (désinflation), les prix continuent de monter ; ils ne baissent qu’en déflation.',
  },
  'indice-lu-comme-taux': {
    concept: 'indice-base-100',
    libelle:
      'Lire un indice comme un taux (112,68 au lieu de +12,68 %) ou l’inverse.',
  },
  'indice-lu-comme-valeur': {
    concept: 'indice-base-100',
    libelle: 'Lire un indice comme un prix ou un montant.',
  },
  'taux-moyen-arithmetique': {
    concept: 'taux-moyen',
    libelle:
      'Prendre pour taux moyen une moyenne arithmétique, le taux global divisé par le nombre de périodes ou la moyenne des taux de chaque période, au lieu de la racine n-ième du coefficient global.',
  },
  'moyenne-simple-des-taux': {
    concept: 'moyenne-ponderee',
    libelle:
      'Faire la moyenne simple de taux au lieu de les pondérer par leurs bases.',
  },
  'hausse-base-baisse-taux': {
    concept: 'moyenne-ponderee',
    libelle:
      'Croire qu’une hausse du total fait mécaniquement baisser un taux.',
  },
  'axe-tronque-lu-comme-ecart': {
    concept: 'lecture-graphique',
    libelle:
      'Lire ou construire un graphique sans tenir compte de l’origine et de l’amplitude de l’axe : juger un écart à la hauteur des barres, tronquer l’axe ou supprimer ses graduations, ou renoncer à lire un écart que les graduations permettent de mesurer.',
  },
  'correlation-prise-pour-causalite': {
    concept: 'lecture-graphique',
    libelle:
      'Tirer de deux évolutions simultanées, ou d’un coefficient de corrélation proche de 1, une conclusion qu’ils ne prouvent pas : une cause, l’absence de cause ou la poursuite de la tendance.',
  },
  'forme-inadaptee': {
    concept: 'lecture-graphique',
    libelle:
      'Choisir une forme de graphique qui ne montre pas la relation demandée.',
  },
  'titre-interpretatif': {
    concept: 'lecture-graphique',
    libelle:
      'Choisir un titre ou une phrase de lecture qui conclut au lieu de décrire la mesure.',
  },
  'unite-manquante-ignoree': {
    concept: 'contrat-de-lecture',
    libelle:
      'Accepter ou produire un chiffre, un titre ou une légende sans sa définition, son unité, sa base ou sa période.',
  },
  'bases-incompatibles': {
    concept: 'contrat-de-lecture',
    libelle:
      'Comparer directement des valeurs de périodes, de périmètres ou de bases (HT/TTC, unités) différents, sans les retraiter ni chercher la donnée comparable.',
  },
  'valeur-confondue-avec-taux': {
    concept: 'contrat-de-lecture',
    libelle:
      'Confondre un montant et un taux : conclure sur une rentabilité à partir d’un montant, lire un montant comme un pourcentage ou un écart en points, ou un pourcentage comme un montant.',
  },
  'ca-confondu-avec-marge': {
    concept: 'contrat-de-lecture',
    libelle:
      'Utiliser le chiffre d’affaires là où la question porte sur la marge.',
  },
  'marque-confondue-avec-marge': {
    concept: 'pourcentage',
    libelle:
      'Confondre le taux de marque (marge ÷ prix de vente HT) et le taux de marge (marge ÷ coût d’achat HT).',
  },
  'total-concordant-vaut-preuve': {
    concept: 'controle-coherence',
    libelle:
      'Juger les lignes sur les seuls totaux : croire qu’un total exact garantit chaque ligne, ou conclure à l’absence d’erreur malgré un écart entre deux totaux.',
  },
  'indice-pris-pour-preuve': {
    concept: 'controle-coherence',
    libelle:
      'Traiter un indice de recherche (écart multiple de 9) comme une preuve.',
  },
  'controle-non-discriminant': {
    concept: 'controle-coherence',
    libelle:
      'Se contenter d’un contrôle ou d’un calcul qui ne localise ni ne tranche l’anomalie, en jugeant un écart négligeable ou en ne calculant que l’effet de l’écart, au lieu de remonter à la pièce qui dit quelle valeur est fausse.',
  },
  'tva-base-non-corrigee': {
    concept: 'controle-coherence',
    libelle: 'Calculer la TVA sur une base erronée non corrigée.',
  },
  'tva-calculee-sur-ttc': {
    concept: 'pourcentage',
    libelle: 'Appliquer le taux de TVA comme si la base était un montant TTC.',
  },
  'reference-relative-non-figee': {
    concept: 'tableur',
    libelle:
      'Recopier une formule dont une référence fixe n’est pas figée ($) : elle glisse d’une ligne à chaque recopie.',
  },
  'valeur-saisie-sans-formule': {
    concept: 'tableur',
    libelle:
      'Taper un résultat calculé ailleurs au lieu d’une formule qui cite les cellules.',
  },
  'formule-non-recopiable': {
    concept: 'tableur',
    libelle:
      'Écrire une formule différente à chaque ligne au lieu d’une formule recopiable.',
  },
};

const CONFUSIONS_DU_B2_02 = {
  'moyenne-lue-comme-mediane': {
    concept: 'mediane',
    libelle:
      'Croire que la moyenne partage la série en deux moitiés d’effectifs égaux.',
  },
  'mediane-sans-tri': {
    concept: 'mediane',
    libelle:
      'Prendre la valeur du milieu de la liste sans avoir trié les valeurs.',
  },
  'mediane-rang-pair': {
    concept: 'mediane',
    libelle:
      'Pour un effectif pair, retenir une seule des deux valeurs centrales au lieu de leur demi-somme.',
  },
  'valeur-extreme-ignoree': {
    concept: 'choix-du-resume',
    libelle:
      'Résumer par la moyenne une série tirée par une valeur extrême, sans le signaler.',
  },
  'valeur-extreme-supprimee': {
    concept: 'choix-du-resume',
    libelle:
      'Retirer une valeur extrême gênante sans pièce qui prouve qu’elle est une erreur.',
  },
  'quartile-moitie-de-mediane': {
    concept: 'quartiles',
    libelle:
      'Calculer un quartile à partir de la médiane (sa moitié, ou la médiane plus la moitié) au lieu de chercher la valeur qui laisse un quart de l’effectif en dessous.',
  },
  'boite-lue-comme-effectif': {
    concept: 'boite-a-moustaches',
    libelle:
      'Croire qu’une partie plus longue de la boîte contient davantage de valeurs.',
  },
  'ecart-type-population-echantillon': {
    concept: 'ecart-type',
    libelle:
      'Confondre l’écart-type de la population (division par n) et l’écart-type estimé sur un échantillon (division par n − 1).',
  },
  'variance-confondue-avec-ecart-type': {
    concept: 'ecart-type',
    libelle:
      'Donner pour écart-type la variance, exprimée dans le carré de l’unité, ou un nombre tiré d’elle sans racine carrée, comme sa moitié : l’écart-type est la racine carrée de la variance.',
  },
  'etendue-prise-pour-dispersion': {
    concept: 'dispersion',
    libelle:
      'Juger la dispersion sur la seule étendue, qui ne dépend que des deux valeurs extrêmes.',
  },
  'meme-moyenne-meme-serie': {
    concept: 'dispersion',
    libelle:
      'Conclure que deux séries de même moyenne se ressemblent, sans regarder leur dispersion.',
  },
  'centre-de-classe-oublie': {
    concept: 'moyenne',
    libelle:
      'Calculer la moyenne de données groupées avec une borne des classes au lieu de leur centre.',
  },
};

const CONFUSIONS_DES_DEUX_VARIABLES = {
  'point-moyen-confondu': { concept: 'nuage-de-points' },
  'correlation-lue-comme-pente': { concept: 'correlation' },
  'correlation-jugee-au-signe': { concept: 'correlation' },
  'pente-ordonnee-inversees': { concept: 'ajustement-affine' },
  'rang-pris-pour-annee': { concept: 'prevision' },
  'extrapolation-sans-reserve': { concept: 'prevision' },
  'seuil-mal-arrondi': { concept: 'prevision' },
};

const CONFUSIONS_DU_B2_03 = {
  'ou-lu-exclusif': { concept: 'connecteur' },
  'implication-lue-comme-equivalence': { concept: 'connecteur' },
  'borne-stricte-large': { concept: 'proposition' },
  'negation-sans-morgan': { concept: 'negation' },
  'negation-comparaison': { concept: 'negation' },
  'negation-pour-tout-en-aucun': { concept: 'quantificateur' },
  'negation-il-existe-gardee': { concept: 'quantificateur' },
  'ordre-quantificateurs-inverse': { concept: 'quantificateur' },
  'critere-sans-guillemets': { concept: 'tableur' },
  'ou-compte-deux-fois': { concept: 'connecteur' },
  'et-traduit-par-ou': { concept: 'connecteur' },
};

const CONFUSIONS_DU_B2_04 = {
  'rang-decale': { concept: 'suite-arithmetique' },
  'rang-confondu-avec-annee': { concept: 'algorithme-de-seuil' },
  'nature-de-suite-confondue': { concept: 'suite-geometrique' },
  'condition-tant-que-inversee': { concept: 'algorithme-de-seuil' },
  'nombre-de-termes-decale': { concept: 'somme-de-termes' },
  'terme-pris-pour-somme': { concept: 'somme-de-termes' },
};

const CONFUSIONS_DU_B2_05 = {
  'interets-simples-au-lieu-de-composes': { concept: 'interets-composes' },
  'actualisation-inversee': { concept: 'valeur-actuelle' },
  'versements-sans-interets': { concept: 'annuites' },
  'versements-places-toute-la-duree': { concept: 'annuites' },
  'interets-sur-capital-initial': { concept: 'tableau-d-amortissement' },
  'annuite-confondue-avec-amortissement': {
    concept: 'tableau-d-amortissement',
  },
  'cout-credit-confondu-avec-total-rembourse': { concept: 'cout-du-credit' },
  'capital-de-vpm-non-signe': { concept: 'tableur' },
};

const CONFUSIONS_DU_B2_06 = {
  'exponentielle-lue-comme-produit': { concept: 'fonction-exponentielle' },
  'signe-de-k-ignore': { concept: 'fonction-exponentielle' },
  'k-confondu-avec-taux': { concept: 'fonction-exponentielle' },
  'ln-produit-en-produit': { concept: 'logarithme-neperien' },
  'log-decimal-au-lieu-de-ln': { concept: 'logarithme-neperien' },
  'seuil-par-division': { concept: 'resolution-par-logarithme' },
  'sens-inegalite-ln-negatif': { concept: 'resolution-par-logarithme' },
  'ajustement-affine-sur-y': { concept: 'ajustement-exponentiel' },
  'ordonnee-non-exponentiee': { concept: 'ajustement-exponentiel' },
};

const CONFUSIONS_DU_B2_07 = {
  'exposant-non-descendu': { concept: 'fonction-derivee' },
  'constante-non-annulee': { concept: 'fonction-derivee' },
  'valeur-et-pente-confondues': { concept: 'fonction-derivee' },
  'derivee-de-l-exponentielle-sans-k': { concept: 'fonction-derivee' },
  'signe-de-f-pour-variations': { concept: 'variations-d-une-fonction' },
  'extremum-sans-changement-de-signe': { concept: 'optimisation' },
  'abscisse-pour-extremum': { concept: 'optimisation' },
  'bornes-oubliees': { concept: 'optimisation' },
  'contrainte-ignoree': { concept: 'optimisation' },
};

const CONCEPTS_ATTENDUS_DU_B2_08 = [
  'derivees-composees',
  'fonctions-economiques',
  'resolution-approchee',
];

const CONFUSIONS_DU_B2_08 = {
  'produit-derive-terme-a-terme': { concept: 'derivees-composees' },
  'quotient-signe-inverse': { concept: 'derivees-composees' },
  'quotient-sans-carre': { concept: 'derivees-composees' },
  'u-prime-oublie': { concept: 'derivees-composees' },
  'cout-moyen-et-marginal-confondus': { concept: 'fonctions-economiques' },
  'recette-sans-prix': { concept: 'fonctions-economiques' },
  'nombre-de-solutions-sans-variations': { concept: 'resolution-approchee' },
  'balayage-mal-encadre': { concept: 'resolution-approchee' },
  'dichotomie-mauvaise-moitie': { concept: 'resolution-approchee' },
};

const CONCEPTS_ATTENDUS_DU_B2_09 = [
  'probabilite-d-un-evenement',
  'probabilite-conditionnelle',
  'probabilites-totales',
  'independance',
];

const CONFUSIONS_DU_B2_09 = {
  'complementaire-oublie': { concept: 'probabilite-d-un-evenement' },
  'reunion-sans-intersection': { concept: 'probabilite-d-un-evenement' },
  'intersection-pour-conditionnelle': {
    concept: 'probabilite-conditionnelle',
  },
  'conditionnelle-inversee': { concept: 'probabilite-conditionnelle' },
  'mauvais-total-du-tableau': { concept: 'probabilite-conditionnelle' },
  'condition-ignoree': { concept: 'probabilite-conditionnelle' },
  'branches-additionnees': { concept: 'probabilite-conditionnelle' },
  'totales-sans-ponderation': { concept: 'probabilites-totales' },
  'totales-incompletes': { concept: 'probabilites-totales' },
  'independance-et-incompatibilite-confondues': { concept: 'independance' },
  'independance-sans-calcul': { concept: 'independance' },
};

const CONFUSIONS_DU_B3_01 = {
  'reference-absolue-ignoree': { concept: 'reference-de-cellule' },
  'identifiant-pris-pour-nombre': { concept: 'jeu-de-donnees' },
  'lignes-comptees-pour-commandes': { concept: 'granularite' },
  'libelle-pris-pour-cle': { concept: 'cle-et-relation' },
  'suspect-corrige-sans-validation': { concept: 'qualite-des-donnees' },
  'texte-pris-pour-nombre': { concept: 'nettoyage' },
  'doublons-supprimes-sur-une-colonne': { concept: 'nettoyage' },
  'plage-recherche-non-figee': { concept: 'recherche-dans-une-table' },
  'critere-mal-ecrit': { concept: 'agregation-conditionnelle' },
  'jours-calendaires-pour-ouvres': { concept: 'calcul-sur-dates' },
  'plage-fixe-au-lieu-de-tableau': { concept: 'tableau-croise-dynamique' },
  'pourcentage-du-mauvais-total': { concept: 'tableau-croise-dynamique' },
  'graphique-sans-question': { concept: 'choix-du-graphique' },
  'objectif-annuel-pour-cumul': { concept: 'tableau-de-bord' },
  'evolution-sur-annee-pleine': { concept: 'tableau-de-bord' },
  'kpi-sans-contexte': { concept: 'tableau-de-bord' },
  'periode-mal-delimitee': { concept: 'agregation-conditionnelle' },
  'commandes-comptees-pour-lignes': { concept: 'granularite' },
  'type-de-variable-confondu': { concept: 'jeu-de-donnees' },
  'espaces-non-supprimes': { concept: 'nettoyage' },
  'part-douteuse-estimee-sans-mesure': { concept: 'qualite-des-donnees' },
  'cle-prise-pour-categorie': { concept: 'cle-et-relation' },
  'correction-certaine-renvoyee-a-un-humain': {
    concept: 'qualite-des-donnees',
  },
  'famille-de-probleme-mal-nommee': { concept: 'agregation-conditionnelle' },
  'bornes-comptees-dans-le-delai': { concept: 'calcul-sur-dates' },
  'tcd-filtre-ou-dates-mal-groupees': { concept: 'tableau-croise-dynamique' },
  'detail-au-lieu-de-synthese': { concept: 'tableau-de-bord' },
  'en-tete-compte-comme-ligne': { concept: 'jeu-de-donnees' },
  'controle-apres-correction': { concept: 'qualite-des-donnees' },
  'pourcentage-du-total-de-colonne': { concept: 'tableau-croise-dynamique' },
  'mediane-sur-liste-trop-large': { concept: 'indicateur-statistique' },
};

const CONFUSIONS_DES_TRIS = {
  'chiffre-lisible-juge-ambigu': {
    concept: 'contrat-de-lecture',
    libelle:
      'Juger ambigu un chiffre dont le libellé dit ce qu’il mesure, sa base et sa période : il se lit tel quel, et une unité mal écrite se corrige.',
  },
  'retraitement-superflu': {
    concept: 'contrat-de-lecture',
    libelle:
      'Vouloir retraiter deux valeurs qui ont déjà la même unité, le même périmètre et la même période : elles se comparent directement.',
  },
  'comparaison-possible-refusee': {
    concept: 'contrat-de-lecture',
    libelle:
      'Renoncer à comparer deux valeurs alors qu’aucune donnée ne manque : elles se comparent directement, ou après un calcul sur les données disponibles (passer du TTC au HT, changer d’unité, retirer une partie du périmètre).',
  },
  'retraitement-sans-donnee': {
    concept: 'contrat-de-lecture',
    libelle:
      'Croire qu’un calcul remplace une donnée qui manque : sans la définition, la période ou le périmètre qui rendraient deux valeurs comparables, aucun retraitement ne suffit, il faut chercher la donnée.',
  },
  'preuve-externe-superflue': {
    concept: 'controle-coherence',
    libelle:
      'Chercher une pièce ou une donnée détaillée pour une anomalie que le document suffit à trancher : compléter l’unité, la période et la source, refaire le calcul ou refaire le graphique.',
  },
  'identifiant-range-sous-un-autre-type': {
    concept: 'jeu-de-donnees',
    libelle:
      'Ranger un identifiant parmi les dates ou les booléens : c’est un code attribué par le système, qui désigne une seule fiche, et on ne fait que le compter ou relier les tables par lui.',
  },
  'erreur-certaine-jugee-douteuse': {
    concept: 'qualite-des-donnees',
    libelle:
      'Juger seulement douteuse une donnée certainement fausse : une valeur qui viole une règle du fichier (format, doublon exact, calcul, référentiel, ordre des dates) est fausse, même quand sa bonne valeur reste à demander.',
  },
  'donnee-douteuse-jugee-fausse': {
    concept: 'qualite-des-donnees',
    libelle:
      'Déclarer fausse une donnée seulement douteuse : une valeur inhabituelle mais possible peut être juste, et seul qui l’a saisie peut le dire.',
  },
};

describe('libelleDeConcept', () => {
  it('nomme chaque concept de la banque autrement que par son identifiant', () => {
    expect(CONCEPTS.filter((id) => libelleDeConcept(id) === id)).toEqual([]);
    expect(libelleDeConcept('suite-geometrique')).toBe('Suite géométrique');
  });

  it('rend l identifiant tel quel quand le concept est inconnu ou hérité', () => {
    expect(libelleDeConcept('interet-simple')).toBe('interet-simple');
    expect(libelleDeConcept('toString')).toBe('toString');
  });
});

describe('CONCEPTS', () => {
  it('fige les quatorze concepts du B2-01 dans leur ordre', () => {
    expect(CONCEPTS.slice(0, 14)).toEqual([...CONCEPTS_DU_B2_01]);
  });

  it('ajoute à la suite les douze concepts du B2-02, les quatre de deux variables en dernier', () => {
    expect(CONCEPTS.slice(14, 26)).toEqual([...CONCEPTS_DU_B2_02]);
    expect(CONCEPTS_DU_B2_02).toEqual([
      'serie-statistique',
      'moyenne',
      'mediane',
      'quartiles',
      'dispersion',
      'ecart-type',
      'boite-a-moustaches',
      'choix-du-resume',
      'nuage-de-points',
      'correlation',
      'ajustement-affine',
      'prevision',
    ]);
  });

  it('B207-M7 · ajoute à la suite les trois concepts de dérivée et d’optimisation du B2-07', () => {
    const premier = CONCEPTS.indexOf('fonction-derivee');

    expect(CONCEPTS.slice(premier, premier + 3)).toEqual([
      ...CONCEPTS_DU_B2_07,
    ]);
    expect(CONCEPTS_DU_B2_07).toEqual([
      'fonction-derivee',
      'variations-d-une-fonction',
      'optimisation',
    ]);
    expect(libelleDeConcept('variations-d-une-fonction')).toBe(
      'Variations d’une fonction',
    );
  });

  it('B302-M7 · ajoute après le B3-01 le concept de l’IA analyste du B3-02', () => {
    expect(CONCEPTS.slice(56, 57)).toEqual([...CONCEPTS_DU_B3_02]);
    expect(CONCEPTS_DU_B3_02).toEqual(['ia-analyste']);
    expect(libelleDeConcept('ia-analyste')).toBe('IA analyste de données');
  });

  it('ajoute à la suite les treize concepts de données du B3-01', () => {
    expect(CONCEPTS.slice(43, 56)).toEqual([...CONCEPTS_DU_B3_01]);
    expect(CONCEPTS_DU_B3_01).toEqual([
      'reference-de-cellule',
      'jeu-de-donnees',
      'cle-et-relation',
      'granularite',
      'qualite-des-donnees',
      'nettoyage',
      'recherche-dans-une-table',
      'agregation-conditionnelle',
      'calcul-sur-dates',
      'indicateur-statistique',
      'tableau-croise-dynamique',
      'choix-du-graphique',
      'tableau-de-bord',
    ]);
    expect(libelleDeConcept('tableau-croise-dynamique')).toBe(
      'Tableau croisé dynamique',
    );
  });

  it('ajoute à la suite les quatre concepts d’exponentielle et de logarithme du B2-06', () => {
    expect(CONCEPTS.slice(39, 43)).toEqual([...CONCEPTS_DU_B2_06]);
    expect(CONCEPTS_DU_B2_06).toEqual([
      'fonction-exponentielle',
      'logarithme-neperien',
      'resolution-par-logarithme',
      'ajustement-exponentiel',
    ]);
  });

  it('ajoute à la suite les cinq concepts de mathématiques financières du B2-05', () => {
    expect(CONCEPTS.slice(34, 39)).toEqual([...CONCEPTS_DU_B2_05]);
    expect(CONCEPTS_DU_B2_05).toEqual([
      'interets-composes',
      'valeur-actuelle',
      'annuites',
      'tableau-d-amortissement',
      'cout-du-credit',
    ]);
  });

  it('ajoute à la suite les quatre concepts de suites du B2-04', () => {
    expect(CONCEPTS.slice(30, 34)).toEqual([...CONCEPTS_DU_B2_04]);
    expect(CONCEPTS_DU_B2_04).toEqual([
      'suite-arithmetique',
      'suite-geometrique',
      'algorithme-de-seuil',
      'somme-de-termes',
    ]);
  });

  it('ajoute à la suite les quatre concepts de logique du B2-03', () => {
    expect(CONCEPTS.slice(26, 30)).toEqual([...CONCEPTS_DU_B2_03]);
    expect(CONCEPTS_DU_B2_03).toEqual([
      'proposition',
      'connecteur',
      'negation',
      'quantificateur',
    ]);
  });

  it('ajoute aux sept concepts existants les sept concepts de la V3', () => {
    expect(CONCEPTS_DU_B2_01).toEqual([
      'proportion',
      'pourcentage',
      'taux-evolution',
      'coefficient-multiplicateur',
      'evolutions-successives',
      'evolution-reciproque',
      'taux-moyen',
      'indice-base-100',
      'point-de-pourcentage',
      'moyenne-ponderee',
      'lecture-graphique',
      'controle-coherence',
      'contrat-de-lecture',
      'tableur',
    ]);
  });
});

function attendreDansLaBanque(definitions: object): void {
  expect(CONFUSIONS).toMatchObject(typographierEnProfondeur(definitions));
}

describe('CONFUSIONS', () => {
  it('ne laisse aucun nombre ni signe de ponctuation haute sécable', () => {
    for (const { libelle } of Object.values(CONFUSIONS)) {
      expect(libelle).not.toMatch(/\d %| [;:?!»]|« /);
    }
  });

  it('décrit les confusions réutilisées sans citer le cours qui les a introduites', () => {
    expect(libelleDeConfusion('coefficient-confondu-avec-taux')).toContain(
      'coefficient multiplicateur 1 + t',
    );
    expect(libelleDeConfusion('reference-relative-non-figee')).not.toContain(
      'total',
    );
  });

  it('rattache chaque confusion a un concept de la banque', () => {
    for (const confusion of Object.values(CONFUSIONS)) {
      expect(CONCEPTS).toContain(confusion.concept);
      expect(confusion.libelle.trim()).not.toBe('');
    }
  });

  it('ajoute les douze confusions du B2-02 aux trente-sept du B2-01', () => {
    expect(Object.keys(CONFUSIONS).slice(37, 49)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_02),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_02);
  });

  it('ajoute en dernier les sept confusions de deux variables, sans retirer celles de la v1', () => {
    expect(Object.keys(CONFUSIONS).slice(49, 56)).toEqual(
      Object.keys(CONFUSIONS_DES_DEUX_VARIABLES),
    );
    attendreDansLaBanque(CONFUSIONS_DES_DEUX_VARIABLES);
  });

  it('ajoute à la suite les onze confusions de logique du B2-03', () => {
    expect(Object.keys(CONFUSIONS).slice(56, 67)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_03),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_03);
  });

  it('ajoute à la suite les six confusions de suites du B2-04', () => {
    expect(Object.keys(CONFUSIONS).slice(67, 73)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_04),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_04);
  });

  it('ajoute à la suite les neuf confusions d’exponentielle et de logarithme du B2-06', () => {
    expect(Object.keys(CONFUSIONS).slice(81, 90)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_06),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_06);
  });

  it('ajoute à la suite les trente et une confusions de données du B3-01', () => {
    expect(Object.keys(CONFUSIONS).slice(90, 121)).toEqual(
      Object.keys(CONFUSIONS_DU_B3_01),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B3_01);
  });

  it('QP-15 · ajoute à la suite les huit confusions qui nomment une carte rangée dans une mauvaise case', () => {
    expect(Object.keys(CONFUSIONS).slice(121, 129)).toEqual(
      Object.keys(CONFUSIONS_DES_TRIS),
    );
    attendreDansLaBanque(CONFUSIONS_DES_TRIS);
  });

  it('ajoute après les tris la confusion d’arrondi du B1-01', () => {
    expect(Object.keys(CONFUSIONS).slice(129, 130)).toEqual(['arrondi-oublie']);
    expect(CONFUSIONS['arrondi-oublie'].concept).toBe('tableur');
  });

  it('B302-M7 · ajoute après la recopie vers la droite les deux confusions de l’IA analyste du B3-02', () => {
    expect(Object.keys(CONFUSIONS).slice(132, 134)).toEqual([
      'ia-crue-sur-parole',
      'ia-rejetee-sans-comparaison',
    ]);
    expect(CONFUSIONS['ia-crue-sur-parole'].concept).toBe('ia-analyste');
    expect(CONFUSIONS['ia-rejetee-sans-comparaison'].concept).toBe(
      'ia-analyste',
    );
    expect(libelleDeConfusion('ia-crue-sur-parole')).toContain(
      'sans le comparer au sien ni lire sa méthode',
    );
    expect(libelleDeConfusion('ia-rejetee-sans-comparaison')).toContain(
      'sans l’avoir comparé au sien',
    );
  });

  it('B207-M7 · ajoute à la suite les neuf confusions de dérivée et d’optimisation du B2-07', () => {
    const cles = Object.keys(CONFUSIONS);
    const premiere = cles.indexOf('exposant-non-descendu');

    expect(cles.slice(premiere, premiere + 9)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_07),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_07);
    expect(libelleDeConfusion('valeur-et-pente-confondues')).toContain(
      'la pente de sa courbe',
    );
    expect(libelleDeConfusion('derivee-de-l-exponentielle-sans-k')).toContain(
      '(e^(kx))′ = k e^(kx)',
    );
  });

  it('B208-06 · ajoute à la suite les trois concepts des dérivées composées, des fonctions économiques et des solutions approchées', () => {
    const concepts: readonly string[] = CONCEPTS;
    const premier = concepts.indexOf('derivees-composees');

    expect(concepts.slice(premier, premier + 3)).toEqual(
      CONCEPTS_ATTENDUS_DU_B2_08,
    );
    expect(libelleDeConcept('fonctions-economiques')).toBe(
      'Coûts, recette, offre et demande',
    );
  });

  it('B208-06 · ajoute à la suite les neuf confusions du B2-08, chacune nommant la bonne règle', () => {
    const cles = Object.keys(CONFUSIONS);
    const premiere = cles.indexOf('produit-derive-terme-a-terme');

    expect(cles.slice(premiere, premiere + 9)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_08),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_08);
    expect(libelleDeConfusion('produit-derive-terme-a-terme')).toContain(
      '(uv)′ = u′v + uv′',
    );
    expect(libelleDeConfusion('quotient-signe-inverse')).toContain('u′v − uv′');
    expect(libelleDeConfusion('u-prime-oublie')).toContain('(e^u)′ = u′e^u');
    expect(libelleDeConfusion('cout-moyen-et-marginal-confondus')).toContain(
      'C(q) ÷ q',
    );
    expect(libelleDeConfusion('dichotomie-mauvaise-moitie')).toContain(
      'change de signe',
    );
  });

  it('B209-06 · ajoute à la suite les quatre concepts des probabilités conditionnelles', () => {
    const concepts: readonly string[] = CONCEPTS;
    const premier = concepts.indexOf('probabilite-d-un-evenement');

    expect(concepts.slice(premier, premier + 4)).toEqual(
      CONCEPTS_ATTENDUS_DU_B2_09,
    );
    expect(libelleDeConcept('probabilite-conditionnelle')).toBe(
      'Probabilité conditionnelle P_A(B)',
    );
  });

  it('B209-06 · ajoute à la suite les onze confusions du B2-09, chacune nommant la bonne règle', () => {
    const cles = Object.keys(CONFUSIONS);
    const premiere = cles.indexOf('complementaire-oublie');

    expect(cles.slice(premiere, premiere + 11)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_09),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_09);
    expect(libelleDeConfusion('complementaire-oublie')).toContain(
      'P(Ā) = 1 − P(A)',
    );
    expect(libelleDeConfusion('intersection-pour-conditionnelle')).toContain(
      'P(A ∩ B) = P(A) × P_A(B)',
    );
    expect(libelleDeConfusion('mauvais-total-du-tableau')).toContain(
      'effectif de A ∩ B ÷ effectif de A',
    );
    expect(libelleDeConfusion('totales-sans-ponderation')).toContain(
      'P(B) = P(A) × P_A(B) + P(Ā) × P_Ā(B)',
    );
    expect(
      libelleDeConfusion('independance-et-incompatibilite-confondues'),
    ).toContain('P(A ∩ B) = P(A) × P(B)');
  });

  it('B207-M12 · nomme dans sens-inegalite-ln-negatif toute division par un nombre négatif, ln q compris', () => {
    const libelle = libelleDeConfusion('sens-inegalite-ln-negatif');

    expect(libelle).toContain('en divisant par un nombre négatif');
    expect(libelle).toContain('ln q');
    expect(CONFUSIONS['sens-inegalite-ln-negatif'].concept).toBe(
      'resolution-par-logarithme',
    );
  });

  it('B102-M7 · ajoute après l’arrondi les deux confusions de la recopie vers la droite', () => {
    expect(Object.keys(CONFUSIONS).slice(130, 132)).toEqual([
      'reference-non-figee-en-ligne',
      'formule-non-recopiable-en-ligne',
    ]);
    expect(CONFUSIONS['reference-non-figee-en-ligne'].concept).toBe('tableur');
    expect(libelleDeConfusion('reference-non-figee-en-ligne')).toContain(
      'd’une colonne à chaque recopie',
    );
    expect(CONFUSIONS['formule-non-recopiable-en-ligne'].concept).toBe(
      'tableur',
    );
    expect(libelleDeConfusion('formule-non-recopiable-en-ligne')).toContain(
      'à chaque colonne',
    );
  });

  it('B103-M8 · nomme la synthèse du TCD erronée et le rang de quartile arrondi au-dessous', () => {
    expect(CONFUSIONS['synthese-des-valeurs-erronee'].concept).toBe(
      'tableau-croise-dynamique',
    );
    expect(libelleDeConfusion('synthese-des-valeurs-erronee')).toContain(
      'par Nombre ou par Moyenne',
    );
    expect(CONFUSIONS['rang-de-quartile-arrondi-par-defaut'].concept).toBe(
      'quartiles',
    );
    expect(libelleDeConfusion('rang-de-quartile-arrondi-par-defaut')).toContain(
      'toujours à l’entier supérieur',
    );
  });

  it('B105-M6 · nomme l’implication jugée fausse dès que sa condition l’est', () => {
    expect(Object.keys(CONFUSIONS)).toContain(
      'implication-fausse-si-premisse-fausse',
    );
    expect(CONFUSIONS['implication-fausse-si-premisse-fausse'].concept).toBe(
      'connecteur',
    );
    expect(
      libelleDeConfusion('implication-fausse-si-premisse-fausse'),
    ).toContain('que lorsque P est vraie et Q fausse');
  });

  it('B102-M7 · garde tels quels les libellés de la recopie vers le bas', () => {
    expect(libelleDeConfusion('reference-relative-non-figee')).toContain(
      'd’une ligne à chaque recopie',
    );
    expect(libelleDeConfusion('formule-non-recopiable')).toContain(
      'à chaque ligne',
    );
  });

  it('QP-15 · nomme chacune des mauvaises cases d un tri du B3-01 qui cite une confusion existante', () => {
    expect(libelleDeConfusion('type-de-variable-confondu')).toContain(
      'un booléen ou une catégorie sous un autre type',
    );
    expect(libelleDeConfusion('libelle-pris-pour-cle')).toContain(
      'Prendre un nom ou une ville pour un identifiant',
    );
    expect(libelleDeConfusion('suspect-corrige-sans-validation')).toContain(
      'ou une erreur certaine dont la bonne valeur n’est pas dans le fichier',
    );
    expect(
      libelleDeConfusion('correction-certaine-renvoyee-a-un-humain'),
    ).toContain('une formule ou un outil du tableur la corrige');
  });

  it.each(Object.entries(ERREURS_CITEES_PAR_LES_PIEGES))(
    'QP-10 · %s nomme chacune des erreurs qui la citent',
    (id, erreurs) => {
      const libelle = sansTypographie(libelleDeConfusion(id) ?? '');

      for (const erreur of erreurs) {
        expect(libelle).toContain(erreur);
      }
    },
  );

  it('distingue la lecture du $ d une formule recopiée de l oubli du $', () => {
    expect(libelleDeConfusion('reference-absolue-ignoree')).not.toBe(
      libelleDeConfusion('reference-relative-non-figee'),
    );
    expect(libelleDeConfusion('critere-mal-ecrit')).not.toContain('guillemets');
  });

  it('nomme chaque sens de la granularité par sa propre confusion', () => {
    expect(libelleDeConfusion('lignes-comptees-pour-commandes')).toContain(
      'quand on cherche les commandes',
    );
    expect(libelleDeConfusion('commandes-comptees-pour-lignes')).toContain(
      'quand on cherche ses lignes',
    );
  });

  it('impute l écart des villes aux espaces, le comptage d Excel ignorant la casse', () => {
    expect(libelleDeConfusion('espaces-non-supprimes')).toContain(
      'SUPPRESPACE',
    );
    expect(libelleDeConfusion('type-de-variable-confondu')).not.toContain(
      'identifiant',
    );
  });

  it('laisse au TCD le filtre resté actif et les années réunies, à la période agrégée la table entière', () => {
    expect(libelleDeConfusion('periode-mal-delimitee')).not.toContain('filtre');
    expect(libelleDeConfusion('tcd-filtre-ou-dates-mal-groupees')).toContain(
      'dont un filtre manque ou reste actif',
    );
  });

  it('nomme la médiane d une liste trop large par son résultat, qu un critère oublié ou MEDIANE sous un filtre l élargisse', () => {
    const libelle = libelleDeConfusion('mediane-sur-liste-trop-large');

    expect(libelle).toContain('liste trop large');
    expect(libelle).toContain('un critère oublié');
    expect(libelle).toContain('MEDIANE compte aussi les lignes masquées');
    expect(libelle).toContain(
      'AGREGAT(12;5;plage) ne garde que les lignes visibles',
    );
  });

  it('décrit l identifiant par les chiffres qu il contient et le piège d objectif par la table entière', () => {
    expect(libelleDeConfusion('identifiant-pris-pour-nombre')).toContain(
      'contient des chiffres',
    );
    expect(libelleDeConfusion('objectif-annuel-pour-cumul')).toContain(
      'tous les objectifs',
    );
  });

  it('ajoute à la suite les huit confusions de mathématiques financières du B2-05', () => {
    expect(Object.keys(CONFUSIONS).slice(73, 81)).toEqual(
      Object.keys(CONFUSIONS_DU_B2_05),
    );
    attendreDansLaBanque(CONFUSIONS_DU_B2_05);
  });

  it('conserve les huit confusions existantes et ajoute les vingt-neuf de la V3', () => {
    attendreDansLaBanque(CONFUSIONS_AJOUTEES_PAR_LA_V3);
    expect(Object.keys(CONFUSIONS).slice(0, 8)).toEqual([
      'hausse-baisse-symetriques',
      'taux-successifs-additionnes',
      'reciproque-meme-taux',
      'base-arrivee',
      'ecart-absolu-au-lieu-du-taux',
      'coefficient-confondu-avec-taux',
      'taux-valeur-facteur-cent',
      'raisonnement-additif',
    ]);
  });
});

describe('libelleDeConfusion', () => {
  it('rend le libelle d une confusion connue', () => {
    expect(libelleDeConfusion('hausse-baisse-symetriques')).toBe(
      CONFUSIONS['hausse-baisse-symetriques'].libelle,
    );
  });

  it('rend null pour un identifiant inconnu ou herite', () => {
    expect(libelleDeConfusion('inconnue')).toBeNull();
    expect(libelleDeConfusion('toString')).toBeNull();
  });
});

describe('libelleLisible', () => {
  it('rend le libelle d une confusion connue', () => {
    expect(libelleLisible('hausse-baisse-symetriques')).toBe(
      CONFUSIONS['hausse-baisse-symetriques'].libelle,
    );
  });

  it('rend l identifiant tel quel quand la confusion est inconnue', () => {
    expect(libelleLisible('inconnue')).toBe('inconnue');
  });

  it('rend null quand aucune confusion n est reconnue', () => {
    expect(libelleLisible(null)).toBeNull();
  });
});

describe('phraseDeConfusion', () => {
  it.each([
    ['base-arrivee', CONFUSIONS['base-arrivee'].phrase],
    ['inconnue', null],
    ['toString', null],
    [null, null],
  ])('%s → %s', (confusion, attendue) => {
    expect(phraseDeConfusion(confusion)).toBe(attendue);
  });

  it('écrit une phrase propre à chaque confusion, en 110 signes au plus', () => {
    const phrases = Object.values(CONFUSIONS).map(({ phrase }) => phrase);
    expect(new Set(phrases).size).toBe(phrases.length);
    expect(phrases.filter((phrase) => phrase.length > 110)).toEqual([]);
  });
});

describe('detailsLisibles', () => {
  it('remplace la confusion de chaque detail par la phrase ecrite pour l etudiant', () => {
    expect(
      detailsLisibles([
        { cle: 'B2', juste: false, confusion: 'hausse-baisse-symetriques' },
        { cle: 'B3', juste: true, confusion: null },
      ]),
    ).toEqual([
      {
        cle: 'B2',
        juste: false,
        libelleConfusion: CONFUSIONS['hausse-baisse-symetriques'].phrase,
      },
      { cle: 'B3', juste: true, libelleConfusion: null },
    ]);
  });
});
