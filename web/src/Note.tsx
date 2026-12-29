import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

const NoteContext = createContext<(text: string) => void>(() => {});

/** Shows a short note at the bottom of the screen for a moment. */
export const useNote = () => useContext(NoteContext);

export function NoteProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((next: string) => {
    setText(next);
    setShown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), 2600);
  }, []);
  return (
    <NoteContext value={show}>
      {children}
      <div className={shown ? "note on" : "note"} role="status">
        {text}
      </div>
    </NoteContext>
  );
}
