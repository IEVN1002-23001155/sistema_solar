/**
 * Vista explosionada:
 *  - SystemGuides: niveles verticales del sistema con líneas guía técnicas.
 *  - Anatomy: despiece de las capas internas de un astro a lo largo de un eje.
 */
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { genLayerTexture } from '../textures/proceduralTextures.js';
import { LEVEL_DY, BELT_LEVEL, UI, fmt } from '../data/solarData.js';

const GUIDE_COLOR = 0x8cc8ff;

function removeCSS(obj) {
  obj.traverse((o) => { if (o.isCSS2DObject && o.element && o.element.parentNode) o.element.parentNode.removeChild(o.element); });
}

/* =================================================================
   Modo Sistema
   ================================================================= */
export class SystemGuides {
  constructor(scene, system, getLang) {
    this.system = system;
    this.getLang = getLang;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
    const planets = system.planets;
    this.planets = planets;
    const N = planets.length;

    this.solidPos = new Float32Array((N * 10 + 4) * 3);
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(this.solidPos, 3));
    this.solidMat = new THREE.LineBasicMaterial({ color: GUIDE_COLOR, transparent: true, opacity: 0, depthWrite: false });
    this.solid = new THREE.LineSegments(sg, this.solidMat);
    this.solid.frustumCulled = false;

    this.dashPos = new Float32Array((2 + N * 2) * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(this.dashPos, 3));
    this.dashMat = new THREE.LineDashedMaterial({ color: GUIDE_COLOR, dashSize: 1.1, gapSize: 0.9, transparent: true, opacity: 0, depthWrite: false });
    this.dashed = new THREE.LineSegments(dg, this.dashMat);
    this.dashed.frustumCulled = false;
    this.group.add(this.solid, this.dashed);

    this.ghostMat = new THREE.LineBasicMaterial({ color: GUIDE_COLOR, transparent: true, opacity: 0, depthWrite: false });
    this.ghosts = planets.map((p) => {
      const g = new THREE.LineLoop(p.line.geometry, this.ghostMat);
      g.rotation.set(THREE.MathUtils.degToRad(p.def.inc), THREE.MathUtils.degToRad(p.def.node), 0, 'YXZ');
      this.group.add(g);
      return g;
    });

    this.tags = planets.map((p) => {
      const el = document.createElement('div');
      el.className = 'tech-tag';
      const o = new CSS2DObject(el);
      o.visible = false;
      this.group.add(o);
      return { el, o, p };
    });
    const axisEl = document.createElement('div');
    axisEl.className = 'tech-tag axis';
    this.axisTag = new CSS2DObject(axisEl);
    this.axisTag.visible = false;
    this.group.add(this.axisTag);
    this.setLang(getLang());
    this._v = new THREE.Vector3();
  }

  setLang(lang) {
    const t = UI[lang];
    for (const tg of this.tags) {
      const au = tg.p.def.au;
      const auTxt = au < 10 ? au.toFixed(2) : au.toFixed(1);
      tg.el.innerHTML = `<b>${fmt(t.level, { n: tg.p.def.level })}</b> ${tg.p.name[lang]} · ${auTxt} ${t.au}`;
    }
    this.axisTag.element.textContent = t.axis;
  }

  update(E) {
    const on = E > 0.004;
    this.group.visible = on;
    for (const tg of this.tags) tg.o.visible = on && E > 0.25;
    this.axisTag.visible = on && E > 0.25;
    if (!on) return;
    this.solidMat.opacity = 0.5 * E;
    this.dashMat.opacity = 0.42 * E;
    this.ghostMat.opacity = 0.14 * E;
    const tagOpacity = String(Math.min(1, (E - 0.25) / 0.4));
    for (const tg of this.tags) tg.el.style.opacity = tagOpacity;
    this.axisTag.element.style.opacity = tagOpacity;

    const s = this.solidPos, d = this.dashPos;
    let si = 0, di = 0;
    const put = (arr, i, x, y, z) => { arr[i] = x; arr[i + 1] = y; arr[i + 2] = z; return i + 3; };
    const topY = E * LEVEL_DY * 10.8;
    di = put(d, di, 0, 0, 0);
    di = put(d, di, 0, topY, 0);
    const P = this._v;
    for (let k = 0; k < this.planets.length; k++) {
      const p = this.planets[k];
      this.system.worldPos(p, P);
      si = put(s, si, 0, P.y, 0); si = put(s, si, P.x, P.y, P.z);
      si = put(s, si, P.x - 0.9, 0, P.z); si = put(s, si, P.x + 0.9, 0, P.z);
      si = put(s, si, P.x, 0, P.z - 0.9); si = put(s, si, P.x, 0, P.z + 0.9);
      const ly = p.orbitGroup.position.y;
      si = put(s, si, -1.6, ly, 0); si = put(s, si, 1.6, ly, 0);
      si = put(s, si, 0, ly, -1.6); si = put(s, si, 0, ly, 1.6);
      di = put(d, di, P.x, P.y, P.z); di = put(d, di, P.x, 0, P.z);
      this.tags[k].o.position.set(P.x * 0.5, P.y + 0.6, P.z * 0.5);
    }
    const by = E * LEVEL_DY * BELT_LEVEL;
    si = put(s, si, -2.4, by, 0); si = put(s, si, 2.4, by, 0);
    si = put(s, si, 0, by, -2.4); put(s, si, 0, by, 2.4);
    this.axisTag.position.set(0, topY + 3, 0);
    this.solid.geometry.attributes.position.needsUpdate = true;
    this.dashed.geometry.attributes.position.needsUpdate = true;
    this.dashed.computeLineDistances();
    for (let k = 0; k < this.ghosts.length; k++) {
      const p = this.planets[k];
      this.ghosts[k].scale.setScalar(p.line.scale.x);
    }
  }
}

