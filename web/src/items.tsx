import type { ReactNode } from "react";
import type { Item } from "./edition.ts";
import { Arrow } from "./icons.tsx";
import { useNote } from "./Note.tsx";

type SourceLinkProps = {
  source: string;
  className?: string;
  children: ReactNode;
};

/** Opens an item's source. Sample items have none, so for now this says so. */
export function SourceLink({
  source,
  className = "item",
  children,
}: SourceLinkProps) {
  const note = useNote();
  return (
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
    <SourceLink source={item.source}>
      <span className="headline">{item.text}</span>
      <span className="source">
        {item.source}
        {item.detail && ` · ${item.detail}`} <Arrow />
      </span>
    </SourceLink>
  );
}
