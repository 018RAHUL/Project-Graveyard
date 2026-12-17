import {Router} from "express";import auth from "../middleware/auth.middleware.js";import * as c from "../controllers/timeline.controller.js";
const r=Router();r.use(auth);r.get("/:projectId",c.list);r.post("/:projectId",c.create);export default r;
