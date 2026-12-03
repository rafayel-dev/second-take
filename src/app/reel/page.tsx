import type { Metadata } from "next";
import { PageRenderer } from "@/components/cms/PageRenderer";
import { Header } from "@/components/layout/Header";
import { getEditorialPage } from "@/lib/sanity/fetchers";
import {
  parseFilmSearchParams,
  type RawSearchParams,
} from "@/lib/sanity/searchParams";
import type { EditorialPageData } from "@/lib/sanity/types";

interface ReelPageProps {
  searchParams: Promise<RawSearchParams>;
}

const FALLBACK_REEL_PAGE: EditorialPageData = {
  _id: "fallback-reel",
  title: "Editorial Reel",
  slug: "reel",
  sections: [
    {
      _key: "reel-hero",
      _type: "heroBlock",
      eyebrow: "EDITOR'S PICK",
      ctaLabel: "Read reviews",
    },
    {
      _key: "reel-discover",
      _type: "filmCollectionBlock",
      heading: "Discover films",
      subtitle: "",
      layout: "reel",
      itemsPerPage: 18,
      showFilters: true,
      showPagination: false,
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await getEditorialPage("reel");
  const title = pageData?.seoTitle || "Editorial Reel";
  const description =
    pageData?.seoDescription ||
    "Explore independent films in the interactive Second Take auto-looping editorial reel.";

  return {
    title,
    description,
    alternates: {
      canonical: "/reel",
    },
    openGraph: {
      title: `${title} | Second Take`,
      description,
      url: "/reel",
    },
  };
}

export default async function ReelPage({ searchParams }: ReelPageProps) {
  const resolvedParams = await searchParams;
  const filterState = parseFilmSearchParams(resolvedParams, 18);
  const pageData = (await getEditorialPage("reel")) ?? FALLBACK_REEL_PAGE;

  return (
    <>
      <Header activePath="reel" />
      <main id="main-content">
        <PageRenderer
          pageData={pageData}
          defaultLayout="reel"
          filterState={filterState}
        />
      </main>
    </>
  );
}
