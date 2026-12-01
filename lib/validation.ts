import { z } from "zod";

// Shared, well-typed validation schemas for the public + admin API.
// Centralizing these keeps route handlers consistent and prevents ad-hoc
// (and easy-to-miss) input validation.

const nonEmptyString = (label: string) =>
  z.string().trim().min(1, `${label} is required.`).max(5000);

const subjectType = z.enum(["BOYS", "GIRLS", "COUPLE", "FAMILY", "KIDS", "GENERAL"]);
const promptStyle = z.enum(["CINEMATIC", "TRADITIONAL", "EDITORIAL", "FUNNY", "RETRO", "MINIMAL"]);
const promptStatus = z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED"]);

export const promptAdminSchema = z.object({
  title: nonEmptyString("Title").max(160),
  slug: z.string().trim().max(200).optional(),
  festivalId: nonEmptyString("Festival"),
  subjectType: subjectType.default("GENERAL"),
  style: promptStyle.default("CINEMATIC"),
  aspectRatio: z.string().trim().max(12).default("4:5"),
  promptText: nonEmptyString("Prompt text"),
  negativePrompt: z.string().trim().max(5000).nullable().optional(),
  exampleImageUrl: z.string().trim().max(2000).optional(),
  worksBestWith: z.array(z.string().trim().min(1)).max(20).default([]),
  tags: z.array(z.string().trim().min(1)).max(30).default([]),
  isFeatured: z.boolean().default(false),
  status: promptStatus.default("APPROVED"),
});

// Partial version for PATCH updates (all fields optional, but still validated).
export const promptUpdateSchema = promptAdminSchema.partial();

export const commentCreateSchema = z.object({
  body: nonEmptyString("Comment").max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(320),
});

export const favouriteSchema = z.object({
  promptId: nonEmptyString("Prompt"),
});

export const checkoutSchema = z.object({
  plan: z.enum(["PRO_MONTHLY", "PRO_YEARLY"]),
});

export const featureSchema = z.object({
  featured: z.boolean().default(true),
});

export type PromptAdminInput = z.infer<typeof promptAdminSchema>;
export type PromptUpdateInput = z.infer<typeof promptUpdateSchema>;
