export const domaineSansWww = ({ hostname }: URL): string =>
  hostname.replace(/^www\.(?=[^.]+\.[^.]|$)/, '').replace(/\.$/, '');
