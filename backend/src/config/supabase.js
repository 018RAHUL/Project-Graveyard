import {createClient} from "@supabase/supabase-js";
const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}):{auth:{getUser:async()=>({data:{user:null},error:new Error("Supabase is not configured")})}};
export default supabase;
