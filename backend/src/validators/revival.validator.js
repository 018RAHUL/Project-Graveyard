import {z} from "zod";
export const roadmapTaskSchema=z.object({title:z.string().trim().min(1).max(200).optional(),description:z.string().max(1000).optional(),completed:z.boolean().optional()}).refine(x=>Object.keys(x).length>0);
