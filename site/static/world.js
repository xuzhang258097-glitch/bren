import {$,esc,icon} from "./common.js";
import {placesFor,sites,worldLink,solarTerms} from "./world-data.js";
import {byLayer,coordinate,layers,seasons,lightText} from "./world-layers.js";
import {mapController,worldGraphic} from "./world-map.js";
import {lessons} from "./study.js";

export function geographyLinks(id){
  const list=placesFor(id);
  if(!list.length)return "";
  return `<div class="world-backlinks"><span>在世界地图上看</span>${list.map(p=>`<a class="map-link link" href="${esc(worldLink(p))}">${p.name} ${icon("arrow")}</a>`).join("")}</div>`;
}
const glyph={
  in:"M5 12h14M12 5v14",out:"M5 12h14",
  home:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18Z",
  locate:"M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  expand:"M4 9V4h5M15 4h5v5m0 6v5h-5M9 20H4v-5",close:"m6 6 12 12M6 18 18 6"
};
export const controls=(name,label,word="")=>`<button type="button" data-map="${name}" title="${label}" aria-label="${label}">
  <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${glyph[name]}"/></svg>${word}</button>`;
const view=`<dialog open class="surface world-panel" aria-label="世界地理互动地图">
  <div class="world-header">
    <div class="layers" role="group" aria-label="地图图层">${Object.entries({countries:"国家",...layers}).map(([key,name])=>`<button data-layer="${key}">${name}</button>`).join("")}</div>
    ${controls("expand","放大地图","放大地图")}${controls("close","关闭大图","关闭")}
  </div>
  <div class="world-content">
    <div class="world-left">
      <div class="world-stage">${worldGraphic}<p class="world-fail" hidden>底图加载失败，请刷新。下方仍可选地点读讲解。</p></div>
      <div class="world-controls">
        <div>${controls("home","显示全球","全球")}${controls("locate","定位所选地点","定位")}</div>
        <div>${controls("out","缩小地图")}<output class="zoom-number" aria-label="地图缩放比例">1×</output>${controls("in","放大一级")}</div>
      </div>
      <div class="world-legend"></div>
    </div>
    <aside class="world-study">
      <div class="world-chooser"><button type="button" data-map="prev" aria-label="上一个地点">${icon("chevron")}</button>
        <select aria-label="选择学习地点" id="world-site"></select>
        <button type="button" data-map="next" aria-label="下一个地点">${icon("chevron")}</button>
      </div>
      <div id="world-reading" aria-live="polite"></div>
    </aside>
  </div>
  <details class="world-source"><summary>地图操作与数据来源</summary>
    <p>在国家图层点选区域，其他图层点选圆点。也可以使用地点菜单，或在全站搜索中输入国家名称。相邻地点会在放大后分开显示。可双击缩放、双指缩放、按住 Ctrl 或 ⌘ 滚动，放大后可拖动。聚焦地图后可用加减键、方向键和 Home 键。</p>
    <p>国家与地区的轮廓、参考点及标有“估”的人口数据来自 <a href="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/" target="_blank" rel="noopener noreferrer">Natural Earth 1∶5000 万</a>。轮廓经过简化，仅作地理学习示意。温度带按标注点的纬度判断。</p>
    <p>统计来自 <a href="https://databank.worldbank.org/source/world-development-indicators" target="_blank" rel="noopener noreferrer">世界银行世界发展指标</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> 整理。取 2022 至 2024 年各项最近可用值并四舍五入，缺项留空。GDP 按当年美元计，行业占比按增加值占 GDP 比重计算。</p>
    <p>等距圆柱投影，高纬地区面积有拉伸。位置为区域学习参考点。地形和水深为概略设色，适合观察大范围地貌。数据来自
    <a href="https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/" target="_blank" rel="noopener noreferrer">Natural Earth</a> 和
    <a href="https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO5/TOPO/ETOPO5/ETOPO5.txt" target="_blank" rel="noopener noreferrer">NOAA ETOPO5</a>。</p>
    <p>洋流箭头概括部分表层洋流，流线与宽度不代表实际边界或流速。可参阅
    <a href="https://education.nationalgeographic.org/resource/mapmaker-ocean-currents/" target="_blank" rel="noopener noreferrer">国家地理洋流图</a>。昼夜演示以本初子午线地方时正午为准，按太阳中心计算，忽略大气折射和地形遮挡。可参阅
    <a href="https://science.nasa.gov/earth/facts/" target="_blank" rel="noopener noreferrer">NASA 地球资料</a>。</p>
  </details></dialog>`;

