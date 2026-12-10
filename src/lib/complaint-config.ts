import { z } from "zod";

export const COMPLAINT_CATEGORIES = [
  "HARASSMENT",
  "TEACHER_RELATED",
  "STAFF_RELATED",
  "MISCONDUCT",
  "DISCRIMINATION",
  "ACADEMIC_ISSUE",
  "SERVICE_RELATED",
  "ADMINISTRATIVE_ISSUE",
  "SAFETY_CONCERN",
  "OTHER",
] as const;

export const COMPLAINT_STATUSES = [
  "NEW",
  "UNDER_REVIEW",
  "INVESTIGATING",
  "RESOLVED",
  "DISMISSED",
] as const;

export const COMPLAINT_PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
] as const;

export const CATEGORY_LABELS: Record<(typeof COMPLAINT_CATEGORIES)[number], string> = {
  HARASSMENT: "Harassment",
  TEACHER_RELATED: "Teacher-related",
  STAFF_RELATED: "Staff-related",
  MISCONDUCT: "Misconduct",
  DISCRIMINATION: "Discrimination",
  ACADEMIC_ISSUE: "Academic issue",
  SERVICE_RELATED: "Service-related",
  ADMINISTRATIVE_ISSUE: "Administrative issue",
  SAFETY_CONCERN: "Safety concern",
  OTHER: "Other",
};

export const STATUS_LABELS: Record<(typeof COMPLAINT_STATUSES)[number], string> = {
  NEW: "New",
  UNDER_REVIEW: "Under Review",
  INVESTIGATING: "Investigating",
  RESOLVED: "Resolved",
  DISMISSED: "Dismissed",
};

export const PRIORITY_LABELS: Record<(typeof COMPLAINT_PRIORITIES)[number], string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  URGENT: "Urgent",
};

export const MAX_COMPLAINT_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAX_COMPLAINT_ATTACHMENTS = 3;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || undefined)
    .optional();

export const complaintSubmissionSchema = z.object({
  category: z.enum(COMPLAINT_CATEGORIES),
  subject: z.string().trim().min(5).max(160),
  description: z.string().trim().min(20).max(5000),
  locationDepartment: optionalText(180),
  incidentDate: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Enter a valid incident date.",
    })
    .refine((value) => !value || !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), {
      message: "Enter a valid incident date.",
    })
    .refine((value) => !value || Date.parse(`${value}T00:00:00Z`) <= Date.now(), {
      message: "The incident date cannot be in the future.",
    }),
  involvedPeople: optionalText(1000),
  additionalInfo: optionalText(2000),
});

export type ComplaintSubmission = z.infer<typeof complaintSubmissionSchema>;

export function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}
