/**
 * Sistema Solar 3D · Vista Explosionada
 * Punto de entrada: renderizador, cámara, postproceso, bucle y orquestación.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';

import { UI, LAYERS, SELECTOR, fmt } from './data/solarData.js';
import * as TX from './textures/proceduralTextures.js';
import { SolarSystem } from './scene/buildSolarSystem.js';
import { SystemGuides, Anatomy } from './scene/buildExplodedLayers.js';
import { SizeComparator } from './scene/sizeComparator.js';
import { SpaceAudio } from './audio/spaceAudio.js';
import { HUDController } from './ui/hudController.js';

window.__solarBoot = true;

/* ------------------------------- Constantes ------------------------------- */
const TOUR = SELECTOR.slice();
const TOUR_DWELL = 7.5;
const SPEEDS = [0.1, 0.5, 1, 5, 10, 25, 50];
const DAYS_PER_SEC = 3;
const START_MS = Date.now();
const UP = new THREE.Vector3(0, 1, 0);
const OVERVIEW = { pos: new THREE.Vector3(-60, 205, 365), target: new THREE.Vector3(0, 0, 0) };
const EXPLODED_VIEW = { pos: new THREE.Vector3(-235, 215, 330), target: new THREE.Vector3(0, 62, 0) };

const $ = (s) => document.querySelector(s);
const clamp = THREE.MathUtils.clamp;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'es' || q === 'en') return q;
  try { const s = localStorage.getItem('solar-lang'); if (s === 'es' || s === 'en') return s; } catch (e) { /* almacenamiento no disponible */ }
  return 'es';
}

/* --------------------------------- Estado --------------------------------- */
const state = {
  lang: initialLang(),
  speed: 1, targetSpeed: 1, lastSpeed: 1, simDays: 0,
  focus: null, follow: null, prevP: new THREE.Vector3(), trans: null, tour: null,
  hover: null, labelHover: null, layerHover: null, ready: false, viewShift: 0,
  labels: true, projector: false, compareOpen: false,
  sysE: 0, anaE: 0, xAnim: null, anatomy: false, pendingAnatomy: null, anaZoom: 1, anaLastE: 0
};
const t = (k) => UI[state.lang][k];

const ldText = $('#ldText'), ldFill = $('#ldFill');
document.documentElement.lang = state.lang;
ldText.textContent = UI[state.lang].steps[0];
$('#ldSub').textContent = UI[state.lang].loaderSub;
$('#ldTitle').textContent = UI[state.lang].title;

/* ------------------------- Renderizador y escena -------------------------- */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
let PR = Math.min(window.devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
$('#scene').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.5, 10000);
camera.position.set(0, 900, 1600);
scene.add(camera);

const headlight = new THREE.DirectionalLight(0xffffff, 0);
headlight.position.set(3, 4, 2);
const headTarget = new THREE.Object3D();
headTarget.position.set(0, 0, -10);
camera.add(headlight, headTarget);
headlight.target = headTarget;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.6;
controls.zoomSpeed = 0.9;
controls.panSpeed = 0.7;
controls.screenSpacePanning = true;
controls.minDistance = 12;
controls.maxDistance = 1500;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.enabled = false;

const rtSamples = renderer.capabilities.isWebGL2 ? (PR > 1.4 ? 2 : 4) : 0;
const composerRT = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: rtSamples });
const composer = new EffectComposer(renderer, composerRT);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.0, 0.55, 0.86);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(innerWidth, innerHeight);
labelRenderer.domElement.id = 'labels';
document.body.appendChild(labelRenderer.domElement);

scene.add(new THREE.PointLight(0xfff1dc, 3.4, 0, 0));
scene.add(new THREE.AmbientLight(0x30405a, 0.55));

const sunView = { value: new THREE.Vector3() };
const flowTime = { value: 0 };

const system = new SolarSystem({
  scene, renderer, sunView, flowTime,
  getLang: () => state.lang,
  onLabelClick: (b) => focusBody(b),
  onLabelHover: (b, leaving) => { if (b) state.labelHover = b; else if (state.labelHover === leaving) state.labelHover = null; }
});
let guides = null, anatomy = null, comparator = null;
const audio = new SpaceAudio();

