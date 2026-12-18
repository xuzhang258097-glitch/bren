const encode = text => text.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function inline(text) {
  const tokens=/`([^\n`]+)`|\*\*([^\n*]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>]+)/g;
  let pos=0, html="";
  for (const m of text.matchAll(tokens)) {
    html+=encode(text.slice(pos,m.index));
    if(m[1])html+="<code>"+encode(m[1])+"</code>";
    else if(m[2])html+="<strong>"+encode(m[2])+"</strong>";
    else html+=`<a class="link" href="${encode(m[4]||m[5])}" rel="noopener noreferrer" target="_blank">${encode(m[3]||m[5])}</a>`;
    pos=m.index+m[0].length;
  }
  return html+encode(text.slice(pos));
}
export function markdown(text) {
  let code=false, list=false, out="";
  for (const line of text.split(/\r?\n/)) {
    const bullet=/^[-*] /.test(line);
    if(list && !bullet) {out+="</ul>"; list=false;}
    if(line.startsWith("```")) {out+=code?"</code></pre>":"<pre><code>";code=!code;continue;}
    if(code){out+=encode(line)+"\n";continue;}
    if(bullet){
      if(!list) out+="<ul>";
      list=true;
      out+="<li>"+inline(line.slice(2))+"</li>";
    } else if(/^#{1,3} /.test(line))out+="<h4>"+inline(line.replace(/^#{1,3} /,""))+"</h4>";
    else if(/^> /.test(line)) out+="<blockquote>"+inline(line.slice(2))+"</blockquote>";
    else out+=line?"<div>"+inline(line)+"</div>":"<br>";
  }
  return out+(list?"</ul>":"")+(code?"</code></pre>":"");
}

// Only the re-encoded local thumbnail is stored. Do not load remote image URLs.
export async function compressImage(file) {
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12000000)throw Error("请选择小于 12 MB 的 JPG、PNG 或 WebP 图片");
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement("canvas");
  try {
    for(const width of [1280,1024,800,600,400]){
      const scale=Math.min(1,width/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(scale*bitmap.width));
      canvas.height=Math.max(1,Math.round(scale*bitmap.height));
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#fff";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL("image/jpeg",.81);
      if(data.length<=230000)return data;
    }
    throw Error("压缩后图片仍过大，请裁剪后重试");
  } finally {bitmap.close();}
}
