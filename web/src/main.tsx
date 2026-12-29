import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./style.css";

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Not in development, where it would keep serving old files.
if (import.meta.env.PROD) {
  navigator.serviceWorker?.register("/sw.js").catch(console.warn);
}
