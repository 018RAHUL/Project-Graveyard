import {generateJson} from "../clients/gemini.client.js";
import {dnaPrompt} from "./dna.prompt.js";
export const generateDnaDraft=(repo)=>generateJson("DNA",dnaPrompt(repo));
