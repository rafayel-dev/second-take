import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, isSanityConfigured, projectId } from "../../../sanity/env";
import type { FilmImageField } from "./types";

const imageBuilder = isSanityConfigured
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

export interface ResolvedImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export function resolveFilmImage(
  image: FilmImageField | null | undefined,
  fallbackAlt: string,
  options?: { width?: number; height?: number; quality?: number }
): ResolvedImage | null {
  const url = image?.asset?.url;
  if (!url) {
    return null;
  }

  const width = options?.width ?? image?.asset?.metadata?.dimensions?.width ?? 1264;
  const height = options?.height ?? image?.asset?.metadata?.dimensions?.height ?? 848;
  const quality = options?.quality ?? 85;
  const alt = image?.alt?.trim() || fallbackAlt;

  // Local seed assets use paths under /images/films/...; Sanity assets use cdn.sanity.io
  if (url.startsWith("/") || !imageBuilder || !image?.asset?._id) {
    return {
      src: url,
      alt,
      width,
      height,
    };
  }

  const builtUrl = imageBuilder
    .image({
      _type: "image",
      asset: { _type: "reference", _ref: image.asset._id },
      ...(image.crop ? { crop: image.crop } : {}),
      ...(image.hotspot ? { hotspot: image.hotspot } : {}),
    })
    .width(width)
    .height(height)
    .fit("crop")
    .auto("format")
    .quality(quality)
    .url();

  return {
    src: builtUrl,
    alt,
    width,
    height,
  };
}
