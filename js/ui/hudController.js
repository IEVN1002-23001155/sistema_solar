/**
 * Controlador de la interfaz (DOM): paneles, HUD, despiece, comparador,
 * idioma, notificaciones. No depende de Three.js.
 */
import { UI, INFO, SELECTOR, SUB_MOONS, COMPARE_KEYS, COMPARE_PRESETS, LAYERS, fmt, nameOf, diameterOf } from '../data/solarData.js';

const $ = (s) => document.querySelector(s);

export class HUDController {
  constructor(app) {
    this.app = app;
    this.lang = app.lang;
    this.mode = 'body';
    this.current = null;
    this.layer = null;
    this.toastTimer = null;
    this.el = {
      hud: $('#hud'), grid: $('#hudGrid'), type: $('#hudType'), name: $('#hudName'), fact: $('#hudFact'), factLbl: $('#hudFactLbl'),
      note: $('#hudNote'), liveA: $('#hudLiveA'), liveB: $('#hudLiveB'), prog: $('#hudProg'), back: $('#hudBack'), backTxt: $('#hudBackTxt'),
      actions: $('#hudActions'), btnAna: $('#hudAnatomy'), btnAnaTxt: $('#hudAnatomyTxt'), btnCmp: $('#hudCompare'), btnCmpTxt: $('#hudCompareTxt'),
      list: $('#bodyList'), tourBtn: $('#btnTour'), tourTxt: $('#btnTourTxt'), tourBadge: $('#tourBadge'), tourText: $('#tourText'),
      hint: $('#hint'), toast: $('#toast'), flash: $('#flash'),
      xpRange: $('#xpRange'), xpVal: $('#xpVal'), xpToggle: $('#xpToggle'), xpToggleTxt: $('#xpToggleTxt'), xpSys: $('#xpSys'), xpAna: $('#xpAna'), xpTarget: $('#xpTarget'),
      cmp: $('#compare'), cmpA: $('#cmpA'), cmpB: $('#cmpB'), cmpView: $('#cmpView'), cmpTags: $('#cmpTags'), cmpText: $('#cmpText'), cmpPresets: $('#cmpPresets'),
      simDate: $('#simDate'), simRate: $('#simRate'), audioBtn: $('#btnAudio')
    };
    this.bind();
  }

  t(key) { return UI[this.lang][key]; }

  bind() {
    const a = this.app;
    $('#btnPlay').addEventListener('click', () => a.togglePlay());
    this.el.tourBtn.addEventListener('click', () => a.toggleTour());
    $('#tourStop').addEventListener('click', () => a.stopTour());
    $('#btnReset').addEventListener('click', () => a.resetView());
    $('#hudClose').addEventListener('click', () => a.resetView());
    this.el.back.addEventListener('click', () => { if (this.current) { a.selectLayer(null); this.showBody(this.current); } });
    this.el.btnAna.addEventListener('click', () => a.toggleAnatomy());
    this.el.btnCmp.addEventListener('click', () => a.openCompare(this.current ? this.current.key : null));
    $('#btnBodies').addEventListener('click', () => $('#bodies').classList.toggle('collapsed'));
    $('#btnXpColl').addEventListener('click', () => $('#xp').classList.toggle('collapsed'));
    $('#btnDock').addEventListener('click', () => $('#dock').classList.toggle('collapsed'));
    $('#tgOrbits').addEventListener('change', (e) => a.setOrbits(e.target.checked));
    $('#tgLabels').addEventListener('change', (e) => a.setLabels(e.target.checked));
    $('#tgScale').addEventListener('change', (e) => a.setScale(e.target.checked));
    $('#btnCompare').addEventListener('click', () => (a.state.compareOpen ? a.closeCompare() : a.openCompare(null)));
    $('#btnShot').addEventListener('click', () => a.capture());
    this.el.audioBtn.addEventListener('click', () => a.toggleAudio());
    $('#btnProjector').addEventListener('click', () => a.setProjector(true));
    $('#projExit').addEventListener('click', () => a.setProjector(false));
    document.querySelectorAll('#langSeg button').forEach((b) => b.addEventListener('click', () => a.setLang(b.dataset.lang)));

    this.el.xpRange.addEventListener('input', (e) => a.setExplodeValue(parseInt(e.target.value, 10) / 100));
    this.el.xpToggle.addEventListener('click', () => a.toggleExplode());
    this.el.xpSys.addEventListener('click', () => a.setExplodeMode('system'));
    this.el.xpAna.addEventListener('click', () => a.setExplodeMode('anatomy'));

    this.el.cmpA.addEventListener('change', () => a.setCompare(this.el.cmpA.value, this.el.cmpB.value));
    this.el.cmpB.addEventListener('change', () => a.setCompare(this.el.cmpA.value, this.el.cmpB.value));
    $('#cmpSwap').addEventListener('click', () => a.setCompare(this.el.cmpB.value, this.el.cmpA.value));
    $('#cmpClose').addEventListener('click', () => a.closeCompare());

    let projTimer = null;
    window.addEventListener('pointermove', () => {
      if (!document.body.classList.contains('projector')) return;
      document.body.classList.add('proj-peek');
      clearTimeout(projTimer);
      projTimer = setTimeout(() => document.body.classList.remove('proj-peek'), 2400);
    });
  }

