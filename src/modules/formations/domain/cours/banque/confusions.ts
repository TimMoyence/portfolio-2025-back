import { typographierEnProfondeur } from '../formule/Typographie';
import type { ConceptId } from './concepts';

interface DefinitionConfusion {
  readonly concept: ConceptId;
  readonly libelle: string;
  readonly phrase: string;
}

const DEFINITIONS = {
  'hausse-baisse-symetriques': {
    phrase:
      'La baisse porte-t-elle sur la même valeur que la hausse ? Refaites le calcul en deux étapes.',
    concept: 'evolutions-successives',
    libelle:
      'Croire qu’une hausse puis une baisse du même pourcentage ramènent à la valeur de départ.',
  },
  'taux-successifs-additionnes': {
    phrase:
      'Le deuxième taux s’applique à une valeur déjà modifiée. Quel calcul enchaîne deux évolutions ?',
    concept: 'evolutions-successives',
    libelle:
      'Additionner des taux successifs au lieu de multiplier les coefficients.',
  },
  'reciproque-meme-taux': {
    phrase:
      'Partez de la valeur d’arrivée : par quoi faut-il la multiplier pour retrouver celle de départ ?',
    concept: 'evolution-reciproque',
    libelle:
      'Croire que le même pourcentage en sens inverse ramène au départ, qu’il soit le taux d’une évolution ou la somme de taux successifs : on revient au départ en divisant par le coefficient multiplicateur.',
  },
  'base-arrivee': {
    phrase:
      'Une évolution se compare à une valeur de référence. Laquelle : celle du début ou celle de la fin ?',
    concept: 'taux-evolution',
    libelle:
      'Diviser l’écart par la valeur d’arrivée au lieu de la valeur de départ.',
  },
  'ecart-absolu-au-lieu-du-taux': {
    phrase:
      'Vous avez l’écart en valeur. Que représente-t-il par rapport à la valeur de départ ?',
    concept: 'taux-evolution',
    libelle: 'Donner l’écart en valeur au lieu du taux en pourcentage.',
  },
  'coefficient-confondu-avec-taux': {
    phrase:
      'Vérifiez ce qui est demandé : le taux, ou le nombre par lequel on multiplie ?',
    concept: 'coefficient-multiplicateur',
    libelle:
      'Confondre le taux d’évolution t et le coefficient multiplicateur 1 + t (pour + 15 % : 0,15 et 1,15).',
  },
  'taux-valeur-facteur-cent': {
    phrase:
      'Regardez l’unité : votre nombre est-il en pourcentage ou en écriture décimale ?',
    concept: 'pourcentage',
    libelle:
      'Confondre le taux 70 % et la valeur 0,7 : le résultat est décalé d’un facteur 100.',
  },
  'raisonnement-additif': {
    phrase:
      'Si une quantité double, l’autre augmente-t-elle d’un nombre fixe ou double-t-elle aussi ?',
    concept: 'proportion',
    libelle:
      'Raisonner par addition là où la situation est proportionnelle : ajouter un écart constant, ou additionner les taux de plusieurs composantes pour obtenir un taux global.',
  },
  'proportion-confondue-avec-evolution': {
    phrase:
      'S’agit-il d’une part dans un total ou d’un changement entre deux dates ?',
    concept: 'pourcentage',
    libelle:
      'Confondre un pourcentage de proportion (part d’un total) et un pourcentage d’évolution (variation par rapport à une valeur de départ).',
  },
  'points-confondus-avec-pourcentage': {
    phrase:
      'Comparez-vous deux taux par soustraction ou par division ? L’unité n’est pas la même.',
    concept: 'point-de-pourcentage',
    libelle:
      'Confondre l’écart entre deux taux, qui se mesure en points, et un pourcentage, part d’un total ou évolution relative, qui se mesure en %.',
  },
  'population-reference-ignoree': {
    phrase:
      'Ces deux pourcentages portent-ils sur le même ensemble de départ ?',
    concept: 'proportion',
    libelle:
      'Comparer ou confondre deux proportions calculées sur des populations de référence différentes.',
  },
  'base-inversee': {
    phrase:
      'Qui est la partie, qui est le total ? Relisez le sens de votre division.',
    concept: 'proportion',
    libelle:
      'Diviser le total par la partie au lieu de la partie par le total.',
  },
  'sens-de-variation': {
    phrase:
      'La valeur monte-t-elle ou descend-elle ? Votre résultat doit dire la même chose.',
    concept: 'taux-evolution',
    libelle:
      'Se tromper sur le sens d’une variation : oublier le signe moins d’une baisse, traduire une baisse par le coefficient 1 + t au lieu de 1 − t, ou juger croissante une suite géométrique de raison positive, qui ne croît que si sa raison dépasse 1.',
  },
  'coefficient-global-mal-interprete': {
    phrase:
      'Comparez votre coefficient à 1 : de combien s’en écarte-t-il, et dans quel sens ?',
    concept: 'evolutions-successives',
    libelle:
      'Mal traduire un coefficient global en taux (0,99 correspond à une baisse de 1 %).',
  },
  'rythme-confondu-avec-niveau': {
    phrase:
      'La hausse ralentit : cela dit-il que les prix baissent, ou qu’ils montent moins vite ?',
    concept: 'indice-base-100',
    libelle:
      'Confondre désinflation et des prix stables ou en baisse : quand la hausse des prix ralentit (désinflation), les prix continuent de monter ; ils ne baissent qu’en déflation.',
  },
  'indice-lu-comme-taux': {
    phrase:
      'Un indice part de 100. Que reste-t-il de votre nombre une fois ce départ pris en compte ?',
    concept: 'indice-base-100',
    libelle:
      'Lire un indice comme un taux (112,68 au lieu de +12,68 %) ou l’inverse.',
  },
  'indice-lu-comme-valeur': {
    phrase:
      'Un indice n’a pas d’unité. À quoi compare-t-il la valeur de cette année ?',
    concept: 'indice-base-100',
    libelle: 'Lire un indice comme un prix ou un montant.',
  },
  'taux-moyen-arithmetique': {
    phrase:
      'Appliquez votre taux à chaque période : retrouvez-vous bien la valeur d’arrivée ?',
    concept: 'taux-moyen',
    libelle:
      'Prendre pour taux moyen une moyenne arithmétique, le taux global divisé par le nombre de périodes ou la moyenne des taux de chaque période, au lieu de la racine n-ième du coefficient global.',
  },
  'moyenne-simple-des-taux': {
    phrase:
      'Les groupes ont-ils tous la même taille ? Leurs taux pèsent-ils alors autant ?',
    concept: 'moyenne-ponderee',
    libelle:
      'Faire la moyenne simple de taux au lieu de les pondérer par leurs bases.',
  },
  'hausse-base-baisse-taux': {
    phrase: 'Le total augmente, mais que fait la partie pendant ce temps ?',
    concept: 'moyenne-ponderee',
    libelle:
      'Croire qu’une hausse du total fait mécaniquement baisser un taux.',
  },
  'axe-tronque-lu-comme-ecart': {
    phrase:
      'Avant de comparer les hauteurs, regardez où commence l’axe et ce que vaut une graduation.',
    concept: 'lecture-graphique',
    libelle:
      'Lire ou construire un graphique sans tenir compte de l’origine et de l’amplitude de l’axe : juger un écart à la hauteur des barres, tronquer l’axe ou supprimer ses graduations, ou renoncer à lire un écart que les graduations permettent de mesurer.',
  },
  'correlation-prise-pour-causalite': {
    phrase:
      'Deux courbes bougent ensemble : qu’est-ce que cela prouve vraiment ?',
    concept: 'lecture-graphique',
    libelle:
      'Tirer de deux évolutions simultanées, ou d’un coefficient de corrélation proche de 1, une conclusion qu’ils ne prouvent pas : une cause, l’absence de cause ou la poursuite de la tendance.',
  },
  'forme-inadaptee': {
    phrase:
      'Que faut-il voir d’abord : une évolution, une répartition, une comparaison ? Quel graphique la montre ?',
    concept: 'lecture-graphique',
    libelle:
      'Choisir une forme de graphique qui ne montre pas la relation demandée.',
  },
  'titre-interpretatif': {
    phrase:
      'Votre phrase décrit-elle ce qui est mesuré, ou donne-t-elle déjà un avis ?',
    concept: 'lecture-graphique',
    libelle:
      'Choisir un titre ou une phrase de lecture qui conclut au lieu de décrire la mesure.',
  },
  'unite-manquante-ignoree': {
    phrase:
      'Un lecteur saurait-il de quoi on parle, en quelle unité et pour quelle période ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Accepter ou produire un chiffre, un titre ou une légende sans sa définition, son unité, sa base ou sa période.',
  },
  'bases-incompatibles': {
    phrase:
      'Ces valeurs ont-elles la même période, le même périmètre et la même base ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Comparer directement des valeurs de périodes, de périmètres ou de bases (HT/TTC, unités) différents, sans les retraiter ni chercher la donnée comparable.',
  },
  'valeur-confondue-avec-taux': {
    phrase:
      'S’agit-il d’euros ou d’un pourcentage ? Que permet de conclure chacun ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Confondre un montant et un taux : conclure sur une rentabilité à partir d’un montant, lire un montant comme un pourcentage ou un écart en points, ou un pourcentage comme un montant.',
  },
  'ca-confondu-avec-marge': {
    phrase:
      'La question porte-t-elle sur ce qui est vendu ou sur ce qui reste après les coûts ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Utiliser le chiffre d’affaires là où la question porte sur la marge.',
  },
  'marque-confondue-avec-marge': {
    phrase:
      'La marge est la même : à quel prix la compare-t-on ici, l’achat ou la vente ?',
    concept: 'pourcentage',
    libelle:
      'Confondre le taux de marque (marge ÷ prix de vente HT) et le taux de marge (marge ÷ coût d’achat HT).',
  },
  'total-concordant-vaut-preuve': {
    phrase:
      'Deux erreurs peuvent-elles se compenser ? Que dit alors le total des lignes ?',
    concept: 'controle-coherence',
    libelle:
      'Juger les lignes sur les seuls totaux : croire qu’un total exact garantit chaque ligne, ou conclure à l’absence d’erreur malgré un écart entre deux totaux.',
  },
  'indice-pris-pour-preuve': {
    phrase: 'Ce signe oriente la recherche. Suffit-il à prouver l’erreur ?',
    concept: 'controle-coherence',
    libelle:
      'Traiter un indice de recherche (écart multiple de 9) comme une preuve.',
  },
  'controle-non-discriminant': {
    phrase:
      'Votre contrôle dit-il quelle valeur est fausse, ou seulement qu’il y a un écart ?',
    concept: 'controle-coherence',
    libelle:
      'Se contenter d’un contrôle ou d’un calcul qui ne localise ni ne tranche l’anomalie, en jugeant un écart négligeable ou en ne calculant que l’effet de l’écart, au lieu de remonter à la pièce qui dit quelle valeur est fausse.',
  },
  'tva-base-non-corrigee': {
    phrase:
      'La base du calcul est-elle juste ? Corrigez-la avant de calculer la taxe.',
    concept: 'controle-coherence',
    libelle: 'Calculer la TVA sur une base erronée non corrigée.',
  },
  'tva-calculee-sur-ttc': {
    phrase: 'Le taux de TVA s’applique à quel montant : avec ou sans la taxe ?',
    concept: 'pourcentage',
    libelle: 'Appliquer le taux de TVA comme si la base était un montant TTC.',
  },
  'reference-relative-non-figee': {
    phrase:
      'Recopiez la formule d’une ligne : chaque référence doit-elle descendre aussi ?',
    concept: 'tableur',
    libelle:
      'Recopier une formule dont une référence fixe n’est pas figée ($) : elle glisse d’une ligne à chaque recopie.',
  },
  'valeur-saisie-sans-formule': {
    phrase:
      'Si une donnée change, votre résultat change-t-il ? Citez les cellules.',
    concept: 'tableur',
    libelle:
      'Taper un résultat calculé ailleurs au lieu d’une formule qui cite les cellules.',
  },
  'formule-non-recopiable': {
    phrase:
      'Cherchez une seule formule, juste sur la première ligne et sur toutes les suivantes.',
    concept: 'tableur',
    libelle:
      'Écrire une formule différente à chaque ligne au lieu d’une formule recopiable.',
  },
  'moyenne-lue-comme-mediane': {
    phrase:
      'La moyenne dépend de toutes les valeurs. Coupe-t-elle forcément le groupe en deux ?',
    concept: 'mediane',
    libelle:
      'Croire que la moyenne partage la série en deux moitiés d’effectifs égaux.',
  },
  'mediane-sans-tri': {
    phrase:
      'Dans quel ordre sont vos valeurs avant de prendre celle du milieu ?',
    concept: 'mediane',
    libelle:
      'Prendre la valeur du milieu de la liste sans avoir trié les valeurs.',
  },
  'mediane-rang-pair': {
    phrase:
      'Combien y a-t-il de valeurs ? Y en a-t-il alors une seule au milieu ?',
    concept: 'mediane',
    libelle:
      'Pour un effectif pair, retenir une seule des deux valeurs centrales au lieu de leur demi-somme.',
  },
  'valeur-extreme-ignoree': {
    phrase:
      'Une valeur est-elle très loin des autres ? Que fait-elle à la moyenne ?',
    concept: 'choix-du-resume',
    libelle:
      'Résumer par la moyenne une série tirée par une valeur extrême, sans le signaler.',
  },
  'valeur-extreme-supprimee': {
    phrase: 'Cette valeur surprend. Avez-vous une preuve qu’elle est fausse ?',
    concept: 'choix-du-resume',
    libelle:
      'Retirer une valeur extrême gênante sans pièce qui prouve qu’elle est une erreur.',
  },
  'quartile-moitie-de-mediane': {
    phrase:
      'Un quartile se cherche dans la liste triée : combien de valeurs doit-il laisser avant lui ?',
    concept: 'quartiles',
    libelle:
      'Calculer un quartile à partir de la médiane (sa moitié, ou la médiane plus la moitié) au lieu de chercher la valeur qui laisse un quart de l’effectif en dessous.',
  },
  'boite-lue-comme-effectif': {
    phrase:
      'Chaque partie de la boîte contient la même part des valeurs. Que montre alors sa longueur ?',
    concept: 'boite-a-moustaches',
    libelle:
      'Croire qu’une partie plus longue de la boîte contient davantage de valeurs.',
  },
  'ecart-type-population-echantillon': {
    phrase:
      'Avez-vous toutes les valeurs ou seulement un échantillon ? La fonction n’est pas la même.',
    concept: 'ecart-type',
    libelle:
      'Confondre l’écart-type de la population (division par n) et l’écart-type estimé sur un échantillon (division par n − 1).',
  },
  'variance-confondue-avec-ecart-type': {
    phrase:
      'Votre résultat est-il dans la même unité que les données ? Il manque peut-être une étape.',
    concept: 'ecart-type',
    libelle:
      'Donner pour écart-type la variance, exprimée dans le carré de l’unité, ou un nombre tiré d’elle sans racine carrée, comme sa moitié : l’écart-type est la racine carrée de la variance.',
  },
  'etendue-prise-pour-dispersion': {
    phrase:
      'Combien de valeurs l’étendue regarde-t-elle ? Et toutes les autres ?',
    concept: 'dispersion',
    libelle:
      'Juger la dispersion sur la seule étendue, qui ne dépend que des deux valeurs extrêmes.',
  },
  'meme-moyenne-meme-serie': {
    phrase:
      'Même moyenne, mais les valeurs sont-elles aussi regroupées dans les deux séries ?',
    concept: 'dispersion',
    libelle:
      'Conclure que deux séries de même moyenne se ressemblent, sans regarder leur dispersion.',
  },
  'centre-de-classe-oublie': {
    phrase:
      'Dans une classe, quelle valeur représente le mieux tous ceux qui s’y trouvent ?',
    concept: 'moyenne',
    libelle:
      'Calculer la moyenne de données groupées avec une borne des classes au lieu de leur centre.',
  },
  'point-moyen-confondu': {
    phrase:
      'Ce point résume les deux séries. Que calcule-t-on pour les x, puis pour les y ?',
    concept: 'nuage-de-points',
    libelle:
      'Prendre pour point moyen le point du milieu du tableau, la somme des valeurs ou la moyenne de l’autre série, au lieu du point de coordonnées (x̄ ; ȳ), moyenne des x et moyenne des y.',
  },
  'correlation-lue-comme-pente': {
    phrase:
      'Ce coefficient dit-il de combien y augmente, ou si les points sont bien alignés ?',
    concept: 'correlation',
    libelle:
      'Lire le coefficient de corrélation comme la pente de la droite d’ajustement.',
  },
  'correlation-jugee-au-signe': {
    phrase:
      'Le signe donne le sens. Qu’est-ce qui dit si les points sont proches de la droite ?',
    concept: 'correlation',
    libelle:
      'Juger la qualité d’un ajustement au signe du coefficient de corrélation au lieu de sa proximité avec 1 ou −1.',
  },
  'pente-ordonnee-inversees': {
    phrase:
      'Quelle série est en y, laquelle est en x ? Et que vaut y quand x vaut 0 ?',
    concept: 'ajustement-affine',
    libelle:
      'Inverser les deux séries dans PENTE ou ORDONNEE.ORIGINE, ou confondre le coefficient de x (la pente) et la valeur pour x = 0 (l’ordonnée à l’origine), dans un sens ou dans l’autre.',
  },
  'rang-pris-pour-annee': {
    phrase:
      'Dans cette droite, que désigne x ? Regardez la ligne des rangs du tableau.',
    concept: 'prevision',
    libelle:
      'Remplacer x par l’année, ou par l’écart à l’année de départ, au lieu de son rang dans l’équation de la droite.',
  },
  'extrapolation-sans-reserve': {
    phrase:
      'Jusqu’où vont les données ? Au-delà, à quel point peut-on se fier au modèle ?',
    concept: 'prevision',
    libelle:
      'Se fier à une tendance au-delà de ce que les données permettent : la prolonger loin des données sans signaler la limite de la prévision, ou ne pas mesurer l’écart entre ce que prévoit le modèle et ce qui est observé.',
  },
  'seuil-mal-arrondi': {
    phrase:
      'Testez votre rang, puis celui d’avant : lequel est le premier à atteindre le seuil ?',
    concept: 'prevision',
    libelle:
      'Mal conclure une recherche de seuil, en gardant la solution non entière d’une inéquation, en l’arrondissant à l’entier inférieur ou en arrêtant une boucle un passage trop tôt, au lieu de retenir le premier rang entier qui atteint le seuil.',
  },
  'ou-lu-exclusif': {
    phrase:
      'Que donne le « ou » de la logique quand les deux conditions sont vraies à la fois ?',
    concept: 'connecteur',
    libelle:
      'Lire « ou » comme exclusif (l’un ou l’autre mais pas les deux), alors que le « ou » logique est vrai aussi quand les deux conditions sont vraies.',
  },
  'implication-lue-comme-equivalence': {
    phrase:
      'La phrase va de P vers Q. Dit-elle aussi quelque chose dans l’autre sens ?',
    concept: 'connecteur',
    libelle:
      'Lire « si P alors Q » comme « P si et seulement si Q » : croire que Q vrai entraîne P vrai.',
  },
  'borne-stricte-large': {
    phrase:
      'Testez la valeur juste à la limite : est-elle acceptée ou refusée ?',
    concept: 'proposition',
    libelle:
      'Confondre une inégalité stricte et une inégalité large (> et ≥) : la valeur à la borne change de camp.',
  },
  'negation-sans-morgan': {
    phrase:
      'Cherchez un cas qui contredit la phrase : faut-il que les deux conditions tombent ?',
    concept: 'negation',
    libelle:
      'Nier « P et Q » en « non P et non Q » (ou « P ou Q » en « non P ou non Q ») : la loi de Morgan échange aussi le connecteur.',
  },
  'negation-comparaison': {
    phrase:
      'Placez la valeur limite : dans la phrase de départ ou dans son contraire ?',
    concept: 'negation',
    libelle:
      'Nier une comparaison sans faire changer la borne de camp : le contraire de « x > a » est « x ≤ a » et non « x < a », celui de « x ≥ a » est « x < a » et non « x ≤ a », celui de « x < a » est « x ≥ a » et non « x > a ».',
  },
  'negation-pour-tout-en-aucun': {
    phrase:
      'Pour contredire « toutes », combien d’exceptions suffit-il de trouver ?',
    concept: 'quantificateur',
    libelle:
      'Nier « toutes vérifient P » en « aucune ne vérifie P » au lieu de « au moins une ne vérifie pas P ».',
  },
  'negation-il-existe-gardee': {
    phrase:
      'Pour contredire « il en existe un », que doit-on vérifier sur tous les autres ?',
    concept: 'quantificateur',
    libelle:
      'Nier « il existe x qui vérifie P » en « il existe x qui ne vérifie pas P » au lieu de « aucun x ne vérifie P ».',
  },
  'ordre-quantificateurs-inverse': {
    phrase:
      'Est-ce le même pour tout le monde, ou chacun peut-il avoir le sien ?',
    concept: 'quantificateur',
    libelle:
      'Échanger « pour tout … il existe » et « il existe … pour tout » : la phrase change de sens.',
  },
  'critere-sans-guillemets': {
    phrase: 'Comment le tableur distingue-t-il un texte du nom d’une cellule ?',
    concept: 'tableur',
    libelle:
      'Écrire un texte ou un critère sans guillemets dans une formule (France au lieu de "France") : le tableur renvoie une erreur.',
  },
  'ou-compte-deux-fois': {
    phrase:
      'Certaines lignes vérifient-elles les deux conditions ? Combien de fois les comptez-vous ?',
    concept: 'connecteur',
    libelle:
      'Compter « A ou B » en additionnant les A et les B : les lignes qui vérifient les deux conditions sont comptées deux fois.',
  },
  'et-traduit-par-ou': {
    phrase:
      'Une ligne qui ne remplit qu’une des conditions doit-elle être retenue ?',
    concept: 'connecteur',
    libelle:
      'Traduire une règle « et » par un « ou » (OU dans le tableur, OR en SQL) : on retient les lignes qui ne vérifient qu’une des conditions.',
  },
  'rang-decale': {
    phrase: 'Quel rang porte le premier terme ? Comptez les étapes depuis lui.',
    concept: 'suite-arithmetique',
    libelle:
      'Se décaler d’un rang : prendre le terme d’avant ou d’après, ou compter le premier terme comme le rang 1 alors qu’il porte le rang 0.',
  },
  'rang-confondu-avec-annee': {
    phrase:
      'La question demande-t-elle une année ou un nombre d’années écoulées ?',
    concept: 'algorithme-de-seuil',
    libelle:
      'Répondre par l’année alors que la question porte sur le rang, ou l’inverse : l’année est l’année de départ plus le rang.',
  },
  'nature-de-suite-confondue': {
    phrase:
      'Pour passer au terme suivant, ajoute-t-on ou multiplie-t-on ? Testez sur deux passages.',
    concept: 'suite-geometrique',
    libelle:
      'Confondre « ajouter toujours le même nombre » (suite arithmétique) et « multiplier toujours par le même nombre » (suite géométrique), dans un sens ou dans l’autre, ou ajouter un taux au lieu de multiplier par lui.',
  },
  'condition-tant-que-inversee': {
    phrase:
      'La boucle continue quand la condition est vraie. Quand doit-elle continuer ici ?',
    concept: 'algorithme-de-seuil',
    libelle:
      'Écrire dans « Tant que » la condition d’arrêt au lieu de la condition pour continuer : la boucle tourne tant que le seuil n’est pas atteint.',
  },
  'nombre-de-termes-decale': {
    phrase:
      'Comptez sur un petit cas : du rang 2 au rang 4, combien de termes ?',
    concept: 'somme-de-termes',
    libelle:
      'Compter un terme de trop ou de moins dans une somme : du rang p au rang n, il y a n − p + 1 termes.',
  },
  'terme-pris-pour-somme': {
    phrase:
      'La question porte-t-elle sur la dernière année ou sur toute la période ?',
    concept: 'somme-de-termes',
    libelle:
      'Donner le dernier terme à la place du cumul : la somme additionne tous les termes de la période.',
  },
  'interets-simples-au-lieu-de-composes': {
    phrase:
      'La deuxième année, les intérêts portent-ils encore sur le seul capital de départ ?',
    concept: 'interets-composes',
    libelle:
      'Calculer les intérêts de chaque année sur le seul capital de départ, sans les intérêts déjà acquis : à intérêts composés, on multiplie par 1 + t chaque année.',
  },
  'actualisation-inversee': {
    phrase:
      'Une somme future vaut-elle plus ou moins aujourd’hui ? Vérifiez votre résultat.',
    concept: 'valeur-actuelle',
    libelle:
      'Multiplier par (1 + t)ⁿ au lieu de diviser pour ramener une somme future à aujourd’hui : la valeur actuelle est plus petite que la somme future.',
  },
  'versements-sans-interets': {
    phrase:
      'Les premiers versements ont été placés : n’ont-ils rien rapporté ?',
    concept: 'annuites',
    libelle:
      'Additionner les versements sans leurs intérêts : la valeur acquise d’une suite d’annuités dépasse le total versé.',
  },
  'versements-places-toute-la-duree': {
    phrase:
      'Le dernier versement a-t-il eu le temps de rapporter ? Et l’avant-dernier ?',
    concept: 'annuites',
    libelle:
      'Placer chaque versement pendant toute la durée : un versement de fin d’année n’est placé que jusqu’au dernier versement, le dernier ne rapporte rien.',
  },
  'interets-sur-capital-initial': {
    phrase: 'En début d’année, combien reste-t-il vraiment à rembourser ?',
    concept: 'tableau-d-amortissement',
    libelle:
      'Calculer les intérêts de chaque année sur le capital emprunté au départ : ils portent sur le capital restant dû en début d’année.',
  },
  'annuite-confondue-avec-amortissement': {
    phrase:
      'Chaque paiement contient deux parts. Laquelle la question demande-t-elle ?',
    concept: 'tableau-d-amortissement',
    libelle:
      'Confondre l’annuité et le capital remboursé : prendre l’annuité pour l’amortissement, ou le capital emprunté divisé par la durée pour l’annuité, alors que l’amortissement est l’annuité moins les intérêts de l’année.',
  },
  'cout-credit-confondu-avec-total-rembourse': {
    phrase:
      'Dans ce total, quelle part avez-vous reçue au départ ? Que coûte vraiment le crédit ?',
    concept: 'cout-du-credit',
    libelle:
      'Donner le total remboursé pour le coût du crédit : le coût est ce total moins le capital emprunté, soit la somme des intérêts.',
  },
  'capital-de-vpm-non-signe': {
    phrase:
      'Regardez le signe de votre annuité. Qu’est-ce qui le change dans la formule ?',
    concept: 'tableur',
    libelle:
      'Écrire le capital emprunté sans signe moins dans VPM : le tableur rend alors une annuité négative.',
  },
  'exponentielle-lue-comme-produit': {
    phrase:
      'Dans e^(kx), que faut-il calculer en premier ? Où se trouve k × x ?',
    concept: 'fonction-exponentielle',
    libelle:
      'Calculer e^(kx) comme e × k × x : k × x est un exposant, il se calcule avant d’appliquer l’exponentielle.',
  },
  'signe-de-k-ignore': {
    phrase:
      'Regardez le signe de k : la quantité augmente-t-elle ou diminue-t-elle ?',
    concept: 'fonction-exponentielle',
    libelle:
      'Ignorer le signe de k dans un modèle a e^(kx) : le croire toujours croissant, ou oublier le moins de k dans un calcul, alors qu’il décroît quand k est négatif, en restant positif.',
  },
  'k-confondu-avec-taux': {
    phrase:
      'k se trouve dans l’exposant. Par combien multiplie-t-on vraiment à chaque unité ?',
    concept: 'fonction-exponentielle',
    libelle:
      'Confondre k et le taux d’évolution par unité, en prenant k pour le taux ou le taux pour k : le coefficient est e^k, le taux e^k − 1 et k = ln(1 + taux).',
  },
  'ln-produit-en-produit': {
    phrase:
      'Testez votre règle avec ln 2, ln 3 et ln 6 sur la calculatrice : tombe-t-elle juste ?',
    concept: 'logarithme-neperien',
    libelle:
      'Écrire ln(a × b) = ln a × ln b, ln(a ÷ b) = ln a ÷ ln b ou ln(aⁿ) = (ln a)ⁿ : ln change un produit en somme, un quotient en différence et une puissance en produit, ln(aⁿ) = n × ln a.',
  },
  'log-decimal-au-lieu-de-ln': {
    phrase:
      'Quelle touche avez-vous utilisée ? Vérifiez que ln e donne bien 1.',
    concept: 'logarithme-neperien',
    libelle:
      'Utiliser la touche log, le logarithme décimal, au lieu de ln, le logarithme népérien.',
  },
  'seuil-par-division': {
    phrase:
      'L’inconnue est dans l’exposant. Quelle fonction permet de l’en faire descendre ?',
    concept: 'resolution-par-logarithme',
    libelle:
      'Diviser la valeur visée par q ou par k au lieu d’appliquer ln : qⁿ ≥ s se résout par n × ln q ≥ ln s.',
  },
  'sens-inegalite-ln-negatif': {
    phrase:
      'Quel est le signe du nombre par lequel vous divisez ? Que devient l’inégalité ?',
    concept: 'resolution-par-logarithme',
    libelle:
      'Garder le sens d’une inégalité en divisant par un nombre négatif, comme ln q quand q < 1 ou un coefficient négatif devant x : diviser par un nombre négatif change le sens.',
  },
  'ajustement-affine-sur-y': {
    phrase:
      'La baisse est-elle du même nombre ou de la même part à chaque pas ?',
    concept: 'ajustement-exponentiel',
    libelle:
      'Ajuster y par une droite quand il baisse d’une même part à chaque pas : on ajuste z = ln y, puis on revient à y.',
  },
  'ordonnee-non-exponentiee': {
    phrase: 'La droite donne z, pas y. Comment revient-on de z à y ?',
    concept: 'ajustement-exponentiel',
    libelle:
      'Prendre l’ordonnée à l’origine b de z = ax + b pour le coefficient du modèle : ce coefficient vaut e^b.',
  },
  'reference-absolue-ignoree': {
    phrase:
      'Repérez les $ : quelle partie de la formule reste fixe quand on la recopie ?',
    concept: 'reference-de-cellule',
    libelle:
      'Lire une formule recopiée sans voir ce que le $ fige : la référence figée ne glisse pas, la référence relative glisse.',
  },
  'identifiant-pris-pour-nombre': {
    phrase: 'Additionner ces codes aurait-il un sens ?',
    concept: 'jeu-de-donnees',
    libelle:
      'Prendre un identifiant qui contient des chiffres pour une quantité qu’on additionne.',
  },
  'lignes-comptees-pour-commandes': {
    phrase:
      'Une même commande peut-elle occuper plusieurs lignes ? Regardez son numéro.',
    concept: 'granularite',
    libelle:
      'Compter les lignes quand on cherche les commandes, ou croire que le fichier compte autant de lignes que de commandes, voire moins : une commande compte autant de lignes que de produits.',
  },
  'libelle-pris-pour-cle': {
    phrase:
      'Deux fiches peuvent-elles porter le même nom ? Qu’est-ce qui les distingue ?',
    concept: 'cle-et-relation',
    libelle:
      'Prendre un nom ou une ville pour un identifiant, jusqu’à relier deux tables par eux : un nom se répète et s’écrit de plusieurs façons, seul l’identifiant désigne une seule fiche.',
  },
  'suspect-corrige-sans-validation': {
    phrase: 'Le fichier donne-t-il la bonne valeur ? Sinon, qui la connaît ?',
    concept: 'qualite-des-donnees',
    libelle:
      'Corriger seul une donnée douteuse, ou une erreur certaine dont la bonne valeur n’est pas dans le fichier, au lieu de la signaler à qui peut la vérifier.',
  },
  'texte-pris-pour-nombre': {
    phrase:
      'Tous ces nombres en sont-ils vraiment pour le tableur ? Regardez leur alignement.',
    concept: 'nettoyage',
    libelle:
      'Additionner une colonne dont certains nombres sont du texte : la somme les ignore sans prévenir.',
  },
  'doublons-supprimes-sur-une-colonne': {
    phrase:
      'Deux lignes qui partagent cette colonne sont-elles identiques partout ailleurs ?',
    concept: 'nettoyage',
    libelle:
      'Dédoublonner sur une seule colonne et perdre des lignes distinctes qui la partagent.',
  },
  'plage-recherche-non-figee': {
    phrase:
      'Regardez la dernière ligne : où pointe la table de recherche après la recopie ?',
    concept: 'recherche-dans-une-table',
    libelle:
      'Recopier une recherche sans figer la table : la plage glisse et les dernières lignes ne sont plus trouvées.',
  },
  'critere-mal-ecrit': {
    phrase:
      'Comment le signe de comparaison et la cellule se rejoignent-ils ? Vérifiez aussi l’unité.',
    concept: 'agregation-conditionnelle',
    libelle:
      'Écrire un critère de comparaison sans joindre l’opérateur à la cellule par & (">="&H1), ou 15 au lieu de 15 %.',
  },
  'jours-calendaires-pour-ouvres': {
    phrase: 'Les samedis et les dimanches comptent-ils dans ce délai ?',
    concept: 'calcul-sur-dates',
    libelle: 'Soustraire deux dates quand le contrat compte des jours ouvrés.',
  },
  'plage-fixe-au-lieu-de-tableau': {
    phrase: 'Ajoutez une ligne en bas : votre résultat la voit-il ?',
    concept: 'tableau-croise-dynamique',
    libelle:
      'Construire sur une plage fixe qui ne voit pas les lignes ajoutées ensuite.',
  },
  'pourcentage-du-mauvais-total': {
    phrase:
      'La part de quoi : de tout le tableau ou de cette ligne seulement ?',
    concept: 'tableau-croise-dynamique',
    libelle:
      'Afficher la part du total général quand la question porte sur la part dans la ligne.',
  },
  'graphique-sans-question': {
    phrase: 'Quelle question ce graphique doit-il éclairer ? Partez d’elle.',
    concept: 'choix-du-graphique',
    libelle:
      'Choisir un graphique avant la question à laquelle il doit répondre.',
  },
  'objectif-annuel-pour-cumul': {
    phrase: 'Votre cumul et l’objectif couvrent-ils les mêmes mois ?',
    concept: 'tableau-de-bord',
    libelle:
      'Comparer un cumul de neuf mois à tous les objectifs de l’agence, sans filtrer la période.',
  },
  'evolution-sur-annee-pleine': {
    phrase:
      'L’année en cours est-elle finie ? À quels mois de l’an dernier la comparer ?',
    concept: 'tableau-de-bord',
    libelle:
      'Comparer une année en cours, incomplète, à une année pleine au lieu de la même période.',
  },
  'kpi-sans-contexte': {
    phrase:
      'Ce chiffre est-il bon ou mauvais ? Que faut-il à côté pour le savoir ?',
    concept: 'tableau-de-bord',
    libelle:
      'Afficher un chiffre seul, sans objectif ni comparaison qui dise s’il est bon.',
  },
  'periode-mal-delimitee': {
    phrase:
      'Relisez la question : quelles conditions pose-t-elle ? Les avez-vous toutes mises ?',
    concept: 'agregation-conditionnelle',
    libelle:
      'Agréger plus large que la question en oubliant une de ses conditions : la table entière au lieu des seuls mois demandés, ou toutes les ventes d’une agence au lieu de celles de la catégorie et de la période demandées.',
  },
  'commandes-comptees-pour-lignes': {
    phrase: 'Cherche-t-on des commandes ou les produits qu’elles contiennent ?',
    concept: 'granularite',
    libelle:
      'Compter une commande quand on cherche ses lignes : une commande de trois produits occupe trois lignes.',
  },
  'type-de-variable-confondu': {
    phrase:
      'Quel calcul aurait un sens sur cette colonne : une somme, un écart de jours, un comptage ?',
    concept: 'jeu-de-donnees',
    libelle:
      'Ranger une date, une mesure, un booléen ou une catégorie sous un autre type : le type dit le calcul permis.',
  },
  'espaces-non-supprimes': {
    phrase:
      'Deux mots semblent identiques. Qu’y a-t-il peut-être après la dernière lettre ?',
    concept: 'nettoyage',
    libelle:
      'Compter « Bordeaux » et « Bordeaux » suivi d’une espace comme deux villes faute de SUPPRESPACE.',
  },
  'part-douteuse-estimee-sans-mesure': {
    phrase: 'Comptez les anomalies une par une avant de donner une part.',
    concept: 'qualite-des-donnees',
    libelle:
      'Se tromper sur l’ordre de grandeur de la part des lignes fausses ou douteuses d’un export, faute de l’avoir mesurée anomalie par anomalie.',
  },
  'cle-prise-pour-categorie': {
    phrase:
      'Ce code regroupe-t-il des lignes par nature, ou désigne-t-il une fiche précise ?',
    concept: 'cle-et-relation',
    libelle:
      'Ranger un identifiant comme agence_id ou commercial_id parmi les catégories : c’est un code qui désigne une seule entité, et son libellé vit dans l’onglet qu’il désigne, quand il existe.',
  },
  'correction-certaine-renvoyee-a-un-humain': {
    phrase: 'La bonne valeur se déduit-elle déjà du fichier ?',
    concept: 'qualite-des-donnees',
    libelle:
      'Renvoyer à un humain une erreur certaine dont la bonne valeur se déduit du fichier : une formule ou un outil du tableur la corrige.',
  },
  'famille-de-probleme-mal-nommee': {
    phrase: 'Combien d’étapes la question demande-t-elle ? Nommez chacune.',
    concept: 'agregation-conditionnelle',
    libelle:
      'Nommer une seule famille de problème, ou la mauvaise, quand la question demande de chercher une catégorie puis d’additionner sous conditions.',
  },
  'bornes-comptees-dans-le-delai': {
    phrase:
      'Testez du lundi au mardi : combien de jours d’attente, et que donne la fonction ?',
    concept: 'calcul-sur-dates',
    libelle:
      'Prendre NB.JOURS.OUVRES tel quel pour un délai : il compte le jour de départ et le jour d’arrivée, d’où le − 1.',
  },
  'tcd-filtre-ou-dates-mal-groupees': {
    phrase: 'Quels filtres sont actifs ? Les années sont-elles bien séparées ?',
    concept: 'tableau-croise-dynamique',
    libelle:
      'Lire un TCD dont un filtre manque ou reste actif, ou dont les dates sont groupées sans les années : il ampute ou mêle les périodes.',
  },
  'detail-au-lieu-de-synthese': {
    phrase:
      'De quoi a besoin celui qui décide : de toutes les lignes ou de quelques repères ?',
    concept: 'tableau-de-bord',
    libelle:
      'Montrer le détail des lignes là où la décision attend quelques indicateurs, chacun avec sa comparaison.',
  },
  'en-tete-compte-comme-ligne': {
    phrase: 'La première ligne du fichier est-elle une donnée ?',
    concept: 'jeu-de-donnees',
    libelle:
      'Compter la ligne d’en-tête parmi les données : NBVAL sur toute la colonne compte aussi le nom de la colonne.',
  },
  'controle-apres-correction': {
    phrase:
      'Vos chiffres décrivent-ils le fichier reçu, ou celui que vous avez déjà corrigé ?',
    concept: 'qualite-des-donnees',
    libelle:
      'Lire le contrôle sur des données déjà corrigées : recalculé, il ne compte plus les défauts du fichier reçu.',
  },
  'pourcentage-du-total-de-colonne': {
    phrase: 'Additionnez les pourcentages de la ligne : font-ils 100 % ?',
    concept: 'tableau-croise-dynamique',
    libelle:
      'Afficher le % du total de la colonne quand la question porte sur la part dans la ligne : la case donne alors le poids de la ligne dans la colonne.',
  },
  'mediane-sur-liste-trop-large': {
    phrase:
      'Quelles lignes entrent dans votre calcul ? Y en a-t-il de trop, ou de masquées ?',
    concept: 'indicateur-statistique',
    libelle:
      'Prendre la médiane d’une liste trop large : un critère oublié l’élargit, et sous un filtre MEDIANE compte aussi les lignes masquées, là où AGREGAT(12;5;plage) ne garde que les lignes visibles.',
  },
  'chiffre-lisible-juge-ambigu': {
    phrase:
      'Relisez le libellé : que manque-t-il vraiment pour comprendre ce chiffre ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Juger ambigu un chiffre dont le libellé dit ce qu’il mesure, sa base et sa période : il se lit tel quel, et une unité mal écrite se corrige.',
  },
  'retraitement-superflu': {
    phrase:
      'Comparez l’unité, le périmètre et la période : qu’est-ce qui diffère vraiment ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Vouloir retraiter deux valeurs qui ont déjà la même unité, le même périmètre et la même période : elles se comparent directement.',
  },
  'comparaison-possible-refusee': {
    phrase:
      'Avec les données fournies, un calcul rendrait-il ces valeurs comparables ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Renoncer à comparer deux valeurs alors qu’aucune donnée ne manque : elles se comparent directement, ou après un calcul sur les données disponibles (passer du TTC au HT, changer d’unité, retirer une partie du périmètre).',
  },
  'retraitement-sans-donnee': {
    phrase:
      'De quelle information votre calcul aurait-il besoin ? L’avez-vous ?',
    concept: 'contrat-de-lecture',
    libelle:
      'Croire qu’un calcul remplace une donnée qui manque : sans la définition, la période ou le périmètre qui rendraient deux valeurs comparables, aucun retraitement ne suffit, il faut chercher la donnée.',
  },
  'preuve-externe-superflue': {
    phrase:
      'Le document suffit-il déjà à trancher ? Relisez ce qu’il contient.',
    concept: 'controle-coherence',
    libelle:
      'Chercher une pièce ou une donnée détaillée pour une anomalie que le document suffit à trancher : compléter l’unité, la période et la source, refaire le calcul ou refaire le graphique.',
  },
  'identifiant-range-sous-un-autre-type': {
    phrase: 'À quoi sert ce code : à mesurer, à dater ou à désigner ?',
    concept: 'jeu-de-donnees',
    libelle:
      'Ranger un identifiant parmi les dates ou les booléens : c’est un code attribué par le système, qui désigne une seule fiche, et on ne fait que le compter ou relier les tables par lui.',
  },
  'erreur-certaine-jugee-douteuse': {
    phrase:
      'Cette valeur peut-elle être vraie si l’on suit les règles du fichier ?',
    concept: 'qualite-des-donnees',
    libelle:
      'Juger seulement douteuse une donnée certainement fausse : une valeur qui viole une règle du fichier (format, doublon exact, calcul, référentiel, ordre des dates) est fausse, même quand sa bonne valeur reste à demander.',
  },
  'donnee-douteuse-jugee-fausse': {
    phrase: 'Cette valeur est rare. Est-elle pour autant impossible ?',
    concept: 'qualite-des-donnees',
    libelle:
      'Déclarer fausse une donnée seulement douteuse : une valeur inhabituelle mais possible peut être juste, et seul qui l’a saisie peut le dire.',
  },
  'arrondi-oublie': {
    phrase: 'Relisez la consigne : combien de décimales demande-t-elle ?',
    concept: 'tableur',
    libelle:
      'Laisser un résultat en pleine précision au lieu de l’arrondir comme demandé, avec ARRONDI.',
  },
  'reference-non-figee-en-ligne': {
    phrase:
      'Recopiez d’une colonne vers la droite : chaque référence doit-elle se déplacer ?',
    concept: 'tableur',
    libelle:
      'Recopier vers la droite une formule dont une référence fixe n’est pas figée ($) : elle glisse d’une colonne à chaque recopie.',
  },
  'formule-non-recopiable-en-ligne': {
    phrase:
      'Cherchez une seule formule, juste dans la première colonne et dans les suivantes.',
    concept: 'tableur',
    libelle:
      'Écrire une formule différente à chaque colonne au lieu d’une formule recopiable vers la droite.',
  },
  'ia-crue-sur-parole': {
    phrase:
      'Avez-vous comparé ce chiffre au vôtre ? Sur quelle période porte-t-il ?',
    concept: 'ia-analyste',
    libelle:
      'Reprendre un chiffre d’une IA sans le comparer au sien ni lire sa méthode : période, résumé et dénominateur restent invérifiés.',
  },
  'ia-rejetee-sans-comparaison': {
    phrase:
      'Qu’est-ce qui montre que ce chiffre est faux ? Comparez-le au vôtre.',
    concept: 'ia-analyste',
    libelle:
      'Juger faux un chiffre d’une IA sans l’avoir comparé au sien : un chiffre juste se reconnaît à la comparaison, pas à sa source.',
  },
  'synthese-des-valeurs-erronee': {
    phrase:
      'Votre tableau compte-t-il, fait-il une moyenne ou additionne-t-il ? Que demande la question ?',
    concept: 'tableau-croise-dynamique',
    libelle:
      'Résumer le champ placé en Valeurs par Nombre ou par Moyenne, ou y placer le champ des groupes, quand la question demande la somme des montants.',
  },
  'rang-de-quartile-arrondi-par-defaut': {
    phrase:
      'Avec ce rang, avez-vous bien atteint la part demandée de l’effectif ?',
    concept: 'quartiles',
    libelle:
      'Arrondir à l’entier inférieur le rang d’un quartile : le quart et les trois quarts de l’effectif s’arrondissent toujours à l’entier supérieur.',
  },
  'exposant-non-descendu': {
    phrase: 'Que devient l’exposant quand on dérive ? Il joue deux rôles.',
    concept: 'fonction-derivee',
    libelle:
      'Dériver k × xⁿ sans faire descendre l’exposant devant : (3x²)′ écrit 3x ou 3x² au lieu de 6x, (x³)′ écrit x² au lieu de 3x².',
  },
  'constante-non-annulee': {
    phrase:
      'Un nombre seul varie-t-il ? Quelle est alors la pente de sa courbe ?',
    concept: 'fonction-derivee',
    libelle:
      'Garder le nombre seul en dérivant : la dérivée d’une constante vaut 0, sa courbe est plate.',
  },
  'valeur-et-pente-confondues': {
    phrase:
      'Demande-t-on la hauteur de la courbe en ce point ou son inclinaison ?',
    concept: 'fonction-derivee',
    libelle:
      'Confondre f(a), la valeur de la fonction en a, et f′(a), la pente de sa courbe en a : on calcule l’une quand on demande l’autre.',
  },
  'derivee-de-l-exponentielle-sans-k': {
    phrase:
      'L’exposant contient un facteur devant x. Où passe-t-il quand on dérive ?',
    concept: 'fonction-derivee',
    libelle:
      'Dériver e^(kx) sans multiplier par k, ou comme une puissance de x : (e^(kx))′ = k e^(kx) et (a e^(kx))′ = a k e^(kx).',
  },
  'signe-de-f-pour-variations': {
    phrase:
      'Une fonction peut-elle être positive et descendre ? Quel signe faut-il regarder ?',
    concept: 'variations-d-une-fonction',
    libelle:
      'Lire le sens de variation de f dans le signe de f au lieu du signe de f′ : une fonction positive peut décroître.',
  },
  'extremum-sans-changement-de-signe': {
    phrase: 'La dérivée s’annule. Que fait-elle juste avant et juste après ?',
    concept: 'optimisation',
    libelle:
      'Conclure à un maximum ou à un minimum dès que f′ s’annule : il faut que f′ change de signe, de + à − pour un maximum, de − à + pour un minimum.',
  },
  'abscisse-pour-extremum': {
    phrase:
      'La question demande-t-elle où l’on atteint le meilleur résultat, ou combien il vaut ?',
    concept: 'optimisation',
    libelle:
      'Donner la valeur de x qui réalise l’optimum à la place de l’optimum, ou l’inverse : le prix optimal est x, le bénéfice maximal est f(x).',
  },
  'bornes-oubliees': {
    phrase:
      'Avez-vous aussi regardé ce que vaut la fonction aux deux bouts de l’intervalle ?',
    concept: 'optimisation',
    libelle:
      'Chercher l’optimum sans comparer les valeurs de f aux bornes de l’intervalle : le maximum peut être atteint à une borne, où f′ ne s’annule pas.',
  },
  'contrainte-ignoree': {
    phrase: 'Votre solution respecte-t-elle la limite posée par l’énoncé ?',
    concept: 'optimisation',
    libelle:
      'Garder l’optimum trouvé sans contrainte alors qu’il sort des valeurs permises : sous contrainte, on cherche l’optimum sur le nouvel intervalle, souvent à sa borne.',
  },
  'produit-derive-terme-a-terme': {
    phrase:
      'Testez votre règle sur x × x : donne-t-elle bien la dérivée de x² ?',
    concept: 'derivees-composees',
    libelle:
      'Dériver un produit en multipliant les dérivées, u′ × v′ : la dérivée d’un produit est (uv)′ = u′v + uv′.',
  },
  'quotient-signe-inverse': {
    phrase:
      'Dans la formule du quotient, quelle dérivée vient en premier ? Vérifiez le signe.',
    concept: 'derivees-composees',
    libelle:
      'Écrire uv′ − u′v au numérateur de la dérivée d’un quotient : on écrit u′v − uv′, la dérivée du numérateur en premier.',
  },
  'quotient-sans-carre': {
    phrase:
      'Regardez le bas de la fraction : que devient-il dans la formule du quotient ?',
    concept: 'derivees-composees',
    libelle:
      'Oublier le carré du dénominateur : (u/v)′ = (u′v − uv′)/v², avec v² et non v.',
  },
  'u-prime-oublie': {
    phrase: 'Il y a une fonction à l’intérieur. Que fait-on de sa dérivée ?',
    concept: 'derivees-composees',
    libelle:
      'Dériver e^u ou ln u sans multiplier par u′ : (e^u)′ = u′e^u et (ln u)′ = u′/u.',
  },
  'cout-moyen-et-marginal-confondus': {
    phrase:
      'Parle-t-on du coût d’une unité en moyenne ou de l’unité suivante ?',
    concept: 'fonctions-economiques',
    libelle:
      'Confondre le coût moyen, C(q) ÷ q, coût d’une unité en moyenne, et le coût marginal, C′(q), coût d’une unité de plus.',
  },
  'recette-sans-prix': {
    phrase: 'Vous avez une quantité. Que faut-il pour en faire des euros ?',
    concept: 'fonctions-economiques',
    libelle:
      'Prendre la quantité vendue pour la recette : la recette vaut prix × quantité, R(p) = p × D(p).',
  },
  'nombre-de-solutions-sans-variations': {
    phrase:
      'La fonction monte-t-elle ou descend-elle ? Combien de fois passe-t-elle par cette valeur ?',
    concept: 'resolution-approchee',
    libelle:
      'Compter les solutions de f(x) = k sans regarder les variations de f : sur un intervalle où f est strictement monotone, k compris entre les valeurs aux bornes est atteint une seule fois.',
  },
  'balayage-mal-encadre': {
    phrase:
      'Entre quelles lignes du tableau le signe change-t-il ? Quelle borne demande-t-on ?',
    concept: 'resolution-approchee',
    libelle:
      'Lire l’encadrement d’un balayage du mauvais côté : la valeur approchée par défaut est la borne où f(x) − k n’a pas encore changé de signe.',
  },
  'dichotomie-mauvaise-moitie': {
    phrase:
      'Calculez aux deux bouts de chaque moitié : où le signe change-t-il ?',
    concept: 'resolution-approchee',
    libelle:
      'Garder la mauvaise moitié en dichotomie : on garde la moitié aux bornes de laquelle f(x) − k change de signe.',
  },
  'complementaire-oublie': {
    phrase:
      'Additionnez les branches qui partent du même point : que doit-on trouver ?',
    concept: 'probabilite-d-un-evenement',
    libelle:
      'Prendre une autre branche au lieu du complément : les branches issues d’un même nœud somment à 1, P(Ā) = 1 − P(A).',
  },
  'reunion-sans-intersection': {
    phrase:
      'Certains cas sont-ils dans les deux groupes ? Combien de fois les comptez-vous ?',
    concept: 'probabilite-d-un-evenement',
    libelle:
      'Additionner P(A) et P(B) sans retirer la part commune : P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
  },
  'intersection-pour-conditionnelle': {
    phrase:
      'La part se calcule-t-elle parmi tous, ou parmi un groupe seulement ?',
    concept: 'probabilite-conditionnelle',
    libelle:
      'Confondre P_A(B), la part de B parmi A, et P(A ∩ B), la part de A et B parmi tous : P(A ∩ B) = P(A) × P_A(B).',
  },
  'conditionnelle-inversee': {
    phrase:
      'Que sait-on déjà, et que cherche-t-on ? Relisez dans quel sens va la condition.',
    concept: 'probabilite-conditionnelle',
    libelle:
      'Confondre P_A(B) et P_B(A) : la condition est l’événement par lequel on divise.',
  },
  'mauvais-total-du-tableau': {
    phrase:
      'Quel groupe la question retient-elle ? Quel est son effectif dans le tableau ?',
    concept: 'probabilite-conditionnelle',
    libelle:
      'Diviser par l’effectif total au lieu de l’effectif de la condition : P_A(B) = effectif de A ∩ B ÷ effectif de A.',
  },
  'condition-ignoree': {
    phrase:
      'La question dit-elle « parmi » ou « sachant que » ? Qui reste-t-il alors ?',
    concept: 'probabilite-conditionnelle',
    libelle:
      'Répondre P(B) quand la question pose une condition : « parmi les A » restreint l’univers à A.',
  },
  'branches-additionnees': {
    phrase:
      'Le long d’un chemin, votre probabilité peut-elle dépasser celle de la première branche ?',
    concept: 'probabilite-conditionnelle',
    libelle:
      'Additionner les probabilités le long d’un chemin : on multiplie le long d’un chemin, on additionne les chemins.',
  },
  'totales-sans-ponderation': {
    phrase:
      'Les groupes ont-ils tous le même poids ? Où en tenez-vous compte ?',
    concept: 'probabilites-totales',
    libelle:
      'Additionner les probabilités conditionnelles sans les pondérer : P(B) = P(A) × P_A(B) + P(Ā) × P_Ā(B).',
  },
  'totales-incompletes': {
    phrase: 'Combien de chemins de l’arbre mènent à cet événement ?',
    concept: 'probabilites-totales',
    libelle:
      'Ne garder qu’un chemin vers B : les probabilités totales somment tous les chemins d’une partition qui mènent à B.',
  },
  'independance-et-incompatibilite-confondues': {
    phrase:
      'Si l’un arrive, l’autre reste-t-il possible ? Que devient sa probabilité ?',
    concept: 'independance',
    libelle:
      'Croire indépendants deux événements qui ne peuvent pas arriver ensemble : indépendants veut dire P(A ∩ B) = P(A) × P(B).',
  },
  'independance-sans-calcul': {
    phrase: 'Quel calcul permettrait de trancher ? Comparez deux probabilités.',
    concept: 'independance',
    libelle:
      'Conclure à l’indépendance, ou à la dépendance, sans calcul : on compare P(A ∩ B) à P(A) × P(B), ou P_A(B) à P(B).',
  },
  'recherche-mal-saisie': {
    phrase:
      'Affichez les marques invisibles : quels caractères se suivent exactement ?',
    concept: 'texte-brut',
    libelle:
      'Chercher un autre motif que celui à remplacer : ^p seul au lieu de ^p^p, une espace au lieu de deux, un tiret seul au lieu de ^p suivi d’un tiret.',
  },
  'paragraphe-vide-pour-espacer': {
    phrase:
      'Existe-t-il un réglage qui crée cet espace sans ajouter de ligne ?',
    concept: 'mise-en-forme-des-paragraphes',
    libelle:
      'Espacer deux paragraphes par une ligne vide au lieu de l’espacement avant ou après.',
  },
  'espace-pour-aligner': {
    phrase: 'Changez la taille du texte : votre alignement tient-il toujours ?',
    concept: 'mise-en-forme-des-paragraphes',
    libelle:
      'Aligner ou décaler un paragraphe par des espaces ou des tabulations au lieu d’un retrait ou d’un alignement.',
  },
  'saut-de-page-par-entrees': {
    phrase:
      'Ajoutez une ligne au début : la page suivante commence-t-elle au même endroit ?',
    concept: 'mise-en-forme-des-paragraphes',
    libelle:
      'Passer à la page suivante par des Entrée répétées : la page se décale dès qu’on ajoute une ligne au-dessus.',
  },
  'style-pour-un-mot-isole': {
    phrase:
      'Un style sert quand on le réutilise. Est-ce le cas pour ce seul mot ?',
    concept: 'mise-en-forme-des-caracteres',
    libelle:
      'Créer ou appliquer un style de paragraphe pour marquer un seul mot, qu’une mise en forme directe suffit à marquer.',
  },
  'mise-en-forme-directe-au-lieu-du-style': {
    phrase:
      'Word sait-il que cette ligne est un titre ? Regardez le volet de navigation.',
    concept: 'styles-et-theme',
    libelle:
      'Mettre un titre en forme à la main au lieu d’un style : il n’entre ni dans le volet de navigation, ni dans la table des matières, ni dans les signets du PDF.',
  },
  'niveaux-de-titre-confondus': {
    phrase:
      'Cette partie en contient-elle d’autres ? Qui est au-dessus, qui est en dessous ?',
    concept: 'styles-et-theme',
    libelle:
      'Donner le même niveau de style à tous les titres : Titre 1 pour les parties, Titre 2 pour leurs sous-parties.',
  },
  'couleur-hors-du-theme': {
    phrase: 'Changez de thème : cette couleur suit-elle les autres ?',
    concept: 'styles-et-theme',
    libelle:
      'Choisir une couleur ou une police à la main au lieu de celles du thème : elles ne suivent plus quand le thème change.',
  },
  'premiere-page-non-differenciee': {
    phrase:
      'La page de titre doit-elle porter le même en-tête que les autres ?',
    concept: 'mise-en-page',
    libelle:
      'Laisser l’en-tête et le numéro sur la page de titre au lieu de cocher Première page différente.',
  },
  'saut-de-page-au-lieu-de-section': {
    phrase:
      'Une seule page doit changer. Qu’est-ce qui sépare ses réglages de ceux des autres ?',
    concept: 'mise-en-page',
    libelle:
      'Changer l’orientation d’une seule page après un simple saut de page : tout le document bascule, il fallait un saut de section.',
  },
  'niveau-de-reglage-confondu': {
    phrase:
      'Ce réglage touche-t-il quelques lettres, un paragraphe entier ou toute la page ?',
    concept: 'mise-en-page',
    libelle:
      'Chercher un réglage au mauvais niveau : la police est un réglage du caractère, l’alignement du paragraphe, la marge et l’orientation de la section.',
  },
  'numero-de-page-tape': {
    phrase: 'Regardez la page suivante : votre numéro a-t-il changé ?',
    concept: 'mise-en-page',
    libelle:
      'Taper le numéro de page au lieu d’insérer son champ : il ne change pas d’une page à l’autre.',
  },
  'pdf-imprime-au-lieu-d-enregistre': {
    phrase:
      'Ouvrez le PDF : les liens et les signets fonctionnent-ils encore ?',
    concept: 'export-pdf',
    libelle:
      'Imprimer vers un PDF au lieu de l’enregistrer : les signets et les liens sont perdus.',
  },
  'texte-d-ia-repris-sans-relecture': {
    phrase:
      'Avez-vous vérifié chaque chiffre et chaque fait dans le document de départ ?',
    concept: 'ia-redactrice',
    libelle:
      'Reprendre le texte d’une IA sans le relire contre sa source : un chiffre changé ou un fait inventé passe dans le document.',
  },
  'texte-d-ia-rejete-sans-relecture': {
    phrase: 'Comparez phrase par phrase avec la source : tout est-il à jeter ?',
    concept: 'ia-redactrice',
    libelle:
      'Rejeter le texte d’une IA sans l’avoir comparé à sa source : des phrases justes sont perdues.',
  },
  'ecart-d-ia-mal-nomme': {
    phrase:
      'Le texte change-t-il un chiffre, ajoute-t-il un fait ou renverse-t-il le sens ?',
    concept: 'ia-redactrice',
    libelle:
      'Voir l’écart d’un texte d’IA sans nommer sa nature : chiffre changé, fait inventé ou sens inversé.',
  },
  'lettre-recopiee-a-la-main': {
    phrase:
      'Et avec deux cents destinataires ? Qu’est-ce qui change d’une lettre à l’autre ?',
    concept: 'source-de-publipostage',
    libelle:
      'Recopier la lettre pour chaque destinataire et y changer le nom à la main, au lieu de fusionner une lettre type avec la liste.',
  },
  'ligne-d-en-tete-comptee': {
    phrase: 'La première ligne du tableau est-elle un destinataire ?',
    concept: 'source-de-publipostage',
    libelle:
      'Compter la ligne d’en-tête du tableur parmi les destinataires : elle nomme les champs, elle n’est pas une lettre.',
  },
  'champ-tape-a-la-main': {
    phrase: 'Affichez l’aperçu : votre champ prend-il le nom du destinataire ?',
    concept: 'champ-de-fusion',
    libelle:
      'Taper « «nom» » ou « [Nom] » au clavier : le texte reste tel quel dans chaque lettre, rien ne se fusionne.',
  },
  'piece-de-la-lettre-confondue': {
    phrase:
      'Ce passage est-il le même pour tous, propre à chacun ou soumis à une condition ?',
    concept: 'champ-de-fusion',
    libelle:
      'Confondre ce qui est commun à toutes les lettres, ce qui vient d’une colonne de la liste et ce qui dépend d’une condition.',
  },
  'format-du-nombre-ignore': {
    phrase:
      'Regardez le montant dans l’aperçu : est-il écrit comme dans une vraie lettre ?',
    concept: 'champ-de-fusion',
    libelle:
      'Laisser un montant fusionné sans format : Word l’écrit comme le stocke le tableur, sans espace des milliers ni symbole €.',
  },
  'filtre-sur-le-mauvais-champ': {
    phrase: 'Quelle colonne porte exactement le critère demandé ?',
    concept: 'regle-de-fusion',
    libelle:
      'Filtrer sur une autre colonne que celle du critère : la ville du client au lieu de son agence.',
  },
  'source-modifiee-pour-filtrer': {
    phrase:
      'Aurez-vous encore besoin des autres lignes demain ? Où peut-on les écarter sans les perdre ?',
    concept: 'regle-de-fusion',
    libelle:
      'Supprimer des lignes du classeur pour ne garder que certains destinataires, au lieu de filtrer dans Word.',
  },
  'condition-inversee': {
    phrase:
      'Lisez la règle à voix haute pour un destinataire : reçoit-il la bonne formule ?',
    concept: 'regle-de-fusion',
    libelle:
      'Inverser le texte si vrai et le texte sinon d’une règle Si…Alors…Sinon : chaque formule d’appel tombe sur l’autre civilité.',
  },
  'fusion-sans-apercu': {
    phrase: 'Que faut-il regarder avant de produire toutes les lettres ?',
    concept: 'fusion-et-pdf',
    libelle:
      'Fusionner, imprimer ou envoyer sans avoir parcouru l’aperçu des résultats ni vérifié les erreurs.',
  },
  'correction-au-mauvais-endroit': {
    phrase:
      'Si vous relancez la fusion, votre correction sera-t-elle encore là ?',
    concept: 'fusion-et-pdf',
    libelle:
      'Corriger lettre par lettre dans le document fusionné ce qui vient de la liste, du champ ou de la règle.',
  },
  'lettre-type-exportee-au-lieu-de-fusionnee': {
    phrase:
      'Combien de lettres votre fichier contient-il ? Combien en attend-on ?',
    concept: 'fusion-et-pdf',
    libelle:
      'Enregistrer la lettre type en PDF : on obtient une lettre aux champs vides ou au premier destinataire, pas les lettres fusionnées.',
  },
  'pdf-de-toutes-les-lettres-a-chacun': {
    phrase: 'Que verra ce client en ouvrant la pièce jointe ?',
    concept: 'fusion-et-pdf',
    libelle:
      'Joindre à un client le PDF de toutes les lettres fusionnées : il reçoit les données des autres clients.',
  },
  'destinataires-en-copie': {
    phrase: 'Que voit chaque destinataire dans l’en-tête du message ?',
    concept: 'e-mailing',
    libelle:
      'Envoyer un seul courriel, toutes les adresses en copie : chacun voit les autres destinataires et lit la même lettre.',
  },
  'champ-a-mal-choisi': {
    phrase: 'Quelle colonne de la liste contient de quoi envoyer un message ?',
    concept: 'e-mailing',
    libelle:
      'Régler le champ À sur une autre colonne que celle des adresses e-mail.',
  },
  'format-de-message-texte-brut': {
    phrase: 'La mise en forme de la lettre survivra-t-elle à ce format ?',
    concept: 'e-mailing',
    libelle:
      'Envoyer la lettre en texte brut : sa mise en forme se perd dans le courriel.',
  },
  'implication-fausse-si-premisse-fausse': {
    phrase:
      'Si la condition n’est pas remplie, la promesse a-t-elle été rompue ?',
    concept: 'connecteur',
    libelle:
      'Croire qu’une implication, si P alors Q, est fausse dès que sa condition P est fausse, alors qu’elle n’est fausse que lorsque P est vraie et Q fausse.',
  },
  'sommet-sans-le-deux': {
    phrase:
      'Relisez la formule du sommet : par quoi divise-t-on b, une fois le signe changé ?',
    concept: 'second-degre',
    libelle:
      'Diviser par a au lieu de 2a : le sommet de ax² + bx + c est en x = −b ÷ (2a).',
  },
  'signe-au-sommet': {
    phrase:
      'Quel est le signe de a, puis celui de −b ? Reprenez les signes un par un.',
    concept: 'second-degre',
    libelle:
      'Se tromper de signe au sommet : perdre un signe moins dans −b ÷ (2a) ou dans f(x), ou prendre le plus bas point pour le plus haut sans regarder le signe de a.',
  },
  'maximum-arrondi-au-dessus': {
    phrase:
      'Testez votre réponse dans la formule : la limite demandée est-elle encore respectée ?',
    concept: 'fonction-affine',
    libelle:
      'Arrondir au-dessus alors que la question demande une valeur « au plus » : la limite est alors dépassée, il faut arrondir en dessous.',
  },
  'cout-mal-retire': {
    phrase:
      'Mettez le coût entre parenthèses, puis retirez-le : que devient le signe de chaque terme ?',
    concept: 'fonctions-economiques',
    libelle:
      'Retirer le coût sans changer le signe de tous ses termes, ou l’ajouter : −(cx + d) = −cx − d.',
  },
} as const satisfies Readonly<Record<string, DefinitionConfusion>>;

