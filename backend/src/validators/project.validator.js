
import { z } from "zod";

const dnaSchema = z.object({
  purpose: z.string().optional(),
  problem: z.string().optional(),
  languages: z.array(z.string()).optional(),
  frameworks: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  architecture: z.string().optional(),
  features: z.array(z.string()).optional(),
  dependencies: z.array(z.string()).optional(),
  integrations: z.array(z.string()).optional(),
  database: z.string().optional(),
  developmentStatus: z.string().optional(),
  challenges: z.array(z.string()).optional(),
  improvements: z.array(z.string()).optional(),
  reusableComponents: z.array(z.string()).optional(),
  evidence: z.array(
    z.object({
      path: z.string().optional(),
      confidence: z.enum(["verified", "inferred", "unavailable"]).optional(),
      note: z.string().optional(),
    })
  ).optional(),
});

const projectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(100),

  description: z.string().trim().max(2000).optional(),

  repositoryUrl: z.union([
    z.string().url("Enter a valid repository URL"),
    z.literal(""),
  ]).optional(),

  source: z.enum(["github", "manual"]),

  status: z.enum([
    "completed",
    "in_progress",
    "paused",
    "abandoned",
    "planned",
    "on_hold",
  ]).optional(),

  abandonmentReason: z.string().trim().max(1000).optional(),

  dna: dnaSchema.optional(),
});

export const createProjectSchema = projectSchema;

export const updateProjectSchema = projectSchema
  .omit({ source: true, dna: true })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for an update"
  );
