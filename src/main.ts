import "./style.css";
import { Experience } from "./scene/Experience";
import { renderContent } from "./ui/render";
import { initInteractions } from "./ui/interactions";
import { initRouter } from "./ui/router";

// Build the page from content data, wire up interactions, then start the
// router. The initial route render must run after content exists so the
// pages' .reveal / .paper / #stats nodes are present.
renderContent();
initInteractions();
initRouter();

// Boot the persistent WebGL background. Degrade gracefully to the CSS gradient
// base (now on <body>) if WebGL fails — every page still renders intact.
const canvas = document.getElementById("webgl") as HTMLCanvasElement | null;
let experience: Experience | null = null;

if (canvas) {
  try {
    experience = new Experience(canvas);
  } catch (err) {
    console.error("WebGL background failed to initialise:", err);
    canvas.style.display = "none";
  }
}

// The helix now renders on every page, so pause it only when the tab is
// hidden (saves GPU/battery) rather than when the hero scrolls away.
if (experience) {
  document.addEventListener("visibilitychange", () =>
    experience?.setActive(!document.hidden)
  );
}
