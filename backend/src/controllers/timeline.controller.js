import * as service from "../services/timeline.service.js";
export async function list(req,res,next){try{res.json({success:true,data:await service.listTimeline(req.user.id,req.params.projectId)});}catch(e){next(e)}}
export async function create(req,res,next){try{res.status(201).json({success:true,data:await service.addTimeline(req.user.id,{...req.body,projectId:req.params.projectId})});}catch(e){next(e)}}
