/** Shaders GLSL de la escena. */

export const NOISE_GLSL = /* glsl */`
vec3 mod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}`;

export const SUN_VS = /* glsl */`
varying vec3 vPos; varying vec3 vN; varying vec3 vV;
void main(){
  vPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = mv.xyz;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

export const SUN_FS = /* glsl */`
uniform float uTime;
varying vec3 vPos; varying vec3 vN; varying vec3 vV;
${NOISE_GLSL}
float fbm3(vec3 p){ float s=0.0, a=0.5; for(int i=0;i<3;i++){ s+=a*snoise(p); p*=2.03; a*=0.5; } return s; }
float fbm4(vec3 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*snoise(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec3 p = normalize(vPos);
  float t = uTime * 0.045;
  vec3 q = vec3(fbm3(p*2.2 + vec3(t, 0.0, 0.0)), fbm3(p*2.2 + vec3(5.2, t*1.3, 1.7)), fbm3(p*2.2 + vec3(1.3, 2.8, -t)));
  float n = fbm4(p*3.0 + q*1.6 + vec3(0.0, t*2.0, 0.0));
  float cells = snoise(p*30.0 + vec3(t*3.0));
  float v = 0.58 + 0.5*n + 0.07*cells;
  vec3 c1 = vec3(0.80, 0.20, 0.02);
  vec3 c2 = vec3(1.00, 0.56, 0.10);
  vec3 c3 = vec3(1.00, 0.86, 0.52);
  vec3 col = mix(c1, c2, smoothstep(0.15, 0.6, v));
  col = mix(col, c3, smoothstep(0.62, 1.05, v));
  float mu = clamp(abs(dot(normalize(vN), normalize(-vV))), 0.0, 1.0);
  col *= mix(0.5, 1.0, pow(mu, 0.45));
  col += vec3(1.0, 0.45, 0.08) * pow(1.0 - mu, 3.0) * 0.55;
  gl_FragColor = vec4(col * 1.4, 1.0);
}`;

export const ATMO_VS = /* glsl */`
varying vec3 vN; varying vec3 vP;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vP = mv.xyz;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

export const ATMO_FS = /* glsl */`
uniform vec3 uColor; uniform vec3 uSunView; uniform float uPower; uniform float uIntensity;
varying vec3 vN; varying vec3 vP;
void main(){
  vec3 V = normalize(-vP);
  vec3 N = normalize(vN);
  float ndv = max(dot(N, V), 0.0);
  float fres = pow(1.0 - ndv, uPower);
  float edge = smoothstep(0.0, 0.3, ndv);
  vec3 L = normalize(uSunView - vP);
  float sun = smoothstep(-0.25, 0.55, dot(N, L));
  float a = fres * edge * uIntensity * sun;
  gl_FragColor = vec4(uColor, clamp(a, 0.0, 1.0));
}`;

export const RING_VS = /* glsl */`
varying vec2 vUv; varying vec3 vWorld;
void main(){
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/* Sombra del planeta proyectada sobre los anillos + penumbra suave */
export const RING_FS = /* glsl */`
uniform sampler2D uMap; uniform vec3 uPlanet; uniform float uPlanetR; uniform vec3 uTint; uniform float uOpacity;
varying vec2 vUv; varying vec3 vWorld;
void main(){
  vec4 tex = texture2D(uMap, vec2(vUv.x, 0.5));
  vec3 toSun = normalize(-uPlanet);
  vec3 d = vWorld - uPlanet;
  float along = dot(d, toSun);
  float perp = length(d - along * toSun);
  float shadow = 1.0;
  if (along < 0.0) shadow = mix(0.08, 1.0, smoothstep(uPlanetR * 0.9, uPlanetR * 1.08, perp));
  gl_FragColor = vec4(tex.rgb * uTint * shadow, tex.a * uOpacity);
}`;

export const STAR_VS = /* glsl */`
attribute float aSize; attribute vec3 aColor; attribute float aPhase;
uniform float uTime; uniform float uPR;
varying vec3 vColor; varying float vTw;
void main(){
  vColor = aColor;
  vTw = 0.78 + 0.22 * sin(uTime * (0.8 + aPhase * 2.2) + aPhase * 40.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uPR;
  gl_Position = projectionMatrix * mv;
}`;

export const STAR_FS = /* glsl */`
varying vec3 vColor; varying float vTw;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = pow(smoothstep(0.5, 0.0, d), 1.7);
  gl_FragColor = vec4(vColor * vTw, a);
}`;

/* Cortina de aurora polar animada */
export const AURORA_VS = /* glsl */`
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const AURORA_FS = /* glsl */`
uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; uniform float uIntensity;
varying vec2 vUv;
void main(){
  float x = vUv.x * 6.2831853;
  float n = sin(x * 9.0 + uTime * 0.55) * 0.5 + 0.5;
  n *= sin(x * 23.0 - uTime * 1.05) * 0.35 + 0.65;
  n *= sin(x * 3.0 + uTime * 0.2) * 0.3 + 0.7;
  float h = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.3, 1.0, vUv.y));
  vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.9, vUv.y));
  float a = n * h * uIntensity;
  gl_FragColor = vec4(col, a);
}`;

/* Flujo zonal de bandas/nubes (flow map de dos fases, sin acumulación de distorsión) */
export const FLOW_MAP_FRAGMENT = (bands, amp, speed) => /* glsl */`
#ifdef USE_MAP
  vec2 fuv = vMapUv;
  float jet = sin(fuv.y * 3.14159265 * ${bands.toFixed(1)}) * 0.65 + sin(fuv.y * 3.14159265 * ${(bands * 2.3).toFixed(1)}) * 0.35;
  float ph0 = fract(uFlowTime * ${speed.toFixed(3)});
  float ph1 = fract(uFlowTime * ${speed.toFixed(3)} + 0.5);
  vec4 s0 = texture2D(map, fuv + vec2(jet * ${amp.toFixed(4)} * ph0, 0.0));
  vec4 s1 = texture2D(map, fuv + vec2(jet * ${amp.toFixed(4)} * ph1, 0.0));
  float fb = abs((0.5 - ph0) / 0.5);
  vec4 sampledDiffuseColor = mix(s0, s1, fb);
  diffuseColor *= sampledDiffuseColor;
#endif`;

/* Sombra de los anillos sobre el globo de Saturno */
export const RING_SHADOW_VERTEX_DECL = 'varying vec3 vRingWorld;';
export const RING_SHADOW_VERTEX = 'vRingWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;';
export const RING_SHADOW_FRAG_DECL = /* glsl */`
varying vec3 vRingWorld;
uniform sampler2D uRingMap; uniform vec3 uRingC; uniform vec3 uRingN; uniform float uRingR; uniform float uRingIn; uniform float uRingOut;`;
export const RING_SHADOW_FRAG = /* glsl */`
{
  vec3 Ld = normalize(-vRingWorld);
  float dn = dot(Ld, uRingN);
  if (abs(dn) > 1e-4) {
    float tt = dot(uRingC - vRingWorld, uRingN) / dn;
    if (tt > 0.0) {
      vec3 hp = vRingWorld + Ld * tt;
      float rr = length(hp - uRingC) / uRingR;
      if (rr > uRingIn && rr < uRingOut) {
        float ra = texture2D(uRingMap, vec2((rr - uRingIn) / (uRingOut - uRingIn), 0.5)).a;
        diffuseColor.rgb *= 1.0 - ra * 0.72;
      }
    }
  }
}`;
