/**
 * Site-wide content: identity, hero, navigation, contact details and SEO.
 * Edit the strings below; the whole site updates automatically.
 */

export const person = {
  name: "Sumayya Fazal Hussain",
  /** The hero splits the name over two lines. */
  nameLines: ["Sumayya", "Fazal Hussain"],
  monogram: "SF",
  location: "Karachi, Pakistan",
};

export const hero = {
  /** `accent` is rendered in Instrument Serif italic, blush rose. */
  role: [
    { text: "AI Engineer " },
    { text: "&", accent: true },
    { text: " Full-Stack Developer" },
  ],
  focus: ["Forward Deployed Engineer", "LLM Agents", "RAG", "Multi-Agent Systems"],
  tagline: "I design, build and deploy AI systems that solve real business problems.",
  availability: "Available for freelance work",
  primaryCta: { label: "View Projects", href: "#projects" },
  secondaryCta: { label: "Hire Me", href: "#contact" },
  /** Photo: replace public/profile-cutout.png (transparent PNG) and public/profile.png (original). */
  photo: {
    cutout: "/profile-cutout.png",
    original: "/profile.png",
    alt: "Portrait of Sumayya Fazal Hussain wearing a black blazer",
  },
  marquee: [
    "AI Agents",
    "RAG",
    "Multi-Agent Systems",
    "LLM Apps",
    "LangGraph",
    "Voice AI",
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

export const contact = {
  headline: [
    { text: "Let's build something " },
    { text: "intelligent.", accent: true },
  ],
  email: "safiafazal847@gmail.com",
  whatsapp: { label: "+92 300 8975969", href: "https://wa.me/923008975969" },
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/sumayya-fazal-2207322b4/" },
  github: { label: "GitHub", href: "https://github.com/Sumayyafazalhussain" },
  /** Drop your CV at public/cv.pdf. Until then the button shows a friendly notice. */
  cv: { label: "Download CV", href: "/cv.pdf" },
  projectTypes: [
    "AI Agent / Automation",
    "AI Chatbot / RAG",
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
    "AI Engineer and Full-Stack Developer in Karachi. I design, build and deploy AI systems — LLM agents, RAG and multi-agent workflows — that solve real business problems.",
};
