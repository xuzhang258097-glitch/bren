import { $, esc } from "./common.js";

// Official public embed interface. No boundary files, private study data or search terms are sent.
const base="https://deanchen.me/jiangshan-map/";
const project="https://github.com/DeanChensj/jiangshan-map";
export const views=[
  ["朝代疆域",[
    ["战国 · 诸侯并立",{year:-403},"先找黄河，再比较秦、魏、赵的方位。把时间移到秦统一之后，观察原来的诸侯国发生了什么变化。","history-1","从封国到郡县","s5","一根木头与法令的信用"],
    ["秦 · 统一之后",{year:-221},"对照战国时的政权分布，找出咸阳所在的位置。为什么从这里联系东方各地需要发达的道路？","history-1","从封国到郡县","s4","竹简里的一位小吏"],
    ["西汉 · 河西走廊",{year:-100},"从长安向西寻找河西走廊。试着沿绿洲找一条通往西域的路线。","history-8","丝路上的多段贸易","s11","一封走在沙漠里的信"],
    ["东汉 · 洛阳",{year:105},"定位洛阳，再看它与长安之间的地形。沿着交通线路，纸张和书籍可能怎样流通？","history-8","丝路上的多段贸易","s8","纸张如何走进书房"],
    ["三国 · 魏蜀吴",{year:240},"找到成都、建业和洛阳。沿长江顺流观察三个地区之间的山地与河谷。","history-1","从封国到郡县"],
    ["北魏 · 迁都洛阳",{year:495},"比较平城和洛阳的纬度、地形及周边交通，思考迁都带来的变化。","history-8","丝路上的多段贸易","s12","从平城到洛阳"],
    ["隋 · 南北水运",{year:610},"寻找洛阳、江都和余杭。哪些河流可以通过人工河道连在一起？","history-2","运河怎样连接南北","s14","石桥上的四个小拱"],
    ["唐 · 长安与四方",{year:742},"从长安向西找河西走廊，向东找洛阳。比较商队、驿马和运粮船可能走的路线。","history-9","科举与人才选拔","s18","长安城里的异乡声音"],
    ["北宋 · 汴京水路",{year:1104},"沿汴京周围的水道观察城市与江淮的联系，想想人口密集的都城如何获得粮食。","history-2","运河怎样连接南北","s23","一幅长卷里的交通"],
    ["南宋 · 沿海港口",{year:1200},"找临安与东南沿海的港口。观察货物如何从内陆经河流到达海边。","history-10","海上贸易与港口","s24","海港里的市舶司"],
    ["元 · 运粮北上",{year:1293},"找到大都，再向南定位江南地区。比较内河与沿海两种运输方向。","history-2","运河怎样连接南北","s25","让运粮船少绕一段路"],
    ["明 · 海上交通",{year:1415},"比较南京、长江口与福建沿海的位置。远航船队需要在哪些地方补给？","history-10","海上贸易与港口","s28","郑和船队怎样等风"],
    ["清 · 通商与新学",{year:1881},"在地图上找京师和东南沿海的通商城市。把新式教育与人才流动联系起来。","history-5","从洋务事业到新式教育","s38","严复与一本译著"],
    ["近代 · 铁路交通",{year:1912},"找北京和张家口，对照山地与平原的位置，思考线路设计要克服什么困难。","history-12","铁路怎样改变市场联系","s35","铁路怎样爬过陡坡"]
  ]],
  ["人物行迹",[
    ["张骞 · 出使西域",{person:"zhangqian"},"沿行迹观察张骞从中原前往西域的路程。留意绿洲之间的距离和途中可以补给的地方。","history-8","丝路上的多段贸易","s7","张骞带回的见闻"],
    ["玄奘 · 西行求法",{person:"xuanzang"},"跟着玄奘的行迹观察山地、绿洲与城镇。试着找出往返路线的不同。","history-8","丝路上的多段贸易","s15","玄奘归来的行囊"],
    ["杜甫 · 迁徙与诗",{person:"dufu"},"比较诗人不同时期的落脚地。把沿途山川与诗里写到的漂泊联系起来。","history-9","科举与人才选拔","s20","一首诗怎样记录迁徙"],
    ["苏轼 · 辗转南北",{person:"sushi"},"依次找到黄州、惠州和儋州。在地图上比较这些地方与北宋都城的距离。","history-2","运河怎样连接南北","s26","一部按年份翻阅的史书"]
  ]],
  ["城市沿革",[
    ["长安 · 唐代",{year:742,place:"长安"},"沿城邑的地名记录追溯古今。长安周边有哪些山脉、河流和对外通道？","history-9","科举与人才选拔","s18","长安城里的异乡声音"],
    ["洛阳 · 东汉",{year:100,place:"洛阳"},"把洛阳放到黄河流域中观察，再对照北魏时期的都城选择。","history-1","从封国到郡县","s10","班昭接过家中的史稿"],
    ["开封 · 北宋",{year:1104,place:"开封"},"观察都城与运河的关系，再回到画卷里寻找码头、桥梁和船只。","history-2","运河怎样连接南北","s23","一幅长卷里的交通"],
    ["杭州 · 南宋",{year:1200,place:"杭州"},"沿时间轴比较杭州在不同时期的地名与行政地位。","history-10","海上贸易与港口","s24","海港里的市舶司"],
    ["南京 · 明代",{year:1415,place:"南京"},"观察南京与长江、海岸之间的联系，思考造船与出海需要的条件。","history-10","海上贸易与港口","s28","郑和船队怎样等风"]
  ]]
];
const flat=views.flatMap(([,v])=>v);
const defaultTopic=7;
const related={
  "history-1":1,"history-2":6,"history-3":11,"history-5":12,"history-8":14,
  "history-9":7,"history-10":9,"history-12":13,
  s0:0,s3:0,s4:1,s5:0,s7:14,s8:3,s9:2,s10:19,s11:2,s12:5,s13:5,s14:6,
  s15:15,s16:7,s17:7,s18:18,s19:7,s20:16,s21:8,s22:8,s23:20,s24:9,s25:10,
  s26:8,s27:10,s28:11,s29:11,s30:11,s31:12,s32:11,s33:12,s34:11,s35:13,
  s36:12,s37:12,s38:12,s39:13
};
const jump=id=>id.indexOf("history-")===0?"/bren/library/?lesson="+id:"/bren/library/?story="+id;
const scenePath=index=>"/bren/library/?subject=history&atlas="+index+"#atlas";
export const atlasPath=id=>scenePath(related[id]??defaultTopic);
export const atlasSearch=()=>views.flatMap(([group,topics])=>topics.map(topic=>{
  const [title,query,tip]=topic;
  const year=query.year<0?"公元前"+(-query.year)+"年":query.year?query.year+"年":"";
  return ["江山时序",title,["历史地图",group,year,tip].join(" "),scenePath(flat.indexOf(topic))];
}));
export const atlasShortcut=id=>Object.hasOwn(related,id)?
  `<a class="map-link link" href="${atlasPath(id)}">江山时序 · ${flat[related[id]][0]}</a>`:"";
