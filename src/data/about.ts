/**
 * 01 About. Phrases listed in `highlight` light up with the accent gradient as you scroll.
 */

export const about = {
  text:
    "AI Engineer and Full-Stack Developer with 3+ years of experience building AI systems and web apps with LangChain, LangGraph, OpenAI, Gemini, React, Next.js, TypeScript, FastAPI, Django and Node.js. I work like a Forward Deployed Engineer: I understand the client's business, then build and deploy AI directly into their workflows. I don't just build websites; I build complete businesses for clients end to end: brand website, backend, AI automation, dashboards and deployment.",
  highlight: ["Forward Deployed Engineer", "complete businesses"],
  /** `value` counts up; `suffix` is appended. `metric` is the monitoring-style label. */
  stats: [
    { value: 3, suffix: "+", label: "Years Experience", metric: "exp.years" },
    { value: 50, suffix: "+", label: "Websites Delivered", metric: "sites.shipped" },
    { value: 30, suffix: "%", label: "Faster Client Workflows", metric: "workflow.speedup" },
    { value: 99, suffix: "%", label: "API Uptime", metric: "api.uptime" },
  ],
};
