import type { AtelierParLangue } from '../../Atelier';

export const PROMPT_GRAND_PUBLIC_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'Votre colis n’est jamais arrivé et vous demandez à une IA d’écrire au service client de la boutique. Réécrivez la demande de départ avec ce que vous savez, pour que le message puisse partir sans retouche. La situation est inventée pour l’exercice.',
    demandeDeDepart:
      'Tu es un expert en relation client. Réfléchis étape par étape. Écris un message au service client, mon colis n’est jamais arrivé. Je te donnerai cinq étoiles.',
    matiere: [
      {
        titre: 'Ce qui s’est passé',
        texte:
          'Commande passée le 2 décembre, 64 € payés. Le suivi indique « livré » le 5 décembre, mais rien dans votre boîte aux lettres ni chez la gardienne.',
        code: false,
      },
      {
        titre: 'Ce que vous voulez',
        texte:
          'Un nouvel envoi ou un remboursement, au choix de la boutique, avec une réponse écrite sous huit jours. Vous avez le numéro de commande sous la main.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'faits',
        intitule: 'Vous donnez les faits que l’IA ne peut pas connaître',
        attendu:
          'La réponse donne au moins deux faits précis de la situation : la date de commande, le montant, le suivi marqué « livré », ou les endroits vérifiés. « Mon colis n’est jamais arrivé » seul ne suffit pas.',
        depart: 'mon colis n’est jamais arrivé',
      },
      {
        id: 'resultat',
        intitule: 'Vous dites ce que le message doit obtenir',
        attendu:
          'La réponse dit ce que la boutique doit faire après lecture : renvoyer le colis, rembourser, ou répondre par écrit dans un délai.',
      },
      {
        id: 'forme',
        intitule: 'Vous fixez la forme : longueur, ton ou plan',
        attendu:
          'La réponse fixe au moins une exigence de forme vérifiable : un nombre de lignes, un ton nommé, un ordre ou une fin précise. « Écris un message » seul ne suffit pas.',
        depart: 'Écris un message au service client',
      },
      {
        id: 'manque',
        intitule: 'Vous dites quoi faire s’il manque une information',
        attendu:
          'La réponse dit à l’IA de poser une question, de laisser un blanc signalé ou de ne rien inventer quand une information lui manque.',
      },
    ],
    corrige:
      'Écris un message au service client de la boutique pour obtenir un nouvel envoi ou un remboursement de ma commande. Les faits : commande passée le 2 décembre, 64 € payés, le suivi indique « livré » le 5 décembre, mais rien dans ma boîte aux lettres ni chez la gardienne. Je joins le numéro de commande. Le message tient en six lignes, garde un ton poli et ferme, et se termine en demandant une réponse écrite sous huit jours. N’invente ni loi, ni délai légal, ni montant. S’il te manque une information, laisse un blanc entre crochets et dis-le-moi.',
  },
  en: {
    consigne:
      'Your parcel never arrived and you ask an AI to write to the shop’s customer service. Rewrite the starting request with what you know, so that the message can go out as it is. The situation was made up for this exercise.',
    demandeDeDepart:
      'You are a customer service expert. Think step by step. Write a message to customer service, my parcel never arrived. I will give you five stars.',
    matiere: [
      {
        titre: 'What happened',
        texte:
          'Order placed on 2 December, €64 paid. The tracking says “delivered” on 5 December, but there is nothing in your letterbox or with the caretaker.',
        code: false,
      },
      {
        titre: 'What you want',
        texte:
          'A new shipment or a refund, whichever the shop chooses, with a written reply within eight days. You have the order number to hand.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'faits',
        intitule: 'You give the facts the AI cannot know',
        attendu:
          'The answer gives at least two precise facts of the situation: the order date, the amount, the tracking marked “delivered”, or the places checked. “My parcel never arrived” alone is not enough.',
        depart: 'my parcel never arrived',
      },
      {
        id: 'resultat',
        intitule: 'You say what the message must achieve',
        attendu:
          'The answer says what the shop must do after reading: send the parcel again, refund, or reply in writing within a set time.',
      },
      {
        id: 'forme',
        intitule: 'You set the form: length, tone or outline',
        attendu:
          'The answer sets at least one form requirement that can be checked: a number of lines, a named tone, an order or a precise ending. “Write a message” alone is not enough.',
        depart: 'Write a message to customer service',
      },
      {
        id: 'manque',
        intitule: 'You say what to do when information is missing',
        attendu:
          'The answer tells the AI to ask a question, to leave a marked blank or to make nothing up when a piece of information is missing.',
      },
    ],
    corrige:
      'Write a message to the shop’s customer service to get a new shipment or a refund for my order. The facts: order placed on 2 December, €64 paid, the tracking says “delivered” on 5 December, but there is nothing in my letterbox or with the caretaker. I attach the order number. The message fits in six lines, keeps a polite but firm tone and ends by asking for a written reply within eight days. Do not make up any law, legal deadline or amount. If you are missing a piece of information, leave a blank in square brackets and tell me.',
  },
};
