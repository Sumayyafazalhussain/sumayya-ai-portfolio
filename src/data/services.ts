/**
 * 02 Services. `diagram` picks the live animated system diagram drawn for the card
 * (see src/components/ui/ServiceDiagram.tsx).
 */

export type ServiceDiagramName = "agents" | "rag" | "deploy" | "fullstack" | "business";

export const services: { title: string; description: string; diagram: ServiceDiagramName }[] = [
  {
    title: "AI Agents & Multi-Agent Systems",
    description: "LangChain/LangGraph agents that automate business workflows.",
    diagram: "agents",
  },
  {
    title: "RAG & AI Chatbots",
    description: "Assistants grounded in business data, text, voice and image, with fewer hallucinations.",
    diagram: "rag",
  },
  {
    title: "Forward Deployed AI Engineering",
    description: "I work directly with clients to deploy AI into their real systems.",
    diagram: "deploy",
  },
  {
    title: "AI-Powered Full-Stack Apps",
    description: "Production web and mobile apps (Next.js, FastAPI, React Native) with AI built in.",
    diagram: "fullstack",
  },
  {
    title: "Complete Business Builds",
    description:
      "From idea to a fully working online business: website, backend, AI automation, payments, dashboards and deployment.",
    diagram: "business",
  },
];
