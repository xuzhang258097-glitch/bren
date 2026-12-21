import {sites} from "./world-data.js";
export const layers={terrain:"地形",currents:"洋流",sun:"昼夜"};
export const seasons=[["六月至日",23.44],["二分日",0],["十二月至日",-23.44]];
export const byLayer=mode=>mode==="terrain"?sites:sites.filter(p=>p.layer===mode);
export const projected=(lon,lat)=>[(lon+180)/360,(90-lat)/180];
const rad=Math.PI/180;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

// Equirectangular projection. Use the same transform for the base, teaching overlays and pins.
export function limitCamera(x,y,k,ratio=1,max=8){
  k=clamp(k,1,max);
  const edge=.5/k,vertical=Math.min(.5,ratio*edge);
  return {x:clamp(x,edge,1-edge),y:clamp(y,vertical,1-vertical),k};
}
export function zoomAround(camera,scale,u,v,ratio=1,max=8){
  const k=clamp(scale,1,max),diff=1/camera.k-1/k;
  return limitCamera(camera.x+(u-.5)*diff,camera.y+(v-.5)*diff*ratio,k,ratio,max);
}
export function daylight(lat,declination){
  const cosine=-Math.tan(lat*rad)*Math.tan(declination*rad);
  return Math.round(1440*Math.acos(clamp(cosine,-1,1))/Math.PI);
}
export function lightText(lat,season) {
  const time=daylight(lat,seasons[season][1]);
  if(time===0)return "极夜 · 0 小时";
  if(time===1440)return "极昼 · 24 小时";
  return "白昼约 "+Math.floor(time/60)+" 小时"+(time%60?" "+time%60+" 分":"");
}
// Solar noon on the Greenwich meridian. Solve sin(solar altitude) = 0 along each meridian.
export function nightPath(declination) {
  if(!declination)return "M0 0H250V500H0ZM750 0H1000V500H750Z";
  const edge=declination>0?500:0;
  let d="M0 "+edge;
  for(let lon=-180;lon<=180;lon++){
    const lat=Math.atan(-Math.cos(lon*rad)/Math.tan(declination*rad))/rad;
    d+="L"+((lon+180)*1000/360).toFixed(2)+" "+((90-lat)*500/180).toFixed(2);
  }
  return d+"L1000 "+edge+"Z";
}
const x=lon=>(lon+180)*1000/360,y=lat=>(90-lat)*500/180;
const at=(lon,lat)=>x(lon).toFixed(2)+" "+y(lat).toFixed(2);
export const coordinate=({lat,lon})=>Math.abs(lat)+"°"+(lat>0?"N":lat<0?"S":"")+"　"+Math.abs(lon)+"°"+(lon>0?"E":lon<0?"W":"");
export const climateLines=[66.56,23.44,0,-23.44,-66.56];
export function graticule() {
  let d="";
  for(let lon=-150;lon<180;lon+=30)d+="M"+x(lon)+" 0v500";
  for(let lat=-60;lat<90;lat+=30)d+="M0 "+y(lat)+"h1000";
  return `<path d="${d}" class="world-grid" vector-effect="non-scaling-stroke"/>
    <path d="${climateLines.map(lat=>"M0 "+y(lat)+"h1000").join("")}" class="world-tropics" vector-effect="non-scaling-stroke"/>`;
}
// Schematic surface currents, cubic control points in geographic coordinates.
export const flowKeys=["gulf","atlantic","canary","benguela","brazil","peru","california","kuroshio","oyashio","eac","wac","agulhas"];
export const currents=[
  ["墨西哥湾暖流",true,[-79,26],[-76,34],[-71,38],[-46,42],[-53,33]],
  ["北大西洋暖流",true,[-44,43],[-25,48],[-14,55],[-3,65],[-35,57]],
  ["加那利寒流",false,[-12,36],[-15,30],[-18,24],[-23,14],[-34,24]],
  ["本格拉寒流",false,[14,-35],[10,-30],[9,-22],[10,-9],[0,-27]],
  ["巴西暖流",true,[-34,-10],[-33,-19],[-42,-28],[-47,-36],[-29,-24]],
  ["秘鲁寒流",false,[-80,-42],[-74,-25],[-80,-11],[-88,-4],[-101,-26]],
  ["加利福尼亚寒流",false,[-129,48],[-131,39],[-127,28],[-116,22],[-145,36]],
  ["黑潮",true,[124,19],[124,29],[140,35],[155,36],[151,26]],
  ["千岛寒流",false,[164,56],[159,47],[149,45],[145,38],[168,44]],
  ["东澳大利亚暖流",true,[150,-12],[155,-20],[158,-29],[155,-38],[164,-22]],
  ["西澳大利亚寒流",false,[105,-36],[101,-31],[101,-23],[105,-16],[87,-25]],
  ["厄加勒斯暖流",true,[41,-17],[38,-26],[34,-34],[24,-38],[55,-29]]
];
export function overlay(layer,season) {
  if(layer==="sun"){
    const tilt=seasons[season][1],cy=y(tilt);
    return `<path d="${nightPath(tilt)}" fill="#0d254d" opacity=".58"/>
      <path d="M500 0v500" stroke="white" stroke-dasharray="4 4" opacity=".7" vector-effect="non-scaling-stroke"/>
      <circle cx="500" cy="${cy}" r="23" fill="#ffe59b" opacity=".4"/>
      <circle cx="500" cy="${cy}" r="11" fill="#ffd163" stroke="#fffcde" stroke-width="3"/>`;
  }
  if(layer!=="currents")return "";
  return `<defs>${["warm","cold"].map(c=>`<marker id="ocean-${c}" orient="auto" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5"><path d="M0 .5L5 2.5L0 4.5L1 2.5Z" class="flow-${c}"/></marker>`).join("")}</defs>`+
    currents.map(([name,warm,...p],index)=>{
      const curve="M"+at(...p[0])+" C"+p.slice(1,4).map(pair=>at(...pair)).join(" ");
      const c=warm?"warm":"cold";
      return `<g fill="none" stroke-linecap="round" data-current="${flowKeys[index]}"><title>${name}</title>
        <path d="${curve}" stroke="transparent" stroke-width="16" vector-effect="non-scaling-stroke"/>
        <path d="${curve}" stroke="#ffffff9e" stroke-width="7"/>
        <path d="${curve}" class="water-${c}" stroke-width="4" marker-end="url(#ocean-${c})"/></g>`;
    }).join("");
}
export const labels=[
  ["北美洲",-108,53],["南美洲",-58,-16],["欧洲",27,54],["亚洲",87,56],
  ["非洲",17,10],["大洋洲",134,-24],["南极洲",-14,-81],["北冰洋",74,80],
  ["太平洋",-143,-6],["大西洋",-32,5],["印度洋",72,-15],
  ["北太平洋",163,12],["南大洋",80,-59]
];
export const details=[
  ["落基山脉",-115,49],["格陵兰岛",-42,74],["五大湖",-86,45],["加勒比海",-75,16],
  ["安第斯山脉",-69,-27],["巴西高原",-48,-13],["亚马孙河",-58,-2],["亚马孙平原",-67,-6],
  ["地中海",18,35],["撒哈拉沙漠",8,23],["刚果盆地",22,-2],["尼罗河",32,19],
  ["里海",51,41],["乌拉尔山脉",59,60],["西西伯利亚平原",73,62],["贝加尔湖",108,53],
  ["青藏高原",88,33],["塔克拉玛干沙漠",82,38],["长江",112,30],["黄河",111,36],
  ["阿拉伯海",63,13],["孟加拉湾",89,14],["南海",114,13],["鄂霍次克海",148,54],
  ["马达加斯加岛",46,-19],["大分水岭",148,-26],["塔斯曼海",163,-41],["新几内亚岛",142,-5],
  ["白令海",-174,57],["南极半岛",-63,-68],["巴塔哥尼亚",-69,-48]
];
