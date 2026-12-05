import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

interface SanityWebhookPayload {
  _id?: string;
  _type?: string;
  slug?: { current?: string } | string;
}

function timingSafeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function isAuthorized(req: NextRequest): boolean {
  const expectedSecret = process.env.SANITY_REVALIDATE_SECRET;
  if (!expectedSecret) {
    return false;
  }

  const headerSecret =
    req.headers.get("x-sanity-webhook-secret") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!headerSecret) {
    return false;
  }

  return timingSafeEqual(headerSecret, expectedSecret);
}

export async function POST(req: NextRequest) {
  if (!process.env.SANITY_REVALIDATE_SECRET) {
    return NextResponse.json(
      { ok: false, message: "SANITY_REVALIDATE_SECRET is not configured." },
      { status: 500 }
    );
  }

  if (!isAuthorized(req)) {
    return NextResponse.json(
      { ok: false, message: "Invalid or missing revalidation secret." },
      { status: 401 }
    );
  }

  let body: SanityWebhookPayload = {};
  try {
    body = (await req.json()) as SanityWebhookPayload;
  } catch {
    // Allow empty body triggers for manual/full revalidation
  }

  const docType = body._type;
  const slugValue =
    typeof body.slug === "string" ? body.slug : body.slug?.current;

  const revalidatedTags: string[] = [];

  const triggerTag = (tag: string) => {
    revalidateTag(tag, "max");
    revalidatedTags.push(tag);
  };

  switch (docType) {
    case "movie":
      triggerTag("movies");
      if (slugValue) {
        triggerTag(`movie:${slugValue}`);
        revalidatePath(`/films/${slugValue}`);
      }
      break;
    case "review":
      triggerTag("reviews");
      triggerTag("movies");
      if (slugValue) {
        triggerTag(`review:${slugValue}`);
        revalidatePath(`/reviews/${slugValue}`);
      }
      break;
    case "genre":
      triggerTag("genres");
      triggerTag("movies");
      break;
    case "author":
      triggerTag("reviews");
      triggerTag("movies");
      break;
    case "editorialPage":
      triggerTag("editorialPages");
      if (slugValue) {
        triggerTag(`editorialPage:${slugValue}`);
        revalidatePath(slugValue === "home" ? "/" : `/${slugValue}`);
      }
      break;
    default:
      triggerTag("movies");
      triggerTag("reviews");
      triggerTag("genres");
      triggerTag("editorialPages");
      break;
  }

  revalidatePath("/");
  revalidatePath("/films");
  revalidatePath("/reel");

  return NextResponse.json({
    ok: true,
    revalidated: true,
    type: docType ?? "all",
    slug: slugValue ?? null,
    tags: revalidatedTags,
    timestamp: new Date().toISOString(),
  });
}
