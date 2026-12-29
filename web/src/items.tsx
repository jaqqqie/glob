import type { ReactNode } from "react";
import type { Item } from "../../shared/edition.ts";
import { Arrow } from "./icons.tsx";
import { useNote } from "./Note.tsx";

type SourceLinkProps = {
  source: string;
  url: string;
  className?: string;
  children: ReactNode;
};

/** Opens an item's source. Sample items have no address, and say so instead. */
export function SourceLink({
  source,
  url,
  className = "item",
  children,
}: SourceLinkProps) {
  const note = useNote();
  return url ? (
    <a className={className} href={url} target="_blank" rel="noreferrer">
      {children}
    </a>
  ) : (
    <button
      type="button"
      className={className}
      onClick={() => note(`Sample content: “${source}” has nothing to open.`)}
    >
      {children}
    </button>
  );
}

export function ItemLink({ item }: { item: Item }) {
  return (
    <SourceLink source={item.source} url={item.url}>
      <span className="headline">{item.text}</span>
      <span className="source">
        {item.source}
        {item.detail && ` · ${item.detail}`} <Arrow />
      </span>
    </SourceLink>
  );
}
