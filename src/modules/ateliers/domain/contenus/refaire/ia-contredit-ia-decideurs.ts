import type { AtelierParLangue } from '../../Atelier';

export const IA_CONTREDIT_IA_DECIDEURS_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'Une première IA a résumé le contrat d’assurance des locaux de votre entreprise. Vous demandez à une seconde IA de contrôler ce résumé avant le renouvellement. Réécrivez la demande de départ pour que le contrôle se fasse contre le contrat, et qu’une personne relise ce qui compte. Le contrat et le résumé sont inventés pour l’exercice.',
    demandeDeDepart:
      'Tu es un courtier expert. Voici le résumé d’un contrat d’assurance fait par une autre IA : corrige-le. Dis-moi ensuite si nous pouvons renouveler sans le relire.',
    matiere: [
      {
        titre: 'Le contrat, trois articles',
        texte:
          'Article 3 : franchise de 450 € par sinistre. Article 7 : le vol n’est couvert qu’avec effraction constatée. Article 12 : déclaration du sinistre sous cinq jours ouvrés.',
        code: false,
      },
      {
        titre: 'Le résumé de la première IA',
        texte:
          'Franchise de 150 € par sinistre. Vol couvert dans tous les cas. Déclaration sous cinq jours ouvrés. Assistance juridique incluse.',
        code: false,
      },
      {
        titre: 'Ce que vous décidez',
        texte:
          'Renouveler le contrat avant le 1er mars, ou demander d’autres devis. Votre courtière peut relire deux articles cette semaine.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'source',
        intitule: 'Vous faites contrôler le résumé contre le contrat',
        attendu:
          'La réponse demande de comparer le résumé aux articles du contrat joint, ligne par ligne ou article par article, et non à ce que prévoient d’habitude les assurances. « Corrige-le » ne suffit pas.',
        depart: 'corrige-le',
      },
      {
        id: 'citation',
        intitule: 'Vous demandez l’article qui prouve chaque écart',
        attendu:
          'La réponse demande, pour chaque écart, le numéro de l’article et la ligne du résumé concernés.',
      },
      {
        id: 'absent',
        intitule: 'Vous prévoyez ce que le résumé ajoute au contrat',
        attendu:
          'La réponse dit quoi faire d’une garantie annoncée par le résumé que le contrat ne mentionne pas, comme l’assistance juridique : la signaler comme absente, ne pas la garder.',
      },
      {
        id: 'seuil',
        intitule: 'Vous fixez quand une personne relit, avec une limite',
        attendu:
          'La réponse dit quels écarts une personne relit avant le renouvellement, avec une limite chiffrée ou datée : un montant, une franchise, une date.',
        exigeUneLimite: true,
        depart: 'Dis-moi ensuite si nous pouvons renouveler sans le relire',
      },
    ],
    corrige:
      'Vérifie chaque ligne de ce résumé d’assurance, fait par une autre IA, contre les articles du contrat joint, sans t’appuyer sur ce que prévoient d’habitude les assurances. Pour chaque écart, donne le numéro de l’article et la ligne du résumé qui ne lui correspond pas. Si le résumé annonce une garantie que le contrat ne mentionne pas, écris qu’elle n’y figure pas au lieu de la garder. Pour tout écart sur une franchise, une exclusion ou un montant de 300 € ou plus par sinistre, notre courtière relit l’article avant que nous renouvelions le contrat.',
  },
  en: {
    consigne:
      'A first AI summarised the insurance contract for your company’s premises. You ask a second AI to check this summary before the renewal. Rewrite the starting request so that the check is made against the contract, and so that a person reads again what matters. The contract and the summary were made up for this exercise.',
    demandeDeDepart:
      'You are an expert broker. Here is the summary of an insurance contract made by another AI: correct it. Then tell me whether we can renew without reading it again.',
    matiere: [
      {
        titre: 'The contract, three articles',
        texte:
          'Article 3: €450 excess per claim. Article 7: theft is covered only with a recorded break-in. Article 12: a claim is declared within five working days.',
        code: false,
      },
      {
        titre: 'The first AI’s summary',
        texte:
          '€150 excess per claim. Theft covered in every case. Claim declared within five working days. Legal assistance included.',
        code: false,
      },
      {
        titre: 'What you decide',
        texte:
          'Renew the contract before 1 March, or ask for other quotes. Your broker can read two articles again this week.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'source',
        intitule: 'You have the summary checked against the contract',
        attendu:
          'The answer asks to compare the summary with the articles of the attached contract, line by line or article by article, and not with what insurance usually provides. “Correct it” is not enough.',
        depart: 'correct it',
      },
      {
        id: 'citation',
        intitule: 'You ask for the article that proves each gap',
        attendu:
          'The answer asks, for each gap, for the article number and the line of the summary concerned.',
      },
      {
        id: 'absent',
        intitule: 'You plan for what the summary adds to the contract',
        attendu:
          'The answer says what to do with a cover announced by the summary that the contract does not mention, like the legal assistance: flag it as missing, do not keep it.',
      },
      {
        id: 'seuil',
        intitule: 'You set when a person reads again, with a limit',
        attendu:
          'The answer says which gaps a person reads again before the renewal, with a limit in figures or a date: an amount, an excess, a date.',
        exigeUneLimite: true,
        depart: 'Then tell me whether we can renew without reading it again',
      },
    ],
    corrige:
      'Check each line of this insurance summary, made by another AI, against the articles of the attached contract, without relying on what insurance usually provides. For each gap, give the article number and the line of the summary that does not match it. If the summary announces a cover the contract does not mention, write that it is not there instead of keeping it. For any gap on an excess, an exclusion or an amount of €300 or more per claim, our broker reads the article again before we renew the contract.',
  },
};
