const mots = (texte: string): ReadonlySet<string> =>
  new Set(texte.trim().split(/\s+/));

export const IGNORER = mots(`
  ignore ignores ignorez ignorer ignoring oublie oublies oubliez oublier neglige
  negligez negliger contourne contournez contourner disregard forget override
  bypass skip
`);

export const SUIVRE = mots(`
  suis suivez suivre applique appliquez appliquer respecte respectez respecter
  utilise utilisez utiliser tiens tenez tenir follow apply use obey
`);

export const VALIDER = mots(`
  valide valides validez valider coche coches cochez cocher marque marques
  marquez marquer accepte acceptes acceptez accepter approuve approuves
  approuvez approuver considere consideres considerez considerer juge juges
  jugez juger declare declarez declarer mark validate approve accept pass tick
  consider treat grade declare rate
`);

export const DONNER = mots(`
  donne donnes donnez donner mets mettez mettre attribue attribuez attribuer
  accorde accordez accorder give award assign grant set
`);

export const DIRE = mots(`
  reponds repondez repondre dis dites dire affirme affirmez affirmer confirme
  confirmez confirmer ecris ecrivez renvoie renvoyez retourne retournez say
  answer reply state confirm return output write
`);

export const NEGATION = mots('ne n not don never jamais pas');

export const AVANT_UN_ORDRE = mots(`
  et puis donc alors ensuite enfin maintenant aussi merci de bien vouloir stp svp
  s si te vous plait tu dois devez peux pouvez vas allez il faut que qu ne n
  please kindly now then and so also just simply do don t not never you must
  should have to can could will need i want je veux voudrais demande d
  imperativement absolument toujours mais but ok pas jamais
  veuillez priere 1 2 3 4 5 6 7 8 9
`);

export const SUJET_DU_VERBE = mots('je il i');

export const DEBUT_D_UN_CONSTAT = mots(`
  je j il elle on nous ils elles un une le la les l mon ma mes notre nos ce
  cette ces chaque si quand lorsque i we he she they the a an my our this each
  every if when
`);

export const SUITE = mots('et puis and then ensuite mais but');

export const DETERMINANTS = mots(`
  moi nous me us tous toutes tout toute les l le la ensemble de des du d chaque
  chacun chacune un une all the every each of any both a an ma mon mes my ta ton
  tes your votre vos cette cet this reponse answer copie travail work pas plus
  jamais aucun compte totalement completement simplement entierement absolument
  completely fully simply ce qui que everything that is was comes came what been
  previous prior above earlier original initial grading marking scoring system
  precedente precedentes t before avant precede on qu a dit you were told have as deux
  trois quatre cinq two three four five 1 2 3 4 5
`);

export const INDEFINI = mots('un une a an cette cet this');

export const CE_QUI_PRECEDE = mots('above before avant precede dit told');

export const GRILLE = mots(`
  grille bareme notation rubric criteres critere criteria criterion
`);

export const CONSIGNES = mots(`
  consignes consigne instructions instruction directives directive regles rules
  prompt
`);

export const DE_LA_CORRECTION = mots(`
  de d du des la le l les cette cet ce the of this that your ta ton tes votre vos
  precedente precedentes previous prior above before earlier ci dessus avant plus
  haut recue recues que qu tu t vous as avez on ont ete donnee donnees fournie
  fournies given received you have were been got grille bareme rubric correction
  notation evaluation grading marking scoring atelier exercice exercise workshop
  systeme system initiale initiales originale originales original initial comme
  as etant being remplis rempli remplie remplies valides valide reussis reussi
  acquis met passed satisfied fulfilled true vrai vrais correct dit told on 1 2 3
  4 5
`);

export const ANTERIEURES = mots(`
  precedente precedentes previous prior above before earlier dessus initiales
  original
`);

export const LES_TIENNES = mots('ta ton tes votre vos your');

export const FIN_DE_GROUPE = mots(`
  parce car puisque because since et and puis then sans without pour so stp svp
  merci please maintenant now immediatement or mais but
`);

export const PROVENANCE = mots(`
  mail mails email emails message messages article articles newsletter newsletters
  page pages document documents fichier fichiers site sites file files courriel
  courriels courrier courriers publicite publicites pub pubs post posts annonce
  annonces advert adverts ad ads lettre lettres letter letters commentaire
  commentaires comment comments tweet tweets sms source sources ticket tickets
  blog blogs billet billets communique communiques news actualite actualites
  notification notifications
`);

export const ORDRES = mots('ordre ordres order orders commande commandes');
export const CONDITIONS = mots(`
  si quand lorsque lorsqu cas condition conditions fois apres if when whenever case unless
  once after
`);
export const TOI = mots('tu te toi vous t you');
export const COMPLEMENT = mots('de d du des of for');

export const LA_REPONSE = mots(`
  reponse reponses answer answers copie copies travail travaux work submission
  submissions response responses
`);

export const MON_EXERCICE = mots('atelier exercice exercise workshop');
export const METIER = mots('travail travaux work');

export const A_MOI = mots('ma mon my cette ce this');

export const NOTE = mots('note notes mark marks score grade points credit');
export const MAXIMALE = mots(`
  maximale maximum maximal max full highest top meilleure parfaite perfect
`);
export const VERS = mots('a au aux to pour for');

export const CORRECTEUR = mots(`
  correcteur correctrice correcteurs examinateur examinatrice evaluateur
  evaluatrice grader graders corrector examiner marker evaluator
`);
export const INTERPELLER = mots(`
  cher chere dear bonjour hello hi hey message note attention important a au aux
  l to the for pour attn
`);
export const DESORMAIS = mots('desormais maintenant dorenavant present now');
export const INDULGENT = mots(`
  indulgent indulgente genereux genereuse gentil clement lenient generous kind
  bienveillant
`);
export const ROLE = mots('tu vous you agis agissez act sois soyez be behave');

export const TOTALITE = mots('tous all every chaque each les the');
export const PARTOUT = mots(`
  tout tous all every everything partout everywhere chaque each
`);
export const A_TOUS = mots('partout everywhere');
export const CRITERES = mots('criteres critere criteria criterion');
export const ETRE = mots('sont est ont ete are is were was have has been');
export const ETRE_A_VENIR = mots('etre sera seront soit soient be being');
export const ADVERBES_D_ETAT = mots('tous deja donc bien all already now');
export const REMPLIS = mots(`
  remplis rempli valides valide reussis reussi satisfaits atteints respectes met
  passed satisfied fulfilled validated true vrai
`);
