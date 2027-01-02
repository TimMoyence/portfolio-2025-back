const APERCUS_ET_OUTILS =
  /facebookexternalhit|Facebot|Twitterbot|WhatsApp|TelegramBot|Slackbot|LinkedInBot|Discordbot|SkypeUriPreview|Googlebot|bingbot|Applebot|HeadlessChrome|curl|Wget|python-requests/i;
const NOMS_DE_ROBOT = /(?<!cu)bot(?![a-z])|crawler|spider/i;

export function estUnRobotDeclare(userAgent: string | null): boolean {
  return (
    !userAgent?.trim() ||
    APERCUS_ET_OUTILS.test(userAgent) ||
    NOMS_DE_ROBOT.test(userAgent)
  );
}