const app = {
  lang: state.lang, state, system,
  togglePlay, toggleTour, stopTour, resetView, selectLayer, toggleAnatomy, openCompare, closeCompare, setCompare,
  setOrbits, setLabels, setScale, capture, toggleAudio, setProjector, setLang, setExplodeValue, toggleExplode, setExplodeMode,
  focusBody, setSpeed
};
const hud = new HUDController(app);

const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3(), tmpV4 = new THREE.Vector3();

/* ------------------------------ Cámara ------------------------------------ */
function flyTo(getEnd, dur, onDone) {
  const end = getEnd();
  const fromPos = camera.position.clone(), fromTarget = controls.target.clone();
  const span = fromPos.distanceTo(end.pos);
  state.trans = { t: 0, dur, fromPos, fromTarget, getEnd, onDone, arc: Math.min(span * 0.22, 160) };
  state.follow = null;
  controls.enabled = false;
}

function focusDistance(b) {
  if (b.isSun) return 58;
  const r = b.targetRadius;
  if (b.isMoon) return r * 5 + 0.6;
  const k = b.key === 'saturn' ? 7.2 : b.key === 'uranus' ? 5.6 : 4.8;
  return r * k + 1.4;
}

function focusBody(b, opts = {}) {
  if (!b) return;
  if (!opts.fromTour) stopTour();
  if (state.anatomy && anatomy.body !== b) closeAnatomy(false);
  hud.hideHint();
  state.focus = b;
  const P = system.worldPos(b, new THREE.Vector3());
  let dir;
  if (b.isSun) {
    dir = new THREE.Vector3(0.35, 0.32, 1).normalize();
  } else {
    // Iluminación 3/4 lateral: el Sol queda fuera de cuadro, sin contraluz.
    const toSun = P.clone().negate().normalize();
    const side = new THREE.Vector3().crossVectors(UP, toSun).normalize();
    dir = toSun.multiplyScalar(0.5).add(side.multiplyScalar(0.86)).add(new THREE.Vector3(0, 0.3, 0)).normalize();
  }
  const offset = dir.multiplyScalar(opts.dist || focusDistance(b));
  const travel = camera.position.distanceTo(P.clone().add(offset));
  const dur = opts.dur || clamp(1.6 + travel / 260, 1.8, 3.4);
  flyTo(() => {
    const p = system.worldPos(b, tmpV);
    return { pos: tmpV2.copy(p).add(offset), target: tmpV3.copy(p) };
  }, dur, () => {
    state.follow = b;
    system.worldPos(b, state.prevP);
    controls.enablePan = false;
  });
  hud.setActive(b);
  if (!opts.keepCard) hud.showBody(b);
  hud.updateExplodeUI();
  audio.blip();
}

function resetView(opts = {}) {
  if (!opts.fromTour) stopTour();
  if (state.anatomy) closeAnatomy(false);
  state.focus = null;
  state.follow = null;
  hud.setActive(null);
  hud.hide();
  hud.updateExplodeUI();
  const view = state.sysE > 0.5 ? EXPLODED_VIEW : OVERVIEW;
  flyTo(() => ({ pos: view.pos, target: view.target }), opts.dur || 2.8, () => {
    controls.minDistance = 12;
    controls.enablePan = true;
  });
}

function anaDistance(E) {
  const b = anatomy.body;
  if (!b) return 10;
  const ext = anatomy.extents(E);
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const tanH = tanV * camera.aspect;
  const hudPad = hud.visible && innerWidth >= 820 ? 1.65 : 1.3;
  return Math.max(focusDistance(b), (ext.h * hudPad) / tanH + ext.h * 0.3, (ext.v * 1.45) / tanV + ext.h * 0.3);
}

