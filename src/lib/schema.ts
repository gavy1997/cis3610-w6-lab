import { z } from "zod";

export const ResourceItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be 120 characters or fewer"),
  category: z.enum(["documentation", "tutorial", "tool"]),
  url: z.string().trim().url("Please enter a valid URL"),
});

export type ResourceItemInput = z.infer<typeof ResourceItemSchema>;
