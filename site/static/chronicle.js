import {esc,icon} from "./common.js";
import {mapController,worldGraphic} from "./world-map.js";
import {controls} from "./world.js";
import {eras,periods,polities,rings,settlements} from "./dynasties.js";

// A continuous slider has no year zero. Keep the public URL in historical years.
export const position=year=>year>0?year-1:year;
export const yearAt=value=>value>=0?value+1:value;
export const periodAt=year=>Number.isInteger(year)&&year!==0
  ?periods.findIndex(p=>p.start<=year&&p.end>=year):-1;
const format=year=>(year<0?"公元前"+(-year):year)+" 年";
const span=p=>p.start===p.end?format(p.start):format(p.start).slice(0,-2)+" – "+format(p.end);
const extent=era=>{
  if(era===0)return [111,34,9.4];
  if(era===1||era===10)return [111,32,7.1];
  if(era===13||era>=15)return [104,40,4.35];
  if(era===9)return [106,36,4.8];
  return [106,34,5.6];
};
const path=id=>polities[id].ids.map(i=>rings[i]).join("");
export const citiesAt=(era,year)=>settlements[era]
  .filter(c=>(c.appear==null||year>=c.appear)&&(c.vanish==null||year<c.vanish))
  .map(c=>({...c,name:c.aliases?.find(([until])=>year<until)?.[1]||c.name}));
const hue=name=>[...name].reduce((n,c)=>n*7%61+c.charCodeAt(0),0)%6;
function outlines(index,chosen,compare){
  const {ids}=periods[index];
  const previous=compare&&index>0?periods[index-1].ids:[];
  return `<g transform="scale(.1)" class="time-borders">${ids.map(i=>{
    const {role,name}=polities[i];
    return `<path data-region="${i}" class="${role} ink-${hue(name)}${i===chosen?" selected":""}" d="${path(i)}"><title>${esc(name)}</title></path>`;
  }).join("")}${previous.length?`<path class="past-outline" d="${previous.map(path).join("")}"/>`:""}</g>`;
}
const external=(url,label)=>`<a class="link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const stage=worldGraphic.replace("世界地图，可选择学习地点","历史地图，可选择政权");
const back=`<button data-time="prev" aria-label="上一时期" title="上一时期">${icon("chevron")}</button>`;
const forward=`<button data-time="next" aria-label="下一时期" title="下一时期">${icon("chevron")}</button>`;
const timeline=`<div class="time-strip">
  <div class="time-progress">
    <output id="period-year" for="period-range"></output>
    <div>${back}<button data-time="play">播放</button>${forward}</div>
    <button data-time="compare" aria-pressed="false">对照上期</button>
  </div>
  <input id="period-range" type="range" aria-label="历史年份" step="1" min="${position(periods[0].start)}" max="${position(periods.at(-1).end)}">
  <div class="time-ticks">${[0,2,4,9,11,14,16].map(i=>`<button data-era="${i}">${i===16?"民国":eras[i].name}</button>`).join("")}</div>
