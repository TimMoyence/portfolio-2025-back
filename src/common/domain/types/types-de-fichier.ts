export const TYPES_DE_FICHIER = {
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv; charset=utf-8',
  pdf: 'application/pdf',
  txt: 'text/plain; charset=utf-8',
} as const;

export const NOM_SERVI = String.raw`([A-Za-z0-9_-]+)\.[0-9a-f]{8}\.(${Object.keys(TYPES_DE_FICHIER).join('|')})`;
