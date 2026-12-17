/**
 * Construcción y actualización del Sistema Solar: Sol, planetas, lunas,
 * anillos, auroras, estrellas, Vía Láctea y cinturón de asteroides.
 */
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import * as TX from '../textures/proceduralTextures.js';
import { DEFS, MOONS, SUN_DATA, SUN_R, PROP_EARTH, LEVEL_DY, BELT_LEVEL, MOON_TIME_SCALE, INFO } from '../data/solarData.js';
import * as SH from './shaders.js';

const rad = (d) => d * Math.PI / 180;

export const GAL_N = new THREE.Vector3(0.25, 0.9, 0.36).normalize();
export const GAL_C = (() => { const v = new THREE.Vector3(0.9, -0.2, -0.4); return v.sub(GAL_N.clone().multiplyScalar(v.dot(GAL_N))).normalize(); })();
export const GAL_B = new THREE.Vector3().crossVectors(GAL_N, GAL_C).normalize();

const MOON_TEX = { moon: TX.genMoon, io: TX.genIo, europa: TX.genEuropa, ganymede: TX.genGanymede, callisto: TX.genCallisto, titan: TX.genTitan };

export class SolarSystem {
  constructor({ scene, renderer, sunView, flowTime, getLang, onLabelClick, onLabelHover }) {
    this.scene = scene;
    this.renderer = renderer;
    this.sunView = sunView;
    this.flowTime = flowTime;
    this.getLang = getLang;
    this.onLabelClick = onLabelClick;
    this.onLabelHover = onLabelHover;
    this.bodies = [];
    this.byKey = {};
    this.hitMeshes = [];
    this.planets = [];
    this.moons = [];
    this.auroras = [];
    this.system = new THREE.Group();
    scene.add(this.system);
    this.SPHERE = new THREE.SphereGeometry(1, 72, 48);
    this.HIT_GEO = new THREE.SphereGeometry(1, 12, 8);
    this.HIT_MAT = new THREE.MeshBasicMaterial({ visible: false });
    this.maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.sysE = 0;
    this.stars = null;
    this.sky = null;
    this.belts = [];
    this.beltGroup = new THREE.Group();
    this.system.add(this.beltGroup);
    this._v = new THREE.Vector3();
    this._v2 = new THREE.Vector3();
    this._dJ = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  }

