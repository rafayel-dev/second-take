import type { PortableTextBlock } from "@/lib/sanity/types";

interface PortableBodyProps {
  blocks: PortableTextBlock[] | undefined;
  className?: string;
}

export function PortableBody({ blocks, className = "" }: PortableBodyProps) {
  if (!blocks || blocks.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((block) => {
        const text = block.children?.map((child) => child.text).join("") ?? "";
        if (!text.trim()) return null;

        if (block.style === "h3") {
          return (
            <h4
              key={block._key}
              className="pt-2 font-serif text-[22px] leading-snug text-ink"
            >
              {text}
            </h4>
          );
        }

        if (block.style === "blockquote") {
          return (
            <blockquote
              key={block._key}
              className="border-l-2 border-accent pl-4 font-serif text-[20px] italic leading-relaxed text-ink"
            >
              {text}
            </blockquote>
          );
        }

        return (
          <p
            key={block._key}
            className="text-[15px] leading-[1.65] text-ink"
          >
            {text}
          </p>
        );
      })}
    </div>
  );
}
