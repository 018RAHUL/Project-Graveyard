import Project from "../models/Project.js"; import Activity from "../models/Activity.js"; import Revival from "../models/Revival.js";
export async function getDashboard(userId){
 const [total,byStatus,recent,revivals]=await Promise.all([Project.countDocuments({userId}),Project.aggregate([{$match:{userId}},{$group:{_id:"$status",count:{$sum:1}}}]),Activity.find({userId}).sort({createdAt:-1}).limit(10).lean(),Revival.find({userId}).sort({createdAt:-1}).limit(5).lean()]);
 return {totalProjects:total,byStatus:Object.fromEntries(byStatus.map(x=>[x._id,x.count])),recentActivity:recent,latestRevivals:revivals};
}