function updateCamera(dt) {
  if (state.trans) {
    const tr = state.trans;
    tr.t = Math.min(1, tr.t + dt / tr.dur);
    const k = easeInOutCubic(tr.t);
    const kt = easeInOutCubic(Math.min(1, tr.t * 1.15));
    const end = tr.getEnd();
    camera.position.lerpVectors(tr.fromPos, end.pos, k);
    camera.position.y += Math.sin(Math.PI * k) * tr.arc;
    controls.target.lerpVectors(tr.fromTarget, end.target, kt);
    camera.lookAt(controls.target);
    if (tr.t >= 1) {
      state.trans = null;
      controls.enabled = true;
      if (tr.onDone) tr.onDone();
      controls.update();
    }
    return;
  }
  if (state.follow) {
    const f = state.follow;
    const P = system.worldPos(f, tmpV);
    tmpV4.subVectors(P, state.prevP);
    camera.position.add(tmpV4);
    controls.target.copy(P);
    state.prevP.copy(P);
    if (state.tour) {
      tmpV4.subVectors(camera.position, controls.target).applyAxisAngle(UP, dt * 0.07);
      camera.position.copy(controls.target).add(tmpV4);
    }
    controls.minDistance = f.isSun ? 16 : Math.max(f.radius * 1.5, 0.3);
    if (state.anatomy && anatomy.body === f) {
      const D = anaDistance(state.anaE);
      const off = tmpV4.subVectors(camera.position, controls.target);
      if (Math.abs(state.anaE - state.anaLastE) > 1e-5) {
        off.setLength(state.anaZoom * D);
        camera.position.copy(controls.target).add(off);
      } else {
        state.anaZoom = off.length() / D;
      }
      state.anaLastE = state.anaE;
      controls.minDistance = Math.min(controls.minDistance, D * 0.4);
    }
  }
  controls.update();
}

/* --------------------------- Vista explosionada --------------------------- */
function activeKey() { return state.anatomy ? 'anaE' : 'sysE'; }

function animateExplode(to, key = activeKey()) {
  state.xAnim = { key, from: state[key], to, t: 0, dur: 1.7 };
  audio.whoosh(to > 0.5);
  hud.updateExplodeUI();
}

function setExplodeValue(v) {
  const key = activeKey();
  state.xAnim = null;
  state[key] = clamp(v, 0, 1);
  hud.updateExplodeUI();
}

function toggleExplode() {
  const key = activeKey();
  const cur = state.xAnim && state.xAnim.key === key ? state.xAnim.to : state[key];
  const goal = cur > 0.5 ? 0 : 1;
  animateExplode(goal, key);
  if (key === 'sysE' && !state.focus) {
    const view = goal ? EXPLODED_VIEW : OVERVIEW;
    flyTo(() => ({ pos: view.pos, target: view.target }), 2.4, () => { controls.enablePan = true; });
  }
}

function setExplodeMode(mode) {
  if (mode === 'system') { if (state.anatomy) closeAnatomy(true); return; }
  if (!state.anatomy) openAnatomy();
}

function toggleAnatomy() { state.anatomy ? closeAnatomy(true) : openAnatomy(); }

function openAnatomy() {
  const b = state.focus;
  if (!b) { hud.toast(t('anaPick')); return; }
  if (!LAYERS[b.key]) { hud.toast(t('noLayers')); return; }
  stopTour();
  if (state.trans) { state.pendingAnatomy = b; return; }
  state.pendingAnatomy = null;
  const target = system.worldPos(b, new THREE.Vector3());
  anatomy.open(b, LAYERS[b.key], camera, target);
  state.anatomy = true;
  state.anaE = 0;
  state.anaLastE = 0;
  const cur = state.follow === b ? camera.position.distanceTo(controls.target) : focusDistance(b);
  state.anaZoom = cur / anaDistance(0);
  animateExplode(1, 'anaE');
  hud.updateExplodeUI();
  if (hud.current !== b) hud.showBody(b);
}

function closeAnatomy(refocus) {
  if (!state.anatomy && !state.pendingAnatomy) return;
  state.pendingAnatomy = null;
  if (!state.anatomy) return;
  const b = anatomy.body;
  anatomy.close();
  state.anatomy = false;
  state.anaE = 0;
  state.layerHover = null;
  if (state.xAnim && state.xAnim.key === 'anaE') state.xAnim = null;
  if (hud.mode === 'layer' && b) hud.showBody(b, true);
  hud.updateExplodeUI();
  if (refocus && b && state.focus === b) focusBody(b, { dur: 1.5, keepCard: true });
}

function selectLayer(layer) {
  if (!anatomy || !anatomy.active) return;
  anatomy.setSelected(layer);
  if (layer) { hud.showLayer(layer, anatomy.body); audio.blip(1.26); }
}

