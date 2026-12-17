import Embedding from "../models/Embedding.js"; import Project from "../models/Project.js"; import ProjectDNA from "../models/ProjectDNA.js"; import {explainSimilarities} from "../ai/similarity/similarity.explainer.js";
export async function findSimilar(userId,projectId){
 const [source,vector]=await Promise.all([Project.findOne({_id:projectId,userId}),Embedding.findOne({userId,projectId})]); if(!source) return null; if(!vector) return {matches:[],message:"Confirm Project DNA to generate its embedding first."};
 const candidates=await Embedding.aggregate([{$vectorSearch:{index:"project_dna_vector_index",path:"vector",queryVector:vector.vector,numCandidates:100,limit:20,filter:{userId:{$eq:userId}}}},{$match:{projectId:{$ne:source._id}}},{$limit:10},{$project:{projectId:1,score:{$meta:"vectorSearchScore"}}}]);
 const ids=candidates.map(x=>x.projectId); const [projects,dnas]=await Promise.all([Project.find({_id:{$in:ids},userId}).lean(),ProjectDNA.find({projectId:{$in:ids},userId}).lean()]);
 const dnaById=new Map(dnas.map(x=>[String(x.projectId),x])); const matched=projects.map(p=>({...p,dna:dnaById.get(String(p._id)),vectorScore:candidates.find(c=>String(c.projectId)===String(p._id))?.score}));
 let explanations=[]; if(matched.length) explanations=await explainSimilarities({project:source,dna:await ProjectDNA.findOne({userId,projectId})},matched);
 return {matches:matched.map(p=>({...p,explanation:explanations.find(e=>String(e.projectId)===String(p._id))||null}))};
}
