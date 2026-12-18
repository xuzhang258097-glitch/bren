import {navy,muted,blue,teal,gold,violet,white,seq,group,path,area,line,box,dot,text,tag,point,arrow} from "./plot.js";

function graph() {
  // x=0..6, y=0..12. The highlighted branch stops at the endpoint x=2.
  const x=v=>80+v*65, y=v=>231-v*17, f=v=>y((v-3)**2+2);
  const arc=(from,to)=>`M${x(from)} ${f(from)} Q${x((from+to)/2)} ${f(from)-17*(from-3)*(to-from)} ${x(to)} ${f(to)}`;
  return box(x(0),30,130,201,teal,0,.095)+arrow(52,231,520,231,muted,2)+arrow(80,244,80,18,muted,2)+
    seq(7,i=>text(x(i),253,i,19,muted))+path(arc(0,6),blue,4)+path(arc(0,2),teal,7)+
    seq(2,i=>line(x(i+2),f(i+2),x(i+2),231,navy,2,.5,"4 5")+point(x(i+2),f(i+2),i?blue:teal))+
    line(80,f(2),x(2),f(2),teal,2,.55,"5 5")+text(60,f(2),3,18,teal)+text(526,246,"x",20)+text(58,24,"y",20)+
    tag(254,124,"(2, 3)",96,teal)+line(236,146,214,171,teal,2)+text(326,211,"(3, 2)",20,blue)+text(280,54,"y = (x − 3)² + 2",26);
}
function vectors() {
  const A=[215,191],B=[355,121],C=[145,51];
  return path("M145 51L215 191L355 121Z",blue,1,blue,.085)+line(...B,...C,muted,2,.5,"6 7")+
   arrow(...A,...B,blue,5)+arrow(...A,...C,teal,5)+point(...A,navy)+path("M205 171l20 -10 10 20",navy,2.5)+
   text(214,224,"A (1, 1)")+text(411,117,"B (3, 2)",23,blue)+text(99,36,"C (0, 3)",23,teal)+
   text(405,202,"2 × (−1) + 1 × 2",21)+text(405,238,"= 0",26,teal);
}
function cycle() {
  const coords=[[180,61],[265,140],[180,218],[95,140]];
  return dot(180,140,81,"none",.48,blue,3)+seq(4,i=>{
    const [x,y]=coords[i];
    return dot(x,y,29,i===1?teal:white,1,i===1?teal:blue,2)+text(x,y,[7,9,3,1][i],27,i===1?white:navy);
  })+seq(4,i=>group(arrow(224,70,244,90,blue,3),`rotate(${i*90} 180 140)`))+
    text(180,140,"× 7",23,blue)+text(406,81,"2026 = 4 × 506 + 2",21)+text(405,136,"第 2 个余数",21,muted)+tag(405,194,"个位是 9",145,teal,23);
}
function sine() {
  const wave=(start)=>"M"+Array.from({length:91},(_,i)=>[start+i*2.5,142+69*Math.sin(i*2*Math.PI/90)].map(x=>x.toFixed(1)).join(" ")).join(" L");
  return arrow(34,142,534,142,muted,2)+arrow(55,227,55,25,muted,2)+seq(3,i=>line(55+225*i,56,55+225*i,227,blue,1.6,.5,"4 5"))+
    path(wave(55),blue,5)+path(wave(280),teal,5)+arrow(166,49,56,49,blue)+arrow(166,49,279,49,blue)+
    text(167,24,"一个周期",20,blue)+text(396,28,"y = 2 sin(3x + π)",22)+
    seq(3,i=>point(55+i*225,142)+text(55+225*i,246,["0","2π/3","4π/3"][i],20));
}
function venn() {
  return dot(210,133,101,"#85b8ed",.78,blue,2.5)+dot(350,133,101,"#80d5c6",.75,teal,2.5)+
    area("M280 60.2A101 101 0 0 1 280 205.8A101 101 0 0 1 280 60.2",navy,.87)+
    text(179,103,"只游泳",21)+text(382,103,"只骑车",21)+text(180,148,7,38)+text(380,148,11,38)+text(280,132,5,35,white)+
    text(280,254,"7 + 5 + 11 = 23",23,navy,650);
}
function balls(x,count,chosen) {
  const pos=Array.from({length:count},(_,i)=>x+(i-(count-1)/2)*35);
  return box(x-101,76,202,117,white,23,.5)+pos.map((X,i)=>
    dot(X,141,15,navy,.09)+dot(X,137,15,i<count-2?white:"#d37769",1,i<count-2?"#91a9be":"#b76852")+
    dot(X-5,132,4,white,.55)).join("")+text(x,223,chosen,27,blue,650);
}

