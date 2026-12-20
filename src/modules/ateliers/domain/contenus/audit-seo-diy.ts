import type { AtelierParLangue } from '../Atelier';

export const AUDIT_SEO_DIY: AtelierParLangue = {
  fr: {
    consigne:
      'En trois mois, Google a montré cette page 2 098 fois et personne n’a cliqué. Dites ce que ces chiffres montrent, ce qui retient le clic dans le titre ou la description, écrivez un nouveau titre de 60 caractères au plus, puis dites quel chiffre vous regarderez et quand.',
    matiere: [
      {
        titre: 'Les chiffres, Search Console, du 18/09 au 17/12/2026',
        texte:
          'Page anglaise de la formation sur l’automatisation : 2 098 impressions, 0 clic. Toutes les pages de formation réunies : 2 930 impressions, 3 clics, position moyenne 10,7.',
        code: false,
      },
      {
        titre: 'Le titre affiché par Google, traduit de l’anglais',
        texte:
          '« Automatiser avec l’IA — 5 workflows pour entrepreneurs non techniques »',
        code: false,
      },
      {
        titre: 'La description, traduite de l’anglais',
        texte:
          '« Formation gratuite de 25 minutes : 5 workflows IA testés en conditions réelles pour entrepreneurs, artisans et solopreneurs. Sans code, sans abonnement payant. »',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'constat',
        intitule: 'Vous lisez les chiffres sans leur faire dire plus',
        attendu:
          'La réponse dit que la page est montrée par Google mais pas choisie : des impressions, aucun clic. Dire que la page est absente de Google ou non indexée est faux.',
      },
      {
        id: 'blocage',
        intitule: 'Vous nommez ce qui retient le clic',
        attendu:
          'La réponse désigne au moins un défaut du titre, de la description ou du rang : titre général, « workflows » vague, aucun résultat annoncé, page en bas de la première page ou au-delà.',
      },
      {
        id: 'titre',
        intitule: 'Vous proposez un titre qui annonce un résultat',
        attendu:
          'La réponse écrit un nouveau titre complet, qui dit à qui il s’adresse ou ce que la personne saura faire. Un conseil sans titre rédigé ne suffit pas.',
      },
      {
        id: 'mesure',
        intitule: 'Vous dites quel chiffre vérifier, et quand',
        attendu:
          'La réponse nomme un chiffre à comparer (clics, taux de clic, position) et un délai ou une date.',
      },
    ],
    corrige:
      'Google montre la page, mais personne ne la choisit : 2 098 impressions et aucun clic. Le rang y est pour beaucoup, vers la dixième place. Le titre n’aide pas : « 5 workflows » ne dit ni la tâche ni le résultat. Mon nouveau titre : « Trier ses mails avec une IA sans perdre la main ». Dans 28 jours, je compare le taux de clic et la position de cette page avec les 28 jours d’avant. Si la position n’a pas bougé, je reprends le contenu avant de toucher encore au titre.',
  },
  en: {
    consigne:
      'In three months, Google showed this page 2,098 times and nobody clicked. Say what these figures show, what holds the click back in the title or the description, write a new title of 60 characters at most, then say which figure you will look at and when.',
    matiere: [
      {
        titre: 'The figures, Search Console, 18 September to 17 December 2026',
        texte:
          'English page of the automation course: 2,098 impressions, 0 clicks. All course pages together: 2,930 impressions, 3 clicks, average position 10.7.',
        code: false,
      },
      {
        titre: 'The title shown by Google',
        texte:
          '“Automate with AI — 5 workflows for non-technical entrepreneurs”',
        code: false,
      },
      {
        titre: 'The description',
        texte:
          '“Free 25-minute training: 5 AI workflows tested in real conditions for entrepreneurs, craftspeople and solopreneurs. No code, no paid subscription.”',
        code: false,
      },
    ],
    criteres: [
      {
        id: 'constat',
        intitule: 'You read the figures without stretching them',
        attendu:
          'The answer says that Google shows the page but nobody picks it: impressions, no clicks. Saying the page is missing from Google or not indexed is wrong.',
      },
      {
        id: 'blocage',
        intitule: 'You name what holds the click back',
        attendu:
          'The answer points to at least one flaw in the title, the description or the rank: generic title, vague “workflows”, no promised result, page at the bottom of the first page or beyond.',
      },
      {
        id: 'titre',
        intitule: 'You propose a title that promises a result',
        attendu:
          'The answer writes a full new title that says who it is for or what the person will be able to do. Advice without a written title is not enough.',
      },
      {
        id: 'mesure',
        intitule: 'You say which figure to check, and when',
        attendu:
          'The answer names a figure to compare (clicks, click-through rate, position) and a delay or a date.',
      },
    ],
    corrige:
      'Google shows the page, but nobody picks it: 2,098 impressions and no clicks. Its rank, around tenth place, explains a lot. The title does not help: “5 workflows” names neither the task nor the result. My new title: “Sort your inbox with AI and stay in control”. In 28 days, I compare the click-through rate and the position of this page with the previous 28 days. If the position has not moved, I rework the content before touching the title again.',
  },
};
