import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { Band, KnitHeading, PATTERNS, Rib, type SectionId } from "./knit.tsx";

export const groupId = (section: SectionId, group: string) =>
  `${section}-${group.toLowerCase().replace(/\W+/g, "-")}`;

/** Over this last stretch of the page, the reading line slides down to the bottom of the screen. */
const END_STRETCH = 150;

/** The name of the group now being read: the last one whose heading has reached the sticky name. */
function useCurrentGroup(section: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const update = () => {
      const groups = [
        ...(section.current?.querySelectorAll<HTMLElement>("[data-group]") ??
          []),
      ];
      const tab = section.current?.querySelector(".tab");
      if (!tab) return;
      const base = tab.getBoundingClientRect().bottom + 90;
      // The last headings can't scroll up as far as the name, so near the end the line goes to them.
      const left =
        document.documentElement.scrollHeight - innerHeight - scrollY;
      const slide = Math.min(1, Math.max(0, 1 - left / END_STRETCH));
      const line = base + slide * (innerHeight - base);
      const reached = groups.findLast(
        (group) => group.getBoundingClientRect().top < line,
      );
      setCurrent((reached ?? groups[0])?.dataset.group);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [section]);
  return current;
}

type SectionProps = {
  id: SectionId;
  name: string;
  /** What sits beside the name. By default, the current group. */
  beside?: (current: string | undefined) => ReactNode;
  children: ReactNode;
};

export function Section({ id, name, beside, children }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const current = useCurrentGroup(ref);
  const pattern = PATTERNS[id];
  return (
    <section className={`panel ${id}`} id={id} ref={ref}>
      <Band of={pattern} height={pattern.height} />
      <div className="tab">
        <KnitHeading text={name} />
        {beside ? beside(current) : <span className="now">{current}</span>}
      </div>
      <div className="panel-body">{children}</div>
      <Rib color="var(--band)" height={16} />
    </section>
  );
}

type GroupProps = {
  section: SectionId;
  name: string;
  count?: string;
  children: ReactNode;
};

export function Group({ section, name, count, children }: GroupProps) {
  return (
    <>
      <div className="group-head" data-group={name} id={groupId(section, name)}>
        <h3>{name}</h3>
        {count && <small>{count}</small>}
      </div>
      {children}
    </>
  );
}
