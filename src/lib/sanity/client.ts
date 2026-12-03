import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../../sanity/env";

export const sanityClient = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      // Let Next.js Data Cache + revalidateTag manage caching so Sanity edits propagate immediately
      useCdn: false,
      token: process.env.SANITY_API_READ_TOKEN || undefined,
      perspective: "published",
    })
  : null;
