import { readFileSync } from 'node:fs';
import { Workbook, type Cell, type CellValue, type Worksheet } from 'exceljs';
import JSZip from 'jszip';
import { empreinteDe } from '../cours/classeurs-reserves';

type Cellule = number | string | boolean | null;

type FormatDeColonne = 'texte' | 'euros' | 'date';

export interface Onglet {
  readonly colonnes: readonly {
    readonly nom: string;
    readonly format: FormatDeColonne;
  }[];
  readonly lignes: readonly Readonly<Record<string, Cellule>>[];
}

export type Classeur = Readonly<Record<string, Onglet>>;

export interface OngletCanonique {
  readonly colonnes: readonly string[];
  readonly lignes: readonly (readonly Cellule[])[];
}

export interface ExportDuClasseur {
  readonly auteur: string;
  readonly date: Date;
}

const ORIGINE_DES_DATES = Date.UTC(1899, 11, 30);
const MS_PAR_JOUR = 86_400_000;

const FORMATS: Readonly<
  Record<
    FormatDeColonne,
    { readonly largeur: number; readonly numFmt: string | null }
  >
> = {
  texte: { largeur: 16, numFmt: null },
  euros: { largeur: 14, numFmt: '#,##0.00\\ "€"' },
  date: { largeur: 13, numFmt: 'dd/mm/yyyy' },
};

const serieDe = (instant: number): number =>
  Math.round((instant - ORIGINE_DES_DATES) / MS_PAR_JOUR);

export function dateExcel(annee: number, mois: number, jour: number): number {
  return serieDe(Date.UTC(annee, mois - 1, jour));
}

export function ongletCanonique({ colonnes, lignes }: Onglet): OngletCanonique {
  return {
    colonnes: colonnes.map(({ nom }) => nom),
    lignes: lignes.map((ligne) => colonnes.map(({ nom }) => ligne[nom])),
  };
}

function ajouterLOnglet(classeur: Workbook, nom: string, onglet: Onglet): void {
  const feuille = classeur.addWorksheet(nom, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  feuille.columns = onglet.colonnes.map((colonne) => {
    const { largeur, numFmt } = FORMATS[colonne.format];
    return {
      key: colonne.nom,
      width: largeur,
      header: colonne.nom,
      ...(numFmt === null ? {} : { style: { numFmt } }),
    };
  });
  feuille.addRows(ongletCanonique(onglet).lignes.map((ligne) => [...ligne]));
  feuille.getRow(1).font = { bold: true };
  feuille.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: onglet.colonnes.length },
  };
}

export async function octetsDUnClasseur(
  classeur: Classeur,
  { auteur, date }: ExportDuClasseur,
): Promise<Buffer> {
  const ecrit = new Workbook();
  ecrit.creator = auteur;
  ecrit.created = date;
  ecrit.modified = date;
  for (const [nom, onglet] of Object.entries(classeur)) {
    ajouterLOnglet(ecrit, nom, onglet);
  }
  const archive = await JSZip.loadAsync(
    Buffer.from(await ecrit.xlsx.writeBuffer()),
  );
  archive.forEach((_, entree) => {
    entree.date = date;
  });
  return archive.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

export function empreinteDuFichier(chemin: string): string {
  return empreinteDe(readFileSync(chemin));
}

const estRelisible = (
  valeur: CellValue,
): valeur is Cellule | Date | undefined =>
  valeur === null || valeur instanceof Date || typeof valeur !== 'object';

function celluleRelue({ value }: Cell): Cellule {
  if (!estRelisible(value)) {
    throw new TypeError(`Cellule illisible : ${JSON.stringify(value)}`);
  }
  return value instanceof Date ? serieDe(value.getTime()) : (value ?? null);
}

function ongletRelu(feuille: Worksheet): OngletCanonique {
  const enTete = feuille.getRow(1);
  const rangs = Array.from({ length: enTete.cellCount }, (_, rang) => rang + 1);
  return {
    colonnes: rangs.map((rang) => enTete.getCell(rang).text),
    lignes: Array.from({ length: feuille.rowCount - 1 }, (_, ligne) =>
      rangs.map((rang) =>
        celluleRelue(feuille.getRow(ligne + 2).getCell(rang)),
      ),
    ),
  };
}

export async function relireClasseur(
  chemin: string,
): Promise<Readonly<Record<string, OngletCanonique>>> {
  const classeur = new Workbook();
  await classeur.xlsx.readFile(chemin);
  return Object.fromEntries(
    classeur.worksheets.map((feuille) => [feuille.name, ongletRelu(feuille)]),
  );
}
