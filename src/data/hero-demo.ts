/**
 * The hero's live "RAG system in action" demo. It loops through these queries.
 * Each query shows retrieved chunks (with a relevance score) and a streamed answer.
 * In `answer`, [1] / [2] are rendered as citation pills pointing to the chunks.
 * This is an illustrative demo with sample data, not a live system.
 */

export type DemoQuery = {
  query: string;
  chunks: { source: string; text: string; score: number }[];
  answer: string;
};

export const demoQueries: DemoQuery[] = [
  {
    query: "Which invoices are overdue this month?",
    chunks: [
      { source: "invoices_2026.csv", text: "INV-2291 · Northwind · due 04 Nov · unpaid", score: 0.94 },
      { source: "invoices_2026.csv", text: "INV-2307 · Lumen Studio · due 11 Nov · unpaid", score: 0.91 },
      { source: "payment_policy.md", text: "Invoices are overdue 7 days after the due date.", score: 0.83 },
    ],
    answer:
      "Two invoices are overdue: INV-2291 from Northwind and INV-2307 from Lumen Studio [1]. Both are past the 7-day grace period [2].",
  },
  {
    query: "Summarise customer complaints about delivery.",
    chunks: [
      { source: "tickets/oct.json", text: "“Order arrived 5 days late, no tracking updates.”", score: 0.92 },
      { source: "tickets/nov.json", text: "“Courier marked delivered but parcel missing.”", score: 0.88 },
      { source: "sla.md", text: "Standard delivery SLA: 3 business days.", score: 0.79 },
    ],
    answer:
      "Most complaints are late deliveries without tracking [1] and parcels marked delivered but missing [2]. Both break the 3-day SLA.",
  },
  {
    query: "What does our refund policy say about damaged items?",
    chunks: [
      { source: "refund_policy.pdf", text: "Damaged items: full refund or replacement within 14 days.", score: 0.96 },
      { source: "refund_policy.pdf", text: "A photo of the damage is required with the claim.", score: 0.9 },
      { source: "faq.md", text: "Refunds go to the original payment method.", score: 0.81 },
    ],
    answer:
      "Damaged items get a full refund or replacement within 14 days [1], as long as the claim includes a photo of the damage [2].",
  },
];
