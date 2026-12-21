import type { AtelierParLangue } from '../../Atelier';

const CODE_DU_PRIX = `export const prixTTC = (prixHT) =>
  Math.round(prixHT * 1.2);`;

export const IA_CONTREDIT_IA_DEVELOPPEURS_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'Une IA a écrit le calcul du prix toutes taxes d’une boutique. Vous demandez à une seconde IA de le vérifier. Réécrivez la demande de départ pour que la vérification ne rende que des défauts prouvés, et que vous gardiez la décision. Le code et la vérification sont inventés pour l’exercice.',
    demandeDeDepart:
      'Tu es un expert qualité. Une autre IA a écrit cette fonction : vérifie-la et réécris-la si besoin. Ne laisse passer aucune erreur, liste-en le plus possible.',
    matiere: [
      {
        titre: 'Le code de la première IA, src/prix.mjs',
        texte: CODE_DU_PRIX,
        code: true,
      },
      {
        titre: 'Ce que la première IA a dit',
        texte:
          '« La TVA à 20 % est appliquée et arrondie. » Le seul test essaie 10 € hors taxes, jamais un prix avec des centimes. Il se lance avec « npm test » et il passe.',
        code: false,
      },
      {
        titre: 'Un premier essai de vérification',
        texte:
          'Une IA vérificatrice a proposé de réécrire tout le fichier dans un autre langage et a signalé une « faille de sécurité » sans dire où. Elle n’a essayé aucun prix.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'preuve',
        intitule: 'Vous demandez une preuve pour chaque défaut',
        attendu:
          'La réponse demande, pour chaque défaut signalé, une preuve que l’on peut rejouer : un prix d’exemple et son résultat attendu, un test qui échoue, une commande et sa sortie. « Vérifie-la et réécris-la » ne suffit pas.',
        depart: 'vérifie-la et réécris-la si besoin',
      },
      {
        id: 'tri',
        intitule: 'Vous séparez les défauts prouvés des remarques',
        attendu:
          'La réponse demande de mettre à part ce qui n’est pas prouvé : remarques de lisibilité, doutes, envies de réécriture.',
      },
      {
        id: 'faux',
        intitule: 'Vous autorisez la vérification à ne rien trouver',
        attendu:
          'La réponse permet de rendre une liste courte ou vide, ou interdit d’inventer un défaut. Demander le plus d’erreurs possible pousse à en inventer.',
        depart: 'liste-en le plus possible',
      },
      {
        id: 'humain',
        intitule: 'Vous gardez la décision',
        attendu:
          'La réponse dit qui rejoue les preuves ou accepte les corrections : une personne lance les tests, la vérificatrice ne modifie pas la fonction elle-même.',
      },
    ],
    corrige:
      'Une autre IA a écrit cette fonction : avant de la réécrire, liste ce qui ne va pas. Pour chaque défaut, donne un prix d’exemple, le résultat attendu, et un test qui échoue avec la commande lancée et sa sortie. Garde à part les remarques de lisibilité, sans test. S’il n’y a aucun défaut prouvé, dis-le, sans en ajouter pour remplir la liste. Ne change pas la fonction toi-même : je rejoue chaque test, et je garde seulement les défauts que je vois échouer.',
  },
  en: {
    consigne:
      'An AI wrote the calculation of a shop’s price including tax. You ask a second AI to check it. Rewrite the starting request so that the check returns only proven defects, and so that you keep the decision. The code and the check were made up for this exercise.',
    demandeDeDepart:
      'You are a quality expert. Another AI wrote this function: check it and rewrite it if needed. Let no error slip through, list as many as you can.',
    matiere: [
      {
        titre:
          'The first AI’s code, src/prix.mjs (prixTTC: price including tax, prixHT: price before tax)',
        texte: CODE_DU_PRIX,
        code: true,
      },
      {
        titre: 'What the first AI said',
        texte:
          '“The 20% VAT is applied and rounded.” The only test tries €10 before tax, never a price with cents. It runs with “npm test” and it passes.',
        code: false,
      },
      {
        titre: 'A first check attempt',
        texte:
          'A checking AI offered to rewrite the whole file in another language and reported a “security flaw” without saying where. It tried no price at all.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'preuve',
        intitule: 'You ask for a proof for each defect',
        attendu:
          'The answer asks, for each defect reported, for a proof that can be replayed: a sample price and its expected result, a failing test, a command and its output. “Check it and rewrite it” is not enough.',
        depart: 'check it and rewrite it if needed',
      },
      {
        id: 'tri',
        intitule: 'You keep proven defects apart from remarks',
        attendu:
          'The answer asks to set apart what is not proven: readability remarks, doubts, wishes to rewrite.',
      },
      {
        id: 'faux',
        intitule: 'You allow the check to find nothing',
        attendu:
          'The answer allows a short or empty list, or forbids making up a defect. Asking for as many errors as possible pushes the checker to make some up.',
        depart: 'list as many as you can',
      },
      {
        id: 'humain',
        intitule: 'You keep the decision',
        attendu:
          'The answer says who replays the proofs or accepts the fixes: a person runs the tests, the checker does not change the function itself.',
      },
    ],
    corrige:
      'Another AI wrote this function: before rewriting it, list what is wrong. For each defect, give a sample price, the expected result, and a test that fails with the command you ran and its output. Keep readability remarks apart, without a test. If there is no proven defect, say so, without adding any to fill the list. Do not change the function yourself: I run each test again, and I only keep the defects I see fail.',
  },
};
