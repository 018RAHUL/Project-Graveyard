import express from "express";
import projectRoutes from "./project.routes.js";import userRoutes from "./user.routes.js";
import dnaRoutes from "./dna.routes.js";import revivalRoutes from "./revival.routes.js";import timelineRoutes from "./timeline.routes.js";import similarityRoutes from "./similarity.routes.js";import dashboardRoutes from "./dashboard.routes.js";import githubRoutes from "./github.routes.js";
const router=express.Router();router.use("/projects",projectRoutes);router.use("/users",userRoutes);router.use("/dna",dnaRoutes);router.use("/revivals",revivalRoutes);router.use("/timeline",timelineRoutes);router.use("/similarity",similarityRoutes);router.use("/dashboard",dashboardRoutes);router.use("/github",githubRoutes);export default router;
