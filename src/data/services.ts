/**
 * 02 Services, shown as an interactive index. `art` picks the line illustration (see ServiceArt.tsx).
 *  title  → the service name
 *  tag    → the stack or scope, shown in small mono type
 *  detail → what the client gets
 */

export type ServiceArtName = "webapp" | "chat" | "agent" | "code" | "mobile" | "business" | "cloud" | "consult";

export type Service = { title: string; tag: string; detail: string; art: ServiceArtName };

export const services: Service[] = [
  {
    title: "AI-Powered Web Applications",
    tag: "Next.js · FastAPI · OpenAI / Gemini",
    detail: "A production web app with AI built into its core features, designed, built and deployed for you.",
    art: "webapp",
  },
  {
    title: "AI Chatbots & Intelligent Assistants",
    tag: "RAG · voice · multimodal",
    detail: "Assistants that answer from your own data, by text, voice or image.",
    art: "chat",
  },
  {
    title: "AI Agents & Workflow Automation",
    tag: "LangChain · LangGraph · multi-agent",
    detail: "Agents that take repetitive work off your team and run your workflows automatically.",
    art: "agent",
  },
  {
    title: "Full-Stack Web Development",
    tag: "Next.js · React · FastAPI · Django",
    detail: "Fast, modern frontends and reliable backends and APIs, built as one system.",
    art: "code",
  },
  {
    title: "Mobile Application Development",
    tag: "React Native · Expo",
    detail: "Cross-platform iOS and Android apps from one codebase.",
    art: "mobile",
  },
  {
    title: "Complete Business Builds",
    tag: "Website · backend · payments · dashboards",
    detail: "Everything your business needs online, from idea to a fully working, deployed product.",
    art: "business",
  },
  {
    title: "DevOps & Cloud Deployment",
    tag: "Docker · CI/CD · AWS · Vercel",
    detail: "Containerised, automated deployments so your product ships safely and stays online.",
    art: "cloud",
  },
  {
    title: "AI Consulting & Integration",
    tag: "Strategy · integration",
    detail: "Find where AI helps your existing business most, then integrate it into the tools you already use.",
    art: "consult",
  },
];
