import type { Provider } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from '../../../../src/common/interfaces/auth/jwt-auth.guard';
import { JwtTokenService } from '../../../../src/modules/users/application/services/jetons/JwtTokenService';
import type { JwtPayload } from '../../../../src/modules/users/application/services/jetons/JwtPayload';
import { USERS_REPOSITORY } from '../../../../src/modules/users/domain/token';
import {
  buildUser,
  createMockUsersRepo,
} from '../../../factories/comptes/user.factory';

export interface CompteTemoin {
  readonly id: string;
  readonly roles: readonly string[];
}

const chargeDe = ({ id, roles }: CompteTemoin): JwtPayload => ({
  sub: id,
  email: `${id}@example.test`,
  iat: 0,
  exp: 0,
  iss: 'portfolio-2025',
  aud: 'portfolio-2025-api',
  roles: [...roles],
});

export function authentificationTemoin(
  comptesParJeton: Readonly<Record<string, CompteTemoin>>,
): Provider[] {
  const rolesParId = new Map(
    Object.values(comptesParJeton).map(({ id, roles }) => [id, roles]),
  );
  const comptes = createMockUsersRepo();
  comptes.findById.mockImplementation((id: string) =>
    Promise.resolve(buildUser({ id, roles: [...(rolesParId.get(id) ?? [])] })),
  );
  return [
    {
      provide: JwtTokenService,
      useValue: {
        verify: (jeton: string) =>
          Object.hasOwn(comptesParJeton, jeton)
            ? Promise.resolve(chargeDe(comptesParJeton[jeton]))
            : Promise.reject(new Error('jeton inconnu')),
      },
    },
    { provide: USERS_REPOSITORY, useValue: comptes },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ];
}
