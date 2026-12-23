
import Project from "../models/Project.js";
import ProjectDNA from "../models/ProjectDNA.js";
import Embedding from "../models/Embedding.js";
import { generateEmbeddingVector } from "../ai/embeddings/embedding.service.js";
import { compareProjectDNA } from "../ai/similarity/structured.scorer.js";
import { explainSimilarities } from "../ai/similarity/similarity.explainer.js";

const getEmbedding = async (dna) => {
  if (!dna) {
    throw new Error("Project DNA is missing.");
  }

  return generateEmbeddingVector(JSON.stringify(dna));
};

async function compareCandidates(userId, sourceDNA, vector, excludeId = null) {
  const candidates = await Embedding.aggregate([
    {
      $vectorSearch: {
        index: "project_dna_vector_index",
        path: "vector",
        queryVector: vector,
        numCandidates: 100,
        limit: 21,
        filter: { userId: { $eq: userId } },
      },
    },
    {
      $match: {
        ...(excludeId ? { projectId: { $ne: excludeId } } : {}),
      },
    },
    {
      $project: {
        projectId: 1,
        vectorScore: { $meta: "vectorSearchScore" },
      },
    },
  ]);

  if (!candidates.length) return [];

  const ids = candidates.map((item) => item.projectId);

  const [projects, dnas] = await Promise.all([
    Project.find({
      _id: { $in: ids },
      userId,
      isArchived: { $ne: true },
    }).lean(),

    ProjectDNA.find({
      projectId: { $in: ids },
      userId,
      confirmed: true,
    }).lean(),
  ]);

  const dnaMap = new Map(
    dnas.map((dna) => [String(dna.projectId), dna])
  );

  const matches = projects.map((project) => {
    const candidateDNA = dnaMap.get(String(project._id));
    if (!candidateDNA) return null;

    const comparison = compareProjectDNA(sourceDNA, candidateDNA);
    const vectorResult = candidates.find(
      (item) => String(item.projectId) === String(project._id)
    );

    return {
      project,
      dna: candidateDNA,
      similarityScore: comparison.similarityScore,
      breakdown: comparison.breakdown,
      similarFeatures: comparison.similarFeatures,
      newFeatures: comparison.newFeatures,
      candidateOnlyFeatures: comparison.candidateOnlyFeatures,
      vectorScore: vectorResult?.vectorScore ?? null,
      reusabilityScore: null,
      continuationPotential: project.status !== "completed",
      revivalPotential: ["paused", "abandoned", "on_hold"].includes(project.status),
    };
  }).filter(Boolean);

  matches.sort((a, b) => b.similarityScore - a.similarityScore);

  // AI explanation is supplementary; comparison still works if AI fails.
  try {
    const explanations = await explainSimilarities(
      {
        projectId: sourceProject?._id
          ? String(sourceProject._id)
          : null,
        name: sourceProject?.name || "New Project",
        description: sourceProject?.description || "",
        status: sourceProject?.status || "planned",
        dna: sourceDNA,
      },
      matches.slice(0, 10).map((item) => ({
        projectId: String(item.project._id),
        name: item.project.name,
        description: item.project.description,
        status: item.project.status,

        similarityScore: item.similarityScore,
        breakdown: item.breakdown,

        purpose: item.dna.purpose,
        problem: item.dna.problem,
        features: item.dna.features || [],

        technologies: item.dna.technologies || [],
        languages: item.dna.languages || [],
        frameworks: item.dna.frameworks || [],
        dependencies: item.dna.dependencies || [],

        architecture: item.dna.architecture,
        database: item.dna.database,
        integrations: item.dna.integrations || [],

        challenges: item.dna.challenges || [],
        improvements: item.dna.improvements || [],
        reusableComponents: item.dna.reusableComponents || [],

        similarFeatures: item.similarFeatures || [],
        candidateOnlyFeatures: item.candidateOnlyFeatures || [],
      }))
    );

    const explanationMap = new Map(
      (Array.isArray(explanations) ? explanations : []).map((item) => [
        String(item.projectId),
        item,
      ])
    );

    for (const match of matches) {
      const explanation = explanationMap.get(String(match.project._id));
      if (explanation) {
        match.explanation = explanation.explanation || "";
        match.overlaps = explanation.overlaps || [];
        match.differences = explanation.differences || [];
        match.reusableComponents = explanation.reusableComponents || [];
        match.evidence = explanation.evidence || [];
      }
    }
  } catch (error) {
    console.error("Similarity explanation failed:", error.message);
  }

  return matches
    .sort((a, b) => {
      const scoreDifference =
        b.similarityScore - a.similarityScore;

      if (scoreDifference !== 0) return scoreDifference;

      return (b.vectorScore || 0) - (a.vectorScore || 0);
    })
    .slice(0, 10);
  }

export async function previewSimilar(userId, sourceDNA) {
  const vector = await getEmbedding(sourceDNA);
  const matches = await compareCandidates(userId, sourceDNA, vector, excludeId = null, sourceProject = null);

  return {
    matches,
    message: matches.length
      ? "Reusable project comparison completed."
      : "No similar projects found.",
  };
}

export async function findSimilar(userId, projectId) {
  const [sourceProject, sourceDNA, sourceEmbedding] = await Promise.all([
    Project.findOne({ _id: projectId, userId }).lean(),
    ProjectDNA.findOne({ projectId, userId, confirmed: true }).lean(),
    Embedding.findOne({ projectId, userId }).lean(),
  ]);

  if (!sourceProject) return null;

  if (!sourceDNA) {
    return {
      matches: [],
      message: "Confirm Project DNA before finding reusable projects.",
    };
  }

  if (!sourceEmbedding) {
    return {
      matches: [],
      message: "Project embedding is not available. Generate its embedding first.",
    };
  }

  const matches = await compareCandidates(
    userId,
    sourceDNA,
    sourceEmbedding.vector,
    sourceProject._id,
    sourceProject
  );

  return {
    matches,
    message: matches.length
      ? "Reusable project comparison completed."
      : "No similar projects found.",
  };
}
