import {Router} from "express";import auth from "../middleware/auth.middleware.js";import {profile,repositories} from "../controllers/github.controller.js";
const r=Router();r.use(auth);r.get("/profile",profile);r.get("/repositories",repositories);export default r;
