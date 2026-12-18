import {navy,muted,blue,teal,gold,violet,white,seq,group,path,area,line,box,dot,text,tag,point,arrow,clock,compareBars} from "./plot.js";

function twoTimes(h,m,h2,m2,word) {
  return clock(137,143,h,m,69,muted)+clock(423,143,h2,m2,69,violet)+
    text(137,37,"原计划",21,muted)+text(423,37,"最后确定",21,violet)+
    text(137,242,h+":"+String(m).padStart(2,"0"),24,muted)+text(423,242,h2+":"+String(m2).padStart(2,"0"),24,violet)+
    arrow(218,151,342,151,violet)+text(280,116,word,23,violet);
}
function phrase(y,left,right,color) {
  return box(36,y-29,488,58,white,13,.83)+box(36,y-29,182,58,color,13)+
    text(127,y,left,22,white)+text(371,y,right,22,navy);
}
function timeline() {
  return seq(9,i=>line(66+i*52,145,66+i*52,157,muted,2,.6))+arrow(43,140,523,140,navy)+
    line(111,140,468,140,violet,10)+point(111,140,violet)+point(468,140,violet)+
    text(111,184,"2020",22)+text(468,184,"now",22)+text(110,75,"I moved here.",22,muted)+
    line(111,98,111,125,muted,2,.7,"4 5")+tag(345,78,"I have lived here",216,violet,22)+
    text(283,230,"since then",25,violet);
}
function river() {
  return dot(379,88,47,"#f4cb96")+
    area("M0 141 Q100 54 202 119 T364 115 T560 125 V220 H0Z","#b7b9d5")+
    area("M0 158 Q105 115 233 156 L311 153 Q400 134 560 154 V280 H0Z","#c5d8ec")+
    area("M0 146L315 164 Q61 181 228 217 L413 280 H0Z","#6a8595")+
    area("M560 142L315 164 Q97 182 304 215 L539 280H560Z","#8b96ae")+
    seq(5,i=>path(`M${310+i*19} ${175+i*14}h${21+i*6}`,white,2,"none",.8))+
    seq(5,i=>area(`M${27+i*37} 157 l16 -72 16 75Z`,"#416271",.86))+
    box(151,24,373,94,white,16,.92)+text(337,54,"I prefer early mornings.",24,violet)+text(337,89,"The streets are quiet.",22,navy)+
    text(137,245,"a walk by the river",21,white);
}
const pictures={
  1:()=>["把 contributes to 当作一个整体。to 后面可以放名词短语，也可以放动词的 -ing 形式。",
    text(280,42,"Daily reading",28,navy)+tag(280,103,"contributes to",209,violet,24)+
    path("M280 124V156H142V179M280 156H418V179",violet,3)+
    tag(142,200,"learning new words",243,blue,21)+tag(418,200,"vocabulary growth",240,teal,21)+text(142,246,"动词 -ing 形式",20,muted)+text(418,246,"名词短语",20,muted)],
  2:()=>["but 把原计划和最终决定分开。时间向后推了一小时，地点仍是咖啡馆。",twoTimes(6,0,7,0,"but")],
  3:()=>["沿同一行读出主干。下方从句只修饰 evidence，谓语要跟单数主语一致。",
    text(110,47,"主语",20,violet)+text(299,47,"谓语",20,teal)+text(450,47,"宾语",20,muted)+
    tag(111,95,"The evidence",176,violet,22)+tag(299,95,"supports",121,teal,21)+text(450,95,"the theory.",23)+
    path("M111 117V145Q111 157 123 157H280V180",violet,2.5,"none",.85,"5 5")+
    box(65,178,430,53,white,12,.87)+text(280,205,"that the researchers collected",23,violet)+text(280,251,"定语从句",18,muted)],
  4:()=>["把说法与原文逐项核对。周日开放与原文相反，周六是否开放则没有依据。",
    text(280,48,"The library is closed on Sundays.",24)+phrase(133,"False","周日开放",gold)+phrase(211,"Not Given","周六开放",violet)],
  5:()=>["相减得到 10 个百分点。若要描述相对增幅，还要把差额除以原来的 20%。",compareBars("起点","终点",20,30,30,"+10 percentage points","%",violet)],
  6:()=>["先说喜欢清晨，再给出街道安静的理由。最后用一次沿河散步把理由讲具体。",river()],
  7:()=>["圆点表示搬来的那一刻，紫色线段表示居住状态延续到了现在。",timeline()],
  8:()=>["沿紫色连线把 them 代换成 the keys，再读一遍。两处都指同一串钥匙。",
    text(280,52,"Amy picked up the keys",28)+text(280,100,"and put them in a drawer.",28)+
    path("M340 72h91M213 120h74M430 72Q505 164 382 176H264Q249 176 249 154V122",violet,3)+
    area("M242 136l7 -14 7 14Z",violet)+tag(280,225,"them = the keys",233,violet,24)],
  9:()=>["承受动作的 bridge 移到句首。过去时由 was 表示，build 改为过去分词 built。",
    text(280,59,"They built the bridge in 1990.",26)+path("M226 83h119",violet,4)+
    path("M275 83Q275 132 116 148",violet,3)+arrow(117,148,117,172,violet)+
    tag(117,194,"The bridge",154,violet,22)+tag(270,194,"was built",128,teal,22)+text(420,194,"in 1990.",23)+
    text(117,244,"承受动作",18,violet)+text(270,244,"被动语态",18,teal)],
  10:()=>["比较两条句子的开头。Although 后接主谓完整的从句，Despite 后面是名词短语。",
    phrase(67,"Although","it rained,",violet)+phrase(144,"Despite","the rain,",blue)+path("M280 173v19",muted,3)+text(280,224,"we left on time.",28)],
  11:()=>["Actually 后出现新的时间。分针从 12 转到 6，最终约定是六点半。",twoTimes(6,0,6,30,"Actually")],
  12:()=>["图中只观察了一个班。结论应限定在这个样本中，也不能直接推断因果。",box(49,27,462,222,white,25,.58)+text(280,60,"All students",24,muted)+
    seq(24,i=>dot(106+i%8*50,106+Math.floor(i/8)*41,10,"#a6aec6"))+box(83,86,195,80,violet,16,.98)+
    seq(8,i=>dot(106+i%4*50,106+Math.floor(i/4)*41,10,white))+text(280,222,"in this class",23,violet,650)]
};
export const languageArt=id=>pictures[id]();
