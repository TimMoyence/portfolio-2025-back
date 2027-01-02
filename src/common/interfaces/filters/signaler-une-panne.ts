import { type ArgumentsHost, HttpStatus } from '@nestjs/common';
import { cheminDeLApi, prefixeApi } from '../../../config/prefixe-api';
import { signaler } from '../../infrastructure/alertes/signalement';

const SONDE_DE_SANTE = '/health';

interface RequeteRoutee {
  method: string;
  route?: { path: string };
}

export function signalerUnePanne(
  erreur: unknown,
  statut: number,
  host: ArgumentsHost,
): void {
  if (statut < Number(HttpStatus.INTERNAL_SERVER_ERROR)) return;
  const { method, route } = host.switchToHttp().getRequest<RequeteRoutee>();
  const prefixe = prefixeApi() && cheminDeLApi('');
  const modele = route?.path.replace(prefixe, '') ?? '(route inconnue)';
  if (modele === SONDE_DE_SANTE) return;
  signaler(erreur, `${method} ${modele}`);
}
