/**
 * School uniform (dress code) details. This is the single source for the
 * uniform page (/admissions/uniform) and for the Downloads library entry,
 * so the text and PDF path are never duplicated.
 *
 * The PDF is served from public/kcmsc/downloads/. Place the file there with
 * this exact name: dress-code-details.pdf
 */

export const uniformPdfUrl = "/kcmsc/downloads/dress-code-details.pdf";

export const uniformContent = {
  intro: [
    "We are pleased to announce that the school dress for the upcoming academic year has been finalized and is ready for production. The tailors below have been selected to create it, so please contact them directly to place your order.",
  ],
  tailors: [
    {
      name: "Sharna Tailors",
      proprietor: "Ruhul Amin",
      address:
        "489/2, Sheikh Plaza, In front of Gazi Complex, East Gawair, Dakshinkhan, Dhaka-1230",
      phones: ["01818901936", "01916469435"],
    },
  ],
  notes: [
    "The school dress is available in all sizes, and the tailors are happy to help with any customization you may need. We encourage you to contact them as early as possible to avoid a last-minute rush.",
    "If you have questions about the school dress, or about ordering and receiving it, please contact the school. We look forward to seeing our students in their new school dress.",
  ],
};
