import { useCallback, useEffect, useRef, useState } from "react";

const SHOWN = 1900;

/** A short remark over the game that goes away by itself. */
export function useToast() {
  const [message, setMessage] = useState("");
  const timer = useRef(0);
  const say = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    if (text) timer.current = window.setTimeout(() => setMessage(""), SHOWN);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const toast = (
    <p className="toast" role="status">
      {message && <span key={message}>{message}</span>}
    </p>
  );
  return [toast, say] as const;
}

/** How many tries are left, as dots. */
export function Dots(props: { name: string; left: number; of: number }) {
  const { name, left, of } = props;
  return (
    <p className="dots">
      {name}: <span className="hidden-name">{left}</span>
      {Array.from({ length: of }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the dots never move
        <i key={i} className={i < left ? "" : "used"} />
      ))}
    </p>
  );
}
