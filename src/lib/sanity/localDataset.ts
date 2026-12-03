import fs from "node:fs";
import path from "node:path";
import { evaluate, parse } from "groq-js";

interface RawSeedFile {
  genres: Array<Record<string, unknown>>;
  authors: Array<Record<string, unknown>>;
  imageAssets: Array<Record<string, unknown>>;
  movies: Array<Record<string, unknown>>;
  reviews: Array<Record<string, unknown>>;
  editorialPages: Array<Record<string, unknown>>;
}

let cachedDocuments: Array<Record<string, unknown>> | null = null;

function getSeedDocuments(): Array<Record<string, unknown>> {
  if (cachedDocuments) {
    return cachedDocuments;
  }

  const seedPath = path.join(process.cwd(), "sanity", "seed", "dataset.json");
  const raw = JSON.parse(fs.readFileSync(seedPath, "utf8")) as RawSeedFile;

  cachedDocuments = [
    ...raw.genres,
    ...raw.authors,
    ...raw.imageAssets,
    ...raw.movies,
    ...raw.reviews,
    ...raw.editorialPages,
  ];

  return cachedDocuments;
}

export async function evaluateLocalGroq<T>(
  query: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const dataset = getSeedDocuments();
  const tree = parse(query);
  const value = await evaluate(tree, { dataset, params });
  const result = await value.get();
  return result as T;
}