export const countryLink=key=>"/bren/library/?subject=geography&layer=countries&country="+key+"#world";
export function mountWorld(){
  const container=$("#world");
  container.innerHTML=view;
  const panel=container.querySelector(".world-panel"),selector=$("#world-site"),legend=container.querySelector(".world-legend");
  const params=new URLSearchParams(location.search);
  let place=sites.find(p=>p.key===params.get("place"))||sites[0];
  const requested=params.get("layer");
  let mode=Object.hasOwn(layers,requested)?requested:params.has("place")?place.layer:"countries";
  let country,guide;
  let season=solarTerms.indexOf(params.get("season"));
  if(season<0)season=0;
  let options=[];
  const controller=mapController(panel,(key,keyboard)=>{
    const item=options.find(p=>p.key===key);
    if(!item)return;
    choose(item,true);url();
    if(keyboard)panel.querySelector('[data-pin="'+place.key+'"]').focus({preventScroll:true});
  });
  function url(){
    if(mode==="countries"&&!country)return;
    history.replaceState(null,"",mode==="countries"?countryLink(country.key):worldLink(place,mode,solarTerms[season]));
  }
  function choose(p,keep=false){
    if(!p)return;
    selector.value=p.key;
    if(mode==="countries"){
      country=p;
      $("#world-reading").innerHTML=guide.description(p);
      guide.renderCountry(controller,p,keep);
      return;
    }
    place=p;
    const course=lessons.find(l=>l.id===p.course);
    $("#world-reading").innerHTML=`<div class="world-coords"><span>${p.region} · ${coordinate(p)}</span><span>${options.indexOf(p)+1} / ${options.length}</span></div>
      ${mode==="sun"?`<div class="day-hours">${seasons[season][0]}　${lightText(p.lat,season)}</div>`:""}
      <h3>${p.question}</h3><p>${p.body}</p>
      <p class="world-tip"><strong>读图</strong>${p.tip}</p>
      ${p.layer!==mode?`<button class="switch-view" data-layer="${p.layer}">查看${layers[p.layer]}图 ${icon("arrow")}</button>`:""}
      <div class="world-actions"><button type="button" data-zoom="${p.course}">看图解</button>
      <a href="/bren/library/?lesson=${p.course}&amp;from=${p.key}${mode!==p.layer?"&amp;layer="+mode:""}${mode==="sun"?"&amp;season="+solarTerms[season]:""}">${course.title} ${icon("arrow")}</a></div>`;
    controller.render(p,options,mode,season,seasons[season][1],keep);
  }
  function updateLayer(){
    if(mode==="countries"&&!guide){
      selector.disabled=true;
      $("#world-reading").textContent="正在载入国家地图…";
      import("./country-guide.js").then(module=>{
        guide=module;
        if(panel.isConnected&&mode==="countries"){updateLayer();if(location.hash==="#world")url()}
      }).catch(()=>{
        if(!panel.isConnected||mode!=="countries")return;
        mode="terrain";updateLayer();
        legend.textContent="国家地图暂时无法载入，可切换图层重试。";
      });
      return;
    }
    const national=mode==="countries";
    selector.disabled=false;
    selector.setAttribute("aria-label",national?"选择国家或地区":"选择学习地点");
    options=national?guide.options:byLayer(mode);
    if(national&&!country)country=options.find(p=>p.key===params.get("country"))||options.find(p=>p.key==="CHN");
    for(const b of panel.querySelectorAll("[data-layer]"))b.setAttribute("aria-pressed",b.dataset.layer===mode);
    selector.innerHTML=[...new Set(options.map(p=>p.region))].map(region=>
      `<optgroup label="${region}">${options.filter(p=>p.region===region).map(p=>`<option value="${p.key}">${esc(p.name)}</option>`).join("")}</optgroup>`).join("");
    legend.innerHTML=national?`<span>点选国家或地区，查看自然、人文与经济</span><span>共 ${options.length} 个区域</span>`:mode==="terrain"?
      `<span class="terrain-key">低地<i></i>高山</span><span>点选地图或切换地点</span>`:
      mode==="currents"?`<span class="current-key"><i></i>暖流<i></i>寒流</span><span>表层洋流示意</span>`:
      `<div class="world-seasons" role="group" aria-label="节气">${seasons.map(([name],i)=>`<button type="button" data-season="${i}" aria-pressed="${i===season}">${name}</button>`).join("")}</div>
      <span>深色为夜 · 黄点为太阳直射点 · 0° 经线正午</span>`;
    choose(national?country:options.includes(place)?place:options[0]);
  }
  selector.onchange=()=>{choose(options.find(p=>p.key===selector.value));url()};
  const expand=panel.querySelector('[data-map="expand"]');
  panel.onclick=e=>{
    const btn=e.target.closest("button");
    if(!btn)return;
    if(btn.hasAttribute("data-layer")){
      const next=btn.dataset.layer;
      if(mode===next)return;
      mode=next;
      controller.action("home");updateLayer();url();return;
    }
    if(btn.hasAttribute("data-season")){
      season=Number(btn.dataset.season);
      for(const s of legend.querySelectorAll("button"))s.setAttribute("aria-pressed",s===btn);
      choose(place,true);url();return;
    }
    const op=btn.dataset.map;
    if(op==="prev"||op==="next"){
      choose(options[(options.indexOf(mode==="countries"?country:place)+(op==="next"?1:-1)+options.length)%options.length]);
      url();return;
    }
    if(op==="expand"){
      panel.close();panel.showModal();
      if(matchMedia("(max-width:700px)").matches)controller.action("locate");
      panel.querySelector('[data-map="close"]').focus({preventScroll:true});return;
    }
    if(op==="close"){panel.close();return}
    if(op)controller.action(op);
  };
  panel.onclose=()=>{
    if(!panel.open&&panel.isConnected){panel.show();expand.focus({preventScroll:true})}
  };
  updateLayer();
  if(location.hash==="#world")container.scrollIntoView({block:"start"});
  return controller.dispose;
}
