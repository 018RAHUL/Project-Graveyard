import mongoose from "mongoose";
const schema=new mongoose.Schema({userId:{type:String,required:true,index:true},projectId:{type:mongoose.Schema.Types.ObjectId,ref:"Project"},type:{type:String,required:true},message:{type:String,required:true},metadata:{type:mongoose.Schema.Types.Mixed,default:{}}},{timestamps:true});
export default mongoose.models.Activity || mongoose.model("Activity",schema);
