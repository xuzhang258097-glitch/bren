// Only fetch public editions. No note, login, session or user data is requested.
import { mkdir,writeFile } from "node:fs/promises";
import { join } from "node:path";
const output=join(process.argv[2]||"site","data");
const source="https://xz-minimal-hub.flowy-harp-5569.chatgpt.site/api/news";
const isDate=v=>typeof v==="string" && /^\d{4}-\d\d-\d\d$/.test(v);
async function read(path) {
  const r=await fetch(source+path,{credentials:"omit",redirect:"error",signal:AbortSignal.timeout(25000)});
  if(!r.ok || !r.headers.get("content-type")?.startsWith("application/json"))throw Error("Unavailable issue "+r.status);
  const {date,checkedAt,complete,items,dates}=await r.json();
  if(!isDate(date)||!Number.isFinite(Date.parse(checkedAt))||!Array.isArray(items)||!items.length||items.length>20)throw Error("Invalid news");
  return {date,checkedAt,complete:!!complete,updating:false,dates:dates?.filter(isDate).slice(0,30),
    items:items.map(({url,title,summary,source,publishedAt,category,categoryLabel,previous})=>{
      if(!/^https?:\/\//.test(url)||!title||!summary||!Number.isFinite(Date.parse(publishedAt)))throw Error("Invalid article");
      return {url,title,summary,source,publishedAt,category,categoryLabel,previous:!!previous};
    })};
}
const latest=await read("");
const issues=[latest];
const archive=[],seen=new Set();
for(const day of new Set(latest.dates||[])){
  if(day===latest.date)continue;
  try{
    const result=await read("?date="+day);
    if(result.date===day)issues.push(result);
  }catch{console.warn("Unavailable issue",day);}
}
latest.dates=issues.map(issue=>issue.date);
await mkdir(output,{recursive:true});
const save=(name,data)=>writeFile(join(output,name+".json"),JSON.stringify(data)+"\n");
for(const issue of issues){
  await save(issue.date,issue);
  for(const item of issue.items)if(!seen.has(item.url)){
    seen.add(item.url);archive.push({...item,edition:issue.date});
  }
}
await save("latest",latest);
await save("archive",{items:archive});
console.log(latest.date,latest.items.length,"articles in latest issue,",issues.length,"issues");
