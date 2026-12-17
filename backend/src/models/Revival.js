import mongoose from "mongoose";
const task=new mongoose.Schema({title:{type:String,required:true},description:{type:String,default:""},completed:{type:Boolean,default:false},order:{type:Number,default:0}});
const schema=new mongoose.Schema({userId:{type:String,required:true,index:true},projectId:{type:mongoose.Schema.Types.ObjectId,ref:"Project",required:true},score:{type:Number,min:0,max:100},factors:[{name:String,score:Number,weight:Number,reason:String}],reasons:[String],recommendation:String,path:{type:String,enum:["restart","continue","change","repurpose","archive"]},roadmap:[task]},{timestamps:true});
export default mongoose.models.Revival || mongoose.model("Revival",schema);