/* =================================================================
   Modo Anatomía
   ================================================================= */
const WEDGE_DIR_ANGLE = 3 * Math.PI / 4; // dirección central de la cuña abierta (phi 1.5π..2π)
const GAP = 0.25;

export class Anatomy {
  constructor({ scene, system, getLang, onLayerClick, onLayerHover, tex }) {
    this.scene = scene;
    this.system = system;
    this.getLang = getLang;
    this.onLayerClick = onLayerClick;
    this.onLayerHover = onLayerHover;
    this.tex = tex;
    this.root = null;
    this.body = null;
    this.items = [];
    this.pickables = [];
    this.axis = new THREE.Vector3(1, 0, 0);
    this.hovered = null;
    this.selected = null;
    this._v = new THREE.Vector3();
  }

  get active() { return !!this.root; }

  layerMaterial(layer, body, isFace, seed) {
    if (layer.surface && !isFace && !layer.opacity) {
      if (body.isSun) return body.mat;
      return new THREE.MeshStandardMaterial({ map: body.texMap, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, emissive: new THREE.Color(layer.color), emissiveIntensity: 0 });
    }
    const t = this.tex(genLayerTexture(layer.color, layer.color2, seed));
    const opacity = layer.opacity ?? 1;
    const m = new THREE.MeshStandardMaterial({
      map: layer.surface && body.texMap && !isFace ? body.texMap : t,
      roughness: 0.78, metalness: 0, side: THREE.DoubleSide,
      emissive: new THREE.Color(1, 1, 1), emissiveMap: t, emissiveIntensity: layer.emissive || 0,
      transparent: opacity < 1, opacity, depthWrite: opacity >= 1
    });
    if (isFace) m.color.setScalar(1.08);
    return m;
  }

