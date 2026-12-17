const api="https://api.github.com";
async function gh(path,token){const r=await fetch(`${api}${path}`,{headers:{Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}}); if(!r.ok) throw Object.assign(new Error(`GitHub API error (${r.status})`),{statusCode:r.status}); return r.json();}
export const githubUser=token=>gh("/user",token);
export const githubRepos=token=>gh("/user/repos?per_page=100&sort=updated",token);
export async function repositoryContext(owner,repo,token){
 const [metadata,readme,contents]=await Promise.all([gh(`/repos/${owner}/${repo}`,token),gh(`/repos/${owner}/${repo}/readme`,token).catch(()=>null),gh(`/repos/${owner}/${repo}/contents`,token).catch(()=>[])]);
 const readmeText=readme?.content?Buffer.from(readme.content,"base64").toString("utf8").slice(0,20000):"";
 return {metadata,readme:readmeText,files:contents.slice(0,100).map(f=>({name:f.name,path:f.path,type:f.type}))};
}
