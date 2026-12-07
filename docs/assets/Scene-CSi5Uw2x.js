import{r as d,j as p}from"./client-DUeHcXHK.js";function G(t){t.error&&t.load(),delete t.dataset.playError,t.play().catch(v=>{v.name!=="AbortError"&&(t.dataset.playError="true",t.dispatchEvent(new Event("radio-play-error")))})}const X=`
attribute vec2 position;
varying vec2 screen;
void main(){screen=vec2((position.x+1.0)*0.5,(1.0-position.y)*0.5);gl_Position=vec4(position,0.0,1.0);}`,L=`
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
}`;function N({src:t,audio:v,reducedMotion:T}){const b=d.useRef(null),m=d.useRef({reducedMotion:T});m.current={reducedMotion:T};const[U,x]=d.useState(!1);return d.useEffect(()=>{const i=b.current,e=i.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power"});if(!e)return;let E=!1,g=0,w=0,A=0,S=0;const _=[],y=(n,s)=>{const a=e.createShader(n);if(_.push(a),e.shaderSource(a,s),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw Error("Scene shader failed");return a},o=e.createProgram();let h,u,c;const l=new Image,P=()=>{E=!0,cancelAnimationFrame(g),c==null||c.disconnect(),l.onload=null,h&&e.deleteBuffer(h),u&&e.deleteTexture(u),_.forEach(n=>e.deleteShader(n)),e.deleteProgram(o)};try{if(e.attachShader(o,y(e.VERTEX_SHADER,X)),e.attachShader(o,y(e.FRAGMENT_SHADER,L)),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error("Scene program failed");e.useProgram(o),h=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,h),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const n=e.getAttribLocation(o,"position");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0);const s=Object.fromEntries(["viewport","imageSize","ambient","music","moving"].map(r=>[r,e.getUniformLocation(o,r)]));let a=0,R=0;const I=()=>{e.uniform2f(s.viewport,a,R),e.uniform2f(s.imageSize,l.naturalWidth,l.naturalHeight),e.uniform1f(s.ambient,w),e.uniform1f(s.music,v.currentTime),e.uniform1f(s.moving,m.current.reducedMotion?0:1),e.drawArrays(e.TRIANGLES,0,6)},F=r=>{if(E)return;g=requestAnimationFrame(F);const f=A?Math.min((r-A)/1e3,.1):0;A=r,!document.hidden&&(m.current.reducedMotion||(w+=f),!(r-S<(m.current.reducedMotion?1e3:1e3/30))&&(S=r,I()))};l.onload=()=>{if(E)return;u=e.createTexture(),e.bindTexture(e.TEXTURE_2D,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,l);const r=()=>{a=i.clientWidth,R=i.clientHeight;const f=Math.min(devicePixelRatio||1,1.5);i.width=Math.round(a*f),i.height=Math.round(R*f),e.viewport(0,0,i.width,i.height),I()};c=new ResizeObserver(r),c.observe(i),r(),x(!0),g=requestAnimationFrame(F)},l.src=t}catch{P()}const D=n=>{n.preventDefault(),cancelAnimationFrame(g),x(!1)};return i.addEventListener("webglcontextlost",D),()=>{P(),i.removeEventListener("webglcontextlost",D)}},[t,v]),p.jsxs(p.Fragment,{children:[p.jsx("img",{className:"landscape",src:t,alt:"Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой",fetchPriority:"high"}),p.jsx("canvas",{className:"living-scene",ref:b,"aria-hidden":"true",style:{visibility:U?"visible":"hidden"}})]})}export{N as S,G as s};
