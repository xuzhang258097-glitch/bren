{
  let mode="auto";
  try {
    const saved=localStorage.getItem("bren-theme");
    if (saved==="dark"||saved==="light") mode=saved;
  } catch {}
  document.documentElement.dataset.mode=mode;
  document.documentElement.dataset.theme=mode==="auto" ? (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light") : mode;
}
