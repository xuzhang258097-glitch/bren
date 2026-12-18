import {limitCamera,zoomAround,projected,labels,details,climateLines,graticule,overlay,currents} from "./world-layers.js";

const home=()=>limitCamera(.5,.5,1);
const coords=p=>projected(p.lon,p.lat);
const detail="/bren/assets/bren-relief-v1.jpg",preview="/bren/assets/bren-relief-phone-v1.webp";
const compactMap=globalThis.matchMedia?.("(max-width: 900px)").matches || globalThis.navigator?.connection?.saveData;
export const worldGraphic=`<svg class="world-canvas" tabindex="0" role="group" aria-label="世界地图，可选择学习地点，按加减键缩放、方向键平移、Home 键复位" xmlns="http://www.w3.org/2000/svg">
  <g class="world-tiles">
    <image href="${compactMap?preview:detail}" x="0" y="0" width="1000" height="500" preserveAspectRatio="none"/>
    ${graticule()}<g class="world-layer"></g>
  </g>
  <g class="world-names" aria-hidden="true"></g><g class="world-pins"></g>
</svg>`;
export function mapController(panel,onPick){
  const find=selector=>panel.querySelector(selector);
  const svg=find(".world-canvas"),tiles=find(".world-tiles"),names=find(".world-names"),pins=find(".world-pins");
  const pointers=new Map();
  const relief=find("image");
  let upgrading=false,retryAt=0;
  function sharpen(){
    if(upgrading || relief.getAttribute("href")===detail || Date.now()<retryAt)return;
    upgrading=true;
    const hd=new Image();
    hd.onload=()=>{if(relief.isConnected)relief.setAttribute("href",detail);};
    hd.onerror=()=>{upgrading=false;retryAt=Date.now()+30000;};
    hd.src=detail;
  }
  let camera=home(),places=[],active,mode,frame=0,shifted=false,gesture;
  let ratio=1;
  const xy=([u,v],w,h)=>[(.5+(u-camera.x)*camera.k)*w,h/2+(v-camera.y)*camera.k*w/2];
  function draw(){
    frame=0;
    svg.classList.toggle("close-view",camera.k>=2);
    const {width:w,height:h}=svg.getBoundingClientRect();
    if(!w||!active)return;
    ratio=2*h/w;
    camera=limitCamera(camera.x,camera.y,camera.k,ratio);
    const [dx,dy]=xy([0,0],w,h), k=camera.k,compact=w<530;
    if(k>=2)sharpen();
    svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
    svg.classList.toggle("can-pan",k>1);
    tiles.setAttribute("transform",`translate(${dx} ${dy}) scale(${k*w/1000})`);
    const occupied=[],visible=[];
    function reserve(x,y,width,height,force=false) {
      const box=[x-width/2,y-height/2,x+width/2,y+height/2];
      if(!force && occupied.some(([a,b,c,d])=>box[0]<c&&box[2]>a&&box[1]<d&&box[3]>b))return false;
      occupied.push(box);
      return true;
    }
    const [a,b]=xy(coords(active),w,h);
    const badgeWidth=active.name.length*(compact?12:13)+22;
    const bx=Math.max(badgeWidth/2+4,Math.min(w-badgeWidth/2-4,a));
    const above=b>45,by=(above||b+45>h)?b-31:b+31;
    const showBadge=a>=0&&a<=w&&b>=0&&b<=h;
    if(showBadge)reserve(bx,by,badgeWidth+4,28,true);
    // Prefer the selected site in a dense cluster. The menu always exposes every site.
    for(const p of [active,...places.filter(place=>place!==active)]) {
      const [u,v]=xy(coords(p),w,h);
      if(u<2||v<2||u>w-2||v>h-2)continue;
      const gap=compact?25:23;
      if(!reserve(u,v,gap,gap,p===active))continue;
      visible.push(p.key);
      const pin=pins.querySelector('[data-pin="'+p.key+'"]');
      pin.setAttribute("transform",`translate(${u} ${v})`);
    }
    for(const pin of pins.children){
      pin.setAttribute("display",visible.includes(pin.dataset.pin)?"inline":"none");
    }
    let text="";
    function label([name,lon,lat],kind) {
      const [u,v]=xy(projected(lon,lat),w,h);
      const size=kind==="continent"?(compact?11:14):compact?10:12;
      const width=(size+1.5)*name.length;
      if(u<width/2+4||u>w-width/2-4||v<size||v>h-size||!reserve(u,v,width+6,size+6))return;
      text+=`<text x="${u}" y="${v}" class="${kind}" font-size="${size}">${name}</text>`;
    }
    if(mode==="currents")currents.forEach(([name,warm,,,,,anchor])=>label([name,...anchor],warm?"warm-name":"cold-name"));
    if(mode==="sun"){
      ["北极圈","北回归线","赤道","南回归线","南极圈"].forEach((s,i)=>label([s,-147,climateLines[i]],"latitude"));
      label(["直射点",0,Number(svg.dataset.declination)-12],"latitude");
    }
    if(k>1.55)details.forEach(t=>label(t,"detail"));
    if(mode==="terrain"||k>=1.5)labels.forEach((t,i)=>label(t,i<7?"continent":"water-name"));
    if(showBadge)text+=`<g class="world-tag" transform="translate(${bx} ${by})">
      <rect x="${-badgeWidth/2}" y="-12.5" rx="12.5" width="${badgeWidth}" height="25"/>
      <text y=".5" font-size="${compact?12:13}">${active.name}</text></g>`;
    names.innerHTML=text;
    find('[data-map="in"]').disabled=k>=8;
    find('[data-map="out"]').disabled=k<=1;
    find('[data-map="home"]').disabled=k<=1;
    find(".zoom-number").textContent=Number(k.toFixed(1))+"×";
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  function set(scale,u=.5,v=.5){camera=zoomAround(camera,scale,u,v,ratio);schedule()}
  function center(scale=3){camera=limitCamera(...coords(active),scale,ratio);schedule()}
  function action(name){
    if(name==="home"){camera=home();schedule()}
    if(name==="locate")center(Math.max(3,camera.k));
    if(name==="in"||name==="out"){
      const mult=name==="in"?1.55:1/1.55;
      if(camera.k===1&&name==="in")center(1.55);
      else set(camera.k*mult);
    }
  }
  svg.onkeydown=e=>{
    const selected=e.target.closest("[data-pin]");
    if(selected&&["Enter"," "].includes(e.key)){
      e.preventDefault();onPick(selected.dataset.pin,true);return;
    }
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(delta){
      camera=limitCamera(camera.x+delta[0]*.12/camera.k,camera.y+delta[1]*.18*ratio/camera.k,camera.k,ratio);
      schedule();
    }else if(["=","+","-","Home"].includes(e.key))action(e.key==="Home"?"home":e.key==="-"?"out":"in");
    else return;
    e.preventDefault();
  };
  const local=e=>{
    const rect=svg.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
  };
  svg.addEventListener("wheel",e=>{
    if(!e.ctrlKey&&!e.metaKey&&!panel.matches(":modal"))return;
    e.preventDefault();set(camera.k*Math.exp(-e.deltaY*.002),...local(e));
  },{passive:false});
  svg.ondblclick=e=>{
    if(!e.target.closest("[data-pin],[data-current]"))set(camera.k>=7?1:camera.k*2,...local(e));
  };
  function measure(){
    const [first,second=first]=pointers.values();
    return {u:(first[0]+second[0])/2,v:(first[1]+second[1])/2,
      distance:Math.hypot(first[0]-second[0],(first[1]-second[1])*ratio/2)};
  }
  svg.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    if(!pointers.size)shifted=false;
    pointers.set(e.pointerId,local(e));
    if(pointers.size>1)shifted=true;
    gesture={...measure(),camera};
    e.target.setPointerCapture(e.pointerId);
  };
  svg.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,local(e));
    const {u,v,distance}=measure(),old=gesture.camera;
    if(!shifted&&Math.hypot(gesture.u-u,(gesture.v-v)/2)*svg.clientWidth<5)return;
    shifted=true;
    const scale=gesture.distance?old.k*distance/gesture.distance:old.k;
    const fixed=zoomAround(old,scale,gesture.u,gesture.v,ratio);
    camera=limitCamera(fixed.x+(gesture.u-u)/fixed.k,fixed.y+(gesture.v-v)*ratio/fixed.k,fixed.k,ratio);
    schedule();
  };
  svg.onpointerup=svg.onpointercancel=e=>{
    pointers.delete(e.pointerId);
    if(pointers.size)gesture={...measure(),camera};
  };
  svg.onclick=e=>{
    const pin=e.target.closest("[data-pin],[data-current]");
    if(pin&&(!shifted||!e.detail))onPick(pin.dataset.pin||pin.dataset.current,false);
  };
  const resize=new ResizeObserver(schedule);
  resize.observe(svg);
  relief.onerror=()=>{
    if(relief.getAttribute("href")===detail)relief.setAttribute("href",preview);
    else find(".world-fail").hidden=false;
  };
  relief.onload=()=>{find(".world-fail").hidden=true;};
  function render(place,available,layer,season,tilt,keep=false){
    active=place;places=available;mode=layer;
    svg.dataset.declination=tilt;
    find(".world-layer").innerHTML=overlay(mode,season);
    pins.innerHTML=[...places.filter(p=>p!==active),active].map(p=>`<g role="button" tabindex="0" aria-label="${p.name}" aria-pressed="${p===active}" data-pin="${p.key}">
      <title>${p.name}</title><circle r="14" fill="transparent"/><circle class="pin-ring" r="${p===active?11:6}"/>
      <circle class="pin-core" r="${p===active?6.4:4.6}"/></g>`).join("");
    if(!keep&&camera.k>1)center(camera.k);
    draw();
  }
  return {action,render,dispose:()=>{resize.disconnect();cancelAnimationFrame(frame)}};
}
