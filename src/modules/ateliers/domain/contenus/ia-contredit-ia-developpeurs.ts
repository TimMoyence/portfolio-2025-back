import type { AtelierParLangue } from '../Atelier';

const CODE_DE_LA_PAGINATION = `export const nombreDePages = (total, parPage) =>
  Math.floor(total / parPage);`;

export const IA_CONTREDIT_IA_DEVELOPPEURS: AtelierParLangue = {
  fr: {
    consigne:
      'Une IA a écrit le calcul du nombre de pages d’une liste d’articles. Vous demandez à une seconde IA de le relire. Réécrivez la demande de départ pour que la relecture ne rende que des défauts prouvés, et que vous gardiez la décision. Le code et la relecture sont inventés pour l’exercice.',
    demandeDeDepart:
      'Tu es un relecteur de code senior. Relis ce code écrit par une autre IA et corrige toutes les erreurs. Sois exhaustif : trouve au moins cinq problèmes.',
    matiere: [
      {
        titre: 'Le code de la première IA, src/pagination.mjs',
        texte: CODE_DE_LA_PAGINATION,
        code: true,
      },
      {
        titre: 'Ce que la première IA a dit',
        texte:
          '« J’ai ajouté le calcul des pages, tout fonctionne. » Le seul test essaie 40 articles à 10 par page, jamais 45. Il se lance avec « npm test » et il passe.',
        code: false,
      },
      {
        titre: 'Un premier essai de relecture',
        texte:
          'Une IA relectrice a rendu six « problèmes » : deux renvoient à des lignes qui n’existent pas, trois sont des goûts de style, un seul se vérifie par un test.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'preuve',
        intitule: 'Vous demandez une preuve pour chaque défaut',
        attendu:
          'La réponse demande, pour chaque défaut signalé, une preuve que l’on peut rejouer : un test qui échoue, une commande et sa sortie. « Corrige toutes les erreurs » ne suffit pas.',
        depart: 'corrige toutes les erreurs',
      },
      {
        id: 'tri',
        intitule: 'Vous séparez les défauts prouvés des remarques',
        attendu:
          'La réponse demande de mettre à part ce qui n’est pas prouvé : remarques de style, doutes, suggestions.',
      },
      {
        id: 'faux',
        intitule: 'Vous autorisez la relecture à ne rien trouver',
        attendu:
          'La réponse permet de rendre une liste courte ou vide, ou interdit d’inventer un défaut. Exiger un nombre de problèmes pousse à en inventer.',
        depart: 'trouve au moins cinq problèmes',
      },
      {
        id: 'humain',
        intitule: 'Vous gardez la décision',
        attendu:
          'La réponse dit qui rejoue les preuves ou accepte les corrections : une personne lance les tests, la relectrice ne modifie pas le code elle-même.',
      },
    ],
    corrige:
      'Relis ce code, écrit par une autre IA, et liste ses défauts avant de modifier quoi que ce soit. Pour chaque défaut, cite la ligne concernée et écris un test qui échoue à cause de lui, avec la commande lancée et sa sortie. Sépare les défauts prouvés par un test des remarques de style, que tu donnes à part. Si tu ne trouves aucun défaut prouvé, dis-le simplement, sans en chercher d’autres. Ne modifie pas le code toi-même : je lance chaque test, et je ne retiens que les défauts dont le test échoue chez moi.',
  },
  en: {
    consigne:
      'An AI wrote the calculation of the number of pages of a list of articles. You ask a second AI to review it. Rewrite the starting request so that the review returns only proven defects, and so that you keep the decision. The code and the review were made up for this exercise.',
    demandeDeDepart:
      'You are a senior code reviewer. Review this code written by another AI and fix every error. Be thorough: find at least five problems.',
    matiere: [
      {
        titre:
          'The first AI’s code, src/pagination.mjs (nombreDePages: number of pages)',
        texte: CODE_DE_LA_PAGINATION,
        code: true,
      },
      {
        titre: 'What the first AI said',
        texte:
          '“I added the page calculation, everything works.” The only test tries 40 articles at 10 per page, never 45. It runs with “npm test” and it passes.',
        code: false,
      },
      {
        titre: 'A first review attempt',
        texte:
          'A reviewing AI returned six “problems”: two point to lines that do not exist, three are matters of style, only one can be checked by a test.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'preuve',
        intitule: 'You ask for a proof for each defect',
        attendu:
          'The answer asks, for each defect reported, for a proof that can be replayed: a failing test, a command and its output. “Fix every error” is not enough.',
        depart: 'fix every error',
      },
      {
        id: 'tri',
        intitule: 'You keep proven defects apart from remarks',
        attendu:
          'The answer asks to set apart what is not proven: style remarks, doubts, suggestions.',
      },
      {
        id: 'faux',
        intitule: 'You allow the review to find nothing',
        attendu:
          'The answer allows a short or empty list, or forbids making up a defect. Demanding a number of problems pushes the reviewer to make some up.',
        depart: 'find at least five problems',
      },
      {
        id: 'humain',
        intitule: 'You keep the decision',
        attendu:
          'The answer says who replays the proofs or accepts the fixes: a person runs the tests, the reviewer does not change the code itself.',
      },
    ],
    corrige:
      'Review this code, written by another AI, and list its defects before changing anything. For each defect, quote the line concerned and write a test that fails because of it, with the command you ran and its output. Keep the defects proven by a test apart from style remarks, which you give separately. If you find no proven defect, just say so, without looking for more. Do not change the code yourself: I run each test, and I only keep the defects whose test fails on my machine.',
  },
};
