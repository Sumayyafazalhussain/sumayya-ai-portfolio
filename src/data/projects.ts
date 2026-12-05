/**
 * 05 Projects — HOW TO EDIT
 * -------------------------------------------------------------------------
 * Each object below is one project card. To replace a placeholder:
 *   title       → the project name
 *   description → 1–2 lines: what it does and which business problem it solves
 *   year        → e.g. "2026"
 *   tags        → the real tech stack, e.g. ["Python", "Gemini", "Streamlit"]
 *   liveUrl     → ADD YOUR LIVE LINK HERE, e.g. "https://my-app.vercel.app"
 *                 (while it is "", the "View Live" button is hidden)
 *   cover       → the abstract cover artwork: "orbit" | "grid" | "wave" | "stack" | "bloom"
 *   image       → OPTIONAL screenshot, e.g. "/projects/my-app.webp" (put the file in public/projects/).
 *                 When set, it replaces the abstract cover artwork.
 * To add a project, copy one object, paste it at the end and edit it.
 * To remove one, delete its object. Numbers (01, 02…) update automatically.
 */

export type ProjectCover = "orbit" | "grid" | "wave" | "stack" | "bloom";

export type Project = {
  title: string;
  description: string;
  year: string;
  tags: string[];
  liveUrl: string;
  cover: ProjectCover;
  image?: string;
};

export const projects: Project[] = [
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["Next.js", "Python", "LangChain"],
    liveUrl: "",
    cover: "orbit",
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["LangGraph", "OpenAI", "Next.js"],
    liveUrl: "",
    cover: "grid",
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["React", "Node.js", "MongoDB"],
    liveUrl: "",
    cover: "wave",
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["Python", "FastAPI", "RAG"],
    liveUrl: "",
    cover: "stack",
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["Python", "Automation", "Gemini"],
    liveUrl: "",
    cover: "bloom",
  },
];
