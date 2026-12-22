
import Project from "../models/Project.js";
import ProjectDNA from "../models/ProjectDNA.js";
import Revival from "../models/Revival.js";
import { generateJson } from "../ai/clients/gemini.client.js";

const allowedPaths = [
  "restart",
  "continue",
  "change",
  "repurpose",
  "archive",
];

function normalizePath(value) {
  const path = String(value || "").toLowerCase();

  if (allowedPaths.includes(path.trim())) {
    return path.trim();
  }

  if (/repurpose|new purpose|different purpose/.test(path)) {
    return "repurpose";
  }

  if (/archive|retire|discontinue/.test(path)) {
    return "archive";
  }

  if (/restart|start over|rebuild from scratch/.test(path)) {
    return "restart";
  }

  if (/change|refactor|rework|redesign/.test(path)) {
    return "change";
  }

  return "continue";
}

export async function assessRevival(userId, projectId) {
  const project = await Project.findOne({
    _id: projectId,
    userId,
  });

  if (!project) return null;

  const dna = await ProjectDNA.findOne({
    userId,
    projectId,
  });

  const prompt = `
Evaluate this project for revival.

Return ONLY valid JSON with this structure:
{
  "score": 0,
  "factors": [
    {
      "name": "Factor name",
      "score": 0,
      "weight": 0,
      "reason": "Detailed explanation"
    }
  ],
  "reasons": ["Detailed reason"],
  "recommendation": "Detailed recommendation",
  "path": "continue",
  "roadmap": [
    {
      "title": "Task title",
      "description": "Detailed task description",
      "order": 1
    }
  ]
}

IMPORTANT:
The path field MUST be exactly one of:
"restart", "continue", "change", "repurpose", "archive".

Never put descriptive sentences or project names in path.

Evaluate completion, unfinished tasks, dependencies,
technical blockers, project readiness and potential improvements.

Explain the reasoning behind your scores.

Project:
${JSON.stringify(project)}

Project DNA:
${JSON.stringify(dna || {})}
`;

  const result = await generateJson("REVIVAL", prompt);

  return Revival.create({
    userId,
    projectId,
    ...result,
    path: normalizePath(result.path),
  });
}

export async function getRevivals(userId, projectId) {
  return Revival.find({
    userId,
    projectId,
  }).sort({ createdAt: -1 });
}

export async function updateRoadmapTask(
  userId,
  revivalId,
  taskId,
  patch
) {
  const revival = await Revival.findOne({
    userId,
    _id: revivalId,
  });

  if (!revival) return null;

  const task = revival.roadmap.id(taskId);
  if (!task) return null;

  Object.assign(task, patch);

  await revival.save();

  return revival;
}
