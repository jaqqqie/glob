import type { ReactNode } from "react";

export function GameOver({ children }: { children: ReactNode }) {
  return (
    <div className="game-over" role="status">
      {children}
      <small>A new one tomorrow.</small>
    </div>
  );
}
