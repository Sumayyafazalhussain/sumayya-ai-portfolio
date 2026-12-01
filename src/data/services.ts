/**
 * 02 Services. `icon` picks one of the hand-drawn animated icons in
 * src/components/ui/ServiceIcon.tsx: "agents" | "rag" | "deploy" | "fullstack".
 */

export type ServiceIconName = "agents" | "rag" | "deploy" | "fullstack";

export const services: { title: string; description: string; icon: ServiceIconName }[] = [
  {
    title: "AI Agents & Multi-Agent Systems",
    description: "LangChain/LangGraph agents that automate business workflows.",
    icon: "agents",
  },
  {
    title: "RAG & AI Chatbots",
    description:
      "Assistants grounded in business data, text and image, with fewer hallucinations.",
    icon: "rag",
  },
  {
    title: "Forward Deployed AI Engineering",
    description: "I work directly with clients to deploy AI into their real systems.",
    icon: "deploy",
  },
  {
    title: "AI-Powered Full-Stack Apps",
    description:
      "Production web and mobile apps (Next.js, FastAPI, React Native) with AI built in.",
    icon: "fullstack",
  },
];
