import { profile } from "./content";
export const pages = {
  "": [
    "Full-stack developer",
    "Explore Midhun M’s workbench, development approach, tools and interactive sample projects.",
  ],
  about: [
    "About",
    "Meet Midhun M and explore his approach to full-stack development and interaction design.",
  ],
  skills: [
    "Skills",
    "Inspect 32 development tools and concepts in six families, from TypeScript to 3D rendering.",
  ],
  projects: [
    "Projects",
    "Try Flux, Relay, Forma and Loomline, four interactive sample apps covering analytics, operations, commerce and automation.",
  ],
  learning: [
    "Learning",
    "Explore eight learning topics across interface design, rendering and motion.",
  ],
  journey: [
    "Education and experience",
    "Review the draft timeline for Midhun’s education and professional experience.",
  ],
  achievements: [
    "Sample milestones",
    "Browse examples of portfolio milestones covering tools, responsive layouts, keyboard access and motion.",
  ],
  contact: [
    "Get in touch",
    "Explore Midhun’s contact interface and check a draft message locally without sending it.",
  ],
};
export type Route = keyof typeof pages;
export const sectionId = (route: Route) =>
  route === "projects" ? "work" : route || "top";
export function metadataFor(route: Route) {
  const [label, description] = pages[route];
  return {
    title: label + " | " + profile.name,
    description,
    robots: { index: false, follow: false },
  };
}
