import { espionnerLeLogger } from '../../../../test/helpers/http/silence-nest-logger';
import { safeHtml } from '../../../common/domain/texte/nettoyage/html-escape.util';
import type { PasswordResetNotificationPayload } from '../domain/notifications/IPasswordResetNotifier';
import {
  attendreScriptEchappe,
  createMockTransporter,
  creationDeTransportSimulee,
  DEFAULT_SMTP_ENV,
  nodemailerSimule,
  premierMailEnvoye,
  retirerSmtpEnv,
  setSmtpEnv,
} from '../../../../test/factories/mailer.factory';

jest.mock('nodemailer', () => nodemailerSimule());

import { PasswordResetMailerService } from './PasswordResetMailer.service';

const mockedCreateTransport = creationDeTransportSimulee();

function buildPayload(
  overrides: Partial<PasswordResetNotificationPayload> = {},
): PasswordResetNotificationPayload {
  return {
    email: 'user@example.com',
    firstName: 'Jean',
    lastName: 'Dupont',
    resetUrl: 'https://app.local/reset?token=abc123',
    expiresInMinutes: 30,
    locale: 'fr',
    ...overrides,
  };
}

describe('PasswordResetMailerService', () => {
  let cleanupEnv: () => void;
  let transporter: ReturnType<typeof createMockTransporter>;

  const monter = (
    env: Record<string, string> = {},
    Mailer = PasswordResetMailerService,
  ): PasswordResetMailerService => {
    transporter = createMockTransporter();
    mockedCreateTransport.mockReturnValue(transporter as never);
    cleanupEnv = setSmtpEnv(env);
    return new Mailer();
  };

  const envoyer = async (
    payload = buildPayload(),
    env: Record<string, string> = {},
    Mailer = PasswordResetMailerService,
  ) => {
    await monter(env, Mailer).sendPasswordResetEmail(payload);
    return premierMailEnvoye(transporter);
  };

  afterEach(() => {
    cleanupEnv?.();
    jest.restoreAllMocks();
    mockedCreateTransport.mockReset();
  });

  describe('constructor', () => {
    it('devrait creer un transporter quand la config SMTP est complete', async () => {
      await envoyer();

      expect(mockedCreateTransport).toHaveBeenCalledWith({
        host: DEFAULT_SMTP_ENV.SMTP_HOST,
        port: Number(DEFAULT_SMTP_ENV.SMTP_PORT),
        secure: false,
        auth: {
          user: DEFAULT_SMTP_ENV.SMTP_USER,
          pass: DEFAULT_SMTP_ENV.SMTP_PASS,
        },
        dnsTimeout: 30_000,
        connectionTimeout: 30_000,
        greetingTimeout: 30_000,
        socketTimeout: 120_000,
      });
    });

    it.each([
      ['le port est 465', { SMTP_PORT: '465' }, 465],
      [
        'SMTP_SECURE=true meme hors du port 465',
        { SMTP_SECURE: 'true' },
        Number(DEFAULT_SMTP_ENV.SMTP_PORT),
      ],
    ])(
      'devrait activer secure quand %s, et envoyer par ce transporter',
      async (_label, env, port) => {
        await envoyer(buildPayload(), env);

        expect(mockedCreateTransport).toHaveBeenCalledWith(
          expect.objectContaining({ port, secure: true }),
        );
        expect(transporter.sendMail).toHaveBeenCalledTimes(1);
      },
    );

    it('devrait logger un warn et ne rien envoyer sans config SMTP', async () => {
      cleanupEnv = retirerSmtpEnv();
      const warnSpy = espionnerLeLogger('warn');

      await new PasswordResetMailerService().sendPasswordResetEmail(
        buildPayload(),
      );

      expect(mockedCreateTransport).not.toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Password reset mailer disabled'),
      );
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('devrait envoyer un email avec le bon payload', async () => {
      const payload = buildPayload();

      const mail = await envoyer(payload);

      expect(transporter.sendMail).toHaveBeenCalledTimes(1);
      expect(mail.from).toBe(DEFAULT_SMTP_ENV.SMTP_FROM);
      expect(mail.to).toBe(payload.email);
      expect(mail.subject).toBe('Reinitialisation de votre mot de passe');
      expect(mail.text).toContain('Jean Dupont');
      expect(mail.text).toContain('30 minutes');
      expect(mail.text).toContain(payload.resetUrl);
      expect(mail.html).toContain('Jean Dupont');
      expect(mail.html).toContain(payload.resetUrl);
    });

    it('devrait propager l erreur si sendMail echoue', async () => {
      const service = monter();
      transporter.sendMail.mockRejectedValue(new Error('SMTP timeout'));

      await expect(
        service.sendPasswordResetEmail(buildPayload()),
      ).rejects.toThrow('SMTP timeout');
    });

    it('devrait echapper les caracteres HTML dans le nom et l URL', async () => {
      const { html } = await envoyer(
        buildPayload({
          firstName: '<script>',
          lastName: 'alert("xss")',
          resetUrl: 'https://evil.com/?q=<img onerror="hack">',
        }),
      );

      attendreScriptEchappe(html);
      expect(html).toContain('&quot;xss&quot;');
      expect(html).not.toContain('<img onerror');
    });

    it('echappe un introHtml que le type fait passer pour un fragment emis', async () => {
      class MailerQuiForge extends PasswordResetMailerService {
        override sendPasswordResetEmail(
          payload: PasswordResetNotificationPayload,
        ): Promise<void> {
          return this.envoyerLien({
            destinataire: payload,
            sujet: 'Reinitialisation de votre mot de passe',
            titre: safeHtml`Reinitialisation du mot de passe`,
            intro: `Demande de ${payload.firstName}.`,
            lien: payload.resetUrl,
            expireEnMinutes: payload.expiresInMinutes,
            bouton: 'Reinitialiser mon mot de passe',
            avertissement: '',
          });
        }
      }

      const { html } = await envoyer(
        buildPayload({ firstName: '<img src=x onerror=alert(1)>' }),
        {},
        MailerQuiForge,
      );

      expect(html).toContain('Demande de &lt;img src=x onerror=alert(1)&gt;.');
      expect(html).not.toContain('<img src=x');
    });

    it('devrait gerer un fullName avec espaces autour (trim)', async () => {
      const { text } = await envoyer(
        buildPayload({ firstName: '', lastName: 'Solo' }),
      );

      expect(text).toContain('Bonjour Solo,');
    });
  });

  describe('sendRegistrationAttemptEmail', () => {
    it('previent le titulaire d une tentative d inscription et lui offre la reinitialisation', async () => {
      const payload = buildPayload();

      await monter().sendRegistrationAttemptEmail(payload);

      expect(transporter.sendMail).toHaveBeenCalledTimes(1);
      const mail = premierMailEnvoye(transporter);
      expect(mail.to).toBe(payload.email);
      expect(mail.subject).toBe(
        "Tentative d'inscription avec votre adresse email",
      );
      expect(mail.text).toContain(
        "Quelqu'un a tente de creer un compte avec votre adresse email. Si c'est vous, connectez-vous, ou reinitialisez votre mot de passe avec ce lien.",
      );
      expect(mail.text).toContain(payload.resetUrl);
      expect(mail.text).toContain(
        "Si vous n'etes pas a l'origine de cette tentative, ignorez cet email : votre compte n'a pas change.",
      );
      expect(mail.html).toContain(payload.resetUrl);
      expect(mail.html).toContain("Tentative d'inscription");
    });
  });
});
