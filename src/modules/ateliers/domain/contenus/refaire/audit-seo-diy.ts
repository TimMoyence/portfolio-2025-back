import type { AtelierParLangue } from '../../Atelier';

export const AUDIT_SEO_DIY_REFAIRE: AtelierParLangue = {
  fr: {
    consigne:
      'En trois mois, Google a montré la page d’une boulangerie 1 540 fois, pour 4 clics. Regardez d’abord la place et la recherche, dites ce que ces chiffres montrent, ce qui retient le clic dans le titre ou la description, écrivez un nouveau titre de 60 caractères au plus, puis dites quel chiffre vous regarderez et quand. La boulangerie et ses chiffres sont inventés pour l’exercice.',
    matiere: [
      {
        titre: 'Les chiffres, Search Console, sur trois mois',
        texte:
          'Page « Commander une galette » : 1 540 impressions, 4 clics, position moyenne 8,2. La recherche qui l’affiche le plus : « galette des rois Rezé ».',
        code: false,
      },
      {
        titre: 'Le titre affiché par Google',
        texte: '« Accueil — Boulangerie du Port »',
        code: false,
      },
      {
        titre: 'La description',
        texte:
          '« Bienvenue sur notre site. Découvrez notre histoire, nos valeurs et notre équipe passionnée. »',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'constat',
        intitule: 'Vous lisez les chiffres sans leur faire dire plus',
        attendu:
          'La réponse dit que la page est montrée par Google mais presque jamais choisie : beaucoup d’impressions, très peu de clics. Dire que la page est absente de Google ou non indexée est faux.',
      },
      {
        id: 'blocage',
        intitule: 'Vous nommez ce qui retient le clic',
        attendu:
          'La réponse désigne au moins un défaut du titre, de la description ou du rang : « Accueil » ne dit rien de la galette, la description ne parle ni de commande ni de ville, la page est en bas de la première page.',
      },
      {
        id: 'titre',
        intitule: 'Vous proposez un titre qui annonce un résultat',
        attendu:
          'La réponse écrit un nouveau titre complet, qui dit ce que la personne peut faire sur la page ou à qui elle s’adresse. Un conseil sans titre rédigé ne suffit pas.',
      },
      {
        id: 'mesure',
        intitule: 'Vous dites quel chiffre vérifier, et quand',
        attendu:
          'La réponse nomme un chiffre à comparer (clics, taux de clic, position) et un délai ou une date.',
      },
    ],
    corrige:
      'Google montre la page, mais presque personne ne la choisit : 1 540 impressions pour 4 clics. La place n’explique pas tout : 8,2 en moyenne pour la page. La recherche qui l’affiche le plus, « galette des rois Rezé », lui correspond. Le titre ne dit rien de ce qu’on y trouve, « Accueil » ne parle ni de galette ni de commande, et la description raconte notre histoire au lieu de dire comment commander. Mon nouveau titre : « Commander sa galette des rois en ligne, à Rezé ». Dans 28 jours, je compare le taux de clic et la position de cette page avec les 28 jours d’avant. Si le taux de clic n’a pas bougé, je réécris la description avant de toucher encore au titre.',
  },
  en: {
    consigne:
      'In three months, Google showed a bakery’s page 1,540 times, for 4 clicks. Look first at the position and the search, say what these figures show, what holds the click back in the title or the description, write a new title of 60 characters at most, then say which figure you will look at and when. The bakery and its figures were made up for this exercise.',
    matiere: [
      {
        titre: 'The figures, Search Console, over three months',
        texte:
          'Page “Order a king cake”: 1,540 impressions, 4 clicks, average position 8.2. The search that shows it most: “king cake Rezé”.',
        code: false,
      },
      {
        titre: 'The title shown by Google',
        texte: '“Home — Boulangerie du Port”',
        code: false,
      },
      {
        titre: 'The description',
        texte:
          '“Welcome to our website. Discover our story, our values and our passionate team.”',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'constat',
        intitule: 'You read the figures without stretching them',
        attendu:
          'The answer says that Google shows the page but almost nobody picks it: many impressions, very few clicks. Saying the page is missing from Google or not indexed is wrong.',
      },
      {
        id: 'blocage',
        intitule: 'You name what holds the click back',
        attendu:
          'The answer points to at least one flaw in the title, the description or the rank: “Home” says nothing about the cake, the description mentions neither ordering nor the town, the page sits at the bottom of the first page.',
      },
      {
        id: 'titre',
        intitule: 'You propose a title that promises a result',
        attendu:
          'The answer writes a full new title that says what the person can do on the page or who it is for. Advice without a written title is not enough.',
      },
      {
        id: 'mesure',
        intitule: 'You say which figure to check, and when',
        attendu:
          'The answer names a figure to compare (clicks, click-through rate, position) and a delay or a date.',
      },
    ],
    corrige:
      'Google shows the page, but almost nobody picks it: 1,540 impressions for 4 clicks. The position does not explain everything: 8.2 on average for the page. The search that shows it most, “king cake Rezé”, matches it. The title says nothing about what the page offers, “Home” mentions neither the cake nor ordering, and the description tells our story instead of saying how to order. My new title: “Order your king cake online in Rezé”. In 28 days, I compare the click-through rate and the position of this page with the previous 28 days. If the click-through rate has not moved, I rewrite the description before touching the title again.',
  },
};
