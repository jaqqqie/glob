import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Waits for an animation to end. Not at all when the phone asks for less motion. */
export const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, calm() ? 0 : ms));

/** Slides the elements marked `data-glide` to wherever a change has put them. */
export function useGlide(list: RefObject<HTMLElement | null>) {
  const places = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const now = new Map<string, { x: number; y: number }>();
    for (const el of list.current?.querySelectorAll<HTMLElement>(
      "[data-glide]",
    ) ?? []) {
      const id = el.dataset.glide ?? "";
      const place = { x: el.offsetLeft, y: el.offsetTop };
      now.set(id, place);
      const old = places.current.get(id);
      // The one under the finger already is where it should be.
      if (!old || el.dataset.held || calm()) continue;
      const [x, y] = [old.x - place.x, old.y - place.y];
      if (x === 0 && y === 0) continue;
      el.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
        { duration: 260, easing: "cubic-bezier(.2, .8, .3, 1)" },
      );
    }
    places.current = now;
  });
}

/** Restarts one of the animations in style.css on an element. */
export function useNudge<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const nudge = useCallback((selector: string) => {
    if (calm()) return;
    for (const el of ref.current?.querySelectorAll(selector) ?? []) {
      el.animate(
        [0, -7, 7, -5, 5, -2, 0].map((x) => ({
          transform: `translateX(${x}px)`,
        })),
        { duration: 380, easing: "ease-in-out" },
      );
    }
  }, []);
  return [ref, nudge] as const;
}
