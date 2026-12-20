import {
  destinataireDesNotifications,
  destinataireDesRapportsDAudit,
  expediteurDesCourriels,
} from './adresses-de-courriel';

describe('adresses de courriel', () => {
  it('lit l expéditeur sans ses blancs et ignore une valeur vide', () => {
    expect(expediteurDesCourriels({ SMTP_FROM: ' Asili <a@b.fr> ' })).toBe(
      'Asili <a@b.fr>',
    );
    expect(expediteurDesCourriels({ SMTP_FROM: '  ' })).toBeUndefined();
  });

  it('notifie CONTACT_NOTIFICATION_TO', () => {
    expect(
      destinataireDesNotifications({ CONTACT_NOTIFICATION_TO: 'n@b.fr' }),
    ).toBe('n@b.fr');
    expect(destinataireDesNotifications({})).toBeUndefined();
  });

  it('adresse les rapports d audit à AUDIT_REPORT_TO, sinon au destinataire des notifications', () => {
    const notifications = { CONTACT_NOTIFICATION_TO: 'n@b.fr' };

    expect(
      destinataireDesRapportsDAudit({
        ...notifications,
        AUDIT_REPORT_TO: 'r@b.fr',
      }),
    ).toBe('r@b.fr');
    expect(
      destinataireDesRapportsDAudit({ ...notifications, AUDIT_REPORT_TO: ' ' }),
    ).toBe('n@b.fr');
    expect(destinataireDesRapportsDAudit({})).toBeUndefined();
  });
});
