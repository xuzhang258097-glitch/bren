// Keep one anonymous public edition. Never use an old issue to answer an
// archive query, and never replace a readable edition with an empty poll.
const latest="/bren/data/latest.json";
async function snapshot(data) {
  try {
    const cache=await caches.open("bren-public-news-v1");
    if(data)await cache.put(latest,Response.json(data));
    else return await (await cache.match(latest))?.json();
  } catch { /* Offline storage is optional. */ }
}
export async function edition(path="") {
  const saved=path?null:await snapshot();
  let response;
  try {
    // A cold server can spend up to 18.2s assembling the first issue.
    const timeout=path?6000:saved?.items?.length?3500:25000;
    const date=new URLSearchParams(path).get("date");
    const file=path==="/archive"?"archive":/^\d{4}-\d{2}-\d{2}$/.test(date||"")?date:"latest";
    response=await fetch("/bren/data/"+file+".json",{cache:"no-cache",credentials:"omit",signal:AbortSignal.timeout?.(timeout)});
    if(!response.ok)throw Error();
    const data=await response.json();
    if(!Array.isArray(data.items))throw Error();
    if(!path && data.date && data.items.length && !data.updating)await snapshot(data);
    return data;
  } catch {
    if(saved?.items?.length)return {...saved,offline:true};
    throw Error(response?.status===404?"这一期尚未收录或已过期。":"暂时无法读取新闻，请检查网络。");
  }
}
