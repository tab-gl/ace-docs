import{j as g,c as E}from"./cn.BXYfAMIJ.js";import{r as _}from"./theme.aaU55vRu.js";import"./framework.BseHqgge.js";const F=`
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,P=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.6;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = u_time * 0.22;

  vec2 drift = vec2(
    sin(t) + 0.6 * sin(t * 1.7 + 1.3),
    cos(t * 0.8) + 0.6 * cos(t * 1.3 + 2.1)
  );

  vec2 p = vec2(uv.x * 1.8, uv.y * 1.0) + drift * 0.7;

  vec2 q = vec2(fbm(p + drift), fbm(p + vec2(3.2, 1.5) - drift));
  float f = fbm(p + 1.2 * q);

  float g = clamp(1.0 - uv.y, 0.0, 1.0);
  float anchor = smoothstep(0.0, 0.3, uv.y);
  float shade = clamp(g + (f - 0.5) * 0.8 * anchor, 0.0, 1.0);

  vec3 white = vec3(0.99, 1.0, 1.0);
  vec3 light = mix(white, u_color, 0.5);
  vec3 dark = u_color;

  vec3 col = white;
  col = mix(col, light, smoothstep(0.28, 0.52, shade));
  col = mix(col, dark, smoothstep(0.58, 0.88, shade));

  float edge = smoothstep(0.5, 0.49, distance(uv, vec2(0.5)));

  gl_FragColor = vec4(col * edge, edge);
}
`;function T(r){let t=r.replace("#","").trim();t.length===3&&(t=t[0]+t[0]+t[1]+t[1]+t[2]+t[2]);const i=parseInt(t,16);return t.length!==6||Number.isNaN(i)?[.1,.45,.95]:[(i>>16&255)/255,(i>>8&255)/255,(i&255)/255]}function A(r,t,i){const a=r.createShader(t);return a?(r.shaderSource(a,i),r.compileShader(a),r.getShaderParameter(a,r.COMPILE_STATUS)?a:(console.error(r.getShaderInfoLog(a)),r.deleteShader(a),null)):null}const N=({size:r=240,color:t="#1A73F2",className:i,style:a,...x})=>{const u=_.useRef(null);return _.useEffect(()=>{const c=u.current;if(!c)return;const e=c.getContext("webgl",{antialias:!0,alpha:!0});if(!e)return;const o=e.createProgram(),f=A(e,e.VERTEX_SHADER,F),s=A(e,e.FRAGMENT_SHADER,P);if(!o||!f||!s)return;if(e.attachShader(o,f),e.attachShader(o,s),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS)){console.error(e.getProgramInfoLog(o));return}e.useProgram(o);const l=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,l),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const m=e.getAttribLocation(o,"a_pos");e.enableVertexAttribArray(m),e.vertexAttribPointer(m,2,e.FLOAT,!1,0,0);const R=e.getUniformLocation(o,"u_resolution"),S=e.getUniformLocation(o,"u_time");e.uniform3f(e.getUniformLocation(o,"u_color"),...T(t));const b=Math.min(window.devicePixelRatio||1,2),n=Math.round(r*b);c.width=n,c.height=n,e.viewport(0,0,n,n),e.uniform2f(R,n,n);const d=window.matchMedia("(prefers-reduced-motion: reduce)").matches,h=performance.now();let v=0;const p=w=>{e.uniform1f(S,d?0:(w-h)/1e3),e.drawArrays(e.TRIANGLES,0,6),d||(v=requestAnimationFrame(p))};return p(h),()=>{cancelAnimationFrame(v),e.deleteProgram(o),e.deleteShader(f),e.deleteShader(s),e.deleteBuffer(l)}},[r,t]),g.jsx("div",{"data-slot":"fluid-orb",className:E("relative overflow-hidden rounded-full",i),style:{width:r,height:r,...a},...x,children:g.jsx("canvas",{ref:u,className:"h-full w-full"})})};export{N as default};
