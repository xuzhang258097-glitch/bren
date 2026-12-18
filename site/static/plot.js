// Geometry shared by the lesson illustrations. Every drawing uses a 560 × 280 canvas.
export const navy="#1d384d", muted="#455e73", blue="#206aa2", teal="#117368", gold="#a95627", violet="#624d96", white="#ffffff";
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
export const group=(body,transform="",opacity=1)=>`<g transform="${transform}" opacity="${opacity}">${body}</g>`;
export const path=(d,color=blue,width=3,fill="none",opacity=1,dash="")=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" stroke-dasharray="${dash||"none"}"/>`;
export const area=(d,fill,opacity=1)=>path(d,"none",0,fill,opacity);
export const line=(x,y,X,Y,color=blue,width=3,opacity=1,dash="")=>path(`M${x} ${y}L${X} ${Y}`,color,width,"none",opacity,dash);
export const box=(x,y,w,h,fill=white,r=12,opacity=1,stroke="none",weight=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" opacity="${opacity}" stroke="${stroke}" stroke-width="${weight}"/>`;
export const dot=(x,y,r=6,fill=blue,opacity=1,stroke="none",width=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
export const text=(x,y,t,size=23,color=navy,weight=560,anchor="middle")=>`<text x="${x}" y="${y}" dominant-baseline="central" text-anchor="${anchor}" fill="${color}" font-weight="${weight}" font-size="${size}">${t}</text>`;
export const tag=(x,y,label,w,fill=blue,size=21)=>box(x-w/2,y-21,w,42,fill,12)+text(x,y,label,size,white,600);
export const point=(x,y,fill=blue)=>dot(x,y,13,fill,.13)+dot(x,y,7,fill,1,white,2.6);
export function arrow(x,y,X,Y,color=blue,width=3) {
  const a=Math.atan2(Y-y,X-x), cos=Math.cos(a), sin=Math.sin(a);
  return line(x,y,X-6*cos,Y-6*sin,color,width)+area(`M${X} ${Y} l${-13*cos+6*sin} ${-13*sin-6*cos} l${-12*sin} ${12*cos}Z`,color);
}
export function frame(id,kind,body,label) {
  const colors={math:["#edf5ff","#c2dcf1"],english:["#f6f2ff","#d8d7ee"],exam:["#eaf6f2","#c7e1df"],geography:["#e1f3f7","#b8dadb"],history:["#f8e2bd","#d0b086"]}[kind];
  const grid=kind==="math"?seq(17,i=>line(i*35,0,i*35,280,blue,1,.09))+seq(9,i=>line(0,i*35,560,i*35,blue,1,.09)):"";
  return `<svg class="diagram" viewBox="0 0 560 280" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${id}" x2="100%" y2="100%"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs>
    <rect width="560" height="280" fill="url(#${id})"/>${grid}${body}</svg>`;
}
export function clock(cx,cy,h,m,r=70,color=blue) {
  const a=(h+m/60)*Math.PI/6, b=m*Math.PI/30;
  const hand=(angle,l,w,c)=>line(cx,cy,cx+r*l*Math.sin(angle),cy-r*l*Math.cos(angle),c,w);
  return dot(cx,cy+6,r+3,color,.09)+dot(cx,cy,r,white,.92,color,3)+seq(12,i=>{
    const x=Math.sin(i*Math.PI/6)*r,y=Math.cos(i*Math.PI/6)*r;
    return line(cx+x*.78,cy-y*.78,cx+x*.9,cy-y*.9,muted,3);
  })+hand(a,.53,7,navy)+hand(b,.73,4,color)+dot(cx,cy,5,color);
}
export function compareBars(left,right,a,b,total,foot,unit="",color=teal) {
  return [a,b].map((v,i)=>{
    const y=40+i*82, w=300*v/total;
    return text(44,y+24,i?right:left,22,muted,560,"start")+box(176,y,300,48,white,11,.68)+
      box(176,y,w,48,i?color:blue,11)+text(176+w/2,y+24,v+unit,23,white,630);
  }).join("")+text(280,227,foot,25,navy,620);
}
