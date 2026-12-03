import fs from "node:fs";
import path from "node:path";

interface SeedDataset {
  genres: Array<Record<string, unknown>>;
  authors: Array<Record<string, unknown>>;
  movies: Array<Record<string, unknown>>;
  reviews: Array<Record<string, unknown>>;
  editorialPages: Array<Record<string, unknown>>;
}

function main() {
  const seedPath = path.join(process.cwd(), "sanity", "seed", "dataset.json");
  const outPath = path.join(
    process.cwd(),
    "sanity",
    "seed",
    "second-take-sample.ndjson"
  );
  const raw = JSON.parse(fs.readFileSync(seedPath, "utf8")) as SeedDataset;

  const docs = [
    ...raw.genres,
    ...raw.authors,
    ...raw.movies,
    ...raw.reviews,
    ...raw.editorialPages,
  ];

  const ndjson = docs.map((doc) => JSON.stringify(doc)).join("\n") + "\n";
  fs.writeFileSync(outPath, ndjson, "utf8");
  console.log(`Exported ${docs.length} documents to ${outPath}`);
}

main();
