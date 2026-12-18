import { $, nowCN, mark, read, toast } from "./common.js";
import { lessons, subjects } from "./study.js";
const localKey="bren-progress-v1";
let owner, local, error=false;
export let progress={};
export const today=()=>Math.floor(Date.parse(nowCN())/86400000);
const intervals=[1,3,7,14,30];
const blank=()=>({due:0,step:0,wrong:false,learned:false,revision:0,last:0,quizDay:0});
export const due=l=>progress[l.id]?.due>0 && progress[l.id].due<=today();
export function daily() {
  return Object.keys(subjects).map(subject=>{
    const pool=lessons.filter(l=>l.subject===subject);
    return pool[(today()+Object.keys(subjects).indexOf(subject)*3)%pool.length];
  });
}
export function nextState(prev,answer,quiz) {
  const current={...blank(),...prev,last:Date.now()};
  if(quiz)current.quizDay=today();
  if(answer==="visit")return current;
  if(answer==="miss")return {...current,wrong:true,step:0,due:today()+1};
  if(current.learned&&!current.wrong&&current.due>today())return current;
  const step=(!current.learned||current.wrong)?0:Math.min(current.step+1,4);
  return {...current,learned:true,step,due:today()+intervals[step],wrong:false};
}
export async function loadProgress() {
  const prior=read(localKey,{});
  progress=Object.fromEntries(lessons.filter(l=>prior[l.id]).map(l=>[l.id,{...blank(),learned:true,...prior[l.id]}]));
}
export function syncStatus() {return "进度保存在此浏览器";}
export function importProgress() {}
async function persist(id,next) {
  if(error){toast("进度尚未连接，请刷新后重试");return false;}
  try {
    
    if(!mark(localKey,{...read(localKey,{}),[id]:next}))return false;
    progress[id]=next;
    return true;
  } catch(e){
    toast(e.message);
    if($("#progress-status"))$("#progress-status").textContent="进度未同步，请刷新重试";
    return false;
  }
}
let queue=Promise.resolve();
export function record(l,answer,quiz=false) {
  queue=queue.then(()=>persist(l.id,nextState(progress[l.id],answer,quiz)));
  return queue;
}
