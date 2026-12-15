import {
  ADRESSE_IPV4,
  ADRESSE_IPV4_MAPPEE,
} from '../../../../test/helpers/base/provenance';
import type { Request } from 'express';
import { JETON_DE_PAGE } from '../../../../test/helpers/http/acces/referents-des-pages-a-jeton';
import {
  lireEnTete,
  provenanceDeLaRequete,
  resolveClientIp,
  resolveClientIpOrUnknown,
  suivreParAdresse,
} from './client-ip.util';

const EXPRESS_IP = '192.0.2.10';
const FORGED_IP = '198.51.100.99';

function buildRequest(overrides: {
  ip?: string;
  remoteAddress?: string;
  headers?: Record<string, string | string[]>;
}): Request {
  return {
    ip: overrides.ip,
    socket: { remoteAddress: overrides.remoteAddress },
    headers: overrides.headers ?? {},
  } as unknown as Request;
}

describe('resolveClientIp', () => {
  it('retourne l’IP calculee par Express', () => {
    const req = buildRequest({ ip: EXPRESS_IP });

    expect(resolveClientIp(req)).toBe(EXPRESS_IP);
  });

  it('ignore un X-Forwarded-For forge', () => {
    const req = buildRequest({
      ip: EXPRESS_IP,
      headers: { 'x-forwarded-for': `${FORGED_IP}, 198.51.100.8` },
    });

    expect(resolveClientIp(req)).toBe(EXPRESS_IP);
    expect(resolveClientIp(req)).not.toBe(FORGED_IP);
  });

  it('ignore un X-Real-IP forge', () => {
    const req = buildRequest({
      ip: EXPRESS_IP,
      headers: { 'x-real-ip': FORGED_IP },
    });

    expect(resolveClientIp(req)).toBe(EXPRESS_IP);
  });

  it('retombe sur l’adresse du socket quand req.ip est absent', () => {
    const req = buildRequest({ remoteAddress: '203.0.113.7' });

    expect(resolveClientIp(req)).toBe('203.0.113.7');
  });

  it('normalise la forme IPv4-mappee-IPv6', () => {
    const mapped = '203.0.113.18';
    const req = buildRequest({ ip: `::ffff:${mapped}` });

    expect(resolveClientIp(req)).toBe(mapped);
  });

  it('laisse une adresse IPv6 native intacte', () => {
    const req = buildRequest({ ip: '2001:db8::1' });

    expect(resolveClientIp(req)).toBe('2001:db8::1');
  });

  it('retourne null quand aucune adresse n’est disponible', () => {
    expect(resolveClientIp(buildRequest({}))).toBeNull();
  });

  it('retourne unknown dans la variante non-nullable', () => {
    expect(resolveClientIpOrUnknown(buildRequest({}))).toBe('unknown');
    expect(resolveClientIpOrUnknown(buildRequest({ ip: EXPRESS_IP }))).toBe(
      EXPRESS_IP,
    );
  });
});

describe('suivreParAdresse', () => {
  it('donne le meme seau a une adresse IPv4 et a sa forme IPv4-mappee-IPv6', () => {
    expect(suivreParAdresse({ ip: ADRESSE_IPV4_MAPPEE })).toBe(
      `ip:${ADRESSE_IPV4}`,
    );
    expect(suivreParAdresse({ ip: ADRESSE_IPV4 })).toBe(`ip:${ADRESSE_IPV4}`);
  });

  it('compte dans un seau commun une requete sans adresse', () => {
    expect(suivreParAdresse({})).toBe('ip:unknown');
  });
});

describe('lireEnTete', () => {
  it('rend la valeur de l en-tete demande', () => {
    const req = buildRequest({ headers: { 'user-agent': 'Navigateur/1.0' } });

    expect(lireEnTete(req, 'user-agent')).toBe('Navigateur/1.0');
  });

  it('rend null quand l en-tete est absent', () => {
    expect(lireEnTete(buildRequest({}), 'accept-language')).toBeNull();
  });

  it('joint les valeurs d un en-tete repete', () => {
    const req = buildRequest({ headers: { 'x-trace': ['a', 'b'] } });

    expect(lireEnTete(req, 'x-trace')).toBe('a,b');
  });
});

describe('provenanceDeLaRequete', () => {
  it('rassemble l IP, l agent et le referer de la requete', () => {
    const req = buildRequest({
      ip: EXPRESS_IP,
      headers: { 'user-agent': 'Navigateur/1.0', referer: 'https://a.fr/' },
    });

    expect(provenanceDeLaRequete(req)).toEqual({
      ip: EXPRESS_IP,
      userAgent: 'Navigateur/1.0',
      referer: 'https://a.fr/',
    });
  });

  it('censure le jeton du referer envoye depuis une page ouverte par un lien a jeton', () => {
    const req = buildRequest({
      headers: {
        referer: `https://asilidesign.fr/fr/formations/ia-solopreneurs/toolkit/${JETON_DE_PAGE}`,
      },
    });

    expect(provenanceDeLaRequete(req).referer).toBe(
      'https://asilidesign.fr/fr/formations/ia-solopreneurs/toolkit/[REDACTED]',
    );
  });

  it('rend null pour chaque information absente', () => {
    expect(provenanceDeLaRequete(buildRequest({}))).toEqual({
      ip: null,
      userAgent: null,
      referer: null,
    });
  });
});
