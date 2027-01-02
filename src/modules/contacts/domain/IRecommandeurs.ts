export interface IRecommandeurs {
  nomDe(code: unknown): Promise<string | null>;
}
