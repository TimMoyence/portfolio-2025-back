import type { AtelierParLangue } from '../../Atelier';

export const PROMPT_DECIDEURS_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'Votre équipe donne cette demande à une IA pour comparer trois offres de ménage des bureaux. Réécrivez-la pour que deux collègues obtiennent des réponses comparables, et que vous puissiez les contrôler. Les offres sont inventées pour l’exercice.',
    demandeDeDepart:
      'Tu es un consultant expert en services généraux. Prends ton temps. Analyse ces trois offres de ménage et choisis la plus intéressante. Mon patron compte sur moi.',
    matiere: [
      {
        titre: 'Ce qu’il vous faut',
        texte:
          'Le ménage des bureaux, trois passages par semaine. Budget de 1 500 € hors taxes par mois au plus, début avant le 15 février, et un remplaçant prévu en cas d’absence.',
        code: false,
      },
      {
        titre: 'Les trois offres',
        texte:
          'Offre A : 1 380 € par mois, début le 3 février, remplaçant prévu. Offre B : 1 190 € par mois, début le 2 mars, remplaçant prévu. Offre C : 1 450 € par mois, début le 10 février, remplacement non précisé.',
        code: false,
      },
      {
        titre: 'Comment l’équipe s’en sert',
        texte:
          'Quatre collègues reprennent la même demande pour chaque contrat de service. L’outil a changé de modèle d’IA en octobre.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'decision',
        intitule: 'Vous nommez la décision à préparer',
        attendu:
          'La réponse dit à quoi sert la comparaison et ce qu’il faut rendre : quelle offre signer, avec une recommandation ou un tableau. « La plus intéressante » sans autre précision ne suffit pas.',
        depart: 'choisis la plus intéressante',
      },
      {
        id: 'criteres',
        intitule: 'Vous écrivez vos critères, avec leurs limites',
        attendu:
          'La réponse donne au moins deux critères de comparaison, dont une limite chiffrée ou datée : 1 500 € par mois au plus, ou un début avant le 15 février.',
        exigeUneLimite: true,
      },
      {
        id: 'absence',
        intitule: 'Vous prévoyez l’information absente d’une offre',
        attendu:
          'La réponse dit quoi faire quand une offre ne précise pas une information, comme le remplacement de l’offre C : l’écrire, poser la question au prestataire, ne pas deviner.',
      },
      {
        id: 'controle',
        intitule: 'Vous dites comment la réponse sera contrôlée',
        attendu:
          'La réponse prévoit un contrôle par une personne ou par une source : citer la ligne de l’offre, comparer à un dossier dont la réponse est connue, ou refaire l’essai quand le modèle change. « Vérifie ta réponse » ne suffit pas.',
      },
    ],
    corrige:
      'Compare ces trois offres de ménage pour que nous choisissions laquelle signer. Deux limites d’abord : 1 500 € hors taxes par mois au plus, et un début avant le 15 février. Entre les offres qui restent, préfère celle qui prévoit un remplaçant, puis le prix le plus bas. Rends un tableau, une ligne par offre, avec pour chaque valeur la phrase de l’offre d’où elle vient. Quand une information manque, écris « non précisé » et la question à poser au prestataire, sans la deviner. Termine par ta recommandation en deux phrases. Une collègue relira chaque valeur du tableau dans l’offre d’origine, et refera cet essai à chaque changement de modèle.',
  },
  en: {
    consigne:
      'Your team gives this request to an AI to compare three office cleaning offers. Rewrite it so that two colleagues get comparable answers, and so that you can check them. The offers were made up for this exercise.',
    demandeDeDepart:
      'You are a consultant who is an expert in facility services. Take your time. Analyse these three cleaning offers and pick the most attractive one. My boss is counting on me.',
    matiere: [
      {
        titre: 'What you need',
        texte:
          'Office cleaning, three visits a week. A budget of €1,500 before tax per month at most, a start before 15 February, and a replacement planned when the cleaner is absent.',
        code: false,
      },
      {
        titre: 'The three offers',
        texte:
          'Offer A: €1,380 a month, start on 3 February, replacement planned. Offer B: €1,190 a month, start on 2 March, replacement planned. Offer C: €1,450 a month, start on 10 February, replacement not stated.',
        code: false,
      },
      {
        titre: 'How the team uses it',
        texte:
          'Four colleagues reuse the same request for every service contract. The tool switched AI models in October.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'decision',
        intitule: 'You name the decision to prepare',
        attendu:
          'The answer says what the comparison is for and what to return: which offer to sign, with a recommendation or a table. “The most attractive” with nothing else is not enough.',
        depart: 'pick the most attractive one',
      },
      {
        id: 'criteres',
        intitule: 'You write your criteria, with their limits',
        attendu:
          'The answer gives at least two comparison criteria, including a limit in figures or a date: €1,500 a month at most, or a start before 15 February.',
        exigeUneLimite: true,
      },
      {
        id: 'absence',
        intitule: 'You plan for information missing from an offer',
        attendu:
          'The answer says what to do when an offer leaves something out, like the replacement in offer C: write it down, ask the provider, do not guess.',
      },
      {
        id: 'controle',
        intitule: 'You say how the answer will be checked',
        attendu:
          'The answer plans a check by a person or against a source: quote the line it comes from, compare with a case whose answer is known, or run the trial again when the model changes. “Check your answer” is not enough.',
      },
    ],
    corrige:
      'Compare these three cleaning offers so that we can choose which one to sign. Two limits first: €1,500 before tax per month at most, and a start before 15 February. Among the offers that remain, prefer the one that plans a replacement, then the lowest price. Return a table, one row per offer, with the sentence of the offer each value comes from. When a piece of information is missing, write “not stated” and the question to ask the provider, without guessing. End with your recommendation in two sentences. A colleague will check every value of the table against the original offer, and will run this trial again at every change of model.',
  },
};
