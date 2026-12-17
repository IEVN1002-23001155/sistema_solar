/**
 * Comparador de tamaño: dibuja dos astros lado a lado a escala real de
 * diámetro, en una región del mismo canvas (scissor) bajo el panel del HUD.
 */
import * as THREE from 'three';
import { diameterOf } from '../data/solarData.js';

export class SizeComparator {
  constructor(renderer, system) {
    this.renderer = renderer;
    this.system = system;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -50, 50);
    this.camera.position.set(0, 0, 10);
    const key = new THREE.DirectionalLight(0xffffff, 2.8);
    key.position.set(-3, 2, 4);
    this.scene.add(key, new THREE.AmbientLight(0x8090b0, 0.35));
    this.geo = new THREE.SphereGeometry(1, 96, 64);
    this.slots = [this.makeSlot(), this.makeSlot()];
    this.matCache = new Map();
    this.layout = null;
  }

  makeSlot() {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(this.geo);
    g.add(mesh);
    this.scene.add(g);
    return { g, mesh, ring: null, key: null };
  }

  materialFor(b) {
    if (b.isSun) return b.mat;
    if (!this.matCache.has(b.key)) this.matCache.set(b.key, new THREE.MeshStandardMaterial({ map: b.texMap, roughness: 0.9, metalness: 0 }));
    return this.matCache.get(b.key);
  }

  ringFor(b) {
    if (!b.ringTex) return null;
    const [inner, outer] = b.ringRange;
    const g = new THREE.RingGeometry(inner, outer, 160, 2);
    const pos = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5); }
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: b.ringTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0xdddddd }));
    m.rotation.x = -Math.PI / 2 + 0.38;
    return m;
  }

  set(keyA, keyB) {
    const keys = [keyA, keyB];
    const dA = diameterOf(keyA), dB = diameterOf(keyB);
    const maxD = Math.max(dA, dB);
    this.slots.forEach((s, i) => {
      const b = this.system.byKey[keys[i]];
      s.key = keys[i];
      s.mesh.material = this.materialFor(b);
      if (s.ring) { s.g.remove(s.ring); s.ring.geometry.dispose(); s.ring.material.dispose(); s.ring = null; }
      const ring = this.ringFor(b);
      if (ring) { s.g.add(ring); s.ring = ring; }
      const r = (i === 0 ? dA : dB) / maxD;
      s.r = r;
      s.ext = ring ? r * b.ringRange[1] : r;
      s.g.scale.setScalar(r);
      s.g.rotation.set(0.18, 0, b.def ? THREE.MathUtils.degToRad(Math.min(b.def.tilt, 30)) * 0.6 : 0);
    });
    const [A, B] = this.slots;
    const gap = 0.18;
    const total = A.ext * 2 + gap + B.ext * 2;
    A.g.position.set(-total / 2 + A.ext, 0, 0);
    B.g.position.set(total / 2 - B.ext, 0, 0);
    this.layout = { total, maxR: Math.max(A.r, B.r, A.ring ? A.r * 0.6 : 0, B.ring ? B.r * 0.6 : 0) };
  }

  /** Renderiza en el rectángulo (px CSS) y devuelve posiciones en pantalla. */
  render(rect, dt) {
    if (!this.layout) return null;
    const r = this.renderer;
    const w = rect.width, h = rect.height;
    if (w < 4 || h < 4) return null;
    const aspect = w / h;
    let halfW = this.layout.total / 2 * 1.14;
    let halfH = this.layout.maxR * 1.32;
    if (halfW / halfH < aspect) halfW = halfH * aspect; else halfH = halfW / aspect;
    const cam = this.camera;
    cam.left = -halfW; cam.right = halfW; cam.top = halfH; cam.bottom = -halfH;
    cam.updateProjectionMatrix();
    for (const s of this.slots) s.mesh.rotation.y += dt * 0.25;

    const x = rect.left, y = window.innerHeight - rect.bottom;
    r.setScissorTest(true);
    r.setScissor(x, y, w, h);
    r.setViewport(x, y, w, h);
    r.setClearColor(0x04060c, 1);
    r.clear(true, true, false);
    r.render(this.scene, cam);
    r.setScissorTest(false);
    r.setViewport(0, 0, window.innerWidth, window.innerHeight);
    r.setClearColor(0x000000, 1);

    return this.slots.map((s) => ({
      key: s.key,
      x: (s.g.position.x + halfW) / (2 * halfW) * w,
      y: h / 2,
      rPx: (s.r / (2 * halfH)) * h
    }));
  }
}