/* --------------------------- Recorrido y tiempo --------------------------- */
function startTour() {
  if (state.anatomy) closeAnatomy(false);
  state.tour = { i: 0, t: 0 };
  hud.setTour(state.tour);
  if (state.targetSpeed === 0) setSpeed(1);
  focusBody(system.byKey[TOUR[0]], { fromTour: true });
  updateTourBadge();
}
function stopTour() {
  if (!state.tour) return;
  state.tour = null;
  hud.setTour(null);
  hud.setProgress(0);
}
function toggleTour() { state.tour ? stopTour() : startTour(); }
function updateTourBadge() {
  if (!state.tour) return;
  const b = system.byKey[TOUR[state.tour.i]];
  hud.setTourText(state.tour.i + 1, TOUR.length, b.name[state.lang]);
}
function updateTour(dt) {
  if (!state.tour || state.trans) return;
  state.tour.t += dt;
  hud.setProgress(Math.min(1, state.tour.t / TOUR_DWELL));
  if (state.tour.t >= TOUR_DWELL) {
    state.tour.i++;
    state.tour.t = 0;
    if (state.tour.i >= TOUR.length) { stopTour(); resetView(); }
    else { focusBody(system.byKey[TOUR[state.tour.i]], { fromTour: true }); updateTourBadge(); }
  }
}

function setSpeed(v) {
  state.targetSpeed = v;
  if (v > 0) state.lastSpeed = v;
  hud.setSpeedUI(v);
}
function togglePlay() { setSpeed(state.targetSpeed > 0 ? 0 : (state.lastSpeed || 1)); }

/* ------------------------------ Interruptores ----------------------------- */
function setOrbits(on) {
  $('#tgOrbits').checked = on;
  for (const b of system.bodies) if (b.line) b.line.visible = on;
}
function setLabels(on) {
  state.labels = on;
  $('#tgLabels').checked = on;
  labelRenderer.domElement.classList.toggle('off', !on);
}
function setScale(on) {
  $('#tgScale').checked = on;
  system.setVisualScale(on);
  if (state.focus && !state.focus.isSun) focusBody(state.focus, { fromTour: !!state.tour, dur: 1.6, keepCard: true });
}

/* ------------------------------ Comparador -------------------------------- */
function openCompare(key) {
  let a = 'earth', b = 'jupiter';
  if (key && key !== 'earth') { a = key; b = 'earth'; }
  if (key === 'earth') { a = 'earth'; b = 'jupiter'; }
  state.compareOpen = true;
  hud.showCompare(true);
  labelRenderer.domElement.classList.add('cmp');
  setCompare(a, b);
  audio.blip(0.9);
}
function closeCompare() {
  state.compareOpen = false;
  hud.showCompare(false);
  labelRenderer.domElement.classList.remove('cmp');
}
function setCompare(a, b) {
  comparator.set(a, b);
  hud.setCompareKeys(a, b);
}

/* --------------------------- Captura / audio / UI -------------------------- */
function setPixelRatio(p) {
  PR = p;
  renderer.setPixelRatio(p);
  composer.setPixelRatio(p);
  composer.setSize(innerWidth, innerHeight);
  if (system.stars) system.stars.material.uniforms.uPR.value = p;
}

