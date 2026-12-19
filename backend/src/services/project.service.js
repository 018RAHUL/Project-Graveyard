
import Project from "../models/Project.js";
import Activity from "../models/Activity.js";
import { generateDnaDraft } from "../ai/dna/dna.generator.js";
import { saveDna } from "./dna.service.js";

export const createProject = async (userId, data) => {
  const { dna: suppliedDna, ...projectData } = data;

  const project = await Project.create({
    ...projectData,
    userId,
  });

  await Activity.create({
    userId,
    projectId: project._id,
    type: "project_created",
    message: `Created ${project.name}`,
  });

  // DNA aur embedding processing project creation ko fail nahi karegi.
  try {
    let dna = suppliedDna;

    if (!dna) {
      dna = await generateDnaDraft({
        name: project.name,
        description: project.description || "",
        status: project.status,
      });
    }

    if (dna) {
      await saveDna(userId, project._id, dna);
      console.log("Project DNA saved:", project._id);
    }
  } catch (error) {
    console.error("Project DNA processing failed:", error.message);
  }

  return project;
};

export const getAllProjects = async (
  userId,
  { page = 1, limit = 20, status, includeArchived = false } = {}
) => {
  const filter = {
    userId,
    ...(status ? { status } : {}),
    ...(!includeArchived ? { isArchived: false } : {}),
  };

  const [items, total] = await Promise.all([
    Project.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Project.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

export const getProjectById = (userId, id) =>
  Project.findOne({ _id: id, userId });

export const updateProject = async (userId, id, data) => {
  const p = await Project.findOneAndUpdate(
    { _id: id, userId, isArchived: false },
    data,
    { new: true, runValidators: true }
  );

  if (p) {
    await Activity.create({
      userId,
      projectId: p._id,
      type: "project_updated",
      message: `Updated ${p.name}`,
    });
  }

  return p;
};

export const deleteProject = async (userId, id) => {
  const p = await Project.findOneAndUpdate(
    { _id: id, userId, isArchived: false },
    {
      $set: {
        isArchived: true,
        archivedAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  );

  if (p) {
    await Activity.create({
      userId,
      projectId: p._id,
      type: "project_archived",
      message: `Archived ${p.name}`,
    });
  }

  return p;
};
