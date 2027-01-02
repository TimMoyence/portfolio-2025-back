import { randomUUID } from 'node:crypto';
import type {
  Contenu,
  Entree,
  Espace,
  FicheDEspace,
} from '../../../src/modules/espaces/domain/espace';
import type { IEspacesRepository } from '../../../src/modules/espaces/domain/ports';

interface EspaceGarde {
  espace: Espace;
  empreinte: string;
  entrees: Entree[];
}

export class EspacesEnMemoire implements IEspacesRepository {
  gardes: EspaceGarde[] = [];

  creer(fiche: FicheDEspace, empreinte: string): Promise<Espace> {
    const espace: Espace = {
      ...fiche,
      id: randomUUID(),
      echeance: null,
      codeDeRecommandation: randomUUID(),
    };
    this.gardes.push({ espace, empreinte, entrees: [] });
    return Promise.resolve(espace);
  }

  tous(): Promise<Espace[]> {
    return Promise.resolve(this.gardes.map(({ espace }) => espace).reverse());
  }

  parId(id: string): Promise<Espace | null> {
    return Promise.resolve(this.garde(id)?.espace ?? null);
  }

  parEmpreinte(empreinte: string): Promise<Espace | null> {
    return Promise.resolve(
      this.gardes.find((garde) => garde.empreinte === empreinte)?.espace ??
        null,
    );
  }

  parCodeDeRecommandation(code: string): Promise<Espace | null> {
    return Promise.resolve(
      this.gardes.find(({ espace }) => espace.codeDeRecommandation === code)
        ?.espace ?? null,
    );
  }

  entreesDe(espaceId: string): Promise<Entree[]> {
    return Promise.resolve([...(this.garde(espaceId)?.entrees ?? [])]);
  }

  changerLEmpreinte(id: string, empreinte: string): Promise<void> {
    const garde = this.garde(id);
    if (garde) garde.empreinte = empreinte;
    return Promise.resolve();
  }

  changerLaDateSiOuvert(id: string, jour: string | null): Promise<boolean> {
    return this.siOuvert(id, (garde) => {
      garde.espace = { ...garde.espace, miseEnLigneLe: jour };
      return true;
    });
  }

  ajouterSiOuvert(
    espaceId: string,
    contenu: Contenu,
    jour: string,
  ): Promise<boolean> {
    return this.siOuvert(espaceId, ({ entrees }) => {
      entrees.unshift({
        id: randomUUID(),
        ajouteeLe: jour,
        valideeLe: null,
        contenu,
      });
      return true;
    });
  }

  retirerSiNonValidee(espaceId: string, entreeId: string): Promise<boolean> {
    const entrees = this.garde(espaceId)?.entrees ?? [];
    const rang = entrees.findIndex(
      ({ id, valideeLe }) => id === entreeId && valideeLe === null,
    );
    if (rang >= 0) entrees.splice(rang, 1);
    return Promise.resolve(rang >= 0);
  }

  validerSiOuvert(
    espaceId: string,
    entreeId: string,
    jour: string,
  ): Promise<boolean> {
    return this.siOuvert(espaceId, ({ entrees }) => {
      const rang = entrees.findIndex(
        ({ id, valideeLe, contenu }) =>
          id === entreeId && valideeLe === null && contenu.type === 'decision',
      );
      if (rang < 0) return false;
      entrees[rang] = { ...entrees[rang], valideeLe: jour };
      return true;
    });
  }

  async cloreSiOuvert(id: string, echeance: string): Promise<void> {
    await this.siOuvert(id, (garde) => {
      garde.espace = { ...garde.espace, echeance };
      return true;
    });
  }

  rouvrir(id: string): Promise<void> {
    const garde = this.garde(id);
    if (garde) garde.espace = { ...garde.espace, echeance: null };
    return Promise.resolve();
  }

  effacerLesEchusAvant(jour: string): Promise<number> {
    const avant = this.gardes.length;
    this.gardes = this.gardes.filter(
      ({ espace: { echeance } }) => echeance === null || echeance >= jour,
    );
    return Promise.resolve(avant - this.gardes.length);
  }

  private garde(id: string): EspaceGarde | undefined {
    return this.gardes.find(({ espace }) => espace.id === id);
  }

  private siOuvert(
    id: string,
    geste: (garde: EspaceGarde) => boolean,
  ): Promise<boolean> {
    const garde = this.garde(id);
    return Promise.resolve(
      garde !== undefined && garde.espace.echeance === null && geste(garde),
    );
  }
}