export function atlasUrl(index,embed=true) {
  const query=new URLSearchParams(flat[index][1]);
  if(embed)query.set("embed","1");
  return base+"?"+query;
}
export function mountAtlas(index) {
  const panel=$("#atlas");
  if(!panel)return;
  let active=/^\d+$/.test(index)&&flat[Number(index)] ? Number(index):defaultTopic;
  const sources=`<div class="atlas-credits"><span>轻点地图开始操作，拖动底部时间轴切换年份。历史疆域仅供示意。</span>
    <div><button type="button" id="reload-map">重新加载地图</button><a href="${project}" target="_blank" rel="noopener noreferrer">江山时序 · 开源项目</a></div></div>`;
  panel.innerHTML=`<div class="atlas-head"><h2>江山时序</h2>
    <div class="atlas-settings"><select id="atlas-scene" aria-label="选择朝代、人物或城市">${views.map(([name,opts])=>`<optgroup label="${name}">${opts.map(o=>`<option value="${flat.indexOf(o)}">${o[0]}</option>`).join("")}</optgroup>`).join("")}</select>
    <button type="button" id="expand-map">放大地图</button></div></div>
    <div class="atlas-stage"><dialog open class="surface atlas-modal" aria-label="江山时序地图">
      <div class="bar"><strong></strong><button type="button" id="close-map" autofocus>关闭</button></div>
      <div id="map-seat"></div><span id="map-loading" role="status" hidden>正在载入江山时序…</span></dialog>
    <aside id="atlas-guide" aria-live="polite"></aside></div>${sources}`;
  const selector=$("#atlas-scene"), modal=$(".atlas-modal");
  function loadMap() {
    const frame=document.createElement("iframe");
    const loading=$("#map-loading");
    loading.hidden=false;
    frame.className="atlas-frame";
    frame.loading="lazy";
    frame.title="江山时序 · "+flat[active][0];
    frame.referrerPolicy="no-referrer";
    frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    frame.onload=()=>{if(frame.isConnected)loading.hidden=true};
    frame.src=atlasUrl(active);
    $("#map-seat").replaceChildren(frame);
  }
  function render() {
    const [title,query,tip,course,cTitle,story,sTitle]=flat[active];
    selector.value=String(active);
    const time=query.year?(query.year<0?"公元前"+Math.abs(query.year):query.year)+" 年":"人物行迹";
    loadMap();
    $("#atlas-guide").innerHTML=`<span class="fine">${time} · 读图提示</span><p>${tip}</p>
      <a href="${jump(course)}"><small>课程</small>${cTitle}</a>
      ${story?`<a href="${jump(story)}"><small>故事</small>${sTitle}</a>`:""}
      <a class="link origin-atlas" href="${esc(atlasUrl(active,false))}" target="_blank" rel="noreferrer noopener">在原站打开完整地图</a>`;
    modal.querySelector("strong").textContent=title;
  }
  selector.onchange=()=>{
    active=Number(selector.value);
    history.replaceState(null,"",scenePath(active));
    render();
  };
  $("#reload-map").onclick=loadMap;
  $("#expand-map").onclick=()=>{
    // Keep the same browsing context, including a manually selected year or map zoom.
    modal.close();
    modal.showModal();
  };
  $("#close-map").onclick=()=>modal.close();
  modal.onclose=()=>{if(!modal.open && modal.isConnected)modal.show()};
  render();
  if(location.hash==="#atlas")panel.scrollIntoView({block:"start"});
}
