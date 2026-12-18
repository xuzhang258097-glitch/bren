export const $ = selector => document.querySelector(selector);
export const esc = text => String(text ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
export const nowCN = (t = Date.now()) => new Date(t + 8 * 3600000).toISOString().slice(0, 10);
export const fmt = (t, time = false) => new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", month: "long", day: "numeric", ...(time ? {hour:"2-digit",minute:"2-digit",hour12:false} : {})
}).format(new Date(t));
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}
let timer;
export function toast(text) {
  const el = $(".toast");
  el.textContent = text;
  el.classList.add("shown");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("shown"), 3400);
}
export const mark = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { toast("浏览器未能保存，请检查存储空间和权限"); return false; }
};
export const params = new URLSearchParams(location.search);

const paths = {
  auto: '<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.7"/><path d="m16 16 5 5"/>',
  moon: '<path d="M20 15.5A9 9 0 0 1 8.5 4 8.6 8.6 0 1 0 20 15.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  save: '<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4z"/>'
};
export const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
export const heading = (title, extra = "") => `<div class="heading"><h1>${title}</h1>${extra}</div>`;
export const tabs = (id, pairs, active) => `<div class="tabs" id="${id}">${Object.entries(pairs).map(([v, label]) =>
  `<button type="button" data-value="${v}" aria-pressed="${v === active}">${label}</button>`).join("")}</div>`;