  tex(canvas, srgb = true) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = this.maxAniso;
    return t;
  }

  worldPos(b, out) { return b.anchor.getWorldPosition(out); }

  makeLabel(b) {
    const el = document.createElement('div');
    el.className = 'lbl' + (b.kind === 'moon' ? ' lbl-moon' : '');
    el.style.setProperty('--c', b.color);
    el.innerHTML = '<div class="lbl-in"><i></i><span></span></div>';
    b.labelSpan = el.querySelector('span');
    b.labelSpan.textContent = b.name[this.getLang()];
    el.addEventListener('click', (e) => { e.stopPropagation(); this.onLabelClick(b); });
    el.addEventListener('pointerenter', () => this.onLabelHover(b));
    el.addEventListener('pointerleave', () => this.onLabelHover(null, b));
    const obj = new CSS2DObject(el);
    b.labelEl = el;
    b.labelObj = obj;
    return obj;
  }

  setLang(lang) {
    for (const b of this.bodies) if (b.labelSpan) b.labelSpan.textContent = b.name[lang];
  }

  register(b) {
    this.bodies.push(b);
    this.byKey[b.key] = b;
    b.hit.userData.body = b;
    this.hitMeshes.push(b.hit);
  }

  makeAtmo(params) {
    const [r, g, b, intensity, power] = params;
    const m = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(r, g, b) }, uSunView: this.sunView, uIntensity: { value: intensity }, uPower: { value: power } },
      vertexShader: SH.ATMO_VS, fragmentShader: SH.ATMO_FS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(this.SPHERE, m);
    mesh.scale.setScalar(1.05);
    mesh.renderOrder = 2;
    return mesh;
  }

  ringGeometry(inner, outer, seg = 256) {
    const g = new THREE.RingGeometry(inner, outer, seg, 4);
    const pos = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    g.rotateX(-Math.PI / 2);
    return g;
  }

  addRings(b, canvas, inner, outer, tint, opacity) {
    const t = this.tex(canvas);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: t }, uPlanet: { value: new THREE.Vector3() }, uPlanetR: { value: 1 }, uTint: { value: new THREE.Color(tint[0], tint[1], tint[2]) }, uOpacity: { value: opacity } },
      vertexShader: SH.RING_VS, fragmentShader: SH.RING_FS,
      transparent: true, depthWrite: false, side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(this.ringGeometry(inner, outer), mat);
    mesh.renderOrder = 1;
    b.tilt.add(mesh);
    b.rings.push(mesh);
    b.ringTex = t;
    b.ringRange = [inner, outer];
    return mesh;
  }

  addAurora(b, colorA, colorB, intensity) {
    const geo = new THREE.CylinderGeometry(0.45, 0.40, 0.09, 96, 1, true);
    geo.translate(0, 0.975, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: this.flowTime, uColorA: { value: new THREE.Color(...colorA) }, uColorB: { value: new THREE.Color(...colorB) }, uIntensity: { value: intensity } },
      vertexShader: SH.AURORA_VS, fragmentShader: SH.AURORA_FS,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
    });
    const north = new THREE.Mesh(geo, mat);
    const south = new THREE.Mesh(geo, mat);
    south.rotation.x = Math.PI;
    north.renderOrder = south.renderOrder = 3;
    b.tilt.add(north, south);
    this.auroras.push(north, south);
  }

  /* ------------------------------- Sol ------------------------------- */
  buildSun() {
    const group = new THREE.Group();
    this.scene.add(group);
    const mat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: SH.SUN_VS, fragmentShader: SH.SUN_FS });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat);
    mesh.scale.setScalar(SUN_R);
    mesh.rotation.z = rad(7.25);
    group.add(mesh);
    const glowA = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.tex(TX.genGlow([[0, 'rgba(255,214,150,0.28)'], [0.19, 'rgba(255,190,110,0.42)'], [0.24, 'rgba(255,160,70,0.3)'], [0.45, 'rgba(255,115,40,0.08)'], [1, 'rgba(255,90,20,0)']])),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    glowA.scale.setScalar(SUN_R * 5.2);
    const glowB = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.tex(TX.genGlow([[0, 'rgba(255,200,130,0.5)'], [0.3, 'rgba(255,140,60,0.12)'], [1, 'rgba(255,100,30,0)']])),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.28
    }));
    glowB.scale.setScalar(SUN_R * 12);
    group.add(glowA, glowB);
    const hit = new THREE.Mesh(this.HIT_GEO, this.HIT_MAT);
    hit.scale.setScalar(SUN_R * 1.15);
    group.add(hit);
    const sun = {
      key: 'sun', kind: 'sun', isSun: true, name: SUN_DATA.name, color: SUN_DATA.color, info: INFO.sun,
      anchor: group, group, mesh, mat, glowA, glowB, hit, radius: SUN_R, targetRadius: SUN_R, visuals: [mesh, glowA, glowB]
    };
    const lbl = this.makeLabel(sun);
    lbl.position.set(0, SUN_R * 1.3, 0);
    group.add(lbl);
    this.register(sun);
    this.sun = sun;
    return sun;
  }

  /* ----------------------------- Planetas ---------------------------- */
  buildPlanet(key, opts) {
    const d = DEFS[key];
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(rad(d.inc), rad(d.node), 0, 'YXZ');
    this.system.add(orbitGroup);
    const bodyGroup = new THREE.Group();
    orbitGroup.add(bodyGroup);
    const tilt = new THREE.Group();
    tilt.rotation.z = rad(d.tilt);
    bodyGroup.add(tilt);
    const texMap = opts.texMap || (opts.map ? this.tex(opts.map) : null);
    const material = opts.material || new THREE.MeshStandardMaterial({ map: texMap, roughness: d.rough, metalness: 0 });
    const mesh = new THREE.Mesh(this.SPHERE, material);
    tilt.add(mesh);
    if (d.atmo) tilt.add(this.makeAtmo(d.atmo));

    const w = rad(d.peri - d.node);
    const pts = [];
    for (let i = 0; i < 512; i++) {
      const nu = (i / 512) * Math.PI * 2;
      const r = d.a * (1 - d.e * d.e) / (1 + d.e * Math.cos(nu));
      pts.push(new THREE.Vector3(r * Math.cos(nu + w), 0, -r * Math.sin(nu + w)));
    }
    const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(d.color), transparent: true, opacity: 0.16, depthWrite: false });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    orbitGroup.add(line);
    const hit = new THREE.Mesh(this.HIT_GEO, this.HIT_MAT);
    bodyGroup.add(hit);

    const M = rad((((d.L0 - d.peri) + 360 * this._dJ / d.period) % 360 + 360) % 360);
    const nu0 = M + 2 * d.e * Math.sin(M) + 1.25 * d.e * d.e * Math.sin(2 * M);
    const b = {
      key, kind: 'planet', name: d.name, color: d.color, def: d, info: INFO[key],
      orbitGroup, bodyGroup, tilt, mesh, anchor: bodyGroup, line, lineMat, hit, texMap,
      nu: nu0, w, n: (2 * Math.PI) / d.period, kf: 1 / Math.pow(1 - d.e * d.e, 1.5),
      radius: d.vis, targetRadius: d.vis,
      spinRate: (2 * Math.PI) / (Math.pow(d.dayH, 0.55) * 1.3),
      rings: [], moons: [], visuals: [tilt]
    };
    bodyGroup.add(this.makeLabel(b));
    this.register(b);
    this.planets.push(b);
    this.placePlanet(b);
    return b;
  }

  placePlanet(b) {
    const d = b.def, E = this.sysE;
    const radial = 1 + 0.22 * E;
    const r = d.a * (1 - d.e * d.e) / (1 + d.e * Math.cos(b.nu)) * radial;
    const ang = b.nu + b.w;
    b.bodyGroup.position.set(r * Math.cos(ang), 0, -r * Math.sin(ang));
    b.orbitGroup.position.y = E * LEVEL_DY * d.level;
    b.orbitGroup.rotation.set(rad(d.inc) * (1 - E), rad(d.node), 0, 'YXZ');
    b.line.scale.setScalar(radial);
  }

  buildEarth() {
    const E = TX.genEarth();
    const dayTex = this.tex(E.day);
    const m = new THREE.MeshStandardMaterial({
      map: dayTex, roughnessMap: this.tex(E.rough, false), roughness: 1, metalness: 0,
      emissiveMap: this.tex(E.night), emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 1.1
    });
    const sunView = this.sunView;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uSunView = sunView;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uSunView;')
        .replace('#include <emissivemap_fragment>', `
#ifdef USE_EMISSIVEMAP
  vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
  float ndlNight = dot( normal, normalize( uSunView + vViewPosition ) );
  totalEmissiveRadiance *= emissiveColor.rgb * ( 1.0 - smoothstep( -0.18, 0.12, ndlNight ) );
#endif`);
    };
    const earth = this.buildPlanet('earth', { material: m, texMap: dayTex });
    const cloudTex = this.tex(E.clouds);
    cloudTex.wrapS = THREE.RepeatWrapping;
    const cm = new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false, roughness: 1, metalness: 0 });
    this.applyFlow(cm, 6, 0.02, 0.035);
    const clouds = new THREE.Mesh(this.SPHERE, cm);
    clouds.scale.setScalar(1.012);
    clouds.renderOrder = 1;
    earth.tilt.add(clouds);
    earth.clouds = clouds;
    this.addAurora(earth, [0.15, 1.0, 0.45], [0.75, 0.25, 1.0], 0.5);
    return earth;
  }

  applyFlow(material, bands, amp, speed) {
    const flowTime = this.flowTime;
    const prev = material.onBeforeCompile;
    material.onBeforeCompile = (shader, r) => {
      if (prev) prev(shader, r);
      shader.uniforms.uFlowTime = flowTime;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uFlowTime;')
        .replace('#include <map_fragment>', SH.FLOW_MAP_FRAGMENT(bands, amp, speed));
    };
  }

  buildJupiter() {
    const texMap = this.tex(TX.genJupiter());
    texMap.wrapS = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial({ map: texMap, roughness: DEFS.jupiter.rough, metalness: 0 });
    this.applyFlow(m, 14, 0.012, 0.03);
    const j = this.buildPlanet('jupiter', { material: m, texMap });
    this.addAurora(j, [0.35, 0.55, 1.0], [0.85, 0.35, 1.0], 0.34);
    return j;
  }

  buildSaturn() {
    const texMap = this.tex(TX.genSaturn());
    const m = new THREE.MeshStandardMaterial({ map: texMap, roughness: DEFS.saturn.rough, metalness: 0 });
    const s = this.buildPlanet('saturn', { material: m, texMap });
    this.addRings(s, TX.genSaturnRing(), 1.20, 2.30, [1.05, 1.0, 0.95], 0.95);
    const u = {
      uRingMap: { value: s.ringTex }, uRingC: { value: new THREE.Vector3() }, uRingN: { value: new THREE.Vector3(0, 1, 0) },
      uRingR: { value: 1 }, uRingIn: { value: 1.2 }, uRingOut: { value: 2.3 }
    };
    s.ringShadowUniforms = u;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n' + SH.RING_SHADOW_VERTEX_DECL)
        .replace('#include <project_vertex>', '#include <project_vertex>\n' + SH.RING_SHADOW_VERTEX);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + SH.RING_SHADOW_FRAG_DECL)
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + SH.RING_SHADOW_FRAG);
    };
    return s;
  }

  buildUranus() {
    const u = this.buildPlanet('uranus', { map: TX.genUranus() });
    this.addRings(u, TX.genUranusRing(), 1.6, 2.05, [0.9, 0.95, 1.0], 0.8);
    return u;
  }

  /* ------------------------------ Lunas ------------------------------ */
  buildMoon(key) {
    const md = MOONS[key];
    const parent = this.byKey[md.parent];
    const eq = new THREE.Group();
    if (key !== 'moon') eq.rotation.z = rad(parent.def.tilt);
    parent.bodyGroup.add(eq);
    const orbit = new THREE.Group();
    orbit.rotation.x = rad(md.inc);
    eq.add(orbit);
    const rot = new THREE.Group();
    rot.rotation.y = Math.random() * Math.PI * 2;
    orbit.add(rot);
    const body = new THREE.Group();
    rot.add(body);
    const texMap = this.tex(MOON_TEX[md.tex]());
    const mesh = new THREE.Mesh(this.SPHERE, new THREE.MeshStandardMaterial({ map: texMap, roughness: 0.96, metalness: 0 }));
    mesh.rotation.y = Math.PI;
    body.add(mesh);
    const pts = [];
    for (let i = 0; i < 128; i++) { const a = (i / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a))); }
    const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(md.color), transparent: true, opacity: 0.16, depthWrite: false });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    orbit.add(line);
    const hit = new THREE.Mesh(this.HIT_GEO, this.HIT_MAT);
    body.add(hit);
    const m = {
      key, kind: 'moon', isMoon: true, name: md.name, color: md.color, md, parent, info: INFO[key],
      anchor: body, body, mesh, rot, line, lineMat, hit, texMap,
      radius: md.vis, targetRadius: md.vis, dist: 4, visuals: [mesh]
    };
    body.add(this.makeLabel(m));
    this.register(m);
    this.moons.push(m);
    parent.moons.push(m);
    return m;
  }

  /* -------------------------- Fondo espacial ------------------------- */
  buildStars(pixelRatio) {
    const N = 9000, rng = TX.mulberry32(5);
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), ph = new Float32Array(N);
    const palette = [[0.62, 0.71, 1.0], [0.72, 0.80, 1.0], [0.84, 0.89, 1.0], [1.0, 1.0, 1.0], [1.0, 0.96, 0.9], [1.0, 0.86, 0.68], [1.0, 0.76, 0.52], [1.0, 0.64, 0.44]];
    const weights = [0.05, 0.08, 0.12, 0.25, 0.2, 0.15, 0.1, 0.05];
    const v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      if (rng() < 0.38) {
        const th = rng() * Math.PI * 2, b = TX.gauss(rng) * 0.12;
        v.copy(GAL_C).multiplyScalar(Math.cos(th) * Math.cos(b)).addScaledVector(GAL_B, Math.sin(th) * Math.cos(b)).addScaledVector(GAL_N, Math.sin(b));
      } else {
        const zz = rng() * 2 - 1, phi = rng() * Math.PI * 2, s = Math.sqrt(1 - zz * zz);
        v.set(s * Math.cos(phi), zz, s * Math.sin(phi));
      }
      v.normalize().multiplyScalar(2000 + rng() * 600);
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
      let pick = rng(), idx = 0;
      while (idx < weights.length - 1 && pick > weights[idx]) { pick -= weights[idx]; idx++; }
      const mag = Math.pow(rng(), 3.2);
      const bright = 0.32 + 0.6 * mag;
      col[i * 3] = palette[idx][0] * bright; col[i * 3 + 1] = palette[idx][1] * bright; col[i * 3 + 2] = palette[idx][2] * bright;
      size[i] = 0.9 + mag * 3.2 + (rng() < 0.01 ? 2.2 : 0);
      ph[i] = rng();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPR: { value: pixelRatio } },
      vertexShader: SH.STAR_VS, fragmentShader: SH.STAR_FS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    pts.renderOrder = -1;
    this.scene.add(pts);
    this.stars = pts;
  }

  buildSky() {
    const mat = new THREE.MeshBasicMaterial({ map: this.tex(TX.genSky(GAL_N, GAL_C)), side: THREE.BackSide, depthWrite: false });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 64, 32), mat);
    sky.renderOrder = -2;
    sky.frustumCulled = false;
    this.scene.add(sky);
    this.sky = sky;
  }

  buildBelt() {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const p = geo.attributes.position, pn = new TX.Perlin(77), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.8 + 0.5 * pn.fbm(v.x * 1.8, v.y * 1.8, v.z * 1.8, 3));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true });
    const rng = TX.mulberry32(13);
    const bands = [[61, 66.5, 900, 1500], [66.5, 72, 900, 1720], [72, 78, 700, 1980]];
    const dummy = new THREE.Object3D(), c = new THREE.Color();
    for (const [r0, r1, count, period] of bands) {
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      for (let i = 0; i < count; i++) {
        const r = TX.lerp(r0, r1, rng()), th = rng() * Math.PI * 2;
        dummy.position.set(r * Math.cos(th), TX.gauss(rng) * 0.9 * (r / 70), -r * Math.sin(th));
        dummy.rotation.set(rng() * 6.283, rng() * 6.283, rng() * 6.283);
        const s = 0.07 + Math.pow(rng(), 4) * 0.45;
        dummy.scale.set(s * (0.7 + rng() * 0.6), s * (0.7 + rng() * 0.6), s * (0.7 + rng() * 0.6));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        const g = 0.3 + rng() * 0.32;
        c.setRGB(g * 1.06, g * 0.96, g * 0.86);
        mesh.setColorAt(i, c);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      mesh.frustumCulled = false;
      this.beltGroup.add(mesh);
      this.belts.push({ mesh, period });
    }
  }

  /* ---------------------------- Escalas ------------------------------ */
  setVisualScale(on) {
    for (const b of this.bodies) {
      if (b.def) b.targetRadius = on ? b.def.vis : b.def.rel * PROP_EARTH;
      else if (b.md) b.targetRadius = on ? b.md.vis : b.md.rel * PROP_EARTH;
    }
  }

  /* --------------------------- Actualización ------------------------- */
  update(dt, dDays, spinFactor, camera, labelsActive) {
    const kR = Math.min(1, dt * 3);
    const sun = this.sun;
    sun.mat.uniforms.uTime.value += dt;
    sun.mesh.rotation.y += (2 * Math.PI / 25.4) * dDays;

    for (const b of this.planets) {
      const d = b.def;
      const f = 1 + d.e * Math.cos(b.nu);
      b.nu += b.n * dDays * f * f * b.kf;
      this.placePlanet(b);
      b.mesh.rotation.y += b.spinRate * dt * spinFactor;
      b.radius += (b.targetRadius - b.radius) * kR;
      b.tilt.scale.setScalar(b.radius);
      b.hit.scale.setScalar(Math.max(b.radius * 1.35, 2.2));
      b.labelObj.position.set(0, b.radius * 1.12 + 0.5, 0);
    }
    const earth = this.byKey.earth;
    if (earth && earth.clouds) earth.clouds.rotation.y += earth.spinRate * dt * spinFactor * 0.18;

    for (const m of this.moons) {
      m.radius += (m.targetRadius - m.radius) * kR;
      if (m.key === 'moon') {
        m.dist = m.parent.radius * 2.3 + 0.8;
        m.rot.rotation.y += (2 * Math.PI / m.md.period) * dDays;
      } else {
        m.dist = m.parent.radius * m.md.distK + m.radius;
        m.rot.rotation.y += (2 * Math.PI / m.md.period) * dDays * MOON_TIME_SCALE;
      }
      m.body.position.set(m.dist, 0, 0);
      m.mesh.scale.setScalar(m.radius);
      m.hit.scale.setScalar(Math.max(m.radius * 1.6, 0.9));
      m.line.scale.setScalar(m.dist);
      m.labelObj.position.set(0, m.radius * 1.2 + 0.35, 0);
    }

    const E = this.sysE;
    this.beltGroup.position.y = E * LEVEL_DY * BELT_LEVEL;
    this.beltGroup.scale.set(1 + 0.22 * E, 1, 1 + 0.22 * E);
    for (const bt of this.belts) bt.mesh.rotation.y += (2 * Math.PI / bt.period) * dDays;

    this.scene.updateMatrixWorld();

    for (const b of this.planets) {
      if (!b.rings.length) continue;
      this.worldPos(b, this._v);
      for (const rg of b.rings) {
        rg.material.uniforms.uPlanet.value.copy(this._v);
        rg.material.uniforms.uPlanetR.value = b.radius;
      }
      if (b.ringShadowUniforms) {
        const u = b.ringShadowUniforms;
        u.uRingC.value.copy(this._v);
        u.uRingN.value.set(0, 1, 0).applyQuaternion(b.tilt.getWorldQuaternion(new THREE.Quaternion()));
        u.uRingR.value = b.radius;
      }
    }

    for (const m of this.moons) {
      this.worldPos(m.parent, this._v);
      const near = camera.position.distanceTo(this._v) < m.parent.radius * 16 + 40;
      m.labelEl.classList.toggle('dim', !near || !labelsActive);
    }
  }
}
