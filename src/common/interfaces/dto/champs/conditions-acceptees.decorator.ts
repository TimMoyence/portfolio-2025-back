import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { TexteSaisi } from './longueur-de-texte.decorator';

export function VersionDesConditions(): PropertyDecorator {
  return applyDecorators(
    ApiProperty({ example: '2026-04-10' }),
    TexteSaisi(1, 50),
  );
}
