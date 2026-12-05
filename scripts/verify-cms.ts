import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  const {
    getAllGenres,
    getAllMovieSlugs,
    getAllMovies,
    getAllReviewSlugs,
    getDiscoverMovies,
    getEditorialPage,
    getEditorPickMovie,
    getMovieBySlug,
    getReviewBySlug,
  } = await import("../src/lib/sanity/fetchers");
  const genres = await getAllGenres();
  assert.equal(genres.length, 5, "Expected 5 genres from GROQ");

  const movies = await getAllMovies();
  assert.equal(movies.length, 18, "Expected 18 movies from GROQ");
  assert.equal(
    movies[0]?.reviews[0]?.reviewBody,
    undefined,
    "Expected card projection to omit heavy reviewBody essays"
  );

  const movieSlugs = await getAllMovieSlugs();
  assert.equal(movieSlugs.length, 18, "Expected 18 movie slugs");

  const reviewSlugs = await getAllReviewSlugs();
  assert.equal(reviewSlugs.length, 13, "Expected 13 published review slugs");

  const editorPick = await getEditorPickMovie();
  assert.ok(editorPick, "Expected an Editor's Pick movie");
  assert.equal(editorPick.editorPick, true, "Expected resolved hero film to have editorPick enabled");
  assert.ok(editorPick.averageRating !== null, "Expected Editor's Pick to have a rating");

  const quietHarbor = await getMovieBySlug("the-quiet-harbor");
  assert.equal(quietHarbor?.scoredReviewCount, 1);
  assert.equal(quietHarbor?.reviews[0]?.title, "Where the tide keeps secrets");
  assert.ok(
    (quietHarbor?.reviews[0]?.reviewBody?.length ?? 0) > 0,
    "Expected detail query to include full reviewBody blocks"
  );
  assert.equal(quietHarbor?.reviews[0]?.storyRating, 4.5);
  assert.equal(quietHarbor?.reviews[0]?.performancesRating, 4);
  assert.equal(quietHarbor?.reviews[0]?.visualsRating, 3.5);

  const whenMorningComes = await getMovieBySlug("when-morning-comes");
  assert.equal(whenMorningComes?.averageRating, null, "Expected When Morning Comes to be unrated");

  // Highest rated sort puts all 13 rated films before all 5 unrated films
  const page1Highest = await getDiscoverMovies({ sort: "highest-rated", page: 1, pageSize: 6 });
  assert.equal(page1Highest.totalCount, 18);
  assert.equal(page1Highest.totalPages, 3);
  assert.ok(page1Highest.films.every((f) => f.averageRating !== null));

  const page3Highest = await getDiscoverMovies({ sort: "highest-rated", page: 3, pageSize: 6 });
  assert.equal(page3Highest.films.length, 6);
  assert.equal(page3Highest.films.filter((f) => f.averageRating === null).length, 5);

  // Filter by genre + reset page clamping
  const comedyPage = await getDiscoverMovies({ genre: "comedy", page: 5, pageSize: 6 });
  assert.equal(comedyPage.totalCount, 4);
  assert.equal(comedyPage.page, 1, "Expected out-of-range page to clamp back to 1");

  // Editorial pages exist
  const homePage = await getEditorialPage("home");
  const filmsPage = await getEditorialPage("films");
  const reelPage = await getEditorialPage("reel");
  assert.equal(homePage?.sections[1]?._type, "filmCollectionBlock");
  assert.equal(filmsPage?.sections[1]?._type, "filmCollectionBlock");
  assert.equal(reelPage?.sections[1]?._type, "filmCollectionBlock");

  const review = await getReviewBySlug("where-the-tide-keeps-secrets");
  assert.equal(review?.movie?.slug, "the-quiet-harbor");

  console.log("All Sanity GROQ, schema projection, rating, filter, and pagination assertions passed!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
