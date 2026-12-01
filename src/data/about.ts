/**
 * 01 About.
 * `paragraph` is a list of segments; segments with `accent: true` morph into
 * Instrument Serif italic (blush rose) as they scroll into view.
 */

export const about = {
  paragraph: [
    { text: "Full-Stack & " },
    { text: "AI Developer", accent: true },
    {
      text: " with 2+ years of experience building AI systems and web apps with LangChain, LangGraph, OpenAI, Gemini, React, Next.js, TypeScript, FastAPI, Django and Node.js. I work like a ",
    },
    { text: "Forward Deployed Engineer", accent: true },
    {
      text: ": I understand the client's business, then build and deploy AI directly into their ",
    },
    { text: "workflows.", accent: true },
  ],
  /** `value` is the number that rolls; `suffix` is appended after it. */
  stats: [
    { value: 2, suffix: "+", label: "Years Experience" },
    { value: 10, suffix: "+", label: "Apps Delivered" },
    { value: 30, suffix: "%", label: "Faster Client Workflows" },
    { value: 99, suffix: "%", label: "API Uptime" },
  ],
};
