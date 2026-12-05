/**
 * 03 Skills, shown as a technical architecture.
 *  - `layer` places a group in the flow AI Engineering → Full-Stack → Backend → Cloud & DevOps
 *    ("module" groups attach underneath the flow: Databases, Web3).
 *  - `featured` gives the group extra visual weight (AI and DevOps).
 *  - `note` is a short, plain description of what the technology is (not a proficiency score).
 */

export type Skill = { name: string; note: string };

export type SkillGroup = {
  id: string;
  title: string;
  /** short label used in the architecture flow */
  layerLabel: string;
  layer: "flow" | "module";
  featured?: boolean;
  /** one line on what this layer does in a product */
  role: string;
  items: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "ai",
    title: "AI / Machine Learning",
    layerLabel: "AI Engineering",
    layer: "flow",
    featured: true,
    role: "Models, agents and retrieval: the intelligence inside the product.",
    items: [
      { name: "OpenAI", note: "GPT models & APIs" },
      { name: "Gemini", note: "Google multimodal models" },
      { name: "LangChain", note: "LLM application framework" },
      { name: "LangGraph", note: "Stateful agent graphs" },
      { name: "Multi-Agent Systems", note: "Agents that collaborate" },
      { name: "Agentic Workflows", note: "Tool-using automation" },
      { name: "RAG", note: "Answers from your own data" },
      { name: "Prompt Engineering", note: "Reliable model behaviour" },
      { name: "Chainlit", note: "Conversational AI interfaces" },
      { name: "Voice AI", note: "Speech in, speech out" },
      { name: "Multimodal AI", note: "Text, image & audio" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    layerLabel: "Full-Stack Development",
    layer: "flow",
    role: "Fast, accessible interfaces on the web and on mobile.",
    items: [
      { name: "React.js", note: "Component-driven UI" },
      { name: "Next.js", note: "Full-stack React framework" },
      { name: "TypeScript", note: "Typed JavaScript" },
      { name: "JavaScript", note: "The language of the web" },
      { name: "Tailwind CSS", note: "Utility-first styling" },
      { name: "React Native", note: "Native iOS & Android" },
      { name: "Expo", note: "Mobile build toolchain" },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    layerLabel: "Backend Systems",
    layer: "flow",
    role: "APIs, business logic and secure access behind every feature.",
    items: [
      { name: "Python", note: "Core backend language" },
      { name: "FastAPI", note: "Async Python APIs" },
      { name: "Django", note: "Batteries-included web" },
      { name: "Flask", note: "Lightweight services" },
      { name: "Node.js", note: "JavaScript runtime" },
      { name: "REST APIs", note: "Service contracts" },
      { name: "Authentication", note: "Secure user access" },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    layerLabel: "Cloud & DevOps",
    layer: "flow",
    featured: true,
    role: "Shipping it safely and keeping it online. I handle deployment myself.",
    items: [
      { name: "Git", note: "Version control" },
      { name: "GitHub", note: "Code collaboration" },
      { name: "Docker", note: "Containerised services" },
      { name: "CI/CD", note: "Automated delivery" },
      { name: "AWS", note: "Cloud infrastructure" },
      { name: "Vercel", note: "Edge deployments" },
      { name: "Streamlit", note: "Data & AI dashboards" },
      { name: "Resend", note: "Transactional email" },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    layerLabel: "Data Layer",
    layer: "module",
    role: "Where the product's data and embeddings live.",
    items: [
      { name: "PostgreSQL", note: "Relational core" },
      { name: "NeonDB", note: "Serverless Postgres" },
      { name: "MongoDB", note: "Document store" },
      { name: "Firebase", note: "Realtime backend" },
      { name: "Vector Databases", note: "Embeddings & retrieval" },
    ],
  },
  {
    id: "web3",
    title: "Web3",
    layerLabel: "Web3",
    layer: "module",
    role: "On-chain logic integrated into web applications.",
    items: [{ name: "Smart Contracts", note: "On-chain logic" }],
  },
];
