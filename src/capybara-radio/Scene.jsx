import React, { useEffect, useRef, useState } from 'react';

// A continuous local image deformation keeps the neck and background joined.
// The beat comes from the actual audio clock; no independent CSS rhythm can drift.
const VERTEX = `
attribute vec2 position;
varying vec2 screen;
void main(){screen=vec2((position.x+1.0)*0.5,(1.0-position.y)*0.5);gl_Position=vec4(position,0.0,1.0);}`;
const FRAGMENT = `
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
}`;

export function Scene({ src, radio, reducedMotion }) {
  const canvas = useRef(null);
  const settings = useRef({ reducedMotion });
  settings.current = { reducedMotion };
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = canvas.current;
    const gl = element.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    let disposed = false, frame = 0, elapsed = 0, last = 0, lastDraw = 0;
    const shaders = [];
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      shaders.push(shader); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error('Scene shader failed');
      return shader;
    };
    const program = gl.createProgram();
    let vertices, texture, observer;
    const image = new Image();
    const cleanup = () => {
      disposed = true; cancelAnimationFrame(frame); observer?.disconnect(); image.onload = null;
      if (vertices) gl.deleteBuffer(vertices);
      if (texture) gl.deleteTexture(texture);
      shaders.forEach(shader => gl.deleteShader(shader)); gl.deleteProgram(program);
    };
    try {
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Scene program failed');
      gl.useProgram(program);
      vertices = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      const uniforms = Object.fromEntries(['viewport','imageSize','ambient','music','moving'].map(key => [key,gl.getUniformLocation(program,key)]));
      let width = 0, height = 0;
      const draw = () => {
        gl.uniform2f(uniforms.viewport, width, height);
        gl.uniform2f(uniforms.imageSize, image.naturalWidth, image.naturalHeight);
        gl.uniform1f(uniforms.ambient, elapsed);
        gl.uniform1f(uniforms.music, radio.current?.time() || 0);
        gl.uniform1f(uniforms.moving, settings.current.reducedMotion ? 0 : 1);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };
      const tick = (now) => {
        if (disposed) return;
        frame = requestAnimationFrame(tick);
        const delta = last ? Math.min((now-last)/1000,0.1) : 0;
        last = now;
        if (document.hidden) return;
        if (!settings.current.reducedMotion) elapsed += delta;
        // Ambient illustration needs only 30 fps, and one static draw per second in Reduce Motion.
        if (now-lastDraw < (settings.current.reducedMotion ? 1000 : 1000/30)) return;
        lastDraw=now; draw();
      };
      image.onload = () => {
        if (disposed) return;
        texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        const resize = () => {
          width = element.clientWidth; height = element.clientHeight;
          const dpr = Math.min(devicePixelRatio || 1,1.5);
          element.width = Math.round(width*dpr); element.height = Math.round(height*dpr);
          gl.viewport(0,0,element.width,element.height); draw();
        };
        observer = new ResizeObserver(resize); observer.observe(element); resize();
        setReady(true); frame=requestAnimationFrame(tick);
      };
      image.src = src;
    } catch { cleanup(); }
    const lost = (event) => { event.preventDefault(); cancelAnimationFrame(frame); setReady(false); };
    element.addEventListener('webglcontextlost',lost);
    return () => { cleanup(); element.removeEventListener('webglcontextlost',lost); };
  }, [src, radio]);
  return <>
    <img className="landscape" src={src} alt="Капибара в жёлтом пуховике и наушниках отдыхает на заснеженном холме рядом с радио и нарядной ёлкой" fetchPriority="high" />
    <canvas className="living-scene" ref={canvas} aria-hidden="true" style={{ visibility:ready?'visible':'hidden' }} />
  </>;
}
