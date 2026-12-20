import type { AtelierParLangue } from '../Atelier';

const CODE_DU_CALCUL = `const enHeures = (texte) => {
  const [h, m = "0"] = texte.split("h");
  return Number(h) + Number(m || 0) / 60;
};

export const heuresVendables = ({ ouverture, fermeture }) =>
  enHeures(fermeture) - enHeures(ouverture);`;

const appelDuCalcul = `heuresVendables({
  ouverture: "9h",
  fermeture: "19h",
  plages: [
    { ouverture: "9h", fermeture: "12h" },
    { ouverture: "14h", fermeture: "19h" },
  ],
});`;

export const PROUVER_SON_CODE_AVEC_UNE_IA: AtelierParLangue = {
  fr: {
    consigne:
      'Une entreprise ouvre de 9 h à 12 h puis de 14 h à 19 h. L’écran affiche 10 heures vendables au lieu de 8. Écrivez la demande que vous donnez à une IA pour qu’elle corrige ce bug et prouve sa correction.',
    matiere: [
      { titre: 'Le calcul, src/heures.mjs', texte: CODE_DU_CALCUL, code: true },
      {
        titre: 'Ce que l’écran envoie au serveur',
        texte: appelDuCalcul,
        code: true,
      },
      {
        titre: 'Le seul test existant',
        texte:
          'Une journée de 9 h à 17 h, sans pause, vend 8 heures. Il se lance avec « npm test » et il passe, avec le bug.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'Vous donnez un exemple avec son résultat attendu',
        attendu:
          'La réponse donne une entrée précise et sa sortie : 9 h à 12 h puis 14 h à 19 h donne 8 heures, et non 10.',
      },
      {
        id: 'rouge',
        intitule: 'Vous demandez un test qui échoue avant la correction',
        attendu:
          'La réponse demande d’écrire ou de lancer le test avant de corriger, et de le voir échouer.',
      },
      {
        id: 'voisin',
        intitule: 'Vous protégez le cas qui marche déjà',
        attendu:
          'La réponse nomme un cas qui ne doit pas changer : une journée sans pause, le test existant, 9 h à 17 h donne toujours 8 heures.',
      },
      {
        id: 'preuve',
        intitule: 'Vous demandez la preuve, pas une promesse',
        attendu:
          'La réponse demande la commande lancée et sa sortie, ou le résultat du test avant et après. « Vérifie que ça marche » ne suffit pas.',
      },
    ],
    corrige:
      'Les heures vendables ne retirent pas la pause de midi. Ouvert de 9 h à 12 h puis de 14 h à 19 h, le calcul rend 10 heures : il doit en rendre 8. Écris d’abord un test avec cet exemple, lance-le et montre-moi qu’il échoue sur 10 au lieu de 8. Corrige ensuite src/heures.mjs, sans toucher au test. Une journée sans pause, de 9 h à 17 h, doit toujours rendre 8 heures. Pour finir, donne-moi la commande lancée et sa sortie complète, avant et après la correction.',
  },
  en: {
    consigne:
      'A company is open from 9:00 to 12:00, then from 14:00 to 19:00. The screen shows 10 billable hours instead of 8. Write the request you give an AI so that it fixes this bug and proves the fix.',
    matiere: [
      {
        titre: 'The calculation, src/heures.mjs (heures means hours)',
        texte: CODE_DU_CALCUL,
        code: true,
      },
      {
        titre: 'What the screen sends to the server (ouverture: opening time)',
        texte: appelDuCalcul,
        code: true,
      },
      {
        titre: 'The only existing test',
        texte:
          'A day from 9:00 to 17:00, with no break, sells 8 hours. It runs with “npm test” and it passes, bug included.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'You give an example with its expected result',
        attendu:
          'The answer gives a precise input and its output: 9:00 to 12:00 then 14:00 to 19:00 gives 8 hours, not 10.',
      },
      {
        id: 'rouge',
        intitule: 'You ask for a test that fails before the fix',
        attendu:
          'The answer asks to write or run the test before fixing, and to see it fail.',
      },
      {
        id: 'voisin',
        intitule: 'You protect the case that already works',
        attendu:
          'The answer names a case that must not change: a day with no break, the existing test, 9:00 to 17:00 still gives 8 hours.',
      },
      {
        id: 'preuve',
        intitule: 'You ask for proof, not a promise',
        attendu:
          'The answer asks for the command that was run and its output, or the test result before and after. “Check that it works” is not enough.',
      },
    ],
    corrige:
      'Billable hours do not subtract the lunch break. Open from 9:00 to 12:00 then from 14:00 to 19:00, the calculation returns 10 hours: it must return 8. First write a test with this example, run it and show me that it fails with 10 instead of 8. Then fix src/heures.mjs without touching the test. A day with no break, from 9:00 to 17:00, must still return 8 hours. Finally, give me the command you ran and its full output, before and after the fix.',
  },
};