  /* ----------------------------- Idioma ----------------------------- */
  applyLang(lang) {
    this.lang = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((n) => { n.innerHTML = this.t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach((n) => { n.title = this.t(n.dataset.i18nTitle); n.setAttribute('aria-label', this.t(n.dataset.i18nTitle)); });
    document.querySelectorAll('#langSeg button').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    document.title = lang === 'es' ? 'Sistema Solar 3D · Vista Explosionada' : 'Solar System 3D · Exploded View';
    this.buildBodyList(this.app.system.byKey);
    this.buildCompareOptions();
    this.el.btnAnaTxt.textContent = this.app.state.anatomy ? this.t('exitAnatomy') : this.t('viewAnatomy');
    this.el.btnCmpTxt.textContent = this.t('compareShort');
    this.setTour(this.app.state.tour);
    if (this.mode === 'layer' && this.current && this.layer) this.showLayer(this.layer, this.current, true);
    else if (this.current) this.showBody(this.current, true);
    this.updateExplodeUI();
    if (this.app.state.compareOpen) this.updateCompareText();
  }

  /* --------------------------- Lista astros ------------------------- */
  buildBodyList(byKey) {
    const list = this.el.list;
    list.innerHTML = '';
    SELECTOR.forEach((key, idx) => {
      const b = byKey[key];
      if (!b) return;
      list.appendChild(this.makeListItem(b, String(idx), false));
      for (const mk of SUB_MOONS[key] || []) if (byKey[mk]) list.appendChild(this.makeListItem(byKey[mk], '', true));
    });
    this.setActive(this.app.state.focus);
  }

  makeListItem(b, kbd, sub) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.className = 'body-btn' + (sub ? ' sub' : '');
    btn.style.setProperty('--c', b.color);
    btn.dataset.key = b.key;
    btn.innerHTML = `<span class="dot"></span><span class="nm">${b.name[this.lang]}</span>${kbd ? `<kbd>${kbd}</kbd>` : ''}`;
    btn.addEventListener('click', () => this.app.focusBody(b));
    li.appendChild(btn);
    return li;
  }

  setActive(b) {
    this.el.list.querySelectorAll('.body-btn').forEach((n) => n.classList.toggle('active', !!b && n.dataset.key === b.key));
    for (const x of this.app.system.bodies) if (x.labelEl) x.labelEl.classList.toggle('active', x === b);
  }

  /* ------------------------------ Fichas ---------------------------- */
  showBody(b, silent) {
    const info = b.info[this.lang];
    this.mode = 'body';
    this.current = b;
    this.layer = null;
    const h = this.el.hud;
    h.style.setProperty('--c', b.color);
    h.classList.remove('layer-mode');
    this.el.type.textContent = info.type;
    this.el.name.textContent = b.name[this.lang];
    this.el.grid.innerHTML = info.rows.map((r, i) => `<div class="hud-cell" style="--i:${i}"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
    this.el.factLbl.textContent = this.t('fact');
    this.el.fact.textContent = info.fact;
    this.el.note.textContent = info.note ? this.t('moonNote') : this.t('source');
    const hasLayers = !!LAYERS[b.key];
    this.el.btnAna.disabled = !hasLayers;
    this.el.btnAna.title = hasLayers ? '' : this.t('noLayers');
    this.el.btnAnaTxt.textContent = this.app.state.anatomy ? this.t('exitAnatomy') : this.t('viewAnatomy');
    this.el.actions.style.display = '';
    this.animateIn(silent);
  }

  showLayer(layer, body, silent) {
    this.mode = 'layer';
    this.current = body;
    this.layer = layer;
    const L = this.lang;
    const h = this.el.hud;
    h.style.setProperty('--c', layer.color);
    h.classList.add('layer-mode');
    this.el.type.textContent = fmt(this.t('layerOf'), { name: body.name[L] });
    this.el.name.textContent = layer.name[L];
    this.el.backTxt.textContent = fmt(this.t('back'), { name: body.name[L] });
    const rows = [[this.t('composition'), layer.comp[L]], [this.t('temperature'), layer.temp[L]], [this.t('thickness'), layer.thick[L]]];
    this.el.grid.innerHTML = rows.map((r, i) => `<div class="hud-cell${i === 0 ? ' wide' : ''}" style="--i:${i}"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
    this.el.factLbl.textContent = this.t('keyFact');
    this.el.fact.textContent = layer.fact[L];
    this.el.note.textContent = this.t('layersNote');
    this.el.actions.style.display = 'none';
    this.animateIn(silent);
  }

  animateIn(silent) {
    const h = this.el.hud;
    if (!silent) { h.classList.remove('anim'); void h.offsetWidth; }
    h.classList.add('show', 'anim');
    h.scrollTop = 0;
    if (!silent) this.el.prog.style.width = '0%';
  }

  hide() {
    this.el.hud.classList.remove('show');
    this.current = null;
    this.layer = null;
    this.mode = 'body';
  }

  get visible() { return this.el.hud.classList.contains('show'); }

  setLive(a, b) { this.el.liveA.textContent = a; this.el.liveB.textContent = b; }
  setProgress(p) { this.el.prog.style.width = (p * 100).toFixed(1) + '%'; }

  /* ---------------------------- Recorrido --------------------------- */
  setTour(tour) {
    this.el.tourBtn.classList.toggle('on', !!tour);
    this.el.tourTxt.textContent = tour ? this.t('stop') : this.t('tour');
    this.el.tourBadge.classList.toggle('show', !!tour);
  }
  setTourText(i, n, name) {
    this.el.tourText.innerHTML = `${this.t('tourWord')} · <b>${i}/${n}</b> · ${name}`;
  }

  /* --------------------------- Tiempo ------------------------------- */
  setSpeedUI(v) {
    document.querySelectorAll('#speeds .chip').forEach((c) => c.classList.toggle('active', parseFloat(c.dataset.v) === v));
    $('#icoPause').style.display = v > 0 ? '' : 'none';
    $('#icoPlay').style.display = v > 0 ? 'none' : '';
  }
  buildSpeeds(speeds) {
    const box = $('#speeds');
    box.innerHTML = '';
    for (const v of speeds) {
      const c = document.createElement('button');
      c.className = 'chip';
      c.dataset.v = String(v);
      c.textContent = `${v}×`;
      c.addEventListener('click', () => this.app.setSpeed(v));
      box.appendChild(c);
    }
  }
  setDate(dateStr, rate) { this.el.simDate.textContent = dateStr; this.el.simRate.textContent = rate; }

  /* --------------------------- Despiece ----------------------------- */
  updateExplodeUI() {
    const s = this.app.state;
    const anatomyMode = s.anatomy;
    const v = anatomyMode ? s.anaE : s.sysE;
    const pct = Math.round(v * 100);
    if (document.activeElement !== this.el.xpRange) this.el.xpRange.value = String(pct);
    this.el.xpRange.style.setProperty('--v', pct + '%');
    this.el.xpVal.textContent = pct + '%';
    const goal = s.xAnim ? s.xAnim.to : (v > 0.5 ? 1 : 0);
    this.el.xpToggleTxt.textContent = goal > 0.5 ? this.t('assemble') : this.t('separate');
    this.el.xpToggle.classList.toggle('on', goal > 0.5);
    this.el.xpSys.classList.toggle('active', !anatomyMode);
    this.el.xpAna.classList.toggle('active', anatomyMode);
    const f = s.focus;
    if (anatomyMode && f) this.el.xpTarget.textContent = fmt(this.t('anaTarget'), { name: f.name[this.lang] });
    else this.el.xpTarget.textContent = this.t('sysTarget');
    this.el.btnAnaTxt.textContent = anatomyMode ? this.t('exitAnatomy') : this.t('viewAnatomy');
    this.el.btnAna.classList.toggle('on', anatomyMode);
  }

  /* --------------------------- Comparador --------------------------- */
  buildCompareOptions() {
    const opts = COMPARE_KEYS.map((k) => `<option value="${k}">${nameOf(k, this.lang)}</option>`).join('');
    const a = this.el.cmpA.value, b = this.el.cmpB.value;
    this.el.cmpA.innerHTML = opts;
    this.el.cmpB.innerHTML = opts;
    if (a) this.el.cmpA.value = a;
    if (b) this.el.cmpB.value = b;
    this.el.cmpPresets.innerHTML = '';
    for (const [x, y] of COMPARE_PRESETS) {
      const c = document.createElement('button');
      c.className = 'chip';
      c.textContent = `${nameOf(x, this.lang)} · ${nameOf(y, this.lang)}`;
      c.addEventListener('click', () => this.app.setCompare(x, y));
      this.el.cmpPresets.appendChild(c);
    }
  }

  showCompare(on) { this.el.cmp.classList.toggle('show', on); $('#btnCompare').classList.toggle('on', on); }

  setCompareKeys(a, b) {
    this.el.cmpA.value = a;
    this.el.cmpB.value = b;
    this.updateCompareText();
  }

  updateCompareText() {
    const a = this.el.cmpA.value, b = this.el.cmpB.value;
    const dA = diameterOf(a), dB = diameterOf(b);
    const big = dA >= dB ? a : b, small = dA >= dB ? b : a;
    const ratio = Math.max(dA, dB) / Math.min(dA, dB);
    const loc = this.lang === 'es' ? 'es-MX' : 'en-US';
    const nf = (n, d) => n.toLocaleString(loc, { maximumFractionDigits: d, minimumFractionDigits: d });
    const km = (d) => `${d.toLocaleString(loc)} km`;
    let txt;
    if (ratio < 1.02) txt = this.t('cmpEqual');
    else {
      const x = ratio < 10 ? nf(ratio, 2) : nf(ratio, 1);
      const vol = ratio ** 3;
      const v = vol < 100 ? nf(vol, 1) : nf(Math.round(vol), 0);
      txt = `${fmt(this.t('cmpWider'), { a: nameOf(big, this.lang), b: nameOf(small, this.lang), x })} · ${fmt(this.t('cmpVolume'), { v, b: nameOf(small, this.lang) })}`;
    }
    this.el.cmpText.innerHTML = `<span class="cmp-scale">${this.t('cmpScale')}</span> ${nameOf(a, this.lang)} ${km(dA)} · ${nameOf(b, this.lang)} ${km(dB)}<br><b>${txt}</b>`;
  }

  get compareRect() { return this.el.cmpView.getBoundingClientRect(); }

  placeCompareTags(marks) {
    if (!marks) return;
    if (!this.cmpTagEls) {
      this.cmpTagEls = [0, 1].map(() => {
        const d = document.createElement('div');
        d.className = 'cmp-tag';
        this.el.cmpTags.appendChild(d);
        return d;
      });
    }
    marks.forEach((m, i) => {
      const el = this.cmpTagEls[i];
      const tiny = m.rPx < 5;
      el.classList.toggle('tiny', tiny);
      el.style.left = m.x.toFixed(1) + 'px';
      el.style.top = (m.y + Math.max(m.rPx, 9) + 8).toFixed(1) + 'px';
      el.style.setProperty('--ring', Math.max(16, m.rPx * 2 + 10) + 'px');
      el.style.setProperty('--ringOff', (-(Math.max(m.rPx, 9) + 8) - Math.max(16, m.rPx * 2 + 10) / 2).toFixed(1) + 'px');
      const name = nameOf(m.key, this.lang);
      if (el.dataset.k !== m.key + this.lang) {
        el.innerHTML = `<b>${name}</b><small>${diameterOf(m.key).toLocaleString(this.lang === 'es' ? 'es-MX' : 'en-US')} km</small>`;
        el.dataset.k = m.key + this.lang;
      }
    });
  }

  /* ---------------------------- Varios ------------------------------ */
  setAudio(on) { this.el.audioBtn.classList.toggle('on', on); }

  toast(msg) {
    const t = this.el.toast;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  flash() {
    const f = this.el.flash;
    f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  }

  showHint() {
    this.el.hint.classList.remove('hidden');
    this.hintTimer = setTimeout(() => this.hideHint(), 9000);
  }
  hideHint() {
    this.el.hint.classList.add('hidden');
    clearTimeout(this.hintTimer);
  }
}

export { INFO };
