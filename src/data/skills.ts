/**
 * 03 Skills. Groups render as rows of pills; `featured` gets the emphasised burgundy panel.
 */

export const skillGroups: { id: string; title: string; featured?: boolean; items: string[] }[] = [
  {
    id: "ai",
    title: "AI / ML",
    items: ["OpenAI", "Gemini", "LangChain", "LangGraph", "Multi-Agent Systems", "Agentic Workflows", "RAG", "Prompt Engineering", "Chainlit", "Voice AI", "Multimodal AI"],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    featured: true,
    items: ["Docker", "CI/CD", "AWS", "Vercel", "Git", "GitHub"],
  },
  {
    id: "frontend",
    title: "Frontend",
    items: ["React.js", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "React Native", "Expo"],
  },
  {
    id: "backend",
    title: "Backend",
    items: ["Python (FastAPI, Django, Flask)", "Node.js", "REST APIs", "Authentication", "Streamlit", "Resend", "Smart Contracts"],
  },
  {
    id: "databases",
    title: "Databases",
    items: ["PostgreSQL", "NeonDB", "MongoDB", "Firebase", "Vector Databases"],
  },
];
