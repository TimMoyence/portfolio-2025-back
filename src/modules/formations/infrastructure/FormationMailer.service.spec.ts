import {
  creationDeTransportSimulee,
  nodemailerSimule,
  smtpSimule,
  type MailEnvoye,
} from '../../../../test/factories/mailer.factory';
import {
  buildConceptFragile,
  buildRapportAvecReponses,
  buildRapportParticipant,
  buildRapportQuestion,
  buildRapportSession as buildRapport,
} from '../../../../test/factories/formations/formation.factory';
import type { SyntheseDeSeance } from '../domain/bilan/IFormationMailer.port';
import { ESPACE_INSECABLE } from '../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import { rapportEnCsv } from '../domain/bilan/RapportCsv';
import { FormationMailerService } from './FormationMailer.service';

jest.mock('nodemailer', () => nodemailerSimule());

const LIBELLE_CONFUSION = 'Croire que la hausse et la baisse s annulent.';

const mockedCreateTransport = creationDeTransportSimulee();

const VOTE_CONFONDU = buildRapportQuestion({
  questionId: 'Q-VOTE',
  valeur: 'o3',
  reponse: 'revenu au prix de départ',
  correcte: false,
  misconception: 'hausse-baisse-symetriques',
  libelleConfusion: LIBELLE_CONFUSION,
});

describe('FormationMailerService', () => {
  const smtp = smtpSimule(mockedCreateTransport);

  it('ne fait rien quand le SMTP n est pas configure', async () => {
    smtp.retirer();

    const service = new FormationMailerService();

    await expect(
      service.sendSyntheseFormateur('prof@example.com', buildRapport()),
    ).resolves.toBe(false);
    expect(mockedCreateTransport).not.toHaveBeenCalled();
  });

  it('dit la synthese partie une fois acceptee, jamais sans destinataire', async () => {
    smtp.brancher();
    const service = new FormationMailerService();
    const envois = ['prof@example.com', ''].map((destinataire) =>
      service.sendSyntheseFormateur(destinataire, buildRapport()),
    );

    expect(await Promise.all(envois)).toEqual([true, false]);
  });

  describe('sendSyntheseFormateur', () => {
    beforeEach(() => {
      smtp.brancher();
    });

    async function synthese(rapport: SyntheseDeSeance): Promise<MailEnvoye> {
      await new FormationMailerService().sendSyntheseFormateur(
        'prof@example.com',
        rapport,
      );
      return smtp.premierMail();
    }

    it('envoie un mail au destinataire avec un texte et un csv joint', async () => {
      const rapport = buildRapport();
      const mail = await synthese(rapport);

      expect(smtp.transporteur().sendMail).toHaveBeenCalledTimes(1);
      expect(mail.to).toBe('prof@example.com');
      expect(mail.subject).toContain('4271');
      expect(mail.text).toContain('4271');
      expect(mail.html).toContain('4271');
      expect(mail.attachments).toHaveLength(1);
      expect(mail.attachments?.[0].filename).toBe('session-4271.csv');
      expect(mail.attachments?.[0].contentType).toBe('text/csv; charset=utf-8');
      expect(mail.attachments?.[0].contentType).toBe(
        rapportEnCsv(rapport).type,
      );
    });

    it('ne donne aucune note sur 20 dans la synthese', async () => {
      const mail = await synthese(
        buildRapport({ participants: [buildRapportParticipant()] }),
      );

      expect(`${mail.text}${mail.html}`).not.toMatch(/\/20|note|seuil/i);
    });

    it('D-04 · écrit la complétion en pour cent à la française, liée au signe par une insécable', async () => {
      const mail = await synthese(
        buildRapport({
          participants: [buildRapportParticipant({ completion: 0.85 })],
        }),
      );

      expect(mail.text).toContain(`complétion 85${ESPACE_INSECABLE}%`);
      expect(mail.html).toContain(`85${ESPACE_INSECABLE}%`);
      expect(`${mail.text}${mail.html}`).not.toMatch(/85 ?%/);
    });

    it('joint le csv de la séance tel que le domaine le produit', async () => {
      const rapport = buildRapportAvecReponses([VOTE_CONFONDU]);

      const mail = await synthese(rapport);

      expect(mail.attachments?.[0].content).toEqual(
        Buffer.from(rapportEnCsv(rapport).contenu),
      );
    });

    it('dit au formateur ce qui a bloqué, énoncés échappés, sans les questions réussies par tous', async () => {
      const mail = await synthese(
        buildRapport({
          bilan: {
            lignes: [
              {
                questionId: 'q-part',
                enonce: 'Quelle part <b>',
                reussite: '25 % au premier essai, 2 repris',
                erreurs: '3 étudiants s’y sont trompés',
              },
              {
                questionId: 'q-taux',
                enonce: 'Quel taux',
                reussite: '100 % au premier essai',
                erreurs: null,
              },
            ],
            sansReponse: [],
          },
        }),
      );

      expect(mail.text).toContain(
        '- Quelle part <b> : 25 % au premier essai, 2 repris, 3 étudiants s’y sont trompés',
      );
      expect(mail.html).toContain('Quelle part &lt;b&gt; : 25 %');
      expect(`${mail.text}${mail.html}`).not.toMatch(/Quel taux|q-part/);
    });

    it('echappe une apostrophe dans le nom de famille d un etudiant', async () => {
      const mail = await synthese(
        buildRapportAvecReponses([], { nom: "O'Brien" }),
      );

      expect(mail.html).not.toContain("O'Brien");
      expect(mail.html).toContain('O&#39;Brien');
    });

    it('nomme les concepts fragiles par leur libellé dans le texte et le html', async () => {
      const mail = await synthese(
        buildRapport({
          conceptsFragiles: [
            buildConceptFragile({
              concept: 'suite-geometrique',
              libelle: 'Suite géométrique',
            }),
          ],
        }),
      );

      expect(mail.text).toContain('Concepts fragiles : Suite géométrique.');
      expect(mail.html).toContain('Suite géométrique');
      expect(mail.html).not.toContain('suite-geometrique');
    });
  });
});
