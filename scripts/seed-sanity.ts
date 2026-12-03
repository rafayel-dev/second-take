import fs from "node:fs";
import path from "node:path";
import { createClient } from "@sanity/client";

interface SeedDataset {
  genres: Array<Record<string, unknown>>;
  authors: Array<Record<string, unknown>>;
  imageAssets: Array<{ _id: string; url: string }>;
  movies: Array<Record<string, unknown>>;
  reviews: Array<Record<string, unknown>>;
  editorialPages: Array<Record<string, unknown>>;
}

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawVal = trimmed.slice(eqIndex + 1).trim();
    const val = rawVal.replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvLocal();

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const token = process.env.SANITY_API_WRITE_TOKEN;
  const apiVersion = process.env.SANITY_API_VERSION || "2025-05-01";

  if (!projectId || !token) {
    console.error(
      "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN. Configure .env.local before running npm run seed."
    );
    process.exit(1);
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  });

  const seedPath = path.join(process.cwd(), "sanity", "seed", "dataset.json");
  const rawSeed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as SeedDataset;

  console.log("Uploading local film stills to Sanity asset store...");
  const uploadedAssetIdMap = new Map<string, string>();

  for (const assetDoc of rawSeed.imageAssets) {
    const relativePath = assetDoc.url.replace(/^\//, "");
    const filePath = path.join(process.cwd(), "public", relativePath);
    if (!fs.existsSync(filePath)) {
      console.warn(`Skipping missing asset file: ${filePath}`);
      continue;
    }
    const stream = fs.createReadStream(filePath);
    const uploaded = await client.assets.upload("image", stream, {
      filename: path.basename(filePath),
    });
    uploadedAssetIdMap.set(assetDoc._id, uploaded._id);
    console.log(`  Uploaded ${path.basename(filePath)} -> ${uploaded._id}`);
  }

  const rewriteImageRef = (field: unknown): unknown => {
    if (!field || typeof field !== "object") return field;
    const record = { ...(field as Record<string, unknown>) };
    const assetObj = record.asset as { _ref?: string } | undefined;
    if (assetObj?._ref && uploadedAssetIdMap.has(assetObj._ref)) {
      record.asset = {
        _type: "reference",
        _ref: uploadedAssetIdMap.get(assetObj._ref),
      };
    }
    return record;
  };

  const documents: Array<Record<string, unknown>> = [
    ...rawSeed.genres,
    ...rawSeed.authors,
    ...rawSeed.movies.map((movie) => ({
      ...movie,
      poster: rewriteImageRef(movie.poster),
      ...(movie.heroImage ? { heroImage: rewriteImageRef(movie.heroImage) } : {}),
    })),
    ...rawSeed.reviews,
    ...rawSeed.editorialPages,
  ];

  console.log(`Seeding ${documents.length} Sanity documents...`);
  const tx = client.transaction();
  for (const doc of documents) {
    tx.createOrReplace(doc as { _id: string; _type: string });
  }
  await tx.commit();

  console.log("Sanity dataset seeded successfully!");
}

main().catch((error) => {
  console.error("Failed to seed Sanity dataset:", error);
  process.exit(1);
});
