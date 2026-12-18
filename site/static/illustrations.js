import { $, esc } from "./common.js";
import { frame,box,path,area,dot,line,arrow,text,seq } from "./plot.js";
import { mathArt } from "./math-art.js";
import { languageArt } from "./language-art.js";
import { examArt } from "./exam-art.js";
import { geoArt } from "./geo-art.js";

const art={math:mathArt,english:languageArt,exam:examArt,geography:geoArt};
const captions=[
  "田地、房屋和储粮设施在同一处出现，有助于我们理解早期农业聚落。",
  "城邑是地方治理的重要节点。读史时再追问，谁有权任命城里的官员？",
  "观察商队与沿途聚落的距离。货物可以在绿洲转手，再交给下一批商人。",
  "考场上的座位只能告诉我们谁在应试。研究录取机会时还要查应试和录取名册。",
  "桥下的航道把产粮区和城市连在一起，河道的深度决定了船能装多少粮。",
  "远洋商船抵港后，外来货物和本地产品在这里集散。还可以用沉船实物追溯货源。",
  "把谷物、秤和白银放在一起想一想。粮价下跌时，同样一笔银税要卖掉多少粮食？",
  "一副版可以反复印刷。印数增加后，每本书分摊的排版成本随之下降。",
  "河流可以提供水力和运输条件。蒸汽动力推广后，厂址与煤炭供应的关系更加密切。",
  "从书卷、天球仪等器物入手，再对照课程表，就能观察外语以外的新学科如何进入课堂。",
  "铁路跨越河谷，缩短了运输时间。要衡量它对市场的影响，还要比较运价与商品价格。",
  "会议场景表现了多国代表共同议事的形式。理解其制度设计，还需要查阅正式文件。"
];
const courseOrder=[7,1,8,9,2,10,3,11,4,5,12,6];
// Indices are stable story IDs, independent of the rotating daily selection.
const slots=[
  [null,12,7,null,25,24,null,53,56,37,35,69],
  [0,1,2,3,4,5,6,8,9,10,11,13],
  [14,15,16,17,18,19,20,21,22,23,26,27],
  [28,29,30,31,32,33,34,36,38,39,40,41],
  [42,43,44,45,46,47,48,49,50,51,52,54],
  [55,57,58,59,60,61,62,63,64,65,66,67]
];
const storyCells=new Map();
slots.forEach((row,p)=>row.forEach((i,n)=>{if(i!==null)storyCells.set("s"+i,[p,n]);}));
function painting(plate,index,title,defer) {
  const x=index%3*512+9, y=Math.floor(index/3)*256+5;
  return `<svg class="diagram painting" viewBox="${x} ${y} 494 247" role="img" aria-label="${esc(title)}，AI 情景插画" overflow="hidden">
    <image ${defer?"data-src":"href"}="/bren/assets/bren-history-v1-${plate}.jpg" x="0" y="0" width="1536" height="1024"/>
    </svg>`;
}
function relocation() {
  return area("M0 0H165L247 77L351 182L560 224V280H0Z","#c79966")+
    area("M0 208L260 183H560V280H0Z","#75aabc")+
    seq(3,i=>path("M10 "+(222+i*17)+"q66 -6 132 0t132 0t132 0t140 0","#cde4e6",2))+
    line(163,92,555,92,"#467a97",2,.8,"7 6")+text(461,69,"水位上升后",19,"#1f587a")+
    [[50,25],[351,117]].map(([x,y],i)=>box(x,y,126,61,"#9c6137",3,i?.6:1)+
      seq(4,n=>box(x+12+n*28,y+7,18,54,"#f6d4a3",2))+
      box(x-7,y-7,140,13,"#805334",2)).join("")+
    arrow(346,141,186,44,"#78472a",4)+text(255,38,"分块迁建",20,"#673a1d")+
    text(107,120,"新址",21,"#493222")+text(414,249,"原址",21,"#17374e");
}
export function illustration(item,level="card",defer=false) {
  const id="fig-"+level+"-"+item.id;
  if(item.id==="s68") {
    const caption="神庙分块拆卸，转移至更高的地点再重组。图中高度和距离为示意。";
    return {caption, image:frame(id,"history",relocation(),caption)};
  }
  if(item.era) {
    const [plate,n]=storyCells.get(item.id);
    return {caption:"AI 情景插画，仅用于辅助阅读。",image:painting(plate,n,item.title,defer)};
  }
  const number=Number(item.id.split("-")[1]);
  if(item.subject==="history") {
    const ix=courseOrder.indexOf(number);
    return {caption:captions[ix],image:painting(0,ix,item.title,defer)};
  }
  const [caption,svg]=art[item.subject](number);
  return {caption,image:frame(id,item.subject,svg,esc(caption))};
}
export const thumb=l=>`<div class="thumb" aria-hidden="true">${illustration(l,"card",true).image}</div>`;
export function watchPictures(container){
  const images=container.querySelectorAll("svg.painting image[data-src]");
  if(!images.length)return;
  const load=image=>image.setAttribute("href",image.dataset.src);
  if(!("IntersectionObserver" in window)){images.forEach(load);return;}
  const observer=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries)if(isIntersecting){
      load(target.querySelector("image"));
      observer.unobserve(target);
    }
  },{rootMargin:"320px 0px"});
  images.forEach(image=>observer.observe(image.parentElement));
  return ()=>observer.disconnect();
}
const enlargeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>';
export function figure(item,defer=false) {
  const {caption,image}=illustration(item,"page",defer);
  const paint=image.includes("painting");
  return `<figure class="teaching-art"><button type="button" class="illustration" data-zoom="${item.id}" aria-label="放大${esc(item.title)}的${paint?"插画":"图解"}">
    ${image}<span>${enlargeIcon}</span></button>
    <figcaption>${item.era&&paint?"AI 情景插画":(paint?"AI 情景插画 · ":"")+esc(caption)}</figcaption></figure>`;
}
export function openArt(item) {
  const dialog=document.createElement("dialog");
  const {caption,image}=illustration(item,"large");
  dialog.className="surface viewer";
  dialog.setAttribute("aria-label",item.title);
  dialog.innerHTML=`<div class="bar"><h2>${esc(item.title)}</h2><div><button id="scale" type="button" aria-pressed="false">放大</button><button type="button" id="dismiss" autofocus>关闭</button></div></div>
    <div class="art-scroll" tabindex="0" aria-label="图解，可放大后滚动查看">${image}</div>
    <p>${image.includes("painting")&&!item.era?"AI 情景插画 · ":""}${esc(caption)}</p>`;
  document.body.append(dialog);
  const scroll=dialog.querySelector(".art-scroll");
  const scale=dialog.querySelector("#scale");
  function changeScale(){
    const big=scroll.classList.toggle("large");
    scale.textContent=big?"适应屏幕":"放大";
    scale.setAttribute("aria-pressed",big);
    scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)/2;
    scroll.scrollTop=(scroll.scrollHeight-scroll.clientHeight)/2;
  }
  scale.onclick=changeScale;
  scroll.onclick=changeScale;
  dialog.querySelector("#dismiss").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  dialog.onclick=e=>{if(e.target===dialog) {
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }};
  dialog.showModal();
}
