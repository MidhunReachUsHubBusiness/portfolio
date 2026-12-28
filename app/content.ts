export const profile = {
  name: "Midhun M",
  role: "Full-stack developer",
  photo: "",
  intro:
    "I build web applications, from the interface you see to the logic behind it. I like working on small details, like how a chart responds to a click or where focus moves after you close a menu.",
  focus:
    "This portfolio brings together typed code, interactive interfaces and motion.",
  facts: [
    ["Role", "Full-stack developer"],
    ["Language", "TypeScript"],
    ["Framework", "Next.js"],
    ["Interface", "React · Tailwind CSS"],
    ["Motion", "GSAP · Three.js"],
  ],
  quote: "From the first line of code to the final interaction.",
  links: { Résumé: "", GitHub: "", LinkedIn: "", Email: "" },
};
export const families = [
  "Core",
  "Interface",
  "Rendering",
  "Motion",
  "3D",
  "Delivery",
];
// Position in the array determines the element number. The third value indexes families.
export const skills: [string, string, number, string][] = [
  ["Ts", "TypeScript", 0, "Checks types before code runs."],
  ["Ty", "Types", 0, "Describe which values a variable accepts."],
  ["In", "Interfaces", 0, "Define the structure of an object."],
  ["Gn", "Generics", 0, "Reuse typed code with different inputs."],
  ["Un", "Unions", 0, "Allow a value to take one of several forms."],
  ["Re", "React", 1, "Builds interfaces from reusable components."],
  ["Nx", "Next.js", 1, "Connects React views to application routes."],
  ["Tw", "Tailwind CSS", 1, "Composes layouts from utility classes."],
  ["Cp", "Components", 1, "Group the logic and view for one part of a page."],
  ["Pr", "Props", 1, "Pass values from a parent to a child."],
  ["Us", "State", 1, "Remembers a choice between renders."],
  ["Hk", "Hooks", 1, "Connect components to React features."],
  ["Ar", "App Router", 2, "Organizes pages with a folder tree."],
  ["Ly", "Layouts", 2, "Keep shared areas in place between pages."],
  ["Sc", "Server views", 2, "Render components on the server."],
  ["Cl", "Client views", 2, "Handle input and browser events."],
  ["Sg", "Static pages", 2, "Generate page markup during the build."],
  ["Dy", "Lazy loading", 2, "Load the 3D view as it approaches the screen."],
  ["Gs", "GSAP", 3, "Coordinates movement and timing."],
  ["St", "ScrollTrigger", 3, "Links animation to scroll position."],
  ["Tl", "Timelines", 3, "Place individual movements in sequence."],
  ["Es", "Easing", 3, "Changes the rate of motion over time."],
  ["Sa", "Stagger", 3, "Offsets the start of each tile reveal."],
  ["Th", "Three.js", 4, "Renders geometry and light in a browser."],
  ["Rf", "R3F", 4, "React Three Fiber describes a scene with components."],
  ["Me", "Meshes", 4, "Pair a shape with its material."],
  ["Ca", "Camera", 4, "Sets the viewing angle and perspective."],
  ["Li", "Lights", 4, "Give the layers visible depth."],
  ["Ma", "Materials", 4, "Define how a surface reflects light."],
  ["Vc", "Vercel", 5, "Hosts the application after approval."],
  ["Bu", "Builds", 5, "Compile the app for production."],
  ["Pv", "Previews", 5, "Let reviewers try changes before release."],
];
export const learning = [
  ["Type-safe interfaces", "TypeScript"],
  ["Component design", "React"],
  ["Routing and rendering", "Next.js"],
  ["Responsive layouts", "Tailwind CSS"],
  ["Animation timing", "GSAP"],
  ["Scroll choreography", "ScrollTrigger"],
  ["Light and materials", "Three.js"],
  ["Rendering on demand", "React Three Fiber"],
];
export const journey = [
  [
    "YYYY",
    "Education",
    "Foundation",
    "School and programme to be confirmed",
    "Institution",
    "Dates",
  ],
  [
    "YYYY",
    "Education",
    "Higher education",
    "Degree and institution to be confirmed",
    "Programme",
    "Specialisation",
  ],
  [
    "YYYY",
    "Experience",
    "Professional experience",
    "Role, organisation and responsibilities to be confirmed",
    "Role",
    "Team",
  ],
  ["Next", "Contact", "Your team", "Have something in mind?", "", ""],
];
export const milestones = [
  [
    "⌘",
    "Stack map",
    "Elements",
    "Tools and concepts mapped in this portfolio",
    "32",
  ],
  ["✳", "Tool families", "Categories", "From typed code to delivery", "06"],
  [
    "≋",
    "Learning index",
    "Topics",
    "Across interfaces, rendering and motion",
    "08",
  ],
  [
    "↔",
    "Layout checks",
    "Widths",
    "Chromium at 320, 390 and 1200 pixels",
    "03",
  ],
  ["◐", "Motion settings", "Modes", "Scroll-driven or manual navigation", "02"],
  [
    "↵",
    "Keyboard access",
    "Input",
    "Select an element with the Enter key",
    "↵",
  ],
];
export const projects = [
  {
    title: "Flux",
    kind: "SaaS analytics",
    art: "analytics",
    stack: "Next.js · React · TypeScript",
    summary:
      "Trial activity and billing live in separate tools. Flux brings conversion trends and recurring revenue into one dashboard.",
    detail:
      "Compare date ranges, filter by plan and trace a change in revenue back to the subscriptions behind it.",
    url: "",
    embed: false,
  },
  {
    title: "Relay",
    kind: "Operations",
    art: "dispatch",
    stack: "Python · Django · PostgreSQL",
    summary:
      "Dispatchers lose track of handoffs across spreadsheets. Relay puts every shipment, owner and exception on a shared board.",
    detail:
      "Assign a driver, review late departures and inspect a timestamped history of each route change.",
    url: "",
    embed: false,
  },
  {
    title: "Forma",
    kind: "Object shop",
    art: "shop",
    stack: "React · Node.js · Express",
    summary:
      "Flat product photos make sculptural pieces hard to judge. Forma pairs a dimensional product view with a streamlined cart.",
    detail:
      "Choose a finish, inspect the object and check stock before adding a piece to the basket.",
    url: "",
    embed: false,
  },
  {
    title: "Loomline",
    kind: "Workflow editor",
    art: "flow",
    stack: "React · Python · REST API",
    summary:
      "Teams repeat the same file checks by hand. Loomline turns those steps into a reusable import workflow.",
    detail:
      "Connect an upload to validation and export steps. Inspect API responses and retry a failed step without rerunning the entire workflow.",
    url: "",
    embed: false,
  },
];
