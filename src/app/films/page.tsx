import type { Metadata } from "next";
import { PageRenderer } from "@/components/cms/PageRenderer";
import { Header } from "@/components/layout/Header";
import { getEditorialPage } from "@/lib/sanity/fetchers";
import {
  parseFilmSearchParams,
  type RawSearchParams,
} from "@/lib/sanity/searchParams";
import type { EditorialPageData } from "@/lib/sanity/types";

interface FilmsPageProps {
  searchParams: Promise<RawSearchParams>;
}

const FALLBACK_FILMS_PAGE: EditorialPageData = {
  _id: "fallback-films",
  title: "Films",
  slug: "films",
  sections: [
    {
      _key: "films-hero",
      _type: "heroBlock",
      eyebrow: "EDITOR'S PICK",
      ctaLabel: "Read reviews",
    },
    {
      _key: "films-discover",
      _type: "filmCollectionBlock",
      heading: "Discover films",
      layout: "list",
      itemsPerPage: 6,
      showFilters: true,
      showPagination: true,
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await getEditorialPage("films");
  const title = pageData?.seoTitle || "Films Index";
  const description =
    pageData?.seoDescription ||
    "Browse all films reviewed on Second Take, filtered by genre, release year, and editorial rating.";

  return {
    title,
    description,
    alternates: {
      canonical: "/films",
    },
    openGraph: {
      title: `${title} | Second Take`,
      description,
      url: "/films",
    },
  };
}

export default async function FilmsPage({ searchParams }: FilmsPageProps) {
  const resolvedParams = await searchParams;
  const filterState = parseFilmSearchParams(resolvedParams, 6);
  const pageData = (await getEditorialPage("films")) ?? FALLBACK_FILMS_PAGE;

  return (
    <>
      <Header activePath="films" />
      <main id="main-content">
        <PageRenderer
          pageData={pageData}
          defaultLayout="list"
          filterState={filterState}
        />
      </main>
    </>
  );
}
