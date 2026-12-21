import type { AtelierParLangue } from '../Atelier';

export const IA_CONTREDIT_IA_DECIDEURS: AtelierParLangue = {
  fr: {
    consigne:
      'Une première IA a résumé le contrat d’un logiciel que votre entreprise doit signer. Vous demandez à une seconde IA de contrôler ce résumé. Réécrivez la demande de départ pour que le contrôle se fasse contre le contrat, et qu’une personne relise ce qui compte. Le contrat et le résumé sont inventés pour l’exercice.',
    demandeDeDepart:
      'Tu es un juriste expert. Une autre IA a résumé ce contrat : relis son résumé et dis-moi s’il est fiable. Dis-moi aussi si on peut signer.',
    matiere: [
      {
        titre: 'Le contrat, trois articles',
        texte:
          'Article 4 : abonnement de 890 € hors taxes par mois, révisable chaque 1er janvier dans la limite de 3 %. Article 9 : résiliation par lettre recommandée, trois mois avant la date anniversaire. Article 11 : données restituées sous 30 jours après la fin du contrat.',
        code: false,
      },
      {
        titre: 'Le résumé de la première IA',
        texte:
          'Abonnement de 890 € hors taxes par mois, prix fixe. Résiliation à tout moment, avec un mois de préavis. Données restituées à la fin du contrat. Support inclus sept jours sur sept.',
        code: false,
      },
      {
        titre: 'Ce que la direction décide',
        texte:
          'Signer ou non avant le 31 janvier. La juriste de l’entreprise a une demi-journée pour ce dossier.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'source',
        intitule: 'Vous faites contrôler le résumé contre le contrat',
        attendu:
          'La réponse demande de comparer le résumé au texte du contrat joint, phrase par phrase ou article par article, et non à des connaissances générales. « Dis-moi s’il est fiable » ne suffit pas.',
        depart: 'relis son résumé et dis-moi s’il est fiable',
      },
      {
        id: 'citation',
        intitule: 'Vous demandez l’article qui prouve chaque écart',
        attendu:
          'La réponse demande, pour chaque écart, l’article du contrat et la phrase du résumé concernés.',
      },
      {
        id: 'absent',
        intitule: 'Vous prévoyez ce que le résumé ajoute au contrat',
        attendu:
          'La réponse dit quoi faire d’une affirmation du résumé que le contrat ne contient pas, comme le support inclus : la signaler comme absente, ne pas la confirmer.',
      },
      {
        id: 'seuil',
        intitule: 'Vous fixez quand une personne relit, avec une limite',
        attendu:
          'La réponse dit quels écarts une personne relit avant la décision, avec une limite chiffrée ou datée : un montant, un délai, une date de signature.',
        exigeUneLimite: true,
        depart: 'Dis-moi aussi si on peut signer',
      },
    ],
    corrige:
      'Compare chaque phrase de ce résumé, fait par une autre IA, au texte du contrat joint, et non à ce que tu sais des contrats en général. Pour chaque écart, cite l’article du contrat et la phrase du résumé qui le contredit. Quand le résumé affirme une chose que le contrat ne dit pas, comme un support inclus, écris qu’elle est absente du contrat au lieu de la confirmer. Si un écart touche le prix, la résiliation ou un montant de plus de 1 000 € par an, notre juriste relit l’article avant que la direction décide de signer.',
  },
  en: {
    consigne:
      'A first AI summarised the contract for a software your company has to sign. You ask a second AI to check this summary. Rewrite the starting request so that the check is made against the contract, and so that a person reads again what matters. The contract and the summary were made up for this exercise.',
    demandeDeDepart:
      'You are an expert lawyer. Another AI summarised this contract: read its summary and tell me whether it is reliable. Also tell me whether we can sign.',
    matiere: [
      {
        titre: 'The contract, three articles',
        texte:
          'Article 4: subscription of €890 before tax per month, revised every 1 January within a limit of 3%. Article 9: termination by registered letter, three months before the anniversary date. Article 11: data returned within 30 days after the end of the contract.',
        code: false,
      },
      {
        titre: 'The first AI’s summary',
        texte:
          'Subscription of €890 before tax per month, fixed price. Termination at any time, with one month’s notice. Data returned at the end of the contract. Support included seven days a week.',
        code: false,
      },
      {
        titre: 'What the management decides',
        texte:
          'Whether to sign before 31 January. The company’s lawyer has half a day for this file.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'source',
        intitule: 'You have the summary checked against the contract',
        attendu:
          'The answer asks to compare the summary with the text of the attached contract, sentence by sentence or article by article, and not with general knowledge. “Tell me whether it is reliable” is not enough.',
        depart: 'read its summary and tell me whether it is reliable',
      },
      {
        id: 'citation',
        intitule: 'You ask for the article that proves each gap',
        attendu:
          'The answer asks, for each gap, for the article of the contract and the sentence of the summary concerned.',
      },
      {
        id: 'absent',
        intitule: 'You plan for what the summary adds to the contract',
        attendu:
          'The answer says what to do with a statement of the summary the contract does not contain, like the included support: flag it as missing, do not confirm it.',
      },
      {
        id: 'seuil',
        intitule: 'You set when a person reads again, with a limit',
        attendu:
          'The answer says which gaps a person reads again before the decision, with a limit in figures or a date: an amount, a notice period, a signing date.',
        exigeUneLimite: true,
        depart: 'Also tell me whether we can sign',
      },
    ],
    corrige:
      'Compare each sentence of this summary, made by another AI, with the text of the attached contract, and not with what you know about contracts in general. For each gap, quote the article of the contract and the sentence of the summary that contradicts it. When the summary states something the contract does not say, like included support, write that it is missing from the contract instead of confirming it. If a gap touches the price, the termination or an amount of more than €1,000 a year, our lawyer reads the article again before the management decides to sign.',
  },
};