function capture() {
  const prev = PR;
  const hd = Math.max(PR, Math.min(3, 3840 / innerWidth));
  setPixelRatio(hd);
  composer.render();
  const canvas = renderer.domElement;
  const w = canvas.width, h = canvas.height;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const name = `sistema-solar-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
  setPixelRatio(prev);
  hud.flash();
  hud.toast(fmt(t('captured'), { w, h }));
  audio.shutter();
}

async function toggleAudio() {
  const on = await audio.toggle();
  hud.setAudio(on);
  hud.toast(on ? t('audioOn') : t('audioOff'));
}

function setProjector(on) {
  state.projector = on;
  document.body.classList.toggle('projector', on);
  labelRenderer.domElement.classList.toggle('proj', on);
  if (on) {
    hud.toast(t('projectorHint'));
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
  } else if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && state.projector) setProjector(false); });

function setLang(lang) {
  if (lang !== 'es' && lang !== 'en') return;
  state.lang = lang;
  app.lang = lang;
  try { localStorage.setItem('solar-lang', lang); } catch (e) { /* sin almacenamiento */ }
  system.setLang(lang);
  if (guides) guides.setLang(lang);
  if (anatomy) anatomy.setLang(lang);
  hud.applyLang(lang);
  updateTourBadge();
  dateFmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* --------------------------- Teclado y puntero ---------------------------- */
window.addEventListener('keydown', (e) => {
  if (!state.ready || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); togglePlay(); }
  else if (k === 't') toggleTour();
  else if (k === 'escape') {
    if (state.projector) setProjector(false);
    else if (state.compareOpen) closeCompare();
    else if (state.anatomy) closeAnatomy(true);
    else resetView();
  }
  else if (k === 'r') resetView();
  else if (k === 'o') setOrbits(!$('#tgOrbits').checked);
  else if (k === 'l') setLabels(!state.labels);
  else if (k === 'e') setScale(!$('#tgScale').checked);
  else if (k === 'h') setProjector(!state.projector);
  else if (k === 'x') toggleExplode();
  else if (k === 'a') toggleAnatomy();
  else if (k === 'c') (state.compareOpen ? closeCompare() : openCompare(state.focus ? state.focus.key : null));
  else if (k === 'p') capture();
  else if (k === 'm') toggleAudio();
  else if (/^[0-9]$/.test(k)) focusBody(system.byKey[SELECTOR[parseInt(k, 10)]]);
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let mouseOnCanvas = false, mouseDirty = false, downInfo = null, rayHover = null, rayLayer = null;
const canvasEl = renderer.domElement;

canvasEl.addEventListener('pointermove', (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  mouseOnCanvas = true;
  mouseDirty = true;
});
canvasEl.addEventListener('pointerleave', () => { mouseOnCanvas = false; mouseDirty = true; });
canvasEl.addEventListener('pointerdown', (e) => {
  downInfo = { x: e.clientX, y: e.clientY, t: performance.now() };
  if (state.tour) stopTour();
  hud.hideHint();
});
canvasEl.addEventListener('pointerup', (e) => {
  if (!downInfo || !state.ready) return;
  const dx = e.clientX - downInfo.x, dy = e.clientY - downInfo.y;
  if (dx * dx + dy * dy < 49 && performance.now() - downInfo.t < 550) {
    mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    const res = pick();
    if (res.layer) selectLayer(res.layer);
    else if (res.body && !(state.anatomy && res.body === anatomy.body)) focusBody(res.body);
  }
  downInfo = null;
});

function pick() {
  raycaster.setFromCamera(mouse, camera);
  if (anatomy && anatomy.active) {
    const h = raycaster.intersectObjects(anatomy.pickables, false);
    if (h.length) return { layer: h[0].object.userData.layer };
  }
  const hits = raycaster.intersectObjects(system.hitMeshes, false);
  for (const hh of hits) {
    const b = hh.object.userData.body;
    if (b.isMoon && b.labelEl.classList.contains('dim')) continue;
    if (state.anatomy && b === anatomy.body) continue;
    return { body: b };
  }
  return {};
}

/* ---------------------------------- Bucle --------------------------------- */
const clock = new THREE.Clock();
let liveTimer = 0, fpsAcc = 0, fpsFrames = 0, lowStreak = 0, runTime = 0;
let dateFmt = new Intl.DateTimeFormat(state.lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });

function fmtRate(dps) {
  if (dps === 0) return t('paused');
  if (dps < 1) return `${(dps * 24).toFixed(dps * 24 < 10 ? 1 : 0)} ${t('perSecHours')}`;
  return `${dps < 10 ? dps.toFixed(1).replace(/\.0$/, '') : Math.round(dps)} ${t('perSecDays')}`;
}

function liveReadout() {
  const b = hud.current;
  if (!b) return;
  const deg = (r) => (((r * 180 / Math.PI) % 360) + 360) % 360;
  if (b.isSun) hud.setLive(t('liveCore'), `${t('liveRot')} ${deg(system.sun.mesh.rotation.y).toFixed(1)}°`);
  else if (b.isMoon) hud.setLive(`${t('liveParent')} ${b.info[state.lang].rows[1][1]}`, `${t('liveOrbit')} ${deg(b.rot.rotation.y).toFixed(1)}°`);
  else {
    const d = b.def;
    const au = d.au * (1 - d.e * d.e) / (1 + d.e * Math.cos(b.nu));
    const lon = deg(b.nu + b.w + THREE.MathUtils.degToRad(d.node));
    hud.setLive(`${t('liveDist')} ${au.toFixed(au < 10 ? 3 : 2)} ${t('au')}`, `${t('liveLon')} ${lon.toFixed(1)}°`);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  runTime += dt;
  flowTime.value += dt;

  state.speed += (state.targetSpeed - state.speed) * Math.min(1, dt * 4);
  if (Math.abs(state.speed - state.targetSpeed) < 1e-4) state.speed = state.targetSpeed;
  const dDays = dt * DAYS_PER_SEC * state.speed;
  state.simDays += dDays;
  const spinFactor = state.speed <= 1 ? state.speed : Math.pow(state.speed, 0.55);

  if (state.xAnim) {
    const xa = state.xAnim;
    xa.t = Math.min(1, xa.t + dt / xa.dur);
    state[xa.key] = xa.from + (xa.to - xa.from) * easeInOutCubic(xa.t);
    if (xa.t >= 1) state.xAnim = null;
    hud.updateExplodeUI();
  }

  system.sysE = state.sysE;
  system.update(dt, dDays, spinFactor, camera, state.labels);
  guides.update(state.sysE);
  anatomy.update(state.anaE);

  const sun = system.sun;
  const f = state.focus;
  const closeUp = f && !f.isSun;
  const glowK = closeUp ? (f.def && f.def.inner ? 0.12 : 0.3) : 1;
  const pulse = 1 + Math.sin(runTime * 0.8) * 0.015;
  sun.glowA.scale.setScalar(10 * 5.2 * pulse);
  sun.glowA.material.opacity += (glowK - sun.glowA.material.opacity) * Math.min(1, dt * 2.5);
  sun.glowB.material.opacity += (0.28 * glowK - sun.glowB.material.opacity) * Math.min(1, dt * 2.5);
  let bloomT = 1.0;
  if (state.anatomy) bloomT = f && f.isSun ? 0.55 : 0.5;
  else if (closeUp) bloomT = f.def && f.def.inner ? 0.28 : 0.42;
  bloom.strength += (bloomT - bloom.strength) * Math.min(1, dt * 2.5);
  headlight.intensity += ((state.anatomy ? 1.9 : 0) - headlight.intensity) * Math.min(1, dt * 3);

  if (state.pendingAnatomy && !state.trans) openAnatomy();
  updateTour(dt);
  updateCamera(dt);

  const dT = camera.position.distanceTo(controls.target);
  const near = clamp(dT * 0.004, 0.02, 2);
  if (Math.abs(near - camera.near) > 1e-3) { camera.near = near; camera.updateProjectionMatrix(); }

  const shiftTarget = (innerWidth < 820 && hud.visible && !state.projector) ? 0.2 : 0;
  if (Math.abs(shiftTarget - state.viewShift) > 1e-4) {
    state.viewShift += (shiftTarget - state.viewShift) * Math.min(1, dt * 4);
    if (Math.abs(shiftTarget - state.viewShift) < 1e-3) state.viewShift = shiftTarget;
    if (state.viewShift === 0) camera.clearViewOffset();
    else camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * state.viewShift, innerWidth, innerHeight);
  }

  camera.updateMatrixWorld();
  sunView.value.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse);
  system.stars.position.copy(camera.position);
  system.sky.position.copy(camera.position);
  system.stars.material.uniforms.uTime.value = runTime;

  if (mouseDirty && !state.trans) {
    mouseDirty = false;
    const r = mouseOnCanvas ? pick() : {};
    rayHover = r.body || null;
    rayLayer = r.layer || null;
  }
  const lh = state.layerHover || rayLayer;
  if (anatomy.active && lh !== anatomy.hovered) anatomy.setHover(lh);
  const hov = state.labelHover || (state.trans ? null : rayHover);
  if (hov !== state.hover) {
    if (state.hover && state.hover.labelEl) state.hover.labelEl.classList.remove('hover');
    state.hover = hov;
    if (hov && hov.labelEl) hov.labelEl.classList.add('hover');
  }
  canvasEl.style.cursor = (hov || lh) ? 'pointer' : '';
  for (const b of system.bodies) {
    if (!b.lineMat) continue;
    const target = b === state.hover ? 0.9 : b === state.focus ? 0.5 : (b.isMoon ? 0.12 : 0.16);
    b.lineMat.opacity += (target - b.lineMat.opacity) * Math.min(1, dt * 8);
  }

  liveTimer += dt;
  if (liveTimer > 0.25) {
    liveTimer = 0;
    hud.setDate(dateFmt.format(new Date(START_MS + state.simDays * 86400000)), fmtRate(DAYS_PER_SEC * state.targetSpeed));
    liveReadout();
  }

  composer.render();
  if (state.compareOpen) hud.placeCompareTags(comparator.render(hud.compareRect, dt));
  labelRenderer.render(scene, camera);

  if (state.ready && runTime > 6) {
    fpsAcc += dt; fpsFrames++;
    if (fpsAcc >= 1) {
      const fps = fpsFrames / fpsAcc;
      if (fps < 42 && PR > 1) {
        lowStreak++;
        if (lowStreak >= 2) { setPixelRatio(Math.max(1, PR - 0.5)); lowStreak = 0; }
      } else lowStreak = 0;
      fpsAcc = 0; fpsFrames = 0;
    }
  }
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  if (state.viewShift > 0) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * state.viewShift, innerWidth, innerHeight);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  labelRenderer.setSize(innerWidth, innerHeight);
});

/* ---------------------------------- Carga --------------------------------- */
const STEPS = UI.es.steps.length;
let stepDone = 0;
const nextFrame = () => new Promise((r) => setTimeout(r, 20));
async function step(fn) {
  ldText.textContent = UI[state.lang].steps[Math.min(stepDone, STEPS - 1)];
  await nextFrame();
  const r = fn();
  stepDone++;
  ldFill.style.width = ((stepDone / STEPS) * 100).toFixed(1) + '%';
  return r;
}

async function init() {
  await step(() => {});
  await step(() => system.buildSun());
  await step(() => system.buildStars(PR));
  await step(() => system.buildSky());
  await step(() => system.buildPlanet('mercury', { map: TX.genMercury() }));
  await step(() => system.buildPlanet('venus', { map: TX.genVenus() }));
  await step(() => system.buildEarth());
  await step(() => system.buildMoon('moon'));
  await step(() => system.buildPlanet('mars', { map: TX.genMars() }));
  await step(() => system.buildJupiter());
  await step(() => system.buildSaturn());
  await step(() => system.buildUranus());
  await step(() => system.buildPlanet('neptune', { map: TX.genNeptune() }));
  await step(() => system.buildPlanet('pluto', { map: TX.genPluto() }));
  await step(() => { ['io', 'europa', 'ganymede', 'callisto', 'titan'].forEach((k) => system.buildMoon(k)); });
  await step(() => system.buildBelt());
  await step(() => {
    guides = new SystemGuides(scene, system, () => state.lang);
    anatomy = new Anatomy({
      scene, system, getLang: () => state.lang,
      onLayerClick: (layer) => selectLayer(layer),
      onLayerHover: (layer) => { state.layerHover = layer; },
      tex: (c) => system.tex(c)
    });
    comparator = new SizeComparator(renderer, system);
  });
  await step(() => {
    hud.buildSpeeds(SPEEDS);
    setSpeed(1);
    hud.applyLang(state.lang);
    if (innerWidth < 820) { $('#bodies').classList.add('collapsed'); $('#xp').classList.add('collapsed'); }
    system.update(0, 0, 0, camera, true);
    renderer.compile(scene, camera);
    composer.render();
  });
  await step(() => {});

  camera.lookAt(0, 0, 0);
  animate();
  await new Promise((r) => setTimeout(r, 350));
  $('#loader').classList.add('hide');
  document.body.classList.remove('booting');
  setTimeout(() => { const l = $('#loader'); if (l) l.remove(); }, 1400);
  state.ready = true;
  flyTo(() => ({ pos: OVERVIEW.pos, target: OVERVIEW.target }), 4.2, () => {
    controls.minDistance = 12;
    controls.enablePan = true;
  });
  setTimeout(() => hud.showHint(), 2600);
}

init().catch((err) => {
  console.error(err);
  ldText.textContent = UI[state.lang].initError + (err && err.message ? err.message : err);
  ldText.className = 'ld-status err';
});
