import { z } from "zod";

const projectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(100),

  description: z.string().trim().max(2000).optional(),

  repositoryUrl: z.union([
    z.string().url("Enter a valid repository URL"),
    z.literal(""),
  ]).optional(),

  source: z.enum(["github", "manual"]),

  status: z.enum([
    "unfinished",
    "abandoned",
    "active",
    "archived",
  ]).optional(),

  abandonmentReason: z.string().trim().max(1000).optional(),
});

export const createProjectSchema = projectSchema;

export const updateProjectSchema = projectSchema
  .omit({ source: true })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for an update"
  );