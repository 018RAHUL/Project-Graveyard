
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    repositoryUrl: {
      type: String,
      default: "",
    },

    source: {
      type: String,
      enum: ["github", "manual"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "completed",
        "in_progress",
        "paused",
        "abandoned",
        "planned",
        "on_hold",
      ],
      default: "planned",
    },

    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },

    archivedAt: {
      type: Date,
      default: null,
    },

    abandonmentReason: {
      type: String,
      default: "",
    },

    notes: [
      {
        body: {
          type: String,
          trim: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    autopsy: {
      whatWorked: { type: String, default: "" },
      whatFailed: { type: String, default: "" },
      lessons: { type: String, default: "" },
      blockers: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const Project = mongoose.model("Project", projectSchema);

export default Project;
