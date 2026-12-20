import { envString, type SourceDEnv } from './environnement/env-readers.util';

export function expediteurDesCourriels(
  source: SourceDEnv = process.env,
): string | undefined {
  return envString('SMTP_FROM', source);
}

export function destinataireDesNotifications(
  source: SourceDEnv = process.env,
): string | undefined {
  return envString('CONTACT_NOTIFICATION_TO', source);
}

export function destinataireDesRapportsDAudit(
  source: SourceDEnv = process.env,
): string | undefined {
  return (
    envString('AUDIT_REPORT_TO', source) ?? destinataireDesNotifications(source)
  );
}