</div>`;

export function startAtlas(root,{topic,views,flat,base,project,jump,scenePath,atlasUrl}){
  const get=selector=>root.querySelector(selector);
  const params=new URLSearchParams(location.search);
  let year=Number(params.get("year"));
  if(periodAt(year)<0)year=flat[topic][1].year||742;
  let index=periodAt(year),selected,compare=params.get("compare")==="1",timer=null,scene=-1,showCities=false;
  const topics=eras.map((_,i)=>views[0][1].find(v=>periods[periodAt(v[1].year)].era===i));
  const sceneOptions=views.slice(1).map(([title,items])=>`<optgroup label="${title}">${items.map(v=>
    `<option value="s${flat.indexOf(v)}">${v[0]}</option>`).join("")}</optgroup>`).join("");
  root.innerHTML=`<dialog open class="surface world-panel time-panel" aria-label="江山时序互动地图">
    <div class="world-header">
      <h2>江山时序</h2>
      <select id="atlas-scene" aria-label="选择朝代、人物或城市">
        <optgroup label="朝代疆域">${eras.map((e,i)=>`<option value="e${i}">${e.name}</option>`).join("")}</optgroup>${sceneOptions}
      </select>${controls("expand","放大地图","放大地图")}${controls("close","关闭大图","关闭")}
    </div>
    <div class="world-content">
      <div class="world-left">
        <div class="time-local">
          <div class="world-stage">${stage}
            <p class="world-fail" hidden>地形底图暂时无法显示</p>
            <div class="time-tools"><button data-time="cities" aria-pressed="false">城邑</button>${controls("home","复位地图")}${controls("out","缩小地图")}<output class="zoom-number"></output>${controls("in","放大一级")}</div>
          </div>${timeline}
        </div>
        <div id="map-seat" hidden></div>
      </div>
      <aside class="world-study">
        <select id="polity" aria-label="选择图中政权"></select>
        <div id="atlas-guide" aria-live="polite"></div>
      </aside>
    </div>
    <details class="world-source"><summary>读图方法与数据来源</summary>
      <p>拖动时间轴看政权变化，点选色块或从菜单中选择政权。左右键可逐年调整滑块，播放和两侧按钮按时期切换。开启对照后，虚线标出上一时期的轮廓。可双击、双指缩放或按住 Ctrl 或 ⌘ 滚动，放大后可拖动。</p>
      <p>公元前 403 年至 1948 年分为 ${periods.length} 期。同一时期共用一幅图，分期依照江山时序，部分时期包含政权交替。仅为学习示意，未绘出全部邻国或府县。人物与城市视图由原站提供。</p>
      <p>政权轮廓、城邑与分期说明来自 ${external(project,"江山时序")} © 2026 DeanChensj，基于 ${external("https://github.com/aourednik/historical-basemaps","Historical Basemaps")}。Bren 于 2026 年 12 月 21 日简化轮廓、转换投影并整理分期文字。<a href="/bren/static/dynasties.js" download>下载数据及 GPL-3.0 许可</a>。</p>
      <p>地形底图来自 ${external("https://www.naturalearthdata.com/","Natural Earth")} 与 ${external("https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO5/TOPO/ETOPO5.txt","NOAA ETOPO5")}，地貌为现代示意。</p>
    </details>
  </dialog>`;
  const dialog=get("dialog"),picker=get("#atlas-scene"),polity=get("#polity"),guide=get("#atlas-guide");
  const local=get(".time-local"),seat=get("#map-seat"),slider=get("#period-range"),play=get('[data-time="play"]');
  const comparison=get('[data-time="compare"]');
  const controller=mapController(dialog,key=>choose(Number(key)),true);
  function updateUrl(){
    const url=scene>=0?scenePath(scene):"/bren/library/?subject=history&year="+year+(compare&&index?"&compare=1":"")+"#atlas";
    history.replaceState(null,"",url);
  }
  function links(v,url){
    return `<div class="time-links">${v?`<a href="${jump(v[3])}"><small>课程</small>${v[4]}</a>
      ${v[5]?`<a href="${jump(v[5])}"><small>故事</small>${v[6]}</a>`:""}`:""}
      ${external(url,"在江山时序查看详图")}</div>`;
  }
  function paint(keep){
    const period=periods[index];
    const options=period.ids.map(i=>({...polities[i],key:String(i),view:extent(period.era)}));
    const p=options.find(p=>p.key===String(selected));
    const cityList=get(".time-cities");
    if(showCities){
      p.cities=citiesAt(period.era,year);
      cityList.textContent=p.cities.map(c=>c.name===c.modern?c.name:c.name+"（今"+c.modern+"）").join("、");
    }
    cityList.hidden=!showCities;
    controller.render(p,options,"history",0,0,keep,group=>{
      group.innerHTML=outlines(index,selected,compare);
    });
  }
  function choose(id){
    if(!periods[index].ids.includes(id))return;
    stop();
    selected=id;
    polity.value=String(id);
    paint(true);
    if(document.activeElement===polity)controller.action("locate");
  }
  function stop(){
    clearInterval(timer);timer=null;
    play.textContent="播放";
    play.setAttribute("aria-label","播放历史变迁");
  }
  function render(next,force=false,keepView=false){
    const before=index,old=periods[before];
    year=next;index=periodAt(year);
    const period=periods[index],era=period.era;
    get("#period-year").textContent=format(year);
    slider.value=String(position(year));
    const name=eras[era].name;
    slider.setAttribute("aria-valuetext",format(year)+" · "+name);
    if(!force&&index===before){
      get(".time-links a:last-child").href=base+"?year="+year;
      if(showCities)paint(true);
      return;
    }
    if(index!==before||!period.ids.includes(selected))selected=period.ids.find(i=>polities[i].role==="main")??period.ids[0];
    picker.value="e"+era;
    polity.innerHTML=period.ids.map(i=>`<option value="${i}">${esc(polities[i].name)}</option>`).join("");
    polity.value=String(selected);
    get('[data-time="prev"]').disabled=index===0;
    get('[data-time="next"]').disabled=index===periods.length-1;
    comparison.disabled=!index;
    comparison.setAttribute("aria-pressed",Boolean(compare&&index));
    for(const b of get(".time-ticks").children)b.setAttribute("aria-current",Number(b.dataset.era)===era);
    const v=topics[era];
    guide.innerHTML=`<h3>${name} <small>${span(period)}</small></h3>
      <p>${esc(period.title)}</p>
      <div class="time-key"><span><i></i>所选政权</span>${compare&&index?`<span><i></i>${span(periods[index-1])}</span>`:""}</div>
      <p class="time-cities" hidden></p>
      ${v?`<p class="world-tip"><strong>读图</strong>${v[2]}</p>`:""}
      ${links(v,base+"?year="+year)}`;
    paint(keepView||(!force&&old.era===era));
  }
  function openYear(next){
    stop();scene=-1;seat.hidden=true;seat.replaceChildren();
    local.hidden=polity.hidden=false;
    render(next,true);
  }
  function openScene(id){
    stop();scene=id;
    picker.value="s"+id;
    local.hidden=polity.hidden=true;seat.hidden=false;
    const v=flat[id];
    seat.innerHTML=`<iframe class="atlas-frame" title="江山时序 · ${v[0]}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src="${esc(atlasUrl(id))}"></iframe>`;
    guide.innerHTML=`<h3>${v[0]}</h3><p>${v[2]}</p>${links(v,atlasUrl(id,false))}
      <div class="time-extra"><button data-time="reload">重新载入</button><button data-time="back">返回时间轴</button></div>`;
  }
  function jumpEra(era){openYear(topics[era]?.[1].year??eras[era].focus)}
  function step(by){
    const p=periods[index+by];
    if(p){render(p.start);updateUrl()}
    if(index===periods.length-1)stop();
  }
  function toggle(){
    if(timer){stop();return}
    if(index===periods.length-1){openYear(periods[0].start);updateUrl()}
    play.textContent="暂停";play.setAttribute("aria-label","暂停播放");
    timer=setInterval(()=>step(1),2600);
  }
  slider.oninput=()=>{stop();render(yearAt(slider.valueAsNumber))};
  slider.onchange=updateUrl;
  picker.onchange=()=>{
    const value=picker.value,id=Number(value.slice(1));
    if(value.startsWith("e"))jumpEra(id);else openScene(id);
    updateUrl();
  };
  polity.onchange=()=>choose(Number(polity.value));
  dialog.onclick=e=>{
    const button=e.target.closest("button");
    if(!button)return;
    const {map,time,era}=button.dataset;
    if(map==="expand"){
      dialog.close();dialog.showModal();get('[data-map="close"]').focus({preventScroll:true});
    }else if(map==="close")dialog.close();
    else if(map)controller.action(map);
    else if(era!=null){jumpEra(Number(era));updateUrl()}
    else if(time==="play")toggle();
    else if(time==="prev"||time==="next"){stop();step(time==="prev"?-1:1)}
    else if(time==="cities"){
      showCities=!showCities;button.setAttribute("aria-pressed",showCities);paint(true);
    }
    else if(time==="compare"){compare=!compare;render(year,true,true);updateUrl()}
    else if(time==="reload")openScene(scene);
    else if(time==="back"){openYear(year);updateUrl()}
  };
  dialog.onclose=()=>{
    if(!dialog.open&&dialog.isConnected){stop();dialog.show();get('[data-map="expand"]').focus({preventScroll:true})}
  };
  const hidden=()=>{if(document.hidden)stop()};
  document.addEventListener("visibilitychange",hidden);
  if(topic>=views[0][1].length)openScene(topic);else openYear(year);
  return ()=>{stop();controller.dispose();document.removeEventListener("visibilitychange",hidden)};
}
