/**
 * Site-wide content: identity, hero, navigation, contact details and SEO.
 * Edit the strings below; the whole site updates automatically.
 */

export const person = {
  name: "Sumayya Fazal Hussain",
  /** The hero splits the name over two lines. */
  nameLines: ["Sumayya", "Fazal Hussain"],
  monogram: "SFH",
  location: "Karachi, Pakistan",
};

export const hero = {
  role: "AI Engineer & Full-Stack Developer",
  /** These words "decode" (scramble → resolve) as the hero appears. */
  focus: ["Forward Deployed Engineer", "LLM Agents", "RAG", "Multi-Agent Systems"],
  tagline: "I build AI systems and complete digital businesses, end to end.",
  availability: "Available for freelance work",
  primaryCta: { label: "View Projects", href: "#projects" },
  secondaryCta: { label: "Hire Me", href: "#contact" },
  /** Photo: replace public/profile.png and regenerate the cutout with `node scripts/cutout.mjs`. */
  photo: {
    cutout: "/profile-cutout.png",
    original: "/profile.png",
    alt: "Portrait of Sumayya Fazal Hussain in a burgundy blazer",
  },
  /** Velocity marquee under the hero. */
  marquee: [
    "LLM Agents",
    "RAG",
    "Multi-Agent Systems",
    "LangGraph",
    "Vector Search",
    "Voice AI",
    "Multimodal AI",
    "Agentic Workflows",
    "Forward Deployed",
    "Full-Stack",
  ],
};

export const nav = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const;

export const hireCta = { label: "Hire Me", href: "#contact" };

export const socials = [
  { id: "github", label: "GitHub", handle: "Sumayyafazalhussain", href: "https://github.com/Sumayyafazalhussain" },
  { id: "linkedin", label: "LinkedIn", handle: "sumayya-fazal", href: "https://www.linkedin.com/in/sumayya-fazal-2207322b4/" },
  { id: "x", label: "X", handle: "@Sumayya_FH", href: "https://x.com/Sumayya_FH" },
  { id: "instagram", label: "Instagram", handle: "@rapunzelhehe7", href: "https://www.instagram.com/rapunzelhehe7/" },
] as const;

export type SocialId = (typeof socials)[number]["id"] | "email" | "whatsapp";

export const contact = {
  headline: "Let's build something intelligent.",
  /** The word that lights up with the accent gradient. */
  headlineAccent: "intelligent.",
  email: "safiafazal847@gmail.com",
  whatsapp: { label: "+92 300 8975969", href: "https://wa.me/923008975969" },
  /** Drop your CV at public/cv.pdf. Until then the button shows a friendly notice instead of a broken link. */
  cv: { label: "Download CV", href: "/cv.pdf" },
  projectTypes: [
    "AI Agent / Automation",
    "AI Chatbot / RAG",
    "Complete Business Build",
    "Web App",
    "Mobile App",
    "Other",
  ],
  consent: "I agree that my details will be used only to respond to my inquiry.",
};

export const footer = {
  copyright: "© 2026 Sumayya Fazal Hussain",
};

export const seo = {
  title: "Sumayya Fazal Hussain — AI Engineer & Full-Stack Developer",
  description:
    "AI Engineer and Full-Stack Developer in Karachi. LLM agents, RAG and multi-agent systems, plus complete digital businesses built end to end: website, backend, AI automation, dashboards and deployment.",
};
