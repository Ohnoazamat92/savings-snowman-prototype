import{r as x,j as h,c as G}from"./client-DUeHcXHK.js";const U=76,E=60/U,L=16,C=L*4*E,N=n=>440*2**((n-69)/12);async function V(){const d=Math.round(C*32e3),s=new OfflineAudioContext(2,d*2,32e3),i=s.createGain();i.gain.value=.6;const p=s.createBiquadFilter();p.type="lowpass",p.frequency.value=5600;const T=s.createDynamicsCompressor();T.threshold.value=-18,T.knee.value=16,T.ratio.value=4,i.connect(p).connect(T).connect(s.destination);let b=7319;const v=()=>(b=b*1664525+1013904223>>>0)/4294967296,e=s.createBuffer(1,32e3,32e3),y=e.getChannelData(0);for(let t=0;t<y.length;t++)y[t]=v()*2-1;const u=s.createBuffer(2,32e3*2,32e3);for(let t=0;t<2;t++){const o=u.getChannelData(t);for(let l=0;l<o.length;l++)o[l]=(v()*2-1)*(1-l/o.length)**3}const m=s.createConvolver();m.buffer=u;const D=s.createGain();D.gain.value=.18,m.connect(D).connect(i);function S(t,o,l,r,a="keys",c=0){const g=s.createOscillator(),P=s.createGain(),_=s.createStereoPanner();if(_.pan.value=c,g.type=a==="bass"?"triangle":"sine",g.frequency.value=N(t),P.gain.setValueAtTime(0,o),P.gain.linearRampToValueAtTime(r,o+.018),P.gain.exponentialRampToValueAtTime(1e-4,o+l),g.connect(P).connect(_).connect(i),a!=="bass"){_.connect(m);const f=s.createOscillator(),w=s.createGain();f.frequency.value=N(t)*2.003,w.gain.setValueAtTime(r*.25,o),w.gain.exponentialRampToValueAtTime(1e-4,o+l*.42),f.connect(w).connect(_),f.start(o),f.stop(o+l)}g.start(o),g.stop(o+l)}function M(t,o,l=1){const r=s.createGain();if(r.connect(i),o==="kick"){const a=s.createOscillator();a.frequency.setValueAtTime(115,t),a.frequency.exponentialRampToValueAtTime(42,t+.13),r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.48*l,t+.006),r.gain.exponentialRampToValueAtTime(1e-4,t+.32),a.connect(r),a.start(t),a.stop(t+.34)}else{const a=s.createBufferSource(),c=s.createBiquadFilter();a.buffer=e,c.type="bandpass",c.frequency.value=o==="snare"?1700:6900,c.Q.value=.65;const g=o==="snare"?.16:.055;r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime((o==="snare"?.2:.055)*l,t+.004),r.gain.exponentialRampToValueAtTime(1e-4,t+g),a.connect(c).connect(r),a.start(t),a.stop(t+g)}}const F=[[60,64,67,71,74],[57,60,64,67,71],[53,57,60,64,67],[55,59,62,65,69]],A=[36,33,29,31],B=[[76,79,74,71],[72,76,71,67],[69,72,76,74],[71,74,69,67]];for(let t=0;t<L*2;t++){const o=t%L,l=Math.floor(o/2)%4,r=t*4*E;for(const a of[0,2.6])F[l].forEach((c,g)=>S(c,r+a*E+g*.012,2.2,.052,"keys",(g-2)*.13));S(A[l],r,E*1.8,.16,"bass"),S(A[l]+(o%2?7:0),r+E*2.5,E*1.25,.11,"bass");for(const a of[0,2,...o%2?[3.5]:[]])M(r+a*E,"kick",a===3.5?.55:1);for(const a of[1.04,3.04])M(r+a*E,"snare");for(let a=0;a<8;a++)M(r+(a*.5+(a%2?.08:0))*E,"hat",a%2?.65:1);o%4!==3&&B[l].forEach((a,c)=>{c===2&&o%2||S(a+(o>=8&&c===3?12:0),r+(.65+c*.8)*E,1.8,.052,"keys",.25)})}const I=await s.startRendering(),R=new AudioBuffer({numberOfChannels:2,length:d,sampleRate:32e3});for(let t=0;t<2;t++)R.copyToChannel(I.getChannelData(t).subarray(d),t);return R}function X(){const n=new AudioContext,d=n.createGain();d.gain.value=.55,d.connect(n.destination);let s,i,p=0,T=!1;return{async play(){await n.resume(),s||(s=V());const b=await s;T||(i||(i=n.createBufferSource(),i.buffer=b,i.loop=!0,i.connect(d),p=n.currentTime,i.start()),await n.resume())},pause:()=>n.suspend(),time:()=>i?Math.max(0,n.currentTime-p):0,volume(b){d.gain.setTargetAtTime(b,n.currentTime,.04)},dispose(){T=!0,i==null||i.stop(),n.close()}}}const O=`
attribute vec2 position;
varying vec2 screen;
void main(){screen=vec2((position.x+1.0)*0.5,(1.0-position.y)*0.5);gl_Position=vec4(position,0.0,1.0);}`,q=`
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
}`;function z({src:n,radio:d,reducedMotion:s}){const i=x.useRef(null),p=x.useRef({reducedMotion:s});p.current={reducedMotion:s};const[T,b]=x.useState(!1);return x.useEffect(()=>{const v=i.current,e=v.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power"});if(!e)return;let y=!1,u=0,m=0,D=0,S=0;const M=[],F=(r,a)=>{const c=e.createShader(r);if(M.push(c),e.shaderSource(c,a),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error("Scene shader failed");return c},A=e.createProgram();let B,I,R;const t=new Image,o=()=>{y=!0,cancelAnimationFrame(u),R==null||R.disconnect(),t.onload=null,B&&e.deleteBuffer(B),I&&e.deleteTexture(I),M.forEach(r=>e.deleteShader(r)),e.deleteProgram(A)};try{if(e.attachShader(A,F(e.VERTEX_SHADER,O)),e.attachShader(A,F(e.FRAGMENT_SHADER,q)),e.linkProgram(A),!e.getProgramParameter(A,e.LINK_STATUS))throw Error("Scene program failed");e.useProgram(A),B=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,B),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const r=e.getAttribLocation(A,"position");e.enableVertexAttribArray(r),e.vertexAttribPointer(r,2,e.FLOAT,!1,0,0);const a=Object.fromEntries(["viewport","imageSize","ambient","music","moving"].map(f=>[f,e.getUniformLocation(A,f)]));let c=0,g=0;const P=()=>{var f;e.uniform2f(a.viewport,c,g),e.uniform2f(a.imageSize,t.naturalWidth,t.naturalHeight),e.uniform1f(a.ambient,m),e.uniform1f(a.music,((f=d.current)==null?void 0:f.time())||0),e.uniform1f(a.moving,p.current.reducedMotion?0:1),e.drawArrays(e.TRIANGLES,0,6)},_=f=>{if(y)return;u=requestAnimationFrame(_);const w=D?Math.min((f-D)/1e3,.1):0;D=f,!document.hidden&&(p.current.reducedMotion||(m+=w),!(f-S<(p.current.reducedMotion?1e3:1e3/30))&&(S=f,P()))};t.onload=()=>{if(y)return;I=e.createTexture(),e.bindTexture(e.TEXTURE_2D,I),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t);const f=()=>{c=v.clientWidth,g=v.clientHeight;const w=Math.min(devicePixelRatio||1,1.5);v.width=Math.round(c*w),v.height=Math.round(g*w),e.viewport(0,0,v.width,v.height),P()};R=new ResizeObserver(f),R.observe(v),f(),b(!0),u=requestAnimationFrame(_)},t.src=n}catch{o()}const l=r=>{r.preventDefault(),cancelAnimationFrame(u),b(!1)};return v.addEventListener("webglcontextlost",l),()=>{o(),v.removeEventListener("webglcontextlost",l)}},[n,d]),h.jsxs(h.Fragment,{children:[h.jsx("img",{className:"landscape",src:n,alt:"Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой",fetchPriority:"high"}),h.jsx("canvas",{className:"living-scene",ref:i,"aria-hidden":"true",style:{visibility:T?"visible":"hidden"}})]})}const j=n=>`./assets/${n}`;function $(){const n=x.useRef(null),[d,s]=x.useState(!1),[i,p]=x.useState(!1),[T,b]=x.useState(""),[v,e]=x.useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);x.useEffect(()=>()=>{var u;return(u=n.current)==null?void 0:u.dispose()},[]),x.useEffect(()=>{const u=matchMedia("(prefers-reduced-motion: reduce)"),m=()=>e(u.matches);return u.addEventListener("change",m),()=>u.removeEventListener("change",m)},[]);async function y(){var u;if(!i){p(!0),b("");try{n.current||(n.current=X()),d?await n.current.pause():await n.current.play(),s(!d)}catch{b("Не удалось включить музыку. Нажмите на сцену ещё раз."),(u=n.current)==null||u.dispose(),n.current=null,s(!1)}finally{p(!1)}}}return h.jsxs("main",{className:"radio-scene",children:[h.jsx(z,{src:j("capybara-radio/winter.png"),radio:n,reducedMotion:v}),!v&&h.jsx("div",{className:"snowfall","aria-hidden":"true",children:Array.from({length:32},(u,m)=>h.jsx("i",{style:{"--x":`${m*37.7%100}%`,"--size":`${2+m%4}px`,"--duration":`${14+m%11}s`,"--delay":`${-m*2.3}s`,"--drift":`${40+m%5*15}px`,"--opacity":.2+m%4*.15}},m))}),h.jsx("button",{className:"scene-control",onClick:y,"aria-label":d?"Поставить музыку на паузу":"Включить музыку","aria-busy":i,"aria-disabled":i}),h.jsx("a",{className:"brand",href:"./index.html","aria-label":"На главную — Т-Банк",children:h.jsx("img",{src:j("a0f38bfae26eb8da.svg"),alt:""})}),h.jsxs("p",{className:"greeting",children:["С наступающим",h.jsx("br",{}),"Новым годом!"]}),h.jsx("p",{className:T?"error-message":"sr-only",role:"status",children:T||(i?"Настраиваем музыку…":d?"Музыка играет":"Музыка на паузе")})]})}G.createRoot(document.getElementById("root")).render(h.jsx($,{}));
