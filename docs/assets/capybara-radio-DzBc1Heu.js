import{r as b,j as s,c as U}from"./client-DUeHcXHK.js";const V=76,R=60/V,F=16,G=F*4*R,L=n=>440*2**((n-69)/12);async function X(){const u=Math.round(G*32e3),o=new OfflineAudioContext(2,u*2,32e3),c=o.createGain();c.gain.value=.6;const p=o.createBiquadFilter();p.type="lowpass",p.frequency.value=5600;const T=o.createDynamicsCompressor();T.threshold.value=-18,T.knee.value=16,T.ratio.value=4,c.connect(p).connect(T).connect(o.destination);let A=7319;const g=()=>(A=A*1664525+1013904223>>>0)/4294967296,e=o.createBuffer(1,32e3,32e3),w=e.getChannelData(0);for(let t=0;t<w.length;t++)w[t]=g()*2-1;const E=o.createBuffer(2,32e3*2,32e3);for(let t=0;t<2;t++){const i=E.getChannelData(t);for(let d=0;d<i.length;d++)i[d]=(g()*2-1)*(1-d/i.length)**3}const S=o.createConvolver();S.buffer=E;const j=o.createGain();j.gain.value=.18,S.connect(j).connect(c);function y(t,i,d,r,a="keys",l=0){const h=o.createOscillator(),N=o.createGain(),D=o.createStereoPanner();if(D.pan.value=l,h.type=a==="bass"?"triangle":"sine",h.frequency.value=L(t),N.gain.setValueAtTime(0,i),N.gain.linearRampToValueAtTime(r,i+.018),N.gain.exponentialRampToValueAtTime(1e-4,i+d),h.connect(N).connect(D).connect(c),a!=="bass"){D.connect(S);const m=o.createOscillator(),_=o.createGain();m.frequency.value=L(t)*2.003,_.gain.setValueAtTime(r*.25,i),_.gain.exponentialRampToValueAtTime(1e-4,i+d*.42),m.connect(_).connect(D),m.start(i),m.stop(i+d)}h.start(i),h.stop(i+d)}function f(t,i,d=1){const r=o.createGain();if(r.connect(c),i==="kick"){const a=o.createOscillator();a.frequency.setValueAtTime(115,t),a.frequency.exponentialRampToValueAtTime(42,t+.13),r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.48*d,t+.006),r.gain.exponentialRampToValueAtTime(1e-4,t+.32),a.connect(r),a.start(t),a.stop(t+.34)}else{const a=o.createBufferSource(),l=o.createBiquadFilter();a.buffer=e,l.type="bandpass",l.frequency.value=i==="snare"?1700:6900,l.Q.value=.65;const h=i==="snare"?.16:.055;r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime((i==="snare"?.2:.055)*d,t+.004),r.gain.exponentialRampToValueAtTime(1e-4,t+h),a.connect(l).connect(r),a.start(t),a.stop(t+h)}}const v=[[60,64,67,71,74],[57,60,64,67,71],[53,57,60,64,67],[55,59,62,65,69]],x=[36,33,29,31],M=[[76,79,74,71],[72,76,71,67],[69,72,76,74],[71,74,69,67]];for(let t=0;t<F*2;t++){const i=t%F,d=Math.floor(i/2)%4,r=t*4*R;for(const a of[0,2.6])v[d].forEach((l,h)=>y(l,r+a*R+h*.012,2.2,.052,"keys",(h-2)*.13));y(x[d],r,R*1.8,.16,"bass"),y(x[d]+(i%2?7:0),r+R*2.5,R*1.25,.11,"bass");for(const a of[0,2,...i%2?[3.5]:[]])f(r+a*R,"kick",a===3.5?.55:1);for(const a of[1.04,3.04])f(r+a*R,"snare");for(let a=0;a<8;a++)f(r+(a*.5+(a%2?.08:0))*R,"hat",a%2?.65:1);i%4!==3&&M[d].forEach((a,l)=>{l===2&&i%2||y(a+(i>=8&&l===3?12:0),r+(.65+l*.8)*R,1.8,.052,"keys",.25)})}const I=await o.startRendering(),P=new AudioBuffer({numberOfChannels:2,length:u,sampleRate:32e3});for(let t=0;t<2;t++)P.copyToChannel(I.getChannelData(t).subarray(u),t);return P}function O(){const n=new AudioContext,u=n.createGain();u.gain.value=.55,u.connect(n.destination);let o,c,p=0,T=!1;return{async play(){await n.resume(),o||(o=X());const A=await o;T||(c||(c=n.createBufferSource(),c.buffer=A,c.loop=!0,c.connect(u),p=n.currentTime,c.start()),await n.resume())},pause:()=>n.suspend(),time:()=>c?Math.max(0,n.currentTime-p):0,duration:()=>G,volume(A){u.gain.setTargetAtTime(A,n.currentTime,.04)},dispose(){T=!0,c==null||c.stop(),n.close()}}}const q=`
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
}`;function z({src:n,radio:u,reducedMotion:o}){const c=b.useRef(null),p=b.useRef({reducedMotion:o});p.current={reducedMotion:o};const[T,A]=b.useState(!1);return b.useEffect(()=>{const g=c.current,e=g.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power"});if(!e)return;let w=!1,E=0,S=0,j=0,y=0;const f=[],v=(r,a)=>{const l=e.createShader(r);if(f.push(l),e.shaderSource(l,a),e.compileShader(l),!e.getShaderParameter(l,e.COMPILE_STATUS))throw Error("Scene shader failed");return l},x=e.createProgram();let M,I,P;const t=new Image,i=()=>{w=!0,cancelAnimationFrame(E),P==null||P.disconnect(),t.onload=null,M&&e.deleteBuffer(M),I&&e.deleteTexture(I),f.forEach(r=>e.deleteShader(r)),e.deleteProgram(x)};try{if(e.attachShader(x,v(e.VERTEX_SHADER,q)),e.attachShader(x,v(e.FRAGMENT_SHADER,$)),e.linkProgram(x),!e.getProgramParameter(x,e.LINK_STATUS))throw Error("Scene program failed");e.useProgram(x),M=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,M),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const r=e.getAttribLocation(x,"position");e.enableVertexAttribArray(r),e.vertexAttribPointer(r,2,e.FLOAT,!1,0,0);const a=Object.fromEntries(["viewport","imageSize","ambient","music","moving"].map(m=>[m,e.getUniformLocation(x,m)]));let l=0,h=0;const N=()=>{var m;e.uniform2f(a.viewport,l,h),e.uniform2f(a.imageSize,t.naturalWidth,t.naturalHeight),e.uniform1f(a.ambient,S),e.uniform1f(a.music,((m=u.current)==null?void 0:m.time())||0),e.uniform1f(a.moving,p.current.reducedMotion?0:1),e.drawArrays(e.TRIANGLES,0,6)},D=m=>{if(w)return;E=requestAnimationFrame(D);const _=j?Math.min((m-j)/1e3,.1):0;j=m,!document.hidden&&(p.current.reducedMotion||(S+=_),!(m-y<(p.current.reducedMotion?1e3:1e3/30))&&(y=m,N()))};t.onload=()=>{if(w)return;I=e.createTexture(),e.bindTexture(e.TEXTURE_2D,I),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t);const m=()=>{l=g.clientWidth,h=g.clientHeight;const _=Math.min(devicePixelRatio||1,1.5);g.width=Math.round(l*_),g.height=Math.round(h*_),e.viewport(0,0,g.width,g.height),N()};P=new ResizeObserver(m),P.observe(g),m(),A(!0),E=requestAnimationFrame(D)},t.src=n}catch{i()}const d=r=>{r.preventDefault(),cancelAnimationFrame(E),A(!1)};return g.addEventListener("webglcontextlost",d),()=>{i(),g.removeEventListener("webglcontextlost",d)}},[n,u]),s.jsxs(s.Fragment,{children:[s.jsx("img",{className:"landscape",src:n,alt:"Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой",fetchPriority:"high"}),s.jsx("canvas",{className:"living-scene",ref:c,"aria-hidden":"true",style:{visibility:T?"visible":"hidden"}})]})}const B=n=>`./assets/${n}`,C=n=>`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`;function k(){const n=b.useRef(null),[u,o]=b.useState(!1),[c,p]=b.useState(!1),[T,A]=b.useState(""),[g,e]=b.useState(0),[w,E]=b.useState(0),[S,j]=b.useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);b.useEffect(()=>()=>{var f;return(f=n.current)==null?void 0:f.dispose()},[]),b.useEffect(()=>{if(!u)return;const f=()=>{const x=n.current.duration();E(x),e(n.current.time()%x)};f();const v=setInterval(f,250);return()=>clearInterval(v)},[u]),b.useEffect(()=>{const f=matchMedia("(prefers-reduced-motion: reduce)"),v=()=>j(f.matches);return f.addEventListener("change",v),()=>f.removeEventListener("change",v)},[]);async function y(){var f;if(!c){p(!0),A("");try{n.current||(n.current=O()),E(n.current.duration()),u?await n.current.pause():await n.current.play(),o(!u)}catch{A("Не удалось включить музыку. Нажмите на сцену ещё раз."),(f=n.current)==null||f.dispose(),n.current=null,o(!1)}finally{p(!1)}}}return s.jsxs("main",{className:"radio-scene",children:[s.jsx(z,{src:B("capybara-radio/winter.png"),radio:n,reducedMotion:S}),!S&&s.jsx("div",{className:"snowfall","aria-hidden":"true",children:Array.from({length:32},(f,v)=>s.jsx("i",{style:{"--x":`${v*37.7%100}%`,"--size":`${2+v%4}px`,"--duration":`${14+v%11}s`,"--delay":`${-v*2.3}s`,"--drift":`${40+v%5*15}px`,"--opacity":.2+v%4*.15}},v))}),s.jsx("div",{className:"scene-control",onClick:y,"aria-hidden":"true"}),s.jsx("a",{className:"brand",href:"./index.html","aria-label":"На главную — Т-Банк",children:s.jsx("img",{src:B("a0f38bfae26eb8da.svg"),alt:""})}),s.jsxs("button",{className:`disc-player ${u?"is-playing":""}`,onClick:y,"aria-label":u?"Поставить музыку на паузу":"Включить музыку","aria-busy":c,"aria-disabled":c,children:[s.jsx("img",{className:"disc-art",src:B("capybara-radio/winter-album.png"),alt:""}),s.jsxs("span",{className:"disc-info","aria-hidden":"true",children:[s.jsx("span",{className:"disc-state",children:c?"Настраиваем…":u?s.jsxs("span",{className:"disc-equalizer",children:[s.jsx("i",{}),s.jsx("i",{}),s.jsx("i",{}),s.jsx("i",{}),s.jsx("i",{})]}):"Слушать"}),s.jsx("span",{className:"disc-genre",children:"Зимний лоуфай"}),s.jsx("span",{className:"disc-title",children:"Снежный выходной"}),s.jsxs("span",{className:"disc-time",children:[C(g)," ",s.jsxs("span",{children:["/ ",w?C(w):"0:50"]})]})]})]}),s.jsxs("p",{className:"greeting",children:["С наступающим",s.jsx("br",{}),"Новым годом!"]}),s.jsx("p",{className:T?"error-message":"sr-only",role:"status",children:T||(c?"Настраиваем музыку…":u?"Музыка играет":"Музыка на паузе")})]})}U.createRoot(document.getElementById("root")).render(s.jsx(k,{}));
