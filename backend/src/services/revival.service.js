import Project from "../models/Project.js"; import ProjectDNA from "../models/ProjectDNA.js"; import Revival from "../models/Revival.js"; import {generateJson} from "../ai/clients/gemini.client.js";
export async function assessRevival(userId,projectId){
 const project=await Project.findOne({_id:projectId,userId}); if(!project)return null;
 const dna=await ProjectDNA.findOne({userId,projectId});
 const result=await generateJson("REVIVAL",`Return JSON {score:0-100,factors:[{name,score,weight,reason}],reasons:[],recommendation,path,recommendation,roadmap:[{title,description,order}]}. Evaluate completion level, documented unfinished tasks, dependency health, blocker manageability and project readiness. Explain every score. Project: ${JSON.stringify(project)} DNA: ${JSON.stringify(dna||{})}`);
 return Revival.create({userId,projectId,...result});
}
export async function getRevivals(userId,projectId){return Revival.find({userId,projectId}).sort({createdAt:-1});}
export async function updateRoadmapTask(userId,revivalId,taskId,patch){
 const revival=await Revival.findOne({userId,_id:revivalId}); if(!revival)return null;
 const task=revival.roadmap.id(taskId); if(!task)return null; Object.assign(task,patch); await revival.save(); return revival;
}
