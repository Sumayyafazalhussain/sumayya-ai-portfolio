import { z } from "zod";
import { contact } from "@/data/site";

/** Shared by the contact form (client) and the route handler (server). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  email: z.string().trim().max(200, "Email is too long.").email("Please enter a valid email address."),
  projectType: z.enum(contact.projectTypes as [string, ...string[]], {
    error: "Please choose a project type.",
  }),
  message: z
    .string()
    .trim()
    .min(10, "Tell me a little more (at least 10 characters).")
    .max(5000, "Message is too long (5000 characters max)."),
  consent: z.literal(true, { error: "Please agree so I can reply to you." }),
  /** Honeypot: real people never see or fill this field. */
  company: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "projectType" | "message" | "consent";
