import express from "express";

import projectRoutes from "./project.routes.js";
import userRoutes from "./user.routes.js";

const router = express.Router();

router.use("/projects", projectRoutes);
router.use("/users", userRoutes);

export default router;