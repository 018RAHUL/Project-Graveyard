import {Router} from "express";import auth from "../middleware/auth.middleware.js";import {dashboard} from "../controllers/dashboard.controller.js";
const r=Router();r.use(auth);r.get("/",dashboard);export default r;
