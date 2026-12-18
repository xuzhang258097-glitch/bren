import { markdown, compressImage } from "./writing.js";
import { trackKeyboard } from "./mobile.js";
import { $, esc, fmt, nowCN, params, heading, tabs, icon, toast } from "./common.js";

const key = "bren-browser-notes-v1";
const account = { key:null };
const labels = { all:"全部", quick:"随记", system:"学习笔记" };
let folder="", attachment="";
let revision = 0, store = "local", list = [], locked = false, loaded, syncing = false;
let filter = "all", query = "", editing = "", lastRaw, loginError = false;

function local() {
  const raw = localStorage.getItem(key);
  const value = JSON.parse(raw || "[]");
  if (!Array.isArray(value) || value.some(n => !n || !Array.isArray(n.tags) || typeof n.content !== "string"))
    throw Error("本机笔记格式异常，请先备份浏览器数据");
  return {raw, value};
}
export async function allNotes() {
  const state=local();
  lastRaw=state.raw;
  list=state.value;
  return list;
}
function freshId() { return crypto.randomUUID(); }
function info() { return '<span>笔记仅保存在此浏览器</span>'; }
async function persist(notes) {
  if (locked) throw Error("正在保存，请稍候");
  locked = true;
  try {
    {
      if (localStorage.getItem(key) !== lastRaw) throw Error("本机笔记已在其他标签页更新，请先复制草稿再刷新");
      const raw = JSON.stringify(notes);
      localStorage.setItem(key, raw);
      lastRaw = raw;
    }
    list = notes;
  } finally { locked = false; }
}
function canonical(source="") {
  return source.replace(/^\/bren\/(library|news)\//,"/$1");
}
function originOf(source="") {
  source=canonical(source);
  return source.replace(/&date=\d{4}-\d\d-\d\d$/,"");
}
function linked(source) {
  if(!source)return;
  return list.find(n=>originOf(n.source)===originOf(source));
}
export const saveButton = (id,source="") => `<button type="button" class="save" data-save="${esc(id)}" data-source="${esc(source)}">${icon("save")}存为笔记</button>`;
function refreshButtons() {
  for(const b of document.querySelectorAll("[data-save]")) {
    const n=linked(b.dataset.source);
    b.innerHTML=icon("save")+(n?"查看笔记":"存为笔记");
    b.classList.toggle("saved",!!n);
  }
}
export async function syncButtons() {
  if(!document.querySelector("[data-save]"))return;
  try{ await allNotes(); refreshButtons(); }catch{}
}
export async function saveReading(title, content, tags, source) {
  try {
    await allNotes();
    if (loginError) throw Error("无法确认账号，请检查网络后再保存");
    const entry=linked(source)||list.find(n=>n.content===content && n.title===title);
    if(entry) {
      location.assign("/bren/notes/"+(store==="local"?"?space=local":"")+"#n-"+encodeURIComponent(entry.id));
      return;
    }
    const now = new Date().toISOString();
    await persist([{ id:freshId(), type:"system", title, content, tags, source:canonical(source), folder:tags[0], createdAt:now, updatedAt:now }, ...list]);
    refreshButtons();
    toast(store === "cloud" ? "已存入云端学习笔记" : "已存入本机学习笔记");
  } catch (e) { toast(e.message); }
}

const validSource = s=>typeof s==="string" && s.length<=1600 && /^\/(library|news)\?[^\s#]*$/.test(s);
const validImage = s=>typeof s==="string" && s.length<=230000 && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(s);
function photo(image) {
  return validImage(image) ? `<img loading="lazy" class="note-photo" src="${esc(image)}" alt="笔记附图">` : "";
}
function noteItem(n) {
  const tags = n.tags.map(t => "#" + esc(t)).join("   ");
  return `<article class="note" id="n-${esc(n.id)}">
    <div class="bar fine"><span>${labels[n.type]} ${n.folder?" · "+esc(n.folder):""} · ${fmt(n.updatedAt || n.createdAt,true)}</span><span>${tags}</span></div>
    ${n.title ? `<h3>${esc(n.title)}</h3>` : ""}
    <div class="md">${markdown(n.content)}</div>${photo(n.image)}
    ${validSource(n.source)?`<a class="link back-source" href="${esc("/bren"+n.source.replace("?", "/?"))}">${n.source.startsWith("/news")?"回到站内报道":n.source.includes("story=")?"回到历史故事":"回到课程"}</a>`:""}
    <div class="actions" data-id="${esc(n.id)}">
      <button data-op="edit">编辑</button>
      <button data-op="move">${n.type === "quick" ? "整理为学习笔记" : "移到随记"}</button>
      <button class="danger" data-op="remove">删除</button>
    </div>
  </article>`;
}
function renderNotes() {
  const folders=[...new Set(list.map(n=>n.folder).filter(Boolean))].sort();
  if(!folders.includes(folder)) folder="";
  const options=folders.map(f=>`<option value="${esc(f)}">${esc(f)}</option>`).join("");
  $("#folder-options").innerHTML=options;
  $("#folder-filter").innerHTML='<option value="">全部文件夹</option>'+options;
  $("#folder-filter").value=folder;
  $("#folder-filter").hidden=!folders.length;
  const visible = list.filter(n => (!folder||n.folder===folder) && (filter === "all" || n.type === filter)
    && [n.title,n.content,n.folder,...n.tags].join(" ").toLowerCase().includes(query));
  $("#notes-list").innerHTML = visible.length ? visible.map(noteItem).join("") :
    `<div class="empty">${query ? "没有找到匹配的笔记" : filter === "all" ? "还没有笔记。可以写下第一条随记，或从新闻和知识库收藏。" : "这个分类暂时没有笔记"}</div>`;
  $("#count").textContent = visible.length + " 条";
  if ($("#versions")) $("#versions").innerHTML = "";
  if (store === "cloud") $("#sync").textContent = "已同步 · 版本 " + revision;
}
function showPhoto(data) {
  attachment=data||"";
  $("#attachment").innerHTML=photo(attachment);
  $("#remove-photo").hidden=!attachment;
  $("#add-photo").textContent=attachment?"更换图片":"添加图片";
}
function preview(show) {
  $("#preview").textContent=show?"继续编辑":"预览";
  $("#body").hidden=show;
  $("#formatted").hidden=!show;
  $("#formatted").innerHTML=show?markdown($("#body").value)||"暂无正文":"";
}
function reset() {
  showPhoto();
  preview(false);
  editing = "";
  $("#editor").reset();
  $("#cancel").hidden = true;
  $("#submit").textContent = "保存笔记";
  $("#edit-title").textContent = "新建笔记";
}
function changed() {
  return !!($("#body") && ($("#body").value || $("#title").value || $("#tags").value || $("#folder").value || attachment));
}
async function action(op,id) {
  const n = list.find(x => x.id === id);
  if (!n) return;
  if (op === "edit") {
    if (changed() && !confirm("放弃当前草稿，打开这条笔记？")) return;
    editing = id;
    $("#folder").value = n.folder || "";
    showPhoto(n.image);
    preview(false);
    $("#title").value = n.title;
    $("#body").value = n.content;
    $("#kind").value = n.type;
    $("#tags").value = n.tags.join("，");
    $("#cancel").hidden = false;
    $("#submit").textContent = "保存修改";
    $("#edit-title").textContent = "编辑笔记";
    $("#body").focus();
    return;
  }
  if (editing === id) return toast("请先保存或取消当前编辑");
  if (op === "remove") {
    if (!confirm("确认删除这条笔记？")) return;
    await persist(list.filter(x => x !== n));
  } else if (op === "move") {
    await persist(list.map(x => x !== n ? x : {...n,type:x.type === "quick" ? "system" : "quick",updatedAt:new Date().toISOString()}));
  }
  renderNotes();
  toast(op === "remove" ? "已删除" : "已调整分类");
}

function download() {
  const a = document.createElement("a");
  const blob = new Blob([JSON.stringify({ notes:list }, null, 2)], {type:"application/json"});
  a.href = URL.createObjectURL(blob);
  a.download = "Bren-" + store + "-" + nowCN() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function merge(notes) {
  if (!Array.isArray(notes) || !notes.length) return toast("没有可导入的笔记");
  const fresh = [], seen = new Set(list.map(n => JSON.stringify([n.title,n.content,n.type,n.tags,n.folder||"",n.image||"",n.source||""])));
  for (const n of notes) {
    if (!n || typeof n.title !== "string" || typeof n.content !== "string" || !n.content.trim()
      || !Array.isArray(n.tags) || n.tags.some(t => typeof t !== "string")
      || !Number.isFinite(Date.parse(n.createdAt)) || !["quick","system"].includes(n.type)) throw Error("请使用 Bren 导出的 JSON 备份");
    const sig = JSON.stringify([n.title,n.content,n.type,n.tags,n.folder||"",n.image||"",n.source||""]);
    if (!seen.has(sig)) {
      if((n.image&&!validImage(n.image))||(n.source&&!validSource(n.source))||(n.folder&&(typeof n.folder!=="string"||n.folder.length>50)))throw Error("无效的笔记附件或来源");
      fresh.push({id:freshId(),image:n.image,source:n.source,folder:n.folder,type:n.type,title:n.title,content:n.content,tags:n.tags,createdAt:n.createdAt,updatedAt:n.updatedAt || n.createdAt});
      seen.add(sig);
    }
  }
  if (!fresh.length) return toast("这些笔记都已存在");
  if (!confirm("将 " + fresh.length + " 条笔记复制到" + (store === "cloud" ? "云端账号 " + account.email : "当前浏览器") + "？原有笔记会保留。")) return;
  await persist([...fresh,...list]);
  renderNotes();
  toast("已导入 " + fresh.length + " 条笔记");
}
async function guarded(task) {
  try { await task(); } catch (e) { toast(e.message || "操作失败，请重试"); }
}

export async function notesView() {
  const app = $("#app");
  app.innerHTML = heading("知识管理") + '<div class="surface empty">正在打开笔记…</div>';
  try { await allNotes(); }
  catch (e) {
    app.innerHTML = heading("知识管理") + `<div class="surface empty">${esc(e.message)}　<a href="/bren/notes/">重新打开</a>　<a href="/bren/notes/?space=local">查看本机</a></div>`;
    return;
  }
  const cloud = store === "cloud";
  app.innerHTML = heading("知识管理", `<div class="actions identity">${info()}</div>`) + `
  <div class="notes-grid">
    <aside class="surface editor">
      <form id="editor">
        <div class="bar"><h2 id="edit-title">新建笔记</h2><select id="kind" aria-label="笔记类型"><option value="quick">随记</option><option value="system">学习笔记</option></select></div>
        <input type="text" id="title" aria-label="标题" placeholder="标题（可选）" maxlength="300">
        <textarea id="body" aria-label="笔记正文" placeholder="记下此刻的想法…  支持 Markdown" maxlength="100000"></textarea>
        <div class="md" id="formatted" hidden></div>
        <div class="actions"><button type="button" id="preview">预览</button><button type="button" id="add-photo">添加图片</button>
          <input type="file" accept="image/jpeg,image/png,image/webp" id="photo" hidden><button id="remove-photo" type="button" hidden>移除图片</button></div>
        <div id="attachment"></div>
        <input id="folder" list="folder-options" aria-label="文件夹" placeholder="选择或新建文件夹" maxlength="50"><datalist id="folder-options"></datalist>
        <input type="text" id="tags" aria-label="标签" placeholder="标签，用逗号分隔" maxlength="500">
        <div class="actions editor-actions"><button class="primary" id="submit">保存笔记</button><button type="button" id="cancel" hidden>取消</button><span class="fine" id="sync">本机保存</span></div>
      </form>
      <details id="backup"><summary>备份与导入</summary>
        <div class="actions"><button id="export">导出 JSON</button><button id="import">导入文件</button>
        <input id="file" type="file" accept=".json,application/json" hidden>
        ${cloud ? '<button id="copy">复制本机笔记到云端</button><button id="history">历史版本</button>' : ""}</div>
        ${cloud ? '<p class="fine">仅同步此账号的笔记。图片会自动压缩。笔记与图片总量上限 1 MB，自动保留最近 10 个旧版本。本机旧笔记需手动复制。</p><div id="versions"></div>'
          : '<p class="fine">清理浏览器数据会移除本机笔记，请定期导出备份。</p>'}
      </details>
    </aside>
    <section class="surface paper notes-panel">
      <div class="bar">${tabs("filters",labels,filter)}<span class="fine" id="count"></span></div>
      <div class="note-filters"><input id="find-note" aria-label="搜索笔记" type="search" placeholder="搜索笔记或标签"><select id="folder-filter" aria-label="按文件夹筛选"></select></div>
      <div id="notes-list"></div>
    </section>
  </div>`;
  renderNotes();
  trackKeyboard($("#editor"));
  $("#preview").onclick=()=>preview(!$("#body").hidden);
  $("#add-photo").onclick=()=>$("#photo").click();
  $("#remove-photo").onclick=()=>showPhoto();
  $("#photo").onchange=e=>guarded(async()=>{
    const file=e.target.files[0];
    e.target.value="";
    if(!file)return;
    $("#editor").inert=true;
    try {showPhoto(await compressImage(file));}finally{$("#editor").inert=false;}
  });
  $("#folder-filter").onchange=e=>{folder=e.target.value;renderNotes();};
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({block:"start"});
  $("#editor").onsubmit = e => {
    e.preventDefault();
    const n = list.find(x => x.id === editing);
    const title = $("#title").value.trim(), content = $("#body").value.trim();
    if (!content) return toast("请输入笔记正文");
    const tags = [...new Set($("#tags").value.split(/[,，\s]+/).map(t => t.replace(/^#/,"")).filter(Boolean))];
    if (tags.length>40 || tags.some(t=>t.length>100)) return toast("标签过多或过长，请精简");
    const now = new Date().toISOString();
    const note = {source:n?.source,folder:$("#folder").value.trim(),image:attachment||undefined,id:n?.id || freshId(), type:$("#kind").value, title, content, tags, createdAt:n?.createdAt || now, updatedAt:now};
    guarded(async () => {
      const editor = $("#editor");
      editor.inert = true;
      try {
        await persist([note, ...list.filter(x => x.id !== note.id)]);
        reset();
        $("#find-note").value = folder = query = "";
        $("#filters [data-value=all]").click();
        toast(cloud ? "已保存到云端" : "已保存到本机");
      } finally { editor.inert = false; }
    });
  };
  $("#cancel").onclick = reset;
  $("#find-note").oninput = e => {query = e.target.value.trim().toLowerCase();renderNotes();};
  $("#filters").onclick = e => {
    if (!e.target.dataset.value) return;
    filter = e.target.dataset.value;
    for (const b of $("#filters").children) b.setAttribute("aria-pressed", b === e.target);
    renderNotes();
  };
  $("#notes-list").onclick = e => {
    if (e.target.dataset.op) guarded(() => action(e.target.dataset.op,e.target.parentNode.dataset.id));
  };
  $("#export").onclick = download;
  $("#import").onclick = () => $("#file").click();
  $("#file").onchange = e => guarded(async () => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 10000000) throw Error("备份文件过大");
    const data = JSON.parse(await f.text());
    await merge(data.notes || data);
  });
  addEventListener("beforeunload", event => {
    if (changed() || locked) {event.preventDefault();event.returnValue=true;}
  });
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden || syncing || locked) return;
    if (!changed() && lastRaw !== localStorage.getItem(key)) location.reload();
  });
}
