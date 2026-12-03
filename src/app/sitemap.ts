import type { MetadataRoute } from "next";
import { getAllMovieSlugs, getAllReviewSlugs } from "@/lib/sanity/fetchers";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [movieSlugs, reviewSlugs] = await Promise.all([
    getAllMovieSlugs(),
    getAllReviewSlugs(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/films`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/reel`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const filmRoutes: MetadataRoute.Sitemap = movieSlugs.map((slug) => ({
    url: `${siteUrl}/films/${slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const reviewRoutes: MetadataRoute.Sitemap = reviewSlugs.map((slug) => ({
    url: `${siteUrl}/reviews/${slug}`,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...filmRoutes, ...reviewRoutes];
}
