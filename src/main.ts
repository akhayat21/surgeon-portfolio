import "./style.css";
import { Experience } from "./scene/Experience";
import { renderContent } from "./ui/render";
import { initInteractions } from "./ui/interactions";

// Build the page from content data, then wire up interactions.
renderContent();
initInteractions();

// Boot the WebGL hero. Degrade gracefully to the CSS gradient if it fails.
const canvas = document.getElementById("webgl") as HTMLCanvasElement | null;
let experience: Experience | null = null;

if (canvas) {
  try {
    experience = new Experience(canvas);
  } catch (err) {
    console.error("WebGL hero failed to initialise:", err);
    canvas.style.display = "none";
  }
}

// Only render the 3D scene while the hero is on screen — saves battery/GPU.
const hero = document.getElementById("hero");
if (hero && experience) {
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => experience?.setActive(e.isIntersecting)),
    { threshold: 0 }
  );
  obs.observe(hero);
}
