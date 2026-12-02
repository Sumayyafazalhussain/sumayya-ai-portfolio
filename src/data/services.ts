/**
 * 02 Services, shown as flip cards. `icon` picks the line icon (see ServiceIcon in Icons.tsx).
 * Front: icon + title. Back: `detail` (what the client gets) + a "Let's talk" link.
 */

export type ServiceIconName = "webapp" | "chat" | "agent" | "code" | "mobile" | "business" | "cloud" | "consult";

export const services: { title: string; tag?: string; detail: string; icon: ServiceIconName }[] = [
  {
    title: "AI-Powered Web Applications",
    detail: "A production web app with AI built into its core features, designed, built and deployed for you.",
    icon: "webapp",
  },
  {
    title: "AI Chatbots & Assistants",
    tag: "RAG, voice and multimodal",
    detail: "Assistants that answer from your own data, by text, voice or image.",
    icon: "chat",
  },
  {
    title: "AI Agents & Workflow Automation",
    detail: "Agents that take repetitive work off your team and run your workflows automatically.",
    icon: "agent",
  },
  {
    title: "Full-Stack Web Development",
    tag: "Next.js, React, FastAPI, Django",
    detail: "Fast, modern frontends and reliable backends and APIs, built as one system.",
    icon: "code",
  },
  {
    title: "Mobile Apps",
    tag: "React Native, Expo",
    detail: "Cross-platform iOS and Android apps from one codebase.",
    icon: "mobile",
  },
  {
    title: "Complete Business Builds",
    tag: "Website, backend, payments, dashboards, deployment",
    detail: "Everything your business needs online, from idea to a fully working, deployed product.",
    icon: "business",
  },
  {
    title: "DevOps & Cloud Deployment",
    tag: "Docker, CI/CD, AWS, Vercel",
    detail: "Containerised, automated deployments so your product ships safely and stays online.",
    icon: "cloud",
  },
  {
    title: "AI Consulting & Integration",
    detail: "Find where AI helps your existing business most, then integrate it into the tools you already use.",
    icon: "consult",
  },
];
