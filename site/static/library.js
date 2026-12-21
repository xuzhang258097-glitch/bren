import { $, heading, params, tabs, mark, read, nowCN, esc, icon, toast } from "./common.js";
import { saveButton, saveReading, syncButtons } from "./notes.js";
import { lessons, subjects, levels } from "./study.js";
import { stories, dailyStories } from "./stories.js";

import { figure, thumb, openArt, illustration, watchPictures } from "./illustrations.js";
import { atlasShortcut, mountAtlas } from "./jiangshan.js";
import { geographyLinks, mountWorld } from "./world.js";
import { placesFor, worldLink } from "./world-data.js";
import { progress, today, due, daily, record, loadProgress, syncStatus, importProgress } from "./progress.js";

const seenKey="bren-days-v1";
const link=l=>"/bren/library/?lesson="+l.id;
const storyLink=s=>"/bren/library/?story="+s.id;
const status=l=>progress[l.id]?.wrong?"错题待练":due(l)?"待复习":progress[l.id]?.learned?"已学 · "+(progress[l.id].due-today())+" 天后复习":"讲解 · 例题 · 练习";
const storyCard=(s,defer=false)=>`<article class="story" id="${s.id}"><span class="fine">${s.era}</span>
  <h3>${s.title}</h3>${figure(s,defer)}<p>${s.text}</p><div class="story-actions">${saveButton(s.id,storyLink(s))}${atlasShortcut(s.id)}</div></article>`;
const card=(l,mode="")=>`<a class="lesson" href="${link(l)}${mode?"&mode="+mode:""}">${mode||due(l)||progress[l.id]?.wrong?"":thumb(l)}<div class="lesson-copy"><span class="fine">${l.topic}</span>
  <h3>${l.title}</h3><div class="bar fine"><span>${mode==="daily"?(progress[l.id]?.quizDay===today()?"今日已练":"开始练习"):status(l)}</span>${icon("chevron")}</div></div></a>`;

function save(id) {
  const l=lessons.find(x=>x.id===id);
  if (l)return saveReading(l.title,[l.text, "读图　"+illustration(l).caption,"例题　"+l.example,"练习　"+l.question,"答案　"+l.choices[l.correct],l.reason].join("\n\n"),[subjects[l.subject],l.topic],link(l));
  const s=stories.find(x=>x.id===id);
  if (s)return saveReading(s.title,s.text,["历史",s.era],storyLink(s));
}
const sections={review:"复习清单",wrong:"错题本",daily:"每日一练"};
const practice=mode=>mode==="daily"?daily():mode==="wrong"?lessons.filter(l=>progress[l.id]?.wrong):lessons.filter(due);
function detail(l) {
  const mode=Object.hasOwn(sections,params.get("mode"))?params.get("mode"):"";
  const group=mode?practice(mode):lessons.filter(x=>x.subject===l.subject);
  const following=group[group.indexOf(l)+1];
  const from=!mode&&placesFor(l.id).find(p=>p.key===params.get("from"));
  const back=from?worldLink(from,params.get("layer"),params.get("season")):"/bren/library/?subject="+(mode||l.subject);
  const next=following?link(following)+(mode?"&mode="+mode:""):back;
  const questionFirst=!!mode||due(l)||progress[l.id]?.wrong;
  const notes=`<div id="explain" ${questionFirst?"hidden":""}><p>${esc(l.text)}</p>
    ${figure(l)}${atlasShortcut(l.id)}${geographyLinks(l.id)}<h2>例题与讲解</h2><p>${esc(l.example)}</p></div>`;
  $("#app").innerHTML=`<div class="heading"><a href="${back}">${from?"返回地图":sections[mode]||subjects[l.subject]}</a>
    ${saveButton(l.id,link(l))}</div><article class="surface paper reading">
    <span class="fine">${l.topic}</span><h1>${l.title}</h1>${questionFirst?"":notes}
    <section class="exercise"><h2>${questionFirst?"独立作答":"试一试"}</h2><p>${esc(l.question)}</p>
    <div id="choices"></div><p id="answer" aria-live="polite"></p>
    <button class="link" id="try-again" hidden>重新练习</button></section>
    ${questionFirst?notes:""}
    <div class="bar detail-actions"><button class="primary" id="done">标记已学</button>
    <a class="link" id="next" href="${next}">${following?(mode?"下一题":"下一课"):"返回列表"}</a></div>
    <small id="progress-status">${syncStatus()}</small></article>`;
  syncButtons();
  record(l,"visit");
  let order=[0,1,2];
  function choices() {
    if(questionFirst || $("#choices").childElementCount) {
      const a=order.splice(0,1+Math.floor(Math.random()*2));
      order.push(...a);
    }
    $("#choices").innerHTML=order.map((idx,i)=>`<button data-i="${idx}">${String.fromCharCode(65+i)}　${esc(l.choices[idx])}</button>`).join("");
  }
  const update=()=>{
    const done=$("#done"),p=progress[l.id];
    done.disabled=!!p?.wrong || (p?.learned && !due(l)) || (questionFirst && !p?.learned);
    done.textContent=p?.wrong?"已加入错题本":p?.learned&&!due(l)?status(l):questionFirst?"答对后自动记录":"标记已学";
    if(questionFirst) done.disabled=true;
  };
  choices(); update();
  $("#choices").onclick=async e=>{
    if(!e.target.matches("button")||e.target.disabled)return;
    const right=Number(e.target.dataset.i)===l.correct;
    for(const b of $("#choices").children) {
      b.disabled=true;
      b.className=Number(b.dataset.i)===l.correct?"correct":b===e.target?"wrong":"";
    }
    $("#answer").textContent=(right?"答对了。":"正确答案是 "+String.fromCharCode(65+order.indexOf(l.correct))+"。")+l.reason;
    $("#explain").hidden=false;
    $("#done").disabled=true;
    if(await record(l,right?"right":"miss",mode==="daily"))update();
    $("#try-again").hidden=right;
  };
  $("#try-again").onclick=()=>{
    $("#answer").textContent="";
    $("#try-again").hidden=true;
    $("#explain").hidden=true;
    choices();$("#choices button").focus();
  };
  $("#done").onclick=async()=>{
    $("#done").disabled=true;
    if(await record(l,"done"))toast("已加入复习清单");
    update();
  };
}

