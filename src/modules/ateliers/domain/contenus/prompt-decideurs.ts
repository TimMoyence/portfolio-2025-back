import type { AtelierParLangue } from '../Atelier';

export const PROMPT_DECIDEURS: AtelierParLangue = {
  fr: {
    consigne:
      'Votre équipe donne cette demande à une IA pour comparer trois devis. Réécrivez-la pour que deux collègues obtiennent des réponses comparables, et que vous puissiez les contrôler. Les devis sont inventés pour l’exercice.',
    demandeDeDepart:
      'Tu es un directeur des achats avec vingt ans d’expérience. Réfléchis bien. Compare ces trois devis et dis-moi lequel est le meilleur. C’est très important pour ma carrière.',
    matiere: [
      {
        titre: 'Ce qu’il vous faut',
        texte:
          'Douze postes pour l’accueil. Budget de 12 000 € hors taxes au plus, livraison avant le 31 mars, la garantie la plus longue possible.',
        code: false,
      },
      {
        titre: 'Les trois devis',
        texte:
          'Devis A : 11 400 €, livraison le 15 mars, garantie trois ans. Devis B : 9 900 €, livraison le 20 avril, garantie deux ans. Devis C : 10 800 €, livraison le 25 mars, garantie non précisée.',
        code: false,
      },
      {
        titre: 'Comment l’équipe s’en sert',
        texte:
          'Six collègues reprennent la même demande chaque mois. L’outil a déjà changé deux fois de modèle d’IA cette année.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'decision',
        intitule: 'Vous nommez la décision à préparer',
        attendu:
          'La réponse dit à quoi sert la comparaison et ce qu’il faut rendre : quel devis retenir, avec une recommandation ou un tableau. « Le meilleur » sans autre précision ne suffit pas.',
        depart: 'dis-moi lequel est le meilleur',
      },
      {
        id: 'criteres',
        intitule: 'Vous écrivez vos critères, avec leurs limites',
        attendu:
          'La réponse donne au moins deux critères de comparaison, dont une limite chiffrée ou datée : 12 000 € au plus, ou livraison avant le 31 mars.',
        exigeUneLimite: true,
      },
      {
        id: 'absence',
        intitule: 'Vous prévoyez l’information absente d’un devis',
        attendu:
          'La réponse dit quoi faire quand un devis ne précise pas une information, comme la garantie du devis C : l’écrire, poser la question au fournisseur, ne pas deviner.',
      },
      {
        id: 'controle',
        intitule: 'Vous dites comment la réponse sera contrôlée',
        attendu:
          'La réponse prévoit un contrôle par une personne ou par une source : citer la ligne du devis, comparer à un dossier dont la réponse est connue, ou refaire l’essai quand le modèle change. « Vérifie ta réponse » ne suffit pas.',
      },
    ],
    corrige:
      'Compare ces trois devis pour que nous choisissions lequel retenir ce mois-ci. Deux limites d’abord : 12 000 € hors taxes au plus, et une livraison avant le 31 mars. Entre les devis qui restent, préfère la garantie la plus longue, puis le prix le plus bas. Rends un tableau, une ligne par devis, avec pour chaque valeur la phrase du devis d’où elle vient. Quand une information manque, écris « non précisé » et la question à poser au fournisseur, sans la deviner. Termine par ta recommandation en deux phrases. Un collègue comparera le tableau à un ancien dossier déjà tranché, et refera cet essai à chaque changement de modèle.',
  },
  en: {
    consigne:
      'Your team gives this request to an AI to compare three quotes. Rewrite it so that two colleagues get comparable answers, and so that you can check them. The quotes were made up for this exercise.',
    demandeDeDepart:
      'You are a purchasing director with twenty years of experience. Think carefully. Compare these three quotes and tell me which one is the best. This is very important for my career.',
    matiere: [
      {
        titre: 'What you need',
        texte:
          'Twelve workstations for the front desk. A budget of €12,000 before tax at most, delivery before 31 March, the longest warranty possible.',
        code: false,
      },
      {
        titre: 'The three quotes',
        texte:
          'Quote A: €11,400, delivery on 15 March, three-year warranty. Quote B: €9,900, delivery on 20 April, two-year warranty. Quote C: €10,800, delivery on 25 March, warranty not stated.',
        code: false,
      },
      {
        titre: 'How the team uses it',
        texte:
          'Six colleagues reuse the same request every month. The tool has already switched AI models twice this year.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'decision',
        intitule: 'You name the decision to prepare',
        attendu:
          'The answer says what the comparison is for and what to return: which quote to accept, with a recommendation or a table. “The best” with nothing else is not enough.',
        depart: 'tell me which one is the best',
      },
      {
        id: 'criteres',
        intitule: 'You write your criteria, with their limits',
        attendu:
          'The answer gives at least two comparison criteria, including a limit in figures or a date: €12,000 at most, or delivery before 31 March.',
        exigeUneLimite: true,
      },
      {
        id: 'absence',
        intitule: 'You plan for information missing from a quote',
        attendu:
          'The answer says what to do when a quote leaves something out, like the warranty of quote C: write it down, ask the supplier, do not guess.',
      },
      {
        id: 'controle',
        intitule: 'You say how the answer will be checked',
        attendu:
          'The answer plans a check by a person or against a source: quote the line it comes from, compare with a case whose answer is known, or run the trial again when the model changes. “Check your answer” is not enough.',
      },
    ],
    corrige:
      'Compare these three quotes so that we can choose which one to accept this month. Two limits first: €12,000 before tax at most, and delivery before 31 March. Among the quotes that remain, prefer the longest warranty, then the lowest price. Return a table, one row per quote, with the sentence of the quote each value comes from. When a piece of information is missing, write “not stated” and the question to ask the supplier, without guessing. End with your recommendation in two sentences. A colleague will compare the table with an older case that is already settled, and will run this trial again at every change of model.',
  },
};
