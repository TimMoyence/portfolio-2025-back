import type { AtelierParLangue } from '../Atelier';

export const AUDIT_SEO_DIY: AtelierParLangue = {
  fr: {
    consigne:
      'En trois mois, Google a montré cette page 2 098 fois et personne n’a cliqué. Regardez d’abord la place, les jours et les recherches, dites ce que ces chiffres montrent et ce qui explique l’absence de clic, écrivez un nouveau titre de 60 caractères au plus, puis dites quel chiffre vous regarderez et quand.',
    matiere: [
      {
        titre: 'Les chiffres, Search Console, du 18/09 au 17/12/2026',
        texte:
          'Page anglaise de la formation sur l’automatisation : 2 098 impressions, 0 clic, position moyenne 6,7. 1 981 de ces impressions tombent du 3 au 7 novembre 2026. Toutes les pages de formation réunies : 2 930 impressions, 3 clics, position moyenne 10,7.',
        code: false,
      },
      {
        titre: 'Quelques recherches qui affichent la page, résumées',
        texte:
          'Parmi les plus fréquentes, une porte sur l’automatisation, mais de longs textes demandent comment créer un forum WordPress ou quel hébergeur choisir. La page ne traite ni l’un ni l’autre.',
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
        intitule: 'Vous nommez ce qui explique l’absence de clic',
        attendu:
          'La réponse dit que ces affichages ne semblent pas venir des lecteurs visés, à cause des cinq jours ou des recherches sans rapport avec la page, ou désigne un défaut du titre ou de la description : titre général, « workflows » vague, aucun résultat annoncé. Un seul suffit.',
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
      'Google montre la page, mais personne ne la choisit : 2 098 impressions et aucun clic. La place semble bonne : 6,7 en moyenne, sur ces recherches-là. Mais 1 981 impressions tombent en cinq jours et les recherches lues parlent surtout d’autre chose : elles ne semblent pas venir des lecteurs visés. Ces affichages ressemblent à des recherches automatiques ; je ne peux pas le prouver. Zéro clic ne condamne donc pas le titre. Je l’améliore quand même : « 5 workflows » ne dit ni la tâche ni le résultat. Mon nouveau titre : « Trier ses mails avec une IA sans perdre la main ». Dans 28 jours, je compare le taux de clic et la position de cette page avec les 28 jours d’avant, recherches à l’appui. Si elles parlent toujours surtout d’autre chose, je reprends le contenu avant de toucher encore au titre.',
  },
  en: {
    consigne:
      'In three months, Google showed this page 2,098 times and nobody clicked. Look first at the position, the days and the searches, say what these figures show and what explains the lack of clicks, write a new title of 60 characters at most, then say which figure you will look at and when.',
    matiere: [
      {
        titre: 'The figures, Search Console, 18 September to 17 December 2026',
        texte:
          'English page of the automation course: 2,098 impressions, 0 clicks, average position 6.7. 1,981 of these impressions fall between 3 and 7 November 2026. All course pages together: 2,930 impressions, 3 clicks, average position 10.7.',
        code: false,
      },
      {
        titre: 'Some searches that show the page, summarised',
        texte:
          'Among the most frequent, one is about automation, but long texts ask how to create a WordPress forum or which web host to choose. The page covers neither.',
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
        intitule: 'You name what explains the lack of clicks',
        attendu:
          'The answer says that these impressions do not seem to come from the intended readers, because of the five days or the unrelated searches, or points to a flaw in the title or the description: generic title, vague “workflows”, no promised result. One is enough.',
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
      'Google shows the page, but nobody picks it: 2,098 impressions and no clicks. The position looks good: 6.7 on average, for these searches. But 1,981 impressions fall within five days and the searches I read are mostly about something else: they do not seem to come from the intended readers. These impressions look like automated searches; I cannot prove it. Zero clicks does not condemn the title. I improve it all the same: “5 workflows” names neither the task nor the result. My new title: “Sort your inbox with AI and stay in control”. In 28 days, I compare the click-through rate and the position of this page with the previous 28 days, and I read the searches again. If they are still mostly about something else, I rework the content before touching the title again.',
  },
};
