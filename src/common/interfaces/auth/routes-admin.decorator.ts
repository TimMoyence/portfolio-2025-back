import { applyDecorators, Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

export const RoutesAdmin = (domaine: string): ClassDecorator =>
  applyDecorators(
    ApiTags(`${domaine}-admin`),
    ApiBearerAuth(),
    ApiForbiddenResponse({ description: 'Rôle admin requis' }),
    UseGuards(RolesGuard),
    Roles('admin'),
    Controller(`${domaine}/admin`),
  );
