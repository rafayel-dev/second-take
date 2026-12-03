import type { Metadata } from "next";
import { PageRenderer } from "@/components/cms/PageRenderer";
import { Header } from "@/components/layout/Header";
import { getEditorialPage } from "@/lib/sanity/fetchers";
import {
  parseFilmSearchParams,
  type RawSearchParams,
} from "@/lib/sanity/searchParams";
import type { EditorialPageData } from "@/lib/sanity/types";

interface HomePageProps {
  searchParams: Promise<RawSearchParams>;
}

const FALLBACK_HOME_PAGE: EditorialPageData = {
  _id: "fallback-home",
  title: "Second Take",
  slug: "home",
  sections: [
    {
      _key: "home-hero",
      _type: "heroBlock",
      eyebrow: "EDITOR'S PICK",
      ctaLabel: "Read reviews",
    },
    {
      _key: "home-discover",
      _type: "filmCollectionBlock",
      heading: "Discover films",
      layout: "grid",
      itemsPerPage: 6,
      showFilters: true,
      showPagination: true,
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await getEditorialPage("home");
  const title =
    pageData?.seoTitle ||
    "Second Take — Independent Film Reviews & Cinema Discovery";
  const description =
    pageData?.seoDescription ||
    "Explore independent cinema reviews, ratings, and curated editor's picks on Second Take.";

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title,
      description,
      url: "/",
    },
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const filterState = parseFilmSearchParams(resolvedParams, 6);
  const pageData = (await getEditorialPage("home")) ?? FALLBACK_HOME_PAGE;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Second Take",
    description:
      pageData.seoDescription ||
      "Independent film reviews, ratings, and curated cinema discovery.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  };

  return (
    <>
      <Header activePath="home" />
      <main id="main-content">
        <PageRenderer
          pageData={pageData}
          defaultLayout="grid"
          filterState={filterState}
        />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
