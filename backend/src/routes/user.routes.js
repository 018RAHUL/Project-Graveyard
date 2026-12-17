import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  getCurrentUser,
  updateCurrentUser,
  getGitHubConnection,
} from "../controllers/user.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/me", getCurrentUser);
router.patch("/me", updateCurrentUser);
router.get("/me/github", getGitHubConnection);

export default router;