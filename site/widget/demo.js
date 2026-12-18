import { progress } from "./calendar.js"

const $ = selector => document.querySelector(selector)
const tick = $("#tick")
const reset = $("#reset")
const now = Date.now()
const today = progress([], now).today
const demo = [today - 3, today - 2, today - 1]

function render(checked) {
  // A session-only example. Never read or change the website's learning or note data.
  const state = progress(checked ? [...demo, today] : demo, now)
  $(".widget").classList.toggle("done", checked)
  $("#days").textContent = `连续 ${state.streak} 天`
  tick.setAttribute("aria-disabled", String(checked))
  tick.setAttribute("aria-label", checked ? "预览已打卡" : "预览今日打卡")
  tick.querySelector("span").textContent = checked ? "已打卡" : "今日打卡"
  $("#week").replaceChildren(...state.slots.map(({label, current, done}) => {
    const item = document.createElement("li")
    item.classList.toggle("current", current)
    item.classList.toggle("checked", done)
    item.setAttribute("aria-label", `周${label}${current ? "，今天" : ""}，${done ? "已打卡" : "未打卡"}`)
    item.textContent = label
    item.append(document.createElement("i"))
    return item
  }))
  $("#status").textContent = checked ? "击掌成功！仅作预览" : "互动预览，不计入正式打卡"
  reset.hidden = !checked
}

tick.addEventListener("click", () => {
  if (tick.getAttribute("aria-disabled") !== "true") render(true)
})
reset.addEventListener("click", () => {
  render(false)
  tick.focus({preventScroll:true})
})
render(false)
