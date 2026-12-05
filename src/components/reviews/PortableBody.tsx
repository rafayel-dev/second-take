import type { ReactNode } from "react";
import Link from "next/link";
import type {
  PortableTextBlock,
  PortableTextMarkDef,
  PortableTextSpan,
} from "@/lib/sanity/types";

interface PortableBodyProps {
  blocks: PortableTextBlock[] | undefined;
  className?: string;
}

function isSafeHref(href: string | undefined): href is string {
  if (!href) return false;
  return /^(https?:\/\/|mailto:|\/(?!\/))/i.test(href.trim());
}

function renderSpan(
  span: PortableTextSpan,
  markDefs: PortableTextMarkDef[] | undefined
): ReactNode {
  let content: ReactNode = span.text;
  const marks = span.marks ?? [];

  for (const mark of marks) {
    switch (mark) {
      case "strong":
        content = <strong className="font-semibold text-ink">{content}</strong>;
        break;
      case "em":
        content = <em className="italic">{content}</em>;
        break;
      case "underline":
        content = (
          <span className="underline underline-offset-4">{content}</span>
        );
        break;
      case "strike-through":
        content = <s className="line-through opacity-80">{content}</s>;
        break;
      case "code":
        content = (
          <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px] text-ink">
            {content}
          </code>
        );
        break;
      default: {
        const def = markDefs?.find((item) => item._key === mark);
        if (def?._type === "link" && isSafeHref(def.href)) {
          const href = def.href.trim();
          const isInternal = href.startsWith("/");
          content = isInternal ? (
            <Link
              href={href}
              className="focus-ring font-medium text-accent underline underline-offset-4 hover:opacity-80"
            >
              {content}
            </Link>
          ) : (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring font-medium text-accent underline underline-offset-4 hover:opacity-80"
            >
              {content}
            </a>
          );
        }
        break;
      }
    }
  }

  return <span key={span._key}>{content}</span>;
}

function renderBlockContent(block: PortableTextBlock): ReactNode[] {
  return (block.children ?? []).map((span) => renderSpan(span, block.markDefs));
}

export function PortableBody({ blocks, className = "" }: PortableBodyProps) {
  if (!blocks || blocks.length === 0) {
    return null;
  }

  const elements: ReactNode[] = [];
  let pendingListType: "bullet" | "number" | null = null;
  let pendingListItems: PortableTextBlock[] = [];

  const flushList = () => {
    if (!pendingListType || pendingListItems.length === 0) return;
    const listKey = `list-${pendingListItems[0]?._key ?? elements.length}`;
    const items = pendingListItems.map((item) => (
      <li key={item._key} className="leading-[1.65]">
        {renderBlockContent(item)}
      </li>
    ));

    if (pendingListType === "number") {
      elements.push(
        <ol
          key={listKey}
          className="list-decimal space-y-2 pl-5 text-[15px] text-ink"
        >
          {items}
        </ol>
      );
    } else {
      elements.push(
        <ul
          key={listKey}
          className="list-disc space-y-2 pl-5 text-[15px] text-ink"
        >
          {items}
        </ul>
      );
    }

    pendingListType = null;
    pendingListItems = [];
  };

  for (const block of blocks) {
    const rawText = block.children?.map((child) => child.text).join("") ?? "";
    if (!rawText.trim()) continue;

    if (block.listItem === "bullet" || block.listItem === "number") {
      if (pendingListType && pendingListType !== block.listItem) {
        flushList();
      }
      pendingListType = block.listItem;
      pendingListItems.push(block);
      continue;
    }

    flushList();
    const inline = renderBlockContent(block);

    switch (block.style) {
      case "h2":
        elements.push(
          <h3
            key={block._key}
            className="pt-2 font-serif text-[26px] leading-snug text-ink"
          >
            {inline}
          </h3>
        );
        break;
      case "h3":
        elements.push(
          <h4
            key={block._key}
            className="pt-2 font-serif text-[22px] leading-snug text-ink"
          >
            {inline}
          </h4>
        );
        break;
      case "h4":
        elements.push(
          <h5
            key={block._key}
            className="pt-1 font-serif text-[19px] leading-snug text-ink"
          >
            {inline}
          </h5>
        );
        break;
      case "blockquote":
        elements.push(
          <blockquote
            key={block._key}
            className="border-l-2 border-accent pl-4 font-serif text-[20px] italic leading-relaxed text-ink"
          >
            {inline}
          </blockquote>
        );
        break;
      default:
        elements.push(
          <p key={block._key} className="text-[15px] leading-[1.65] text-ink">
            {inline}
          </p>
        );
        break;
    }
  }

  flushList();

  return <div className={`space-y-4 ${className}`}>{elements}</div>;
}
