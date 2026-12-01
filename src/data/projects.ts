/**
 * 05 Projects — HOW TO EDIT
 * -------------------------------------------------------------------------
 * Each object below is one project card. To replace a placeholder:
 *   title       → the project name, e.g. "Utility Bill Decoder"
 *   description → 1–2 lines: what it does and which business problem it solves
 *   year        → e.g. "2026"
 *   tags        → the real tech stack, e.g. ["Python", "Gemini", "Streamlit"]
 *   github      → the full repo URL, e.g. "https://github.com/you/repo"
 *                 (while it is "#", the button stays on this page)
 *   cover       → 0–4, picks one of the five live shader covers
 * To add a project, copy one object, paste it at the end and edit it.
 * To remove one, delete its object. Numbers (01, 02…) update automatically.
 */

export type Project = {
  title: string;
  description: string;
  year: string;
  tags: string[];
  github: string;
  cover: 0 | 1 | 2 | 3 | 4;
};

export const projects: Project[] = [
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["Next.js", "Python", "LangChain"],
    github: "#",
    cover: 0,
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["Python", "FastAPI", "RAG"],
    github: "#",
    cover: 1,
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["LangGraph", "OpenAI", "Next.js"],
    github: "#",
    cover: 2,
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["Python", "Automation", "Gemini"],
    github: "#",
    cover: 3,
  },
  {
    title: "Project Title",
    description: "Short description of what this project does and the business problem it solves.",
    year: "2025",
    tags: ["React", "Node.js", "MongoDB"],
    github: "#",
    cover: 4,
  },
];

export const moreOnGithub = {
  label: "More on GitHub",
  href: "https://github.com/Sumayyafazalhussain",
};
