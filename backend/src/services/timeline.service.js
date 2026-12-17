import Timeline from "../models/Timeline.js"; import Activity from "../models/Activity.js";
export async function addTimeline(userId,data){const item=await Timeline.create({userId,...data}); await Activity.create({userId,projectId:data.projectId,type:"timeline",message:data.title}); return item;}
export const listTimeline=(userId,projectId)=>Timeline.find({userId,projectId}).sort({occurredAt:-1});
