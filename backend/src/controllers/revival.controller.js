import * as service from "../services/revival.service.js";
export async function assess(req,res,next){try{const data=await service.assessRevival(req.user.id,req.params.projectId);if(!data)return res.status(404).json({success:false,message:"Project not found"});res.status(201).json({success:true,data});}catch(e){next(e)}}
export async function list(req,res,next){try{res.json({success:true,data:await service.getRevivals(req.user.id,req.params.projectId)});}catch(e){next(e)}}
export async function updateTask(req,res,next){try{const data=await service.updateRoadmapTask(req.user.id,req.params.revivalId,req.params.taskId,req.body);if(!data)return res.status(404).json({success:false,message:"Revival or task not found"});res.json({success:true,data});}catch(e){next(e)}}
