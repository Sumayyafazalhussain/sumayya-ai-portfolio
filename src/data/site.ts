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
  role: "Full-Stack AI Developer & DevOps Engineer",
  subline: "Forward Deployed Engineer",
  /** The hero headline; `accent` is set in the Flame → Tangerine gradient. */
  headline: { before: "Building what's ", accent: "next", after: "." },
  tagline: "Intelligent systems. Immersive digital experiences.",
  availability: "Available for freelance work",
  primaryCta: { label: "Explore my work", href: "#projects" },
  secondaryCta: { label: "Discover more", href: "#about" },
  /** The marquee under the hero. */
  marquee: [
    "AI-Powered Web Apps",
    "AI Chatbots & Assistants",
    "AI Agents & Automation",
    "Full-Stack Development",
    "Mobile Apps",
    "Complete Business Builds",
    "DevOps & Cloud",
    "AI Consulting",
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

export type SocialId = (typeof socials)[number]["id"] | "email";

export const contact = {
  headline: "Let's build something intelligent.",
  /** The word that lights up with the accent gradient. */
  headlineAccent: "intelligent.",
  email: "safiafazal847@gmail.com",
  /** Your CV lives at public/cv.pdf; replace that file to update it. */
  cv: { label: "Download CV", href: "/cv.pdf", fileName: "Sumayya-Fazal-Hussain-CV.pdf" },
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
  year: 2026,
  copyright: "© 2026 Sumayya Fazal Hussain. All rights reserved.",
};

export const seo = {
  title: "Sumayya Fazal Hussain — Full-Stack AI Developer & DevOps Engineer",
  description:
    "Full-Stack AI Developer & DevOps Engineer in Karachi, working as a Forward Deployed Engineer. AI-powered web apps, chatbots, agents and complete digital businesses, built and deployed end to end.",
};
