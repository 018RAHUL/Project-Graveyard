import Project from "../models/Project.js"; import ProjectDNA from "../models/ProjectDNA.js"; import {createProjectEmbedding} from "../ai/embeddings/embedding.service.js";
export async function saveDna(userId,projectId,data){
 const project=await Project.findOne({_id:projectId,userId}); if(!project) return null;
 const dna=await ProjectDNA.findOneAndUpdate({projectId,userId},{...data,userId,projectId,confirmed:true,$inc:{version:1}},{upsert:true,new:true,runValidators:true});
 await createProjectEmbedding(userId,projectId,dna).catch(e=>console.error("Embedding generation failed:",e.message));
 return dna;
}
export async function getDna(userId,projectId){return ProjectDNA.findOne({userId,projectId});}
