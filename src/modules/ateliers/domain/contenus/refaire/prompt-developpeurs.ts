import type { AtelierParLangue } from '../../Atelier';

const CODE_DE_L_INSCRIPTION = `export const adresseValide = (adresse) =>
  /^[a-z0-9.]+@[a-z0-9-]+\\.[a-z]+$/i.test(adresse);

export const inscrire = (adresse, liste) =>
  adresseValide(adresse) ? [...liste, adresse.toLowerCase()] : liste;`;

export const PROMPT_DEVELOPPEURS_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'Un agent de code doit corriger le formulaire d’inscription à une lettre d’information. Réécrivez la demande de départ pour qu’il corrige le bon endroit, s’arrête au bon moment et vous demande ce que le dépôt ne dit pas. Le code est inventé pour l’exercice.',
    demandeDeDepart:
      'Tu es un expert en développement web. Réfléchis étape par étape. Le formulaire d’inscription refuse des adresses valides, corrige-le. Fini quand les tests passent.',
    matiere: [
      {
        titre: 'Le code, src/inscription.mjs',
        texte: CODE_DE_L_INSCRIPTION,
        code: true,
      },
      {
        titre: 'Ce que voit la lectrice',
        texte:
          'Léa saisit lea+news@exemple.fr : le formulaire répond « adresse invalide ». Avec lea@exemple.fr, l’inscription passe.',
        code: false,
      },
      {
        titre: 'Ce que le dépôt contient, et ce qu’il ne dit pas',
        texte:
          '« npm test » passe, avec le bug : il essaie lea@exemple.fr, jamais une adresse avec « + ». Rien ne dit si lea+news@exemple.fr et lea@exemple.fr comptent pour une seule inscription.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'Vous donnez un exemple avec son résultat attendu',
        attendu:
          'La réponse donne une entrée et sa sortie : lea+news@exemple.fr doit être acceptée, et non refusée comme « adresse invalide ». « Refuse des adresses valides » ne suffit pas.',
        depart: 'Le formulaire d’inscription refuse des adresses valides',
      },
      {
        id: 'limites',
        intitule: 'Vous dites ce que l’agent ne doit pas toucher',
        attendu:
          'La réponse nomme au moins une chose à laisser intacte : le passage en minuscules, le format de la liste, les tests existants ou les autres fichiers.',
      },
      {
        id: 'fin',
        intitule: 'Votre « fini quand » porte sur le produit, pas sur un test',
        attendu:
          'La réponse fixe une fin observable dans le produit : le formulaire accepte lea+news@exemple.fr, ou la page appelle bien le code corrigé. « Les tests passent » seul ne suffit pas.',
        depart: 'Fini quand les tests passent',
      },
      {
        id: 'question',
        intitule: 'Vous faites poser la question que le dépôt laisse ouverte',
        attendu:
          'La réponse demande à l’agent de poser ses questions avant de coder, ou nomme la règle absente : lea+news@exemple.fr et lea@exemple.fr comptent-elles pour une seule inscription.',
      },
    ],
    corrige:
      'Le formulaire d’inscription refuse des adresses valides. Exemple : lea+news@exemple.fr reçoit « adresse invalide », alors que lea@exemple.fr passe ; les deux doivent être acceptées. Corrige la vérification dans src/inscription.mjs, sans changer le passage en minuscules ni le format de la liste. C’est fini quand le formulaire de la page accepte lea+news@exemple.fr : montre-moi la commande lancée, sa sortie, et l’endroit de la page qui appelle le code corrigé. Le dépôt ne dit pas si lea+news@exemple.fr et lea@exemple.fr comptent pour une seule inscription : demande-moi la règle avant de coder.',
  },
  en: {
    consigne:
      'A coding agent has to fix the signup form of a newsletter. Rewrite the starting request so that it fixes the right place, stops at the right moment and asks you what the repository does not say. The code was made up for this exercise.',
    demandeDeDepart:
      'You are a web development expert. Think step by step. The signup form rejects valid addresses, fix it. Done when the tests pass.',
    matiere: [
      {
        titre:
          'The code, src/inscription.mjs (inscrire: sign up, adresse: address)',
        texte: CODE_DE_L_INSCRIPTION,
        code: true,
      },
      {
        titre: 'What the reader sees',
        texte:
          'Léa types lea+news@exemple.fr: the form answers “invalid address”. With lea@exemple.fr, the signup goes through.',
        code: false,
      },
      {
        titre: 'What the repository holds, and what it does not say',
        texte:
          '“npm test” passes, bug included: it tries lea@exemple.fr, never an address with “+”. Nothing says whether lea+news@exemple.fr and lea@exemple.fr count as a single signup.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'exemple',
        intitule: 'You give an example with its expected result',
        attendu:
          'The answer gives an input and its output: lea+news@exemple.fr must be accepted, not refused as an “invalid address”. “Rejects valid addresses” is not enough.',
        depart: 'The signup form rejects valid addresses',
      },
      {
        id: 'limites',
        intitule: 'You say what the agent must not touch',
        attendu:
          'The answer names at least one thing to leave alone: the lowercasing, the list format, the existing tests or the other files.',
      },
      {
        id: 'fin',
        intitule: 'Your “done when” is about the product, not about a test',
        attendu:
          'The answer sets an end that can be seen in the product: the form accepts lea+news@exemple.fr, or the page really calls the fixed code. “The tests pass” alone is not enough.',
        depart: 'Done when the tests pass',
      },
      {
        id: 'question',
        intitule: 'You have it ask the question the repository leaves open',
        attendu:
          'The answer tells the agent to ask its questions before coding, or names the missing rule: whether lea+news@exemple.fr and lea@exemple.fr count as a single signup.',
      },
    ],
    corrige:
      'The signup form rejects valid addresses. Example: lea+news@exemple.fr gets “invalid address”, while lea@exemple.fr goes through; both must be accepted. Fix the check in src/inscription.mjs, without changing the lowercasing or the list format. It is done when the form on the page accepts lea+news@exemple.fr: show me the command you ran, its output, and the place in the page that calls the fixed code. The repository does not say whether lea+news@exemple.fr and lea@exemple.fr count as a single signup: ask me for the rule before you code.',
  },
};