const timeline=[
  ["史前与古代",7,"农业聚落"],["秦汉",8,"丝路贸易"],["隋唐",9,"科举选才"],["宋元",10,"港口贸易"],
  ["明清",3,"白银流通"],["工业时代",4,"工厂与城市"],["现代",6,"国际合作"]
];
export async function libraryView() {
  const app=$("#app");
  app.onclick=e=>{
    const artButton=e.target.closest("[data-zoom]");
    if(artButton) {
      const piece=lessons.find(l=>l.id===artButton.dataset.zoom)||stories.find(s=>s.id===artButton.dataset.zoom);
      if(piece)openArt(piece);
      return;
    }
    const b=e.target.closest("[data-save]");
    if(b)save(b.dataset.save);
    if(e.target.id==="import-progress")importProgress();
  };
  const single=stories.find(s=>s.id===params.get("story"));
  if(single) {
    app.innerHTML=heading("历史故事",'<a href="/bren/library/?subject=history">返回历史</a>')+`<div class="surface paper reading">${storyCard(single)}</div>`;
    syncButtons();return;
  }
  app.innerHTML=heading("知识库")+'<div class="surface empty">正在打开课程…</div>';
  await loadProgress();
  const lesson=lessons.find(l=>l.id===params.get("lesson"));
  if(lesson)return detail(lesson);
  const latest=lessons.filter(l=>progress[l.id]?.last).sort((a,b)=>progress[b.id].last-progress[a.id].last)[0];
  const subject=params.get("subject");
  let current=Object.hasOwn({...subjects,...sections},subject)?subject:latest?.subject||"math";
  let date;
  let releaseMap,releasePictures;
  function draw() {
    releasePictures?.();
    releaseMap?.();releaseMap=null;
    date=nowCN();
    const mode=Object.hasOwn(sections,current)?current:"";
    const active=mode?practice(mode):lessons.filter(l=>l.subject===current);
    const future=lessons.filter(l=>progress[l.id]?.due&&!due(l)).sort((a,b)=>progress[a.id].due-progress[b.id].due);
    const learned=active.filter(l=>progress[l.id]?.learned).length;
    const todayCount=daily().filter(l=>progress[l.id]?.quizDay===today()).length;
    const actions=Object.entries(sections).map(([key,name])=>`<a class="review" ${current===key?'aria-current="page"':""} href="/bren/library/?subject=${key}">${name} · ${key==="daily"?todayCount+"/5":practice(key).length}</a>`).join("");
    app.innerHTML=heading("知识库",`<div class="study-tools">${actions}</div>`)+`<section class="surface paper library">
      <div class="subject-row">${tabs("subjects",subjects,current)}
      ${latest&&!mode?`<a class="link resume-lesson" href="${link(latest)}">继续学习 · ${latest.title}</a>`:""}</div>
      <div class="bar"><h2>${current==="geography"?"世界地图":levels[current]||sections[current]}</h2><span class="fine">${mode?active.length+" 节":"已学 "+learned+" / "+active.length}</span></div>
      ${current==="history"?`<section id="atlas" aria-label="江山时序历史地图"></section><div class="timeline">${timeline.map(([era,id,topic])=>`<a href="/bren/library/?lesson=history-${id}">${era}<small>${topic}</small></a>`).join("")}<a class="stories-jump" href="#stories">每日故事<small>今日 10 则</small></a></div>`:""}
      ${current==="geography"?'<section id="world" aria-label="世界地图"></section><h2 class="geo-lessons">地理课程</h2>':""}
      <div class="lessons">${active.map(l=>card(l,mode)).join("")}</div>
      ${mode&&!active.length?`<p class="empty">${mode==="wrong"?"暂时没有错题。答错的题会自动收录，重练答对后移出。":"今天没有待复习的课程。学完后会按 1、3、7、14、30 天的间隔安排复习。"}</p>`:""}
      ${mode==="review"&&future.length?`<h2>接下来</h2><div class="lessons">${future.map(l=>card(l)).join("")}</div>`:""}
      ${current==="history"?'<div id="stories"></div>':""}
      <div class="fine" id="progress-status">${syncStatus()}</div></section>`;
    $("#subjects").onclick=e=>{
      if(!e.target.dataset.value)return;
      current=e.target.dataset.value;
      history.replaceState(null,"","/bren/library/?subject="+current);
      draw();
      $("#subjects [aria-pressed=true]").focus({preventScroll:true});
    };
    if(current==="geography")releaseMap=mountWorld();
    if(current==="history") {
      releaseMap=mountAtlas(new URLSearchParams(location.search).get("atlas"));
      const seen=read(seenKey,{});
      const entries=dailyStories(date,seen);
      $("#stories").innerHTML=`<div class="bar"><h2>每日历史故事</h2><span class="fine">${date} · 10 则</span></div><div class="stories">${entries.map(s=>storyCard(s,true)).join("")}</div>`;
      for(const s of entries)seen[s.id]=today();
      mark(seenKey,seen);syncButtons();
      if(location.hash==="#stories")$("#stories").scrollIntoView();
    }
    releasePictures=watchPictures(app);
  }
  draw();
  setInterval(()=>{if(date!==nowCN())draw();},30000);
}
