import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
    },
    purpose: { type: String, default: "" },
    problem: { type: String, default: "" },
    languages: [String],
    frameworks: [String],
    technologies: [String],
    architecture: { type: String, default: "" },
    features: [String],
    dependencies: [String],
    integrations: [String],
    database: { type: String, default: "" },
    developmentStatus: { type: String, default: "" },
    challenges: [String],
    improvements: [String],
    reusableComponents: [String],
    evidence: [
      {
        path: String,
        confidence: {
          type: String,
          enum: ["verified", "inferred", "unavailable"],
        },
        note: String,
      },
    ],
    confirmed: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
  },
  { timestamps: true },
);
export default mongoose.models.ProjectDNA ||
  mongoose.model("ProjectDNA", schema);
