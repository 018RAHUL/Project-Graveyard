import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";

import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";

import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/project.validator.js";

const router = express.Router();

// All project routes require authentication
router.use(authMiddleware);

// Project CRUD routes
router.post("/", validate(createProjectSchema), createProject);

router.get("/", getAllProjects);

router.get("/:id", getProjectById);

router.put("/:id", validate(updateProjectSchema), updateProject);

router.delete("/:id", deleteProject);

export default router;