
import { Router } from "express";
import auth from "../middleware/auth.middleware.js";
import {
  similar,
  preview,
} from "../controllers/similaritycontroller.js";

const r = Router();

r.use(auth);

r.post("/preview", preview);
r.get("/:projectId", similar);

export default r;
