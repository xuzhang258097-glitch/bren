import { $, esc, fmt, params, icon, toast, read, mark, nowCN } from "./common.js";
import { addInstallChoice, offlineSupport } from "./mobile.js";

const path = location.pathname;
const clock = $("#clock");
const zone = { timeZone:"Asia/Shanghai" };
const day = new Intl.DateTimeFormat("zh-CN",{...zone,month:"long",day:"numeric"});
const weekday = new Intl.DateTimeFormat("zh-CN",{...zone,weekday:clock?"long":"short"});
const time = new Intl.DateTimeFormat("zh-CN",{...zone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
let tick;
function updateDate() {
  clearTimeout(tick);
  if(document.hidden || clock?.hidden) return;
  const now = new Date();
  $("#date").textContent = day.format(now)+"　"+weekday.format(now);
  $("#date").dateTime = nowCN(now.getTime());
  if(clock) {
    const value=time.format(now);
    const [hours,minutes]=value.split(":");
    const colon=document.createElement("span");
    colon.textContent=":";
    $("#time").replaceChildren(hours,colon,minutes);
    $("#time").dateTime = $("#date").dateTime+"T"+value+"+08:00";
  }
  tick=setTimeout(updateDate,60000-now.getTime()%60000+30);
}
if(clock) clock.hidden = !read("bren-show-clock",true);
updateDate();
document.addEventListener("visibilitychange",updateDate);
$("#search").innerHTML = icon("search");
const scheme=matchMedia("(prefers-color-scheme: dark)");
const modes={auto:"跟随系统",light:"浅色",dark:"深色"};
function theme(mode=document.documentElement.dataset.mode||"auto") {
  const root=document.documentElement;
  root.dataset.mode=mode;
  root.dataset.theme=mode==="auto" ? (scheme.matches?"dark":"light") : mode;
  $("#theme").innerHTML=icon(mode==="auto"?"auto":mode==="dark"?"moon":"sun");
  $("#theme").title="外观 · "+modes[mode];
  $("#theme").setAttribute("aria-label", $("#theme").title);
  for(const b of $("#appearances").querySelectorAll("button[data-mode]")) b.setAttribute("aria-pressed",b.dataset.mode===mode);
}
$("#theme").insertAdjacentHTML("afterend",`<div id="appearances" class="surface" hidden>${Object.entries(modes).map(([m,title])=>`<button data-mode="${m}">${title}</button>`).join("")}</div>`);
if (clock) {
  $("#appearances").insertAdjacentHTML("beforeend",
    '<label class="clock-option">首页时钟<input id="show-clock" type="checkbox"></label>');
  const toggle=$("#show-clock");
  addInstallChoice($("#appearances"),()=>showModes(false));
  const widget = document.createElement("button");
  widget.textContent = "桌面小组件";
  widget.onclick = () => location.assign("/bren/widget/");
  $("#appearances").append(widget);
  toggle.checked=!clock.hidden;
  toggle.onchange=()=>{
    clock.hidden=!toggle.checked;
    mark("bren-show-clock",toggle.checked);
    updateDate();
  };
}
function showModes(show) {
  $("#appearances").hidden=!show;
  $("#theme").setAttribute("aria-expanded",show);
}
theme();
scheme.addEventListener("change",()=>theme());
$("#theme").onclick=()=>showModes($("#appearances").hidden);
$("#appearances").onclick=e=>{
  const mode=e.target.dataset.mode;
  if(!modes[mode])return;
  theme(mode);
  try {localStorage.setItem("bren-theme",mode);}catch{}
  showModes(false);
  $("#theme").focus();
};
document.addEventListener("click",e=>{if(!e.target.closest("#theme,#appearances"))showModes(false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#appearances").hidden){showModes(false);$("#theme").focus();}});

const dialog = $("#finder");
let entries = [], loading = false, errors = [], generation = 0;
function results() {
  const q=$("#query").value.toLowerCase().trim();
  const found = q ? entries.filter(x=>q.split(/\s+/).every(word=>x.slice(0,3).join(" ").toLowerCase().includes(word))).sort((a,b)=>Number(b[1].toLowerCase().includes(q))-Number(a[1].toLowerCase().includes(q))) : [];
  $("#results").innerHTML = (found.length ? found.map(([group,title,_,url]) =>
      `<a href="${esc(url)}"><span>${esc(group)}</span>${esc(title)}</a>`).join("") :
    `<p>${!q?"搜索近 30 天新闻、课程、地图、故事和笔记":loading?"正在搜索…":"没有找到相关内容"}</p>`) +
    (errors.length ? `<small>${esc(errors.join("、"))}暂时无法搜索</small>` : "");
}
async function search() {
  if (dialog.open) return;
  const token = ++generation;
  entries=[]; errors=[]; loading=true;
  dialog.showModal();
  $("#query").focus();
  results();
  const add = (group,promise) => promise.then(rows => {
    if (token===generation) {entries.push(...rows);results();}
  }).catch(() => {if(token===generation) errors.push(group);});
  await Promise.all([
    add("知识库",import("./study.js").then(({lessons,subjects}) =>
      lessons.map(l => [subjects[l.subject],l.title,[l.topic,l.text,l.example,l.question,l.reason].join(" "),"/bren/library/?lesson="+l.id]))),
    add("历史",import("./stories.js").then(({stories}) => stories.map(s => [s.era,s.title,s.text,"/bren/library/?story="+s.id]))),
    add("江山时序",import("./jiangshan.js").then(({atlasSearch})=>atlasSearch())),
    add("国家与地区",Promise.all([import("./countries.js"),import("./world.js")]).then(([{countries},{countryLink}])=>
      countries.map(p=>["世界地图 · "+p.region,p.name,[p.english,p.key,p.nature,p.people,p.economy].join(" "),countryLink(p.key)]))),
    add("世界地图",import("./world-data.js").then(({worldSearch})=>worldSearch())),
    add("笔记",import("./notes.js").then(m=>m.allNotes()).then(list => list.map(n => ["笔记", n.title || n.content.slice(0,32),n.content+" "+(n.folder||"")+" "+n.tags.join(" "),"/bren/notes/"+(params.get("space")==="local"?"?space=local":"")+"#n-"+encodeURIComponent(n.id)]))),
    add("新闻",import("./news.js").then(async({edition,articleLink})=>{
      const archive=await edition("/archive").catch(()=>null);
      const {items}=archive?.items.length?archive:await edition();
      return items.map(n=>[n.categoryLabel+" · "+fmt(n.publishedAt), n.title, n.summary+n.source, articleLink(n)]);
    }))
  ]);
  if (token===generation) {loading=false;results();}
}
$("#query").oninput=results;
dialog.onclose=()=>{generation++;entries=[];$("#results").replaceChildren();$("#query").value="";};
dialog.onclick=e=>{if (e.target===dialog && (e.clientY < dialog.getBoundingClientRect().top || e.clientY > dialog.getBoundingClientRect().bottom)) dialog.close();};
$("#search").onclick=search;
document.addEventListener("keydown",e=>{
  if ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k") {e.preventDefault();search();}
});
window.addEventListener("pageshow", e => {if(e.persisted) location.reload();});
offlineSupport();
if (path === "/bren/news/") import("./news.js").then(m=>m.newsView()).catch(()=>toast("新闻暂时无法打开，请刷新页面"));
else if (path === "/bren/library/") import("./library.js").then(m=>m.libraryView()).catch(()=>toast("知识库暂时无法打开，请刷新页面"));
else if (path === "/bren/notes/") import("./notes.js").then(m=>m.notesView()).catch(()=>toast("笔记暂时无法打开，请刷新页面"));