  open(body, layers, camera, target) {
    this.close();
    this.body = body;
    const root = new THREE.Group();
    this.root = root;
    this.scene.add(root);

    const v = new THREE.Vector3().subVectors(camera.position, target);
    v.y = 0;
    if (v.lengthSq() < 1e-6) v.set(0, 0, 1);
    v.normalize();
    this.axis.crossVectors(new THREE.Vector3(0, 1, 0), v).normalize();
    const yaw = Math.atan2(-v.z, v.x) - WEDGE_DIR_ANGLE;

    const spheres = layers.filter((l) => !l.ring);
    const rings = layers.filter((l) => l.ring);
    const xs = [];
    let x = 0;
    spheres.forEach((l, i) => { if (i > 0) x += spheres[i - 1].r + l.r + GAP; xs.push(x); });
    const minX = -spheres[0].r, maxX = xs[xs.length - 1] + spheres[spheres.length - 1].r;
    const mid = (minX + maxX) / 2;
    this.items = [];
    this.pickables = [];

    spheres.forEach((layer, i) => {
      const inner = i > 0 ? spheres[i - 1].r : 0;
      const g = new THREE.Group();
      g.rotation.y = yaw;
      const shellMat = this.layerMaterial(layer, body, false, 300 + i * 17);
      const faceMat = this.layerMaterial(layer, body, true, 300 + i * 17);
      const shell = new THREE.Mesh(new THREE.SphereGeometry(layer.r, 72, 48, 0, Math.PI * 1.5), shellMat);
      const faceA = new THREE.Mesh(new THREE.RingGeometry(inner, layer.r, 64, 1, -Math.PI / 2, Math.PI), faceMat);
      faceA.rotation.y = Math.PI;
      const faceB = new THREE.Mesh(new THREE.RingGeometry(inner, layer.r, 64, 1, -Math.PI / 2, Math.PI), faceMat);
      faceB.rotation.y = Math.PI / 2;
      const tr = (layer.opacity ?? 1) < 1;
      shell.renderOrder = faceA.renderOrder = faceB.renderOrder = tr ? 4 + i : 0;
      g.add(shell, faceA, faceB);
      if (!tr) {
        if (shellMat !== body.mat) shellMat.side = THREE.FrontSide;
        const innerMat = new THREE.MeshStandardMaterial({
          map: shellMat.map || null, color: new THREE.Color(0.32, 0.3, 0.3), roughness: 1, metalness: 0, side: THREE.BackSide,
          emissive: new THREE.Color(layer.color), emissiveIntensity: Math.min(0.35, (layer.emissive || 0) * 0.25)
        });
        const inner = new THREE.Mesh(shell.geometry, innerMat);
        inner.userData.layer = layer;
        g.add(inner);
        this.pickables.push(inner);
      }
      for (const m of [shell, faceA, faceB]) { m.userData.layer = layer; this.pickables.push(m); }
      const tag = this.makeTag(layer);
      tag.position.set(0, layer.r + 0.1, 0);
      g.add(tag);
      root.add(g);
      this.items.push({ layer, g, mats: [shellMat, faceMat], baseEm: [shellMat.emissiveIntensity || 0, faceMat.emissiveIntensity || 0], span: xs[i] - mid, r: layer.r, tag, ring: false });
    });

    rings.forEach((layer, k) => {
      const g = new THREE.Group();
      const geo = new THREE.RingGeometry(layer.ring[0], layer.ring[1], 160, 1);
      geo.rotateX(-Math.PI / 2);
      const t = this.tex(genLayerTexture(layer.color, layer.color2, 500 + k));
      const mat = new THREE.MeshStandardMaterial({
        map: t, emissive: new THREE.Color(1, 1, 1), emissiveMap: t, emissiveIntensity: layer.emissive || 0.05,
        roughness: 0.9, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: layer.opacity ?? 0.8, depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 3;
      mesh.userData.layer = layer;
      g.add(mesh);
      this.pickables.push(mesh);
      const tag = this.makeTag(layer);
      tag.position.set(0, 0.08, -layer.ring[1]);
      g.add(tag);
      root.add(g);
      this.items.push({ layer, g, mats: [mat], baseEm: [mat.emissiveIntensity], span: xs[xs.length - 1] - mid, r: layer.ring[1], tag, ring: true, k });
    });

    this.ringCount = rings.length;
    this.outerR = Math.max(...layers.map((l) => (l.ring ? l.ring[1] : l.r)));
    this.maxSpanUnits = Math.max(...this.items.map((it) => Math.abs(it.span) + (it.ring ? it.r : it.r)));
    for (const v of body.visuals) v.visible = false;
    if (body.rings) for (const r of body.rings) r.visible = false;
    this.selected = null;
    this.update(0);
    return true;
  }

  makeTag(layer) {
    const el = document.createElement('div');
    el.className = 'layer-tag';
    el.style.setProperty('--c', layer.color);
    el.innerHTML = '<i></i><span></span>';
    el.querySelector('span').textContent = layer.name[this.getLang()];
    el.addEventListener('click', (e) => { e.stopPropagation(); this.onLayerClick(layer); });
    el.addEventListener('pointerenter', () => this.onLayerHover(layer));
    el.addEventListener('pointerleave', () => this.onLayerHover(null));
    const o = new CSS2DObject(el);
    o.visible = false;
    return o;
  }

  setLang(lang) {
    for (const it of this.items) it.tag.element.querySelector('span').textContent = it.layer.name[lang];
  }

  close() {
    if (!this.root) return;
    removeCSS(this.root);
    this.scene.remove(this.root);
    this.root.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        if (o.material !== this.body.mat && o.material.dispose) o.material.dispose();
      }
    });
    for (const v of this.body.visuals) v.visible = true;
    if (this.body.rings) for (const r of this.body.rings) r.visible = true;
    this.root = null;
    this.body = null;
    this.items = [];
    this.pickables = [];
    this.hovered = null;
    this.selected = null;
  }

  setHover(layer) {
    this.hovered = layer;
    this.refreshHighlights();
  }

  setSelected(layer) {
    this.selected = layer;
    this.refreshHighlights();
  }

  refreshHighlights() {
    for (const it of this.items) {
      const on = it.layer === this.hovered || it.layer === this.selected;
      it.mats.forEach((m, i) => { if (m.emissiveIntensity !== undefined && m.isMeshStandardMaterial) m.emissiveIntensity = it.baseEm[i] + (on ? 0.45 : 0); });
      it.tag.element.classList.toggle('on', on);
    }
  }

  /** Semiextensión del conjunto en unidades de mundo para encuadrar la cámara. */
  extents(E) {
    if (!this.body) return { h: 1, v: 1 };
    const R = this.body.radius;
    const h = Math.max(this.outerR, this.maxSpanUnits * E + (1 - E) * this.outerR);
    const v = this.ringCount ? Math.max(this.outerR * 0.6, E * (1.4 + 0.6 * (this.ringCount - 1)) + 0.4) : this.outerR;
    return { h: h * R, v: v * R };
  }

  update(E) {
    if (!this.root) return;
    const b = this.body;
    this.system.worldPos(b, this.root.position);
    this.root.scale.setScalar(b.radius);
    const showTags = E > 0.18;
    for (const it of this.items) {
      if (it.ring) {
        it.g.position.copy(this.axis).multiplyScalar(it.span * E);
        it.g.position.y = E * (1.4 + 0.6 * it.k);
      } else {
        it.g.position.copy(this.axis).multiplyScalar(it.span * E);
      }
      it.tag.visible = showTags || it.layer === this.selected;
      it.tag.element.style.opacity = showTags ? String(Math.min(1, (E - 0.18) / 0.3)) : '1';
    }
  }
}
