import { $, esc, fmt, heading, mark, params, read, tabs, toast } from "./common.js";
import { saveButton, saveReading, syncButtons } from "./notes.js";

export function articleLink(n) {
  return "/bren/news/?article="+encodeURIComponent(n.url)+(n.edition ? "&date="+n.edition : "");
}
import { edition } from "./edition.js";
export { edition };

function chunks(s) {
  const parts=[];
  for (const str of s.match(/[^。！？]+[。！？]*[”’」』）)]*/g)||[s]) {
    if (!parts.length || parts.at(-1).length>78 || /单元|首映|开幕片/.test(str)) parts.push(str);
    else parts[parts.length-1]+=str;
  }
  return parts;
}

const categories = {all:"全部",technology:"科技",finance:"金融",government:"政务",film:"影视"};
const bookmarkKey="bren-news-position", seenKey="bren-news-read";
export function newsView() {
  const opened=new Set(), seen=read(seenKey,{});
  let active="all", onlyUnread=false, data, latest, timer, tries=0, request=0;
  let jump=params.get("article"), requested=params.get("date");
  const last=read(bookmarkKey,{});
  $("#app").innerHTML=heading("新闻阅读",'<span id="stamp">每天 07:00 更新</span>')+`
    <section class="surface paper feed">
    <div class="feed-head">${tabs("categories",categories,active)}
    <div class="feed-tools"><select id="editions" aria-label="近 30 天新闻" disabled><option>最新一期</option></select>
      <button id="unread" aria-pressed="false">只看未读</button>
      <button id="expand">全部展开</button></div></div>
    <div id="news-status" role="status"></div>
    <div id="resume"></div><section id="reports"><p class="empty">正在读取新闻…</p></section></section>`;
  const root=$("#reports");
  const reading=new IntersectionObserver(entries=>{
    for(const {target, isIntersecting} of entries) {
      if(!isIntersecting || !target.open || !target.isConnected)continue;
      const n=data.items[target.dataset.index];
      remember(n.url);
      target.querySelector(".read-state").textContent=" · 已读";
      reading.unobserve(target);
    }
  },{rootMargin:"-135px 0px -20% 0px"});
  const matches=n=>(active==="all"||active===n.category)&&(!onlyUnread||!seen[n.url]||opened.has(n.url));
  function buttons() {
    const rows=[...root.querySelectorAll(".report")];
    $("#expand").disabled=!rows.length;
    $("#expand").textContent=rows.length && rows.every(row=>row.open)?"全部收起":"全部展开";
    $("#unread").setAttribute("aria-pressed",onlyUnread);
  }
  function remember(url) {
    seen[url]=Date.now();
    for(const k in seen) if(seen[k]<Date.now()-31*86400000) delete seen[k];
    mark(seenKey,seen);
  }
  function scrollToStory(n,offset=0) {
    opened.add(n.url);
    const el=$("#r"+data.items.indexOf(n));
    if(!el) return;
    el.open=true;
    el.scrollIntoView({block:"start"});
    if (offset) window.scrollBy(0,Math.min(offset,Math.max(0,el.offsetHeight-100)));
  }
  function render() {
    reading.disconnect();
    const {items,checkedAt,updating,complete}=data;
    $("#stamp").textContent=checkedAt?fmt(checkedAt,true)+" 更新 · "+items.length+" 条":"正在更新";
    $("#news-status").textContent=data.offline ? "暂时无法更新，正在阅读上次保存的新闻。" : updating ? "正在更新新闻…" : !complete ?
      "部分来源暂时不可用，沿用的报道已标注，稍后自动重试。" : "";
    const dates=latest.offline?[latest.date]:[...new Set([latest.date,...latest.dates||[]])].filter(Boolean);
    $("#editions").disabled=!!latest.offline;
    $("#editions").innerHTML=dates.map((d,i)=>`<option value="${d}" ${d===data.date?"selected":""}>${i?d.slice(5).replace("-","月")+"日":"最新一期"}</option>`).join("");
    $("#editions").title="近 30 天 · 已收录 "+dates.length+" 期";
    root.innerHTML=items.map((n,i)=>{
      if(!matches(n)) return "";
      const preview=n.summary.replace(/^(?:中新[网社]|财联社|新华社|IT之家)[^，。]{0,32}?(?:电|消息)[，\s]*(?:[（(][^）)]{0,28}[）)]\s*)?/,"");
      return `<details class="report" id="r${i}" data-index="${i}" ${opened.has(n.url)?"open":""}>
        <summary><span class="fine"><span class="label">${esc(n.categoryLabel)}</span>${esc(n.source)} · ${fmt(n.publishedAt)}${n.previous?" · 上期":""}<span class="read-state">${seen[n.url]?" · 已读":""}</span></span>
        <span class="headline">${esc(n.title)}</span>
        <span class="preview-text" aria-hidden="true">${esc(preview)}</span></summary>
        <div class="full-story">${chunks(n.summary).map(p=>`<p>${esc(p)}</p>`).join("")}</div>
        <div class="actions">${saveButton(i,articleLink(n))}<a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">原文溯源</a><button data-close>收起</button></div></details>`;
    }).join("") || `<div class="empty">${updating?"正在整理新闻…":onlyUnread?"本组新闻已读完。<button id='reset-read'>查看全部</button>":"这一组暂时没有报道。<button id='retry'>重新加载</button>"}</div>`;
    for(const row of root.querySelectorAll("details")) row.ontoggle=()=>{
      const n=items[row.dataset.index];
      if (row.open) {
        opened.add(n.url);
        reading.observe(row);
      } else {
        reading.unobserve(row);
        opened.delete(n.url);
        if(onlyUnread && seen[n.url]) {row.remove(); if(!root.childElementCount) render();}
      }
      buttons();
    };
    syncButtons();
    const next=items.find(n=>n.url===last.url && matches(n));
    $("#resume").innerHTML=next && !jump && last.date===data.date ?
      `<button class="link">继续阅读 · ${esc(next.title)}</button>`:"";
    $("#resume").onclick=()=>{if(next) scrollToStory(next,last.offset);$("#resume").replaceChildren();};
    if(jump) {
      const story=items.find(n=>n.url===jump);
      if(story) scrollToStory(story);
      else if(!updating) $("#news-status").textContent="这篇报道已不在本期，可在全站搜索中查找近 30 天的报道或已存笔记。";
      if(!updating) jump=null;
    }
    buttons();
  }
  function updateUrl() {
    history.replaceState(null,"",data===latest?"/bren/news/":"/bren/news/?date="+data.date);
  }
  async function load(date="",auto=false) {
    const id=++request;
    clearTimeout(timer);
    try {
      if(!latest || !date || latest.offline) {
        const fresh=await edition();
        if(id!==request)return;
        if(auto && data && fresh.checkedAt===data.checkedAt && fresh.updating===data.updating && fresh.offline===data.offline) return;
        latest=fresh;
        if(latest.offline)date="";
      }
      if(date && date!==latest.date && !(latest.dates||[]).includes(date)) {
        requested=null;
        toast("这一期已过期，已打开最新一期");
        date="";
      }
      const next=date && date!==latest.date ? await edition("?date="+encodeURIComponent(date)) : latest;
      if(id!==request)return;
      if(data?.date && next.date!==data.date) {opened.clear();onlyUnread=false;}
      data=next;
      render();
    } catch(e) {
      if(id!==request)return;
      if(data) {
        $("#editions").value=data.date;
        $("#news-status").textContent=e.message+" 正在显示上一次读取的内容。";
      } else root.innerHTML=`<div class="empty">${esc(e.message)} <button id="retry">重试</button></div>`;
    } finally {
      if(id===request && data && data===latest) {
        const retry=data.updating && tries++<7;
        if(!data.updating) tries=0;
        timer=setTimeout(()=>load("",true),retry?4000:data.offline?60000:900000);
      }
    }
  }
  function top() {
    const bar=$(".feed-head");
    if(bar.getBoundingClientRect().top<=(parseFloat(getComputedStyle(bar).top)||0)+1) $(".feed").scrollIntoView({block:"start"});
  }
  $("#categories").onclick=e=>{
    if(!e.target.dataset.value || !data)return;
    active=e.target.dataset.value;
    for(const b of $("#categories").children)b.setAttribute("aria-pressed",b===e.target);
    render(); top();
  };
  $("#editions").onchange=async e=>{
    jump=null;
    await load(e.target.value);
    if(data) {updateUrl();top();}
  };
  $("#unread").onclick=()=>{
    if(!data)return;
    onlyUnread=!onlyUnread;
    opened.clear();
    render();top();
  };
  root.addEventListener("click",e=>{
    const summary=e.target.closest("summary");
    if(!summary || summary.parentNode.open)return;
    remember(data.items[summary.parentNode.dataset.index].url);
    summary.querySelector(".read-state").textContent=" · 已读";
  });
  $("#expand").onclick=()=>{
    const rows=[...root.querySelectorAll(".report")];
    const expand=rows.some(row=>!row.open);
    for(const row of rows)row.open=expand;
    top();
  };
  root.onclick=e=>{
    if(e.target.id==="retry") return load(requested);
    if(e.target.id==="reset-read") return $("#unread").click();
    if(e.target.hasAttribute("data-close")) {
      const row=e.target.closest("details");
      row.open=false;
      row.querySelector("summary").focus({preventScroll:true});
      row.scrollIntoView({block:"start"});
    }
    const b=e.target.closest("[data-save]");
    if(!b)return;
    const n=data.items[b.dataset.save];
    saveReading(n.title,chunks(n.summary).join("\n\n")+"\n\n"+n.source+" · "+fmt(n.publishedAt)+"\n"+n.url,["新闻",n.categoryLabel],articleLink({...n,edition:data.date}));
  };
  function savePlace() {
    if(!data)return;
    const edge=$(".feed-head").getBoundingClientRect().bottom+15;
    const row=[...root.querySelectorAll(".report")].find(x=>x.getBoundingClientRect().bottom>edge);
    if(row && (row.open || scrollY>200)) mark(bookmarkKey,{date:data.date,url:data.items[row.dataset.index].url,offset:Math.max(0,edge-row.getBoundingClientRect().top)});
  }
  addEventListener("pagehide",savePlace);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)savePlace();});
  addEventListener("online",()=>{if(!data||data.offline)load(requested,true);});
  load(requested);
}
