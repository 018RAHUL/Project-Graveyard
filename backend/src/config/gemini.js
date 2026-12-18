import { GoogleGenerativeAI } from "@google/generative-ai";
export const getGemini = (task) => {
 const key=process.env[`GEMINI_${task}_API_KEY`], model=process.env[`GEMINI_${task}_MODEL`] || "gemini-3.8-flash";
 if(!key) throw Object.assign(new Error(`GEMINI_${task}_API_KEY is not configured`),{statusCode:503});
 return new GoogleGenerativeAI(key).getGenerativeModel({model});
};
