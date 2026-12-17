import {Router} from "express";import auth from "../middleware/auth.middleware.js";import {similar} from "../controllers/similaritycontroller.js";
const r=Router();r.use(auth);r.get("/:projectId",similar);export default r;
