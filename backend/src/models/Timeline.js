import mongoose from "mongoose";
const schema=new mongoose.Schema({userId:{type:String,required:true,index:true},projectId:{type:mongoose.Schema.Types.ObjectId,ref:"Project",required:true},type:{type:String,default:"note"},title:{type:String,required:true},description:{type:String,default:""},occurredAt:{type:Date,default:Date.now}},{timestamps:true});
export default mongoose.models.Timeline || mongoose.model("Timeline",schema);
