// The install choice lives in the home appearance popover, never on the dock.
export function addInstallChoice(menu,close) {
  if(navigator.standalone || matchMedia("(display-mode: standalone)").matches)return;
  const button=document.createElement("button");
  button.type="button";
  button.textContent="添加到主屏幕";
  menu.append(button);
  let prompt;
  addEventListener("beforeinstallprompt",event=>{event.preventDefault();prompt=event;});
  addEventListener("appinstalled",()=>{button.remove();prompt=null;});
  button.onclick=async()=>{
    close();
    if(prompt) {
      const offer=prompt;
      prompt=null;
      try { await offer.prompt(); return; } catch { /* Manual steps are still available. */ }
    }
    const dialog=document.createElement("dialog");
    dialog.id="install";
    dialog.className="surface";
    dialog.setAttribute("aria-labelledby","install-title");
    dialog.innerHTML=`<img src="/bren/assets/bren-icon-180-v1.png" width="60" height="60" alt="">
      <h2 id="install-title">将 Bren 添加到主屏幕</h2>
      <h3>iPhone · Safari</h3><p>轻点“分享”，选择“添加到主屏幕”。如果看到“作为 Web App 打开”，请将它打开，再轻点“添加”。</p>
      <h3>Android · Chrome</h3><p>打开右上角的菜单，选择“安装并创建快捷方式”或“添加到主屏幕”，按提示确认。</p>
      <form method="dialog"><button class="primary" autofocus>完成</button></form>`;
    dialog.onclose=()=>{dialog.remove();document.querySelector("#theme").focus({preventScroll:true});};
    document.body.append(dialog);
    dialog.showModal();
  };
}

export function offlineSupport() {
  if(!isSecureContext || !("serviceWorker" in navigator))return;
  const start=async()=>{
    try {
      await navigator.serviceWorker.register("/bren/sw.js");
      const registration=await navigator.serviceWorker.ready;
      const path=[...document.querySelectorAll('link[as="image"][media]')]
        .find(link=>matchMedia(link.media).matches)?.getAttribute("href");
      if(path)registration.active?.postMessage({type:"cover",path});
    } catch { /* Private browsing or an embedded viewer can disable workers. */ }
  };
  if(document.readyState==="complete")start();
  else addEventListener("load",start,{once:true});
}

// DOM rectangles and offsetTop use layout viewport coordinates. A panned
// viewport can already show a field, so only move by the remaining distance.
export function fieldShift(rect,top,height,actions) {
  const start=top+10, end=top+height-actions-16;
  if(rect.top<start || rect.height>end-start)return Math.round(rect.top-start);
  return Math.max(0,Math.ceil(rect.bottom-end));
}

export function trackKeyboard(editor) {
  const view=window.visualViewport;
  if(!view)return;
  const root=document.documentElement;
  const bar=editor.querySelector(".editor-actions");
  let frame=0,reveal=false,restingHeight=root.clientHeight;
  function update() {
    frame=0;
    const field=document.activeElement;
    const focused=editor.contains(field) && field.matches("input:not([type=file]),textarea");
    const height=root.clientHeight;
    if(!focused)restingHeight=height;
    // Some Android browsers shrink both viewports, others only the visual one.
    const typing=focused && Math.abs(view.scale-1)<.03 && Math.max(height,restingHeight)-view.height>80;
    editor.classList.toggle("typing",typing);
    if(typing) {
      const bottom=Math.max(0,height-view.height-view.offsetTop);
      root.style.setProperty("--keyboard",Math.ceil(bottom)+"px");
      const safeTop=parseFloat(getComputedStyle(root).getPropertyValue("--safe-top"))||0;
      const usable=view.height-safeTop;
      editor.style.setProperty("--available",Math.floor(usable-bar.offsetHeight-34)+"px");
      if(reveal) {
        const shift=fieldShift(field.getBoundingClientRect(),view.offsetTop+safeTop,usable,bar.offsetHeight);
        if(shift)window.scrollBy({top:shift,behavior:"instant"});
      }
    } else {
      root.style.removeProperty("--keyboard");
      editor.style.removeProperty("--available");
    }
    reveal=false;
  }
  function schedule(move) {
    reveal ||= move;
    if(!frame)frame=requestAnimationFrame(update);
  }
  editor.addEventListener("focusin",()=>schedule(true));
  editor.addEventListener("focusout",()=>schedule(false));
  // Keep the bar still between pointer-down and click while the keyboard is up.
  bar.addEventListener("mousedown",e=>{
    if(editor.classList.contains("typing") && e.target.closest("button"))e.preventDefault();
  });
  view.addEventListener("resize",()=>schedule(true));
  // Follow keyboard panning, without undoing intentional user scrolling.
  view.addEventListener("scroll",()=>schedule(false));
}
