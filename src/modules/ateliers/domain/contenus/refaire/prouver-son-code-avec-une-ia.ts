import type { AtelierParLangue } from '../../Atelier';

const CODE_DE_LA_LIVRAISON = `export const fraisDeLivraison = (total) =>
  total > 50 ? 0 : 4.9;`;

export const PROUVER_SON_CODE_AVEC_UNE_IA_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'Une boutique annonce la livraison offerte dès 50 €. Un client dont le panier fait 50 € paie pourtant 4,90 € de livraison. Écrivez la demande que vous donnez à une IA pour qu’elle corrige ce bug et prouve sa correction. La boutique et son code sont inventés pour l’exercice.',
    matiere: [
      {
        titre: 'Le calcul, src/livraison.mjs',
        texte: CODE_DE_LA_LIVRAISON,
        code: true,
      },
      {
        titre: 'Ce que voit le client',
        texte:
          'Panier de 50 € : 4,90 € de livraison. Panier de 50,01 € : livraison offerte.',
        code: false,
      },
      {
        titre: 'Le seul test existant',
        texte:
          'Un panier de 80 € ne paie pas de livraison. Il se lance avec « npm test » et il passe, avec le bug.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'Vous donnez un exemple avec son résultat attendu',
        attendu:
          'La réponse donne une entrée précise et sa sortie : un panier de 50 € paie 0 € de livraison, et non 4,90 €.',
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
          'La réponse nomme un cas qui ne doit pas changer : un panier sous 50 € paie toujours 4,90 €, ou le test existant, 80 € sans frais.',
      },
      {
        id: 'preuve',
        intitule: 'Vous demandez la preuve, pas une promesse',
        attendu:
          'La réponse demande la commande lancée et sa sortie, ou le résultat du test avant et après. « Vérifie que ça marche » ne suffit pas.',
      },
    ],
    corrige:
      'La livraison doit être offerte dès 50 €, mais un panier de 50 € paie encore 4,90 €. Écris d’abord un test avec cet exemple : 50 € donne 0 € de livraison. Lance-le et montre-moi qu’il échoue sur 4,90 € au lieu de 0 €. Corrige ensuite src/livraison.mjs, sans toucher au test. Un panier de 49,99 € doit toujours payer 4,90 €, et un panier de 80 € rester sans frais. Pour finir, donne-moi la commande lancée et ce qu’elle affiche, avant et après la correction.',
  },
  en: {
    consigne:
      'A shop advertises free delivery from €50. Yet a customer whose cart is exactly €50 pays €4.90 for delivery. Write the request you give an AI so that it fixes this bug and proves the fix. The shop and its code were made up for this exercise.',
    matiere: [
      {
        titre: 'The calculation, src/livraison.mjs (livraison means delivery)',
        texte: CODE_DE_LA_LIVRAISON,
        code: true,
      },
      {
        titre: 'What the customer sees',
        texte: 'Cart of €50: €4.90 delivery. Cart of €50.01: free delivery.',
        code: false,
      },
      {
        titre: 'The only existing test',
        texte:
          'A cart of €80 pays no delivery. It runs with “npm test” and it passes, bug included.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'You give an example with its expected result',
        attendu:
          'The answer gives a precise input and its output: a cart of €50 pays €0 delivery, not €4.90.',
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
          'The answer names a case that must not change: a cart under €50 still pays €4.90, or the existing test, €80 with no fee.',
      },
      {
        id: 'preuve',
        intitule: 'You ask for proof, not a promise',
        attendu:
          'The answer asks for the command that was run and its output, or the test result before and after. “Check that it works” is not enough.',
      },
    ],
    corrige:
      'Delivery must be free from €50, but a cart of €50 still pays €4.90. First write a test with this example: €50 gives €0 delivery. Run it and show me that it fails with €4.90 instead of €0. Then fix src/livraison.mjs without touching the test. A cart of €49.99 must still pay €4.90, and a cart of €80 must stay free of charge. Finally, give me the command you ran and what it prints, before and after the fix.',
  },
};