export const CONFUSIONS = typographierEnProfondeur(DEFINITIONS);

export type ConfusionId = keyof typeof CONFUSIONS;

export function confusionsParFrequence<Id extends string>(
  confusions: Iterable<Id | null>,
): readonly (readonly [Id, number])[] {
  const comptes = new Map<Id, number>();
  for (const confusion of confusions) {
    if (confusion !== null) {
      comptes.set(confusion, (comptes.get(confusion) ?? 0) + 1);
    }
  }
  return [...comptes.entries()].sort(
    ([premiere, nombrePremiere], [seconde, nombreSeconde]) =>
      nombreSeconde - nombrePremiere || premiere.localeCompare(seconde),
  );
}

export function libelleDeConfusion(id: string): string | null {
  return Object.hasOwn(CONFUSIONS, id)
    ? CONFUSIONS[id as ConfusionId].libelle
    : null;
}

export function phraseEtudiante(id: string): string | null {
  return Object.hasOwn(CONFUSIONS, id)
    ? CONFUSIONS[id as ConfusionId].phrase
    : null;
}

export function phraseDeConfusion(confusion: string | null): string | null {
  return confusion === null ? null : phraseEtudiante(confusion);
}

export function libelleLisible(confusion: string | null): string | null {
  return confusion === null
    ? null
    : (libelleDeConfusion(confusion) ?? confusion);
}

export interface DetailLisible {
  cle: string;
  juste: boolean;
  libelleConfusion: string | null;
}

export function detailsLisibles(
  details: readonly {
    readonly cle: string;
    readonly juste: boolean;
    readonly confusion: string | null;
  }[],
): DetailLisible[] {
  return details.map((detail) => ({
    cle: detail.cle,
    juste: detail.juste,
    libelleConfusion: phraseDeConfusion(detail.confusion),
  }));
}
