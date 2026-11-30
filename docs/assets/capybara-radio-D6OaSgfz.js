import{r as x,j as i,c as V}from"./client-DUeHcXHK.js";const X=76,R=60/X,L=16,O=L*4*R,F=t=>440*2**((t-69)/12);async function U(){const m=Math.round(O*32e3),o=new OfflineAudioContext(2,m*2,32e3),l=o.createGain();l.gain.value=.6;const h=o.createBiquadFilter();h.type="lowpass",h.frequency.value=5600;const b=o.createDynamicsCompressor();b.threshold.value=-18,b.knee.value=16,b.ratio.value=4,l.connect(h).connect(b).connect(o.destination);let T=7319;const u=()=>(T=T*1664525+1013904223>>>0)/4294967296,e=o.createBuffer(1,32e3,32e3),S=e.getChannelData(0);for(let a=0;a<S.length;a++)S[a]=u()*2-1;const y=o.createBuffer(2,32e3*2,32e3);for(let a=0;a<2;a++){const c=y.getChannelData(a);for(let v=0;v<c.length;v++)c[v]=(u()*2-1)*(1-v/c.length)**3}const j=o.createConvolver();j.buffer=y;const _=o.createGain();_.gain.value=.18,j.connect(_).connect(l);function P(a,c,v,s,n="keys",f=0){const g=o.createOscillator(),M=o.createGain(),I=o.createStereoPanner();if(I.pan.value=f,g.type=n==="bass"?"triangle":"sine",g.frequency.value=F(a),M.gain.setValueAtTime(0,c),M.gain.linearRampToValueAtTime(s,c+.018),M.gain.exponentialRampToValueAtTime(1e-4,c+v),g.connect(M).connect(I).connect(l),n!=="bass"){I.connect(j);const p=o.createOscillator(),D=o.createGain();p.frequency.value=F(a)*2.003,D.gain.setValueAtTime(s*.25,c),D.gain.exponentialRampToValueAtTime(1e-4,c+v*.42),p.connect(D).connect(I),p.start(c),p.stop(c+v)}g.start(c),g.stop(c+v)}function w(a,c,v=1){const s=o.createGain();if(s.connect(l),c==="kick"){const n=o.createOscillator();n.frequency.setValueAtTime(115,a),n.frequency.exponentialRampToValueAtTime(42,a+.13),s.gain.setValueAtTime(1e-4,a),s.gain.linearRampToValueAtTime(.48*v,a+.006),s.gain.exponentialRampToValueAtTime(1e-4,a+.32),n.connect(s),n.start(a),n.stop(a+.34)}else{const n=o.createBufferSource(),f=o.createBiquadFilter();n.buffer=e,f.type="bandpass",f.frequency.value=c==="snare"?1700:6900,f.Q.value=.65;const g=c==="snare"?.16:.055;s.gain.setValueAtTime(1e-4,a),s.gain.linearRampToValueAtTime((c==="snare"?.2:.055)*v,a+.004),s.gain.exponentialRampToValueAtTime(1e-4,a+g),n.connect(f).connect(s),n.start(a),n.stop(a+g)}}const N=[[60,64,67,71,74],[57,60,64,67,71],[53,57,60,64,67],[55,59,62,65,69]],r=[36,33,29,31],d=[[76,79,74,71],[72,76,71,67],[69,72,76,74],[71,74,69,67]];for(let a=0;a<L*2;a++){const c=a%L,v=Math.floor(c/2)%4,s=a*4*R;for(const n of[0,2.6])N[v].forEach((f,g)=>P(f,s+n*R+g*.012,2.2,.052,"keys",(g-2)*.13));P(r[v],s,R*1.8,.16,"bass"),P(r[v]+(c%2?7:0),s+R*2.5,R*1.25,.11,"bass");for(const n of[0,2,...c%2?[3.5]:[]])w(s+n*R,"kick",n===3.5?.55:1);for(const n of[1.04,3.04])w(s+n*R,"snare");for(let n=0;n<8;n++)w(s+(n*.5+(n%2?.08:0))*R,"hat",n%2?.65:1);c%4!==3&&d[v].forEach((n,f)=>{f===2&&c%2||P(n+(c>=8&&f===3?12:0),s+(.65+f*.8)*R,1.8,.052,"keys",.25)})}const E=await o.startRendering(),A=new AudioBuffer({numberOfChannels:2,length:m,sampleRate:32e3});for(let a=0;a<2;a++)A.copyToChannel(E.getChannelData(a).subarray(m),a);return A}function C(){const t=new AudioContext,m=t.createGain();m.gain.value=.55,m.connect(t.destination);let o,l,h=0,b=!1;function T(){return o||(o=U().catch(u=>{throw o=void 0,u})),o}return{prepare:T,async play(u){if(await t.resume(),b)return;u==null||u();const e=await T();b||(l||(l=t.createBufferSource(),l.buffer=e,l.loop=!0,l.connect(m),h=t.currentTime,l.start()),await t.resume())},pause:()=>t.suspend(),time:()=>l?Math.max(0,t.currentTime-h):0,duration:()=>O,volume(u){m.gain.setTargetAtTime(u,t.currentTime,.04)},dispose(){b=!0,l==null||l.stop(),t.close()}}}const q=`
attribute vec2 position;
varying vec2 screen;
void main(){screen=vec2((position.x+1.0)*0.5,(1.0-position.y)*0.5);gl_Position=vec4(position,0.0,1.0);}`,$=`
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
}`;function z({src:t,radio:m,reducedMotion:o}){const l=x.useRef(null),h=x.useRef({reducedMotion:o});h.current={reducedMotion:o};const[b,T]=x.useState(!1);return x.useEffect(()=>{const u=l.current,e=u.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power"});if(!e)return;let S=!1,y=0,j=0,_=0,P=0;const w=[],N=(s,n)=>{const f=e.createShader(s);if(w.push(f),e.shaderSource(f,n),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS))throw Error("Scene shader failed");return f},r=e.createProgram();let d,E,A;const a=new Image,c=()=>{S=!0,cancelAnimationFrame(y),A==null||A.disconnect(),a.onload=null,d&&e.deleteBuffer(d),E&&e.deleteTexture(E),w.forEach(s=>e.deleteShader(s)),e.deleteProgram(r)};try{if(e.attachShader(r,N(e.VERTEX_SHADER,q)),e.attachShader(r,N(e.FRAGMENT_SHADER,$)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error("Scene program failed");e.useProgram(r),d=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,d),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const s=e.getAttribLocation(r,"position");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0);const n=Object.fromEntries(["viewport","imageSize","ambient","music","moving"].map(p=>[p,e.getUniformLocation(r,p)]));let f=0,g=0;const M=()=>{var p;e.uniform2f(n.viewport,f,g),e.uniform2f(n.imageSize,a.naturalWidth,a.naturalHeight),e.uniform1f(n.ambient,j),e.uniform1f(n.music,((p=m.current)==null?void 0:p.time())||0),e.uniform1f(n.moving,h.current.reducedMotion?0:1),e.drawArrays(e.TRIANGLES,0,6)},I=p=>{if(S)return;y=requestAnimationFrame(I);const D=_?Math.min((p-_)/1e3,.1):0;_=p,!document.hidden&&(h.current.reducedMotion||(j+=D),!(p-P<(h.current.reducedMotion?1e3:1e3/30))&&(P=p,M()))};a.onload=()=>{if(S)return;E=e.createTexture(),e.bindTexture(e.TEXTURE_2D,E),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a);const p=()=>{f=u.clientWidth,g=u.clientHeight;const D=Math.min(devicePixelRatio||1,1.5);u.width=Math.round(f*D),u.height=Math.round(g*D),e.viewport(0,0,u.width,u.height),M()};A=new ResizeObserver(p),A.observe(u),p(),T(!0),y=requestAnimationFrame(I)},a.src=t}catch{c()}const v=s=>{s.preventDefault(),cancelAnimationFrame(y),T(!1)};return u.addEventListener("webglcontextlost",v),()=>{c(),u.removeEventListener("webglcontextlost",v)}},[t,m]),i.jsxs(i.Fragment,{children:[i.jsx("img",{className:"landscape",src:t,alt:"Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой",fetchPriority:"high"}),i.jsx("canvas",{className:"living-scene",ref:l,"aria-hidden":"true",style:{visibility:b?"visible":"hidden"}})]})}const B=t=>`./assets/${t}`,G=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`;function W(){const t=x.useRef(null),[m,o]=x.useState(!1),[l,h]=x.useState(!1),[b,T]=x.useState(""),[u,e]=x.useState(0),[S,y]=x.useState(0),[j,_]=x.useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches),P=x.useEffectEvent(()=>{!m&&!l&&w()});x.useEffect(()=>{const r=window.frameElement;function d(){delete r.dataset.startOnOpen,P()}r&&(r.addEventListener("radio-open",d),r.dataset.startOnOpen&&d());const E=r&&setTimeout(()=>{try{t.current||(t.current=C()),t.current.prepare().catch(()=>{})}catch{}},0);return()=>{var A;clearTimeout(E),r==null||r.removeEventListener("radio-open",d),(A=t.current)==null||A.dispose(),t.current=null}},[]),x.useEffect(()=>{if(!m)return;const r=()=>{const E=t.current.duration();y(E),e(t.current.time()%E)};r();const d=setInterval(r,250);return()=>clearInterval(d)},[m]),x.useEffect(()=>{const r=matchMedia("(prefers-reduced-motion: reduce)"),d=()=>_(r.matches);return r.addEventListener("change",d),()=>r.removeEventListener("change",d)},[]);async function w(){var r;if(!l){T("");try{t.current||(t.current=C()),y(t.current.duration()),m?(h(!0),await t.current.pause()):await t.current.play(()=>h(!0)),o(!m)}catch{T("Не удалось включить музыку. Нажмите на сцену ещё раз."),(r=t.current)==null||r.dispose(),t.current=null,o(!1)}finally{h(!1)}}}const N=window.parent!==window;return i.jsxs("main",{className:N?"radio-scene embedded":"radio-scene",children:[i.jsx(z,{src:B("capybara-radio/winter.png"),radio:t,reducedMotion:j}),!j&&i.jsx("div",{className:"snowfall","aria-hidden":"true",children:Array.from({length:32},(r,d)=>i.jsx("i",{style:{"--x":`${d*37.7%100}%`,"--size":`${2+d%4}px`,"--duration":`${14+d%11}s`,"--delay":`${-d*2.3}s`,"--drift":`${40+d%5*15}px`,"--opacity":.2+d%4*.15}},d))}),i.jsx("div",{className:"scene-control",onClick:w,"aria-hidden":"true"}),i.jsx("a",{className:"brand",href:N?void 0:"./index.html","aria-label":N?"Т-Банк":"На главную — Т-Банк",children:i.jsx("img",{src:B("a0f38bfae26eb8da.svg"),alt:""})}),i.jsxs("button",{className:`disc-player ${m?"is-playing":""}`,onClick:w,"aria-label":m?"Поставить музыку на паузу":"Включить музыку","aria-busy":l,"aria-disabled":l,children:[i.jsx("img",{className:"disc-art",src:B("capybara-radio/winter-album.png"),alt:""}),i.jsxs("span",{className:"disc-info","aria-hidden":"true",children:[i.jsx("span",{className:"disc-state",children:l?"Настраиваем…":m?i.jsxs("span",{className:"disc-equalizer",children:[i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{})]}):"Слушать"}),i.jsx("span",{className:"disc-genre",children:"Зимний лоуфай"}),i.jsx("span",{className:"disc-title",children:"Снежный выходной"}),i.jsxs("span",{className:"disc-time",children:[G(u)," ",i.jsxs("span",{children:["/ ",S?G(S):"0:50"]})]})]})]}),i.jsxs("p",{className:"greeting",children:["С наступающим",i.jsx("br",{}),"Новым годом!"]}),i.jsx("p",{className:b?"error-message":"sr-only",role:"status",children:b||(l?"Настраиваем музыку…":m?"Музыка играет":"Музыка на паузе")})]})}V.createRoot(document.getElementById("root")).render(i.jsx(W,{}));