const pictures={
  1:()=>["浅绿色区间只到 x=2。顶点落在区间外，所以要读的是右端点的高度 3。",graph()],
  2:()=>["把每一项都减去固定点 1，观察下排，相邻两项的比始终是 3。",seq(3,i=>{
    const x=145+i*153;
    return dot(x,69,34,white,.85)+text(x,69,[2,4,10][i],28)+arrow(x,110,x,162,muted,2)+text(x+25,132,"−1",19,muted)+
      dot(x,205,35,blue)+text(x,205,[1,3,9][i],28,white)+(i<2?arrow(x+45,205,x+108,205,teal)+text(x+76,184,"×3",20,teal):"");
  })+text(67,69,"aₙ",26)+text(62,205,"aₙ−1",23)],
  3:()=>["两条向量都从 A 出发。蓝色向量向右 2、向上 1，绿色向量向左 1、向上 2。",vectors()],
  4:()=>["原点处的切线水平，曲线却一直上升。只有斜率为零，不能断定这里有极值。",arrow(60,142,515,142,muted,2)+arrow(276,254,276,16,muted,2)+
    path("M88 245 C213.333 39 338.667 245 464 39",blue,5)+line(180,142,373,142,teal,4)+point(276,142,teal)+
    text(132,66,"y = x³",29)+text(398,206,"f′(0) = 0",24,teal)+text(145,240,"递增",20,blue)+text(412,90,"递增",20,blue)],
  5:()=>["从 7 开始，每次乘 7 后只保留个位。每四步回到起点，余 2 对应第二格。",cycle()],
  6:()=>["每组两数之和都是 11。图中选了 6 个蓝色数字，第 2 组的两个数都被选中。",seq(5,i=>{
    const x=80+i*100;
    return box(x-40,36,80,166,i===1?teal:white,19,i===1?.95:.56)+[i+1,10-i].map((n,j)=>{
      const on=[1,2,8,4,6,9].includes(n);
      return dot(x,81+76*j,28,on?blue:white)+text(x,81+76*j,n,26,on?white:muted);
    }).join("");
  })+text(280,238,"2 + 9 = 11",27,teal,650)],
  7:()=>["两个圆重叠的 5 人同时会游泳和骑车。数总人数时，重叠部分只数一次。",venn()],
  8:()=>["沿横轴从 0 到 2π/3，曲线回到了相同的高度和运动方向。绿色段是下一轮。",sine()],
  9:()=>["从圆心向直线作垂线，垂足刚好在圆上。此时圆与直线只有一个公共点。",dot(182,151,98,"#95c2ed",.9,blue,3)+line(51,53,510,53,teal,4)+line(182,53,182,151,navy,3)+
    path("M182 69h16v-16",navy,2)+point(182,53,teal)+point(182,151,blue)+text(216,176,"(1, 2)",20)+text(216,107,"r = 3",20)+text(445,31,"y = 5",21,teal)+text(411,128,"距离 = 半径",23)+tag(410,189,"相切",109,teal)],
  10:()=>["第一次取走一个白球后，白球剩 2 个，总数剩 4 个。第二次的分母也要改变。",text(137,48,"第一次",21)+text(423,48,"取走一个白球后",21)+balls(137,5,"3 / 5")+arrow(247,134,313,134,teal)+balls(423,4,"2 / 4")],
  11:()=>["三个矩形的周长都为 20。两条边越接近，面积越大，直到长宽相等。",[[8,2],[6,4],[5,5]].map(([w,h],i)=>{
    const x=[109,302,460][i],color=i===2?teal:blue;
    return box(x-10*w,188-20*h,w*20,h*20,color,4,.88)+text(x,164-20*h,w,21,color)+text(x-10*w-15,188-10*h,h,20,color)+
      text(x,188-h*10,w*h,25,white,650)+text(x,225,`${w} × ${h}`,21);
  }).join("")+line(18,189,537,189,navy,2,.35)],
  12:()=>["两枚银色硬币同时翻面，正面总数从 0 变成 2，再变成 4。无论翻哪两枚，奇偶性都不变。",seq(3,i=>seq(5,j=>{
    const x=174+j*65,y=58+i*82;
    return dot(x,y+4,26,navy,.15)+dot(x,y,26,j<2*i?"#f4d393":"#f2f7fc",1,j<2*i?gold:"#9eb3c3",2)+text(x,y,j<2*i?"正":"反",20,j<2*i?gold:muted);
  })+text(84,58+i*82,"正面 "+i*2,20)+text(503,58+i*82,"偶",21,teal))]
};
export const mathArt=id=>pictures[id]();
