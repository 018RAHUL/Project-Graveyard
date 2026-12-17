import {getDashboard} from "../services/dashboard.service.js";
export async function dashboard(req,res,next){try{res.json({success:true,data:await getDashboard(req.user.id)});}catch(e){next(e)}}
