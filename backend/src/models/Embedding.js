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
    model: { type: String, required: true },
    dimensions: { type: Number, required: true },
    vector: { type: [Number], required: true },
    contentHash: String,
  },
  { timestamps: true },
);
export default mongoose.models.Embedding || mongoose.model("Embedding", schema);
