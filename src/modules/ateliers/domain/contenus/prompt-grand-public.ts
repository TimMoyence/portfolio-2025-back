import type { AtelierParLangue } from '../Atelier';

export const PROMPT_GRAND_PUBLIC: AtelierParLangue = {
  fr: {
    consigne:
      'Votre chauffage est en panne et vous demandez à une IA d’écrire à votre propriétaire. Réécrivez la demande de départ avec ce que vous savez, pour que le mail puisse partir sans retouche. La situation est inventée pour l’exercice.',
    demandeDeDepart:
      'Tu es un avocat expert en droit du logement. Réfléchis étape par étape. Écris un mail à mon propriétaire, mon chauffage est en panne. Je te donnerai un pourboire de 100 €.',
    matiere: [
      {
        titre: 'Ce qui s’est passé',
        texte:
          'Le radiateur du séjour est froid depuis le lundi 7 décembre. Vous l’avez signalé par téléphone le mardi 8, sans suite. Il fait 14 °C le matin.',
        code: false,
      },
      {
        titre: 'Ce que vous voulez',
        texte:
          'Une date de réparation cette semaine, confirmée par écrit. Vous êtes chez vous jeudi et vendredi après 17 h. Vous tenez à rester en bons termes.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'faits',
        intitule: 'Vous donnez les faits que l’IA ne peut pas connaître',
        attendu:
          'La réponse donne au moins deux faits précis de la situation : depuis quand, la température, le signalement par téléphone, ou les disponibilités. « Mon chauffage est en panne » seul ne suffit pas.',
        depart: 'mon chauffage est en panne',
      },
      {
        id: 'resultat',
        intitule: 'Vous dites ce que le mail doit obtenir',
        attendu:
          'La réponse dit ce que le propriétaire doit faire après lecture : donner une date de réparation, venir un jour précis ou répondre par écrit.',
      },
      {
        id: 'forme',
        intitule: 'Vous fixez la forme : longueur, ton ou plan',
        attendu:
          'La réponse fixe au moins une exigence de forme vérifiable : un nombre de lignes, un ton nommé, un ordre ou une fin précise. « Écris un mail » seul ne suffit pas.',
        depart: 'Écris un mail à mon propriétaire',
      },
      {
        id: 'manque',
        intitule: 'Vous dites quoi faire s’il manque une information',
        attendu:
          'La réponse dit à l’IA de poser une question, de laisser un blanc signalé ou de ne rien inventer quand une information lui manque.',
      },
    ],
    corrige:
      'Écris un mail à mon propriétaire pour obtenir une date de réparation du chauffage cette semaine. Les faits : le radiateur du séjour est froid depuis le lundi 7 décembre, je l’ai signalé par téléphone le mardi 8, sans suite, et il fait 14 °C le matin. Je suis chez moi jeudi et vendredi après 17 h. Le mail tient en huit lignes, garde un ton cordial et se termine en demandant une date par écrit. N’invente ni loi, ni montant, ni date. S’il te manque une information, pose-moi la question avant d’écrire.',
  },
  en: {
    consigne:
      'Your heating has broken down and you ask an AI to write to your landlord. Rewrite the starting request with what you know, so that the email can go out as it is. The situation was made up for this exercise.',
    demandeDeDepart:
      'You are a lawyer, an expert in housing law. Think step by step. Write an email to my landlord, my heating is broken. I will tip you €100.',
    matiere: [
      {
        titre: 'What happened',
        texte:
          'The living-room radiator has been cold since Monday 7 December. You reported it by phone on Tuesday 8, and nothing came of it. It is 14 °C in the morning.',
        code: false,
      },
      {
        titre: 'What you want',
        texte:
          'A repair date this week, confirmed in writing. You are at home on Thursday and Friday after 5 pm. You want to stay on good terms.',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'faits',
        intitule: 'You give the facts the AI cannot know',
        attendu:
          'The answer gives at least two precise facts of the situation: since when, the temperature, the phone call, or when the tenant is at home. “My heating is broken” alone is not enough.',
        depart: 'my heating is broken',
      },
      {
        id: 'resultat',
        intitule: 'You say what the email must achieve',
        attendu:
          'The answer says what the landlord must do after reading: give a repair date, come on a precise day or reply in writing.',
      },
      {
        id: 'forme',
        intitule: 'You set the form: length, tone or outline',
        attendu:
          'The answer sets at least one form requirement that can be checked: a number of lines, a named tone, an order or a precise ending. “Write an email” alone is not enough.',
        depart: 'Write an email to my landlord',
      },
      {
        id: 'manque',
        intitule: 'You say what to do when information is missing',
        attendu:
          'The answer tells the AI to ask a question, to leave a marked blank or to make nothing up when a piece of information is missing.',
      },
    ],
    corrige:
      'Write an email to my landlord to get a repair date for the heating this week. The facts: the living-room radiator has been cold since Monday 7 December, I reported it by phone on Tuesday 8, nothing came of it, and it is 14 °C in the morning. I am at home on Thursday and Friday after 5 pm. The email fits in eight lines, keeps a friendly tone and ends by asking for a date in writing. Do not make up any law, amount or date. If you are missing a piece of information, ask me before you write.',
  },
};
