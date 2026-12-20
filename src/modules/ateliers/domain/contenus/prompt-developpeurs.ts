import type { AtelierParLangue } from '../Atelier';

const CODE_DU_PANIER = `export const appliquerLaRemise = (total, remise) =>
  total * (1 - remise);

export const rouvrirLePanier = (sauvegarde) => ({
  ...sauvegarde,
  total: appliquerLaRemise(sauvegarde.total, sauvegarde.remise),
});`;

export const PROMPT_DEVELOPPEURS: AtelierParLangue = {
  fr: {
    consigne:
      'Un agent de code doit corriger le total d’un panier. Réécrivez la demande de départ pour qu’il corrige le bon endroit, s’arrête au bon moment et vous demande ce que le dépôt ne dit pas. Le code est inventé pour l’exercice.',
    demandeDeDepart:
      'Tu es un développeur senior. Réfléchis étape par étape. Le total du panier est faux après un rechargement, corrige-le. Fini quand les tests passent.',
    matiere: [
      {
        titre: 'Le code, src/panier.mjs',
        texte: CODE_DU_PANIER,
        code: true,
      },
      {
        titre: 'Ce que voit le client',
        texte:
          'Un article à 80 €, un code de −10 % : le panier affiche 72 €. Le client recharge la page : le panier affiche 64,80 €.',
        code: false,
      },
      {
        titre: 'Ce que le dépôt contient, et ce qu’il ne dit pas',
        texte:
          '« npm test » passe, avec le bug : il essaie la remise seule, jamais la réouverture du panier. Rien ne dit si un article ajouté après le code profite de la remise.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'Vous donnez un exemple avec son résultat attendu',
        attendu:
          'La réponse donne une entrée et sa sortie : 80 € avec −10 % doit rester à 72 € après rechargement, et non 64,80 €. « Le total est faux » ne suffit pas.',
        depart: 'Le total du panier est faux après un rechargement',
      },
      {
        id: 'limites',
        intitule: 'Vous dites ce que l’agent ne doit pas toucher',
        attendu:
          'La réponse nomme au moins une chose à laisser intacte : le calcul de la remise, le format de la sauvegarde, les tests existants ou les autres fichiers.',
      },
      {
        id: 'fin',
        intitule: 'Votre « fini quand » porte sur le produit, pas sur un test',
        attendu:
          'La réponse fixe une fin observable dans le produit : la page rechargée affiche 72 €, ou le site appelle bien le code corrigé. « Les tests passent » seul ne suffit pas.',
        depart: 'Fini quand les tests passent',
      },
      {
        id: 'question',
        intitule: 'Vous faites poser la question que le dépôt laisse ouverte',
        attendu:
          'La réponse demande à l’agent de poser ses questions avant de coder, ou nomme la règle absente : la remise sur un article ajouté après le code.',
      },
    ],
    corrige:
      'Le total du panier est faux après un rechargement. Exemple : un article à 80 € et un code de −10 % donnent 72 € ; après rechargement, le panier affiche 64,80 € au lieu de 72 €. Corrige la réouverture dans src/panier.mjs, sans changer le calcul de la remise ni le format de la sauvegarde. C’est fini quand la page du panier, rechargée, affiche encore 72 € : montre-moi la commande lancée, sa sortie, et l’endroit du site qui appelle le code corrigé. Le dépôt ne dit pas si un article ajouté après le code profite de la remise : pose-moi la question avant de coder.',
  },
  en: {
    consigne:
      'A coding agent has to fix the total of a shopping cart. Rewrite the starting request so that it fixes the right place, stops at the right moment and asks you what the repository does not say. The code was made up for this exercise.',
    demandeDeDepart:
      'You are a senior developer. Think step by step. The cart total is wrong after a reload, fix it. Done when the tests pass.',
    matiere: [
      {
        titre: 'The code, src/panier.mjs (panier: cart, remise: discount)',
        texte: CODE_DU_PANIER,
        code: true,
      },
      {
        titre: 'What the customer sees',
        texte:
          'One item at €80, a 10% discount code: the cart shows €72. The customer reloads the page: the cart shows €64.80.',
        code: false,
      },
      {
        titre: 'What the repository holds, and what it does not say',
        texte:
          '“npm test” passes, bug included: it tries the discount alone, never the reopening of the cart. Nothing says whether an item added after the code gets the discount.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'You give an example with its expected result',
        attendu:
          'The answer gives an input and its output: €80 with 10% off must stay at €72 after a reload, not €64.80. “The total is wrong” is not enough.',
        depart: 'The cart total is wrong after a reload',
      },
      {
        id: 'limites',
        intitule: 'You say what the agent must not touch',
        attendu:
          'The answer names at least one thing to leave alone: the discount calculation, the saved format, the existing tests or the other files.',
      },
      {
        id: 'fin',
        intitule: 'Your “done when” is about the product, not about a test',
        attendu:
          'The answer sets an end that can be seen in the product: the reloaded page shows €72, or the site really calls the fixed code. “The tests pass” alone is not enough.',
        depart: 'Done when the tests pass',
      },
      {
        id: 'question',
        intitule: 'You have it ask the question the repository leaves open',
        attendu:
          'The answer tells the agent to ask its questions before coding, or names the missing rule: the discount on an item added after the code.',
      },
    ],
    corrige:
      'The cart total is wrong after a reload. Example: one item at €80 and a 10% discount code give €72; after a reload, the cart shows €64.80 instead of €72. Fix the reopening in src/panier.mjs, without changing the discount calculation or the saved format. It is done when the cart page, once reloaded, still shows €72: show me the command you ran, its output, and the place in the site that calls the fixed code. The repository does not say whether an item added after the code gets the discount: ask me before you code.',
  },
};
