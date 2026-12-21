import {esc} from "./common.js";
import {coordinate} from "./world-layers.js";
import {countries} from "./countries.js";
import {borders} from "./country-shapes.js";

const catalog=new Map(countries.map(p=>[p.key,p]));
export const options=[...countries].sort((a,b)=>a.region.localeCompare(b.region,"zh-Hans"));
const biggest=[...countries].sort((a,b)=>(b.stats.land?.[0]||0)-(a.stats.land?.[0]||0));
const fillcode=p=>Array.from(p.key).reduce((n,c)=>n+c.charCodeAt(0),0)%6;
export function paintCountries(group,active){
  if(group.dataset.layer!=="countries"){
    group.innerHTML=`<g transform="scale(.1)" class="country-borders">${borders.map(([key,d])=>{
      const p=catalog.get(key);
      return `<path data-region="${key}" class="ink-${fillcode(p)}" d="${d}"><title>${esc(p.name)}</title></path>`;
    }).join("")}</g>`;
    group.dataset.layer="countries";
  }
  group.querySelector(".selected")?.classList.remove("selected");
  const path=group.querySelector('[data-region="'+active.key+'"]');
  path.classList.add("selected");
  path.parentNode.append(path);
}
export function renderCountry(controller,p,keep){
  controller.render(p,biggest,"countries",0,0,keep,group=>paintCountries(group,p));
}

const decimal=value=>Number(value.toFixed(2)).toLocaleString("zh-CN");
function number(value){
  for(const [base,unit] of [[1e12,"万亿"],[1e8,"亿"],[1e4,"万"]]){
    if(value>=base)return decimal(value/base)+unit;
  }
  return decimal(value);
}
const percent=value=>decimal(value)+"%";
const external=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name}</a>`;
const band=lat=>Math.abs(lat)<=23.44?"热带":(lat<0?"南":"北")+(Math.abs(lat)<66.56?"温带":"寒带");
function row(label,entry,format){
  if(!entry)return "";
  const [value,year,ne]=entry;
  return `<div><dt>${label}</dt><dd>${format(value)}<small>${year}${ne?" 估":""}</small></dd></div>`;
}
function section(label,tip,rows){
  return `<section class="country-section"><h3>${label}</h3>${tip?`<p>${esc(tip)}</p>`:""}${rows?`<dl>${rows}</dl>`:""}</section>`;
}
function ratio(numerator,denominator,label,unit){
  if(!numerator||!denominator||!denominator[0]||numerator[1]!==denominator[1])return "";
  const value=numerator[0]/denominator[0];
  return `${numerator[1]} 年，${label}约为 ${decimal(value)} ${unit}。`;
}
export function description(p){
  const s=p.stats;
  const area=row("陆地面积",s.land,n=>number(n)+" km²");
  const cover=s.forest?row("森林覆盖率",s.forest,percent):row("农业用地占比",s.agri,percent);
  const pop=row("人口",s.pop,n=>number(n)+"人");
  const urban=row("城镇人口占比",s.urban,percent);
  const gdp=row("GDP",s.gdp,n=>number(n)+"美元");
  const sector=s.services?row("服务业占比",s.services,percent):row("工业占比",s.industry,percent);
  const src=p.urls?.map((url,i)=>external(url,"参考 "+(i+1))).join(" ")||"";
  const landscape=s.forest&&s.land&&s.land[1]===s.forest[1]&&s.forest[0]>0
    ?`${s.forest[1]} 年，按覆盖率折算，森林面积约 ${number(s.forest[0]*s.land[0]/100)} 平方千米。`
    :`地图参考点位于${band(p.lat)}，距赤道约 ${decimal(Math.round(Math.abs(p.lat)*111.2))} 千米。`;
  const density=ratio(s.pop,s.land,"平均人口密度","人/平方千米");
  const average=ratio(s.gdp,s.pop,"按当年美元折算的人均 GDP","美元");
  return `<div class="world-coords"><span>${esc(p.region)} · ${band(p.lat)}参考点</span><span>${coordinate(p)}</span></div>
    ${section("自然",p.nature||landscape,area+cover)}
    ${section("人文",p.people||density||(!pop?"暂无常住人口统计。":""),pop+urban)}
    ${section("经济",p.economy||average||(!gdp?"暂无可比的经济统计。":""),gdp+sector)}
    <div class="country-ref">${s.pop?.[2]?"Natural Earth 人口估算":s.gdp?external("https://data.worldbank.org/indicator/NY.GDP.MKTP.CD","世界银行"):""} ${src}</div>`;
}
