import{r as n,j as t,c as L}from"./client-DUeHcXHK.js";import{s as M}from"./playback-IUXLUoVN.js";const X=`
attribute vec2 position;
varying vec2 screen;
void main(){screen=vec2((position.x+1.0)*0.5,(1.0-position.y)*0.5);gl_Position=vec4(position,0.0,1.0);}`,B=`
precision highp float;
uniform sampler2D photo;
uniform vec2 viewport;
uniform vec2 imageSize;
uniform float ambient;
uniform float music;
uniform float moving;
varying vec2 screen;
const float PI=3.14159265359;
float region(vec2 p,vec2 center,vec2 radius){return 1.0-smoothstep(0.55,1.05,length((p-center)/radius));}
float light(vec2 p,vec2 at,float phase){
  vec2 d=(p-at)*vec2(1.777,1.0);
  float glow=exp(-dot(d,d)/0.000045);
  float core=exp(-dot(d,d)/0.0000018);
  float pulse=0.5+0.5*sin(ambient*2.0*PI/6.315789+phase);
  return (glow*0.12+core*0.30)*(0.18+0.82*pulse*pulse)*moving;
}
void main(){
  float scale=max(viewport.x/imageSize.x,viewport.y/imageSize.y);
  vec2 drawn=imageSize*scale;
  float alignX=viewport.x<=600.0?0.67:0.65;
  vec2 uv=(screen*viewport+(drawn-viewport)*vec2(alignX,0.5))/drawn;
  vec2 sampleAt=uv;
  float beat=music*(76.0/60.0)*2.0*PI;
  float breath=sin(ambient*2.0*PI/6.315789)*moving;
  float body=region(uv,vec2(0.664,0.615),vec2(0.126,0.18));
  sampleAt.y+=body*breath*0.0016;
  sampleAt.x-=(uv.x-0.665)*body*breath*0.005;
  float head=region(uv,vec2(0.675,0.386),vec2(0.113,0.161));
  float angle=(0.022*sin(beat*0.5)+0.006*sin(beat*0.25))*moving;
  vec2 pivot=vec2(0.678,0.479);
  vec2 offset=(uv-pivot)*vec2(1.777,1.0);
  mat2 rotate=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
  vec2 turned=(rotate*offset)/vec2(1.777,1.0)+pivot;
  sampleAt+=(turned-uv)*head;
  sampleAt.y+=head*(0.0023*(1.0-cos(beat*0.5))*moving+0.0009*breath);
  // Let the photographed wisps drift with the new, rising translucent steam.
  float steamRegion=region(uv,vec2(0.523,0.508),vec2(0.032,0.098));
  sampleAt.x+=steamRegion*0.0035*sin(ambient*1.3+uv.y*75.0)*moving;
  sampleAt.y+=steamRegion*0.002*sin(ambient*0.9+uv.x*40.0)*moving;
  vec3 color=texture2D(photo,sampleAt).rgb;
  float steam=0.0;
  for(int i=0;i<3;i++){
    float fi=float(i);
    float rise=fract(ambient/6.315789+fi/3.0);
    float centerY=0.595-rise*0.17;
    float centerX=0.519+sin(rise*7.0+fi*2.0+ambient*0.35)*0.006;
    vec2 d=(uv-vec2(centerX,centerY))/vec2(0.006+rise*0.009,0.018+rise*0.025);
    steam+=exp(-dot(d,d)*1.7)*sin(rise*PI)*0.12*moving;
  }
  color=mix(color,vec3(1.0,0.98,0.95),min(steam,0.25));
  // Warm dial: brightness changes slowly, with only a small response to the beat.
  vec2 dial=(uv-vec2(0.467,0.598))/vec2(0.027,0.006);
  float radioGlow=exp(-dot(dial,dial)*2.0)*(0.045+0.018*sin(beat)+0.018*sin(ambient*1.0))*moving;
  color+=vec3(1.0,0.58,0.15)*radioGlow;
  float lights=0.0;
  lights+=light(uv,vec2(0.872,0.329),0.0);
  lights+=light(uv,vec2(0.862,0.368),1.8);
  lights+=light(uv,vec2(0.896,0.396),3.5);
  lights+=light(uv,vec2(0.855,0.431),0.6);
  lights+=light(uv,vec2(0.899,0.458),2.7);
  lights+=light(uv,vec2(0.846,0.477),4.8);
  lights+=light(uv,vec2(0.879,0.502),1.3);
  lights+=light(uv,vec2(0.920,0.510),3.9);
  lights+=light(uv,vec2(0.832,0.557),2.2);
  lights+=light(uv,vec2(0.891,0.577),4.1);
  lights+=light(uv,vec2(0.918,0.609),0.2);
  lights+=light(uv,vec2(0.850,0.644),2.8);
  lights+=light(uv,vec2(0.899,0.671),5.0);
  lights+=light(uv,vec2(0.873,0.708),1.5);
  color+=lights*vec3(1.0,0.72,0.32);
  gl_FragColor=vec4(color,1.0);
}`;function G({src:a,audio:m,reducedMotion:y}){const u=n.useRef(null),g=n.useRef({reducedMotion:y});g.current={reducedMotion:y};const[T,R]=n.useState(!1);return n.useEffect(()=>{const o=u.current,e=o.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power"});if(!e)return;let h=!1,f=0,x=0,b=0,w=0;const p=[],i=(d,v)=>{const l=e.createShader(d);if(p.push(l),e.shaderSource(l,v),e.compileShader(l),!e.getShaderParameter(l,e.COMPILE_STATUS))throw Error("Scene shader failed");return l},r=e.createProgram();let s,S,A;const E=new Image,N=()=>{h=!0,cancelAnimationFrame(f),A==null||A.disconnect(),E.onload=null,s&&e.deleteBuffer(s),S&&e.deleteTexture(S),p.forEach(d=>e.deleteShader(d)),e.deleteProgram(r)};try{if(e.attachShader(r,i(e.VERTEX_SHADER,X)),e.attachShader(r,i(e.FRAGMENT_SHADER,B)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error("Scene program failed");e.useProgram(r),s=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const d=e.getAttribLocation(r,"position");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,2,e.FLOAT,!1,0,0);const v=Object.fromEntries(["viewport","imageSize","ambient","music","moving"].map(c=>[c,e.getUniformLocation(r,c)]));let l=0,P=0;const U=()=>{e.uniform2f(v.viewport,l,P),e.uniform2f(v.imageSize,E.naturalWidth,E.naturalHeight),e.uniform1f(v.ambient,x),e.uniform1f(v.music,m.currentTime),e.uniform1f(v.moving,g.current.reducedMotion?0:1),e.drawArrays(e.TRIANGLES,0,6)},F=c=>{if(h)return;f=requestAnimationFrame(F);const _=b?Math.min((c-b)/1e3,.1):0;b=c,!document.hidden&&(g.current.reducedMotion||(x+=_),!(c-w<(g.current.reducedMotion?1e3:1e3/30))&&(w=c,U()))};E.onload=()=>{if(h)return;S=e.createTexture(),e.bindTexture(e.TEXTURE_2D,S),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,E);const c=()=>{l=o.clientWidth,P=o.clientHeight;const _=Math.min(devicePixelRatio||1,1.5);o.width=Math.round(l*_),o.height=Math.round(P*_),e.viewport(0,0,o.width,o.height),U()};A=new ResizeObserver(c),A.observe(o),c(),R(!0),f=requestAnimationFrame(F)},E.src=a}catch{N()}const D=d=>{d.preventDefault(),cancelAnimationFrame(f),R(!1)};return o.addEventListener("webglcontextlost",D),()=>{N(),o.removeEventListener("webglcontextlost",D)}},[a,m]),t.jsxs(t.Fragment,{children:[t.jsx("img",{className:"landscape",src:a,alt:"Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой",fetchPriority:"high"}),t.jsx("canvas",{className:"living-scene",ref:u,"aria-hidden":"true",style:{visibility:T?"visible":"hidden"}})]})}const j=a=>`./assets/${a}`,I=a=>`${Math.floor(a/60)}:${String(Math.floor(a%60)).padStart(2,"0")}`;function $(){const[a]=n.useState(()=>{var s;const i=(s=window.frameElement)==null?void 0:s.ownerDocument.getElementById("winter-radio");if(i)return i;const r=new Audio;return r.loop=!0,r.preload="auto",r.src=j("capybara-radio/snowy-weekend.mp3"),r}),[m,y]=n.useState(!1),[u,g]=n.useState(!1),[T,R]=n.useState(""),[o,e]=n.useState(0),[h,f]=n.useState(0),[x,b]=n.useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);n.useEffect(()=>{function i(){const s=!a.paused&&!a.error;g(s&&a.readyState<a.HAVE_FUTURE_DATA),y(s&&a.readyState>=a.HAVE_FUTURE_DATA),e(a.currentTime),f(Number.isFinite(a.duration)?a.duration:0),R(a.error||a.dataset.playError?"Не удалось включить музыку. Нажмите на диск ещё раз.":"")}const r=["play","playing","waiting","pause","loadedmetadata","canplay","timeupdate","error","radio-play-error"];return r.forEach(s=>a.addEventListener(s,i)),i(),()=>r.forEach(s=>a.removeEventListener(s,i))},[a]),n.useEffect(()=>{const i=matchMedia("(prefers-reduced-motion: reduce)"),r=()=>b(i.matches);return i.addEventListener("change",r),()=>i.removeEventListener("change",r)},[]);function w(){a.paused||a.error?M(a):a.pause()}const p=window.parent!==window;return t.jsxs("main",{className:p?"radio-scene embedded":"radio-scene",children:[t.jsx(G,{src:j("capybara-radio/winter.png"),audio:a,reducedMotion:x}),!x&&t.jsx("div",{className:"snowfall","aria-hidden":"true",children:Array.from({length:32},(i,r)=>t.jsx("i",{style:{"--x":`${r*37.7%100}%`,"--size":`${2+r%4}px`,"--duration":`${14+r%11}s`,"--delay":`${-r*2.3}s`,"--drift":`${40+r%5*15}px`,"--opacity":.2+r%4*.15}},r))}),t.jsx("div",{className:"scene-control",onClick:w,"aria-hidden":"true"}),t.jsx("a",{className:"brand",href:p?void 0:"./index.html","aria-label":p?"Т-Банк":"На главную — Т-Банк",children:t.jsx("img",{src:j("a0f38bfae26eb8da.svg"),alt:""})}),t.jsxs("button",{className:`disc-player ${m?"is-playing":""}`,onClick:w,"aria-label":m||u?"Поставить музыку на паузу":"Включить музыку","aria-busy":u,children:[t.jsx("img",{className:"disc-art",src:j("capybara-radio/winter-album.png"),alt:""}),t.jsxs("span",{className:"disc-info","aria-hidden":"true",children:[t.jsx("span",{className:"disc-state",children:u?"Настраиваем…":m?t.jsxs("span",{className:"disc-equalizer",children:[t.jsx("i",{}),t.jsx("i",{}),t.jsx("i",{}),t.jsx("i",{}),t.jsx("i",{})]}):"Слушать"}),t.jsx("span",{className:"disc-genre",children:"Зимний лоуфай"}),t.jsx("span",{className:"disc-title",children:"Снежный выходной"}),t.jsxs("span",{className:"disc-time",children:[I(o)," ",t.jsxs("span",{children:["/ ",h?I(h):"0:50"]})]})]})]}),t.jsxs("p",{className:"greeting",children:["С наступающим",t.jsx("br",{}),"Новым годом!"]}),t.jsx("p",{className:T?"error-message":"sr-only",role:"status",children:T||(u?"Настраиваем музыку…":m?"Музыка играет":"Музыка на паузе")})]})}L.createRoot(document.getElementById("root")).render(t.jsx($,{}));
