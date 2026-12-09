/* 6장 실험대 시뮬레이션 — 원고 식을 그대로 계산 */
(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const fmt = (v, d = 2) => Number(v).toFixed(d);

/* ---------- 색 ---------- */
function g(x, m, s1, s2) { const t = (x - m) / (x < m ? s1 : s2); return Math.exp(-0.5 * t * t); }
function cmf(l) {
  return [1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2),
          0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1),
          1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8)];
}
function xyz2lin([X, Y, Z]) {
  return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z];
}
const gam = (c) => { c = Math.max(0, Math.min(1, c)); return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; };
const LS = []; for (let l = 380; l <= 780; l += 5) LS.push(l);
const WHITE = (() => { let s = [0, 0, 0]; for (const l of LS) { const c = cmf(l); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; } return xyz2lin(s); })();
/** 반사 스펙트럼 R(λ) → sRGB 0..255 (등에너지 백색광 조명, 백색 보정) */
function specRGB(Rf, gain = 1) {
  let s = [0, 0, 0];
  for (const l of LS) { const r = Rf(l), c = cmf(l); s[0] += r * c[0]; s[1] += r * c[1]; s[2] += r * c[2]; }
  const lin = xyz2lin(s);
  return lin.map((v, i) => Math.round(255 * gam(gain * v / WHITE[i])));
}
/** 단색광 파장 → 표시색 (0..1) */
function wlRGB(l) {
  let r = 0, gg = 0, b = 0;
  if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { gg = (l - 440) / 50; b = 1; }
  else if (l < 510) { gg = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; gg = 1; }
  else if (l < 645) { r = 1; gg = (645 - l) / 65; } else r = 1;
  const f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (780 - l) / 80 : 1;
  return [r * f, gg * f, b * f];
}

/* ---------- 실험대 틀 ---------- */
function bench(el, o) {
  el.innerHTML = '';
  const b = $(`<div class="bench" id="sim-${o.key}"><header><b>${o.title}</b><span class="tag">${o.tag}</span>${o.link === false ? '' : `<a href="#sim-${o.key}">크게 보기</a>`}</header><div class="stage"></div><div class="preset" hidden></div><div class="ctl"></div><div class="read"></div></div>`);
  el.appendChild(b);
  return { root: b, stage: b.querySelector('.stage'), ctl: b.querySelector('.ctl'), read: b.querySelector('.read'), preset: b.querySelector('.preset') };
}
function slider(B, k, label, min, max, step, val, show, onch) {
  const id = `s-${k}-${Math.random().toString(36).slice(2, 7)}`;
  const L = $(`<label for="${id}"><span>${label}</span><output></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`);
  B.ctl.appendChild(L);
  const inp = L.querySelector('input'), out = L.querySelector('output');
  const upd = () => { out.textContent = show(+inp.value); };
  inp.addEventListener('input', () => { upd(); onch(); });
  upd();
  return { get v() { return +inp.value; }, set v(x) { inp.value = x; upd(); }, inp };
}
function check(B, label, val, onch) {
  const L = $(`<label class="chk"><input type="checkbox" ${val ? 'checked' : ''}><span>${label}</span></label>`);
  B.ctl.appendChild(L); const i = L.querySelector('input'); i.addEventListener('change', onch);
  return { get v() { return i.checked; }, set v(x) { i.checked = x; } };
}
function select(B, label, opts, val, onch) {
  const L = $(`<label><span>${label}</span><span></span><select>${opts.map(([v, t]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`);
  L.querySelector('select').style.gridColumn = '1/-1';
  B.ctl.appendChild(L); const s = L.querySelector('select'); s.addEventListener('change', onch);
  return { get v() { return s.value; }, set v(x) { s.value = x; } };
}
function presets(B, list) {
  B.preset.hidden = false;
  for (const [name, fn] of list) { const b = $(`<button type="button">${name}</button>`); b.onclick = fn; B.preset.appendChild(b); }
}
function canvas(B, aspect, draw, minH = 220) {
  const c = document.createElement('canvas'); B.stage.appendChild(c);
  const ctx = c.getContext('2d');
  const fit = () => {
    const w = B.stage.clientWidth || 600, dpr = Math.min(2, window.devicePixelRatio || 1);
    const h = Math.max(minH, Math.round(w * (typeof aspect === 'function' ? aspect(w) : aspect)));
    c.style.height = h + 'px'; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); c._w = w; c._h = h; draw();
  };
  const ro = new ResizeObserver(fit); ro.observe(B.stage);
  return { c, ctx, get W() { return c._w || 600; }, get H() { return c._h || 300; }, fit };
}
/** 화면에 보일 때만 돌아가는 애니메이션 */
function loop(B, step) {
  let on = false, raf = 0, last = 0, vis = false;
  const tick = (t) => { if (!on || !vis) { raf = 0; return; } const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; step(dt); raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && on && !raf) { last = 0; raf = requestAnimationFrame(tick); } });
  io.observe(B.root);
  return { start() { on = true; if (vis && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, stop() { on = false; }, get on() { return on; } };
}
/* 그래프 */
function axes(ctx, x0, y0, w, h, o) {
  ctx.save();
  ctx.strokeStyle = '#3a4050'; ctx.lineWidth = 1; ctx.fillStyle = '#9aa3b4'; ctx.font = '12px "IBM Plex Sans KR",sans-serif';
  ctx.strokeRect(x0 + .5, y0 + .5, w, h);
  const tx = o.xt || [], ty = o.yt || [];
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const [v, lab] of tx) { const X = x0 + w * (v - o.x0) / (o.x1 - o.x0); ctx.beginPath(); ctx.moveTo(X + .5, y0 + h); ctx.lineTo(X + .5, y0 + h + 4); ctx.stroke(); if (w > 260 || tx.length < 6) ctx.fillText(lab, X, y0 + h + 6); }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (const [v, lab] of ty) { const Y = y0 + h - h * (v - o.y0) / (o.y1 - o.y0); ctx.strokeStyle = '#262b36'; ctx.beginPath(); ctx.moveTo(x0, Y + .5); ctx.lineTo(x0 + w, Y + .5); ctx.stroke(); ctx.fillText(lab, x0 - 6, Y); }
  if (o.xl) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#c9cfdb'; ctx.fillText(o.xl, x0 + w - 4, y0 + h - 4); }
  if (o.yl) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#c9cfdb'; ctx.fillText(o.yl, x0 + 6, y0 + 4); }
  ctx.restore();
}
function curve(ctx, x0, y0, w, h, o, f, color, lw = 2, n) {
  n = n || Math.max(200, Math.round(w * 1.5));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const xv = o.x0 + (o.x1 - o.x0) * i / n, yv = f(xv); const X = x0 + w * i / n, Y = y0 + h - h * (yv - o.y0) / (o.y1 - o.y0); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
  ctx.stroke(); ctx.restore();
}
const reads = (B, items) => { B.read.innerHTML = items.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join(''); };

/* =========================================================
   1. 두 파동의 중첩 (6.1)
   ========================================================= */
function superpose(el) {
  const B = bench(el, { key: 'superpose', title: '두 파동의 중첩과 간섭항', tag: '6.1' });
  let I1, I2, d, auto;
  const cv = canvas(B, (w) => w < 560 ? 1.05 : 0.46, draw);
  I1 = slider(B, 'i1', '세기 I₁', 0, 4, 0.05, 1, (v) => fmt(v) + ' I₀', draw);
  I2 = slider(B, 'i2', '세기 I₂', 0, 4, 0.05, 1, (v) => fmt(v) + ' I₀', draw);
  d = slider(B, 'd', '위상차 δ', -360, 360, 1, 60, (v) => v + '°', draw);
  auto = check(B, 'δ 자동으로 바꾸기', false, () => auto.v ? L.start() : L.stop());
  const L = loop(B, (dt) => { let v = d.v + 90 * dt; if (v > 360) v -= 720; d.v = Math.round(v); draw(); });
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const a = I1.v, b = I2.v, del = d.v * Math.PI / 180;
    const I = a + b + 2 * Math.sqrt(a * b) * Math.cos(del), Imax = a + b + 2 * Math.sqrt(a * b), Imin = a + b - 2 * Math.sqrt(a * b);
    const stacked = W < 560;
    const pw = stacked ? W : W * 0.42, ph = stacked ? H * 0.5 : H;
    // 위상자
    const cx = pw * 0.42, cy = ph * 0.55, sc = Math.min(pw, ph) * 0.16;
    ctx.strokeStyle = '#262b36'; ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) { ctx.beginPath(); ctx.arc(cx, cy, r * sc, 0, TAU); ctx.stroke(); }
    const e1 = [Math.sqrt(a) * sc, 0], e2 = [Math.sqrt(b) * sc * Math.cos(del), -Math.sqrt(b) * sc * Math.sin(del)];
    const arrow = (x, y, dx, dy, col, w2) => { ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke(); const an = Math.atan2(dy, dx), L2 = Math.hypot(dx, dy); if (L2 > 6) { ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx - 9 * Math.cos(an - .4), y + dy - 9 * Math.sin(an - .4)); ctx.lineTo(x + dx - 9 * Math.cos(an + .4), y + dy - 9 * Math.sin(an + .4)); ctx.fill(); } };
    arrow(cx, cy, e1[0], e1[1], '#7fb2ff', 3);
    arrow(cx + e1[0], cy + e1[1], e2[0], e2[1], '#7ee3b0', 3);
    arrow(cx, cy, e1[0] + e2[0], e1[1] + e2[1], '#ff5a4f', 3.5);
    ctx.font = '13px "IBM Plex Sans KR",sans-serif'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    ctx.fillStyle = '#c9cfdb'; ctx.fillText('위상자(phasor) 그림', 12, 10);
    ctx.fillStyle = '#7fb2ff'; ctx.fillText('E₁', 12, 30); ctx.fillStyle = '#7ee3b0'; ctx.fillText('E₂', 40, 30); ctx.fillStyle = '#ff5a4f'; ctx.fillText('합성 E (길이² = I)', 68, 30);
    // I(δ) 그래프
    const gx = stacked ? 44 : pw + 40, gy = stacked ? ph + 16 : 20, gw = (stacked ? W : W - pw) - (stacked ? 60 : 56), gh = (stacked ? H - ph : H) - 52;
    const top = Math.max(4, Math.ceil(Imax + 0.5));
    const o = { x0: -2 * Math.PI, x1: 2 * Math.PI, y0: 0, y1: top, xl: 'δ', yl: 'I / I₀',
      xt: [[-2 * Math.PI, '−2π'], [-Math.PI, '−π'], [0, '0'], [Math.PI, 'π'], [2 * Math.PI, '2π']],
      yt: Array.from({ length: top + 1 }, (_, i) => [i, String(i)]).filter((_, i) => top <= 8 || i % 2 === 0) };
    axes(ctx, gx, gy, gw, gh, o);
    curve(ctx, gx, gy, gw, gh, o, () => a + b, '#5b6475', 1);
    curve(ctx, gx, gy, gw, gh, o, (x) => a + b + 2 * Math.sqrt(a * b) * Math.cos(x), '#ffcf6b', 2.2);
    const X = gx + gw * (del + 2 * Math.PI) / (4 * Math.PI), Y = gy + gh - gh * I / top;
    ctx.fillStyle = '#ff5a4f'; ctx.beginPath(); ctx.arc(X, Y, 6, 0, TAU); ctx.fill();
    const V = Imax + Imin > 0 ? (Imax - Imin) / (Imax + Imin) : 0;
    reads(B, [['I =', fmt(I) + ' I₀'], ['I<sub>max</sub> =', fmt(Imax) + ' I₀'], ['I<sub>min</sub> =', fmt(Imin) + ' I₀'], ['가시도 V =', fmt(V)], ['간섭항 =', fmt(2 * Math.sqrt(a * b) * Math.cos(del)) + ' I₀']]);
  }
  draw();
  return { poe: ['예측: I₁ = I₀, I₂ = 4I₀ 일 때 최대·최소 세기는? 가시도는 1보다 클까 작을까?', '조작: 두 세기를 같게 했다가 점점 다르게 만들며 I<sub>min</sub>과 V를 관찰하자.', '설명: 위상자 그림에서 합성 화살표의 길이가 가장 긴 δ와 가장 짧은 δ는 왜 그 값인가?'] };
}

/* =========================================================
   2. 영의 실험 (6.2, 6.2.2)
   ========================================================= */
function young(el) {
  const B = bench(el, { key: 'young', title: '영의 이중 슬릿 실험', tag: '6.2 · 6.2.2' });
  const X = 20; // 화면 ±20 mm
  const cv = canvas(B, (w) => w < 560 ? 0.9 : 0.5, draw);
  const lam = slider(B, 'lam', '파장 λ', 380, 700, 1, 600, (v) => v + ' nm', draw);
  const a = slider(B, 'a', '슬릿 간격 a', 0.05, 1.0, 0.01, 0.30, (v) => fmt(v) + ' mm', draw);
  const s = slider(B, 's', '스크린 거리 s', 0.5, 3.0, 0.05, 1.2, (v) => fmt(v) + ' m', draw);
  const w = slider(B, 'w', '광원 폭 w (단일 슬릿, L = 0.5 m)', 0, 1.0, 0.01, 0, (v) => fmt(v) + ' mm', draw);
  const wl = check(B, '백색광 사용', false, draw);
  presets(B, [['원고 예: 무늬 간격 계산', () => { lam.v = 600; a.v = 0.3; s.v = 1.2; w.v = 0; wl.v = false; draw(); }],
    ['무늬가 사라지는 광원 폭', () => { wl.v = false; w.v = Math.min(1, +(lam.v * 1e-6 * 500 / a.v).toFixed(2)); draw(); }],
    ['백색광 무늬', () => { wl.v = true; w.v = 0; draw(); }]]);
  function vis(l) { const u = Math.PI * a.v * w.v / (l * 1e-6 * 500); return u === 0 ? 1 : Math.sin(u) / u; } // L = 500 mm
  function Ix(x, l) { return 1 + vis(l) * Math.cos(TAU * a.v * x / (l * 1e-6 * s.v * 1000)); } // x mm, l nm, I/2I0
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const stripH = Math.round(H * 0.36), gx = 46, gy = stripH + 18, gw = W - 62, gh = H - stripH - 52;
    const img = ctx.createImageData(Math.round(gw), 1);
    const white = wl.v, ls = white ? [] : [lam.v];
    if (white) for (let l = 400; l <= 700; l += 10) ls.push(l);
    const col = ls.map(wlRGB); let norm = [0, 0, 0]; col.forEach((c) => { norm[0] += c[0]; norm[1] += c[1]; norm[2] += c[2]; });
    for (let i = 0; i < img.width; i++) {
      const x = -X + 2 * X * (i + 0.5) / img.width; let r = 0, gg = 0, b = 0;
      ls.forEach((l, k) => { const I = Ix(x, l) / 2; r += I * col[k][0]; gg += I * col[k][1]; b += I * col[k][2]; });
      if (white) { img.data[4 * i] = 255 * gam(r / norm[0] || 0); img.data[4 * i + 1] = 255 * gam(gg / norm[1] || 0); img.data[4 * i + 2] = 255 * gam(b / norm[2] || 0); }
      else { const I = gam(Ix(x, ls[0]) / 2), c0 = col[0]; img.data[4 * i] = 255 * c0[0] * I; img.data[4 * i + 1] = 255 * c0[1] * I; img.data[4 * i + 2] = 255 * c0[2] * I; }
      img.data[4 * i + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = img.width; tmp.height = 1; tmp.getContext('2d').putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, gx, 10, gw, stripH - 10);
    ctx.fillStyle = '#9aa3b4'; ctx.font = '12px "IBM Plex Sans KR",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('스크린', 6, 14);
    const o = { x0: -X, x1: X, y0: 0, y1: 4.4, xl: 'x (mm)', yl: 'I / I₀', xt: [-20, -10, 0, 10, 20].map((v) => [v, String(v)]), yt: [[0, '0'], [2, '2'], [4, '4']] };
    axes(ctx, gx, gy, gw, gh, o);
    if (white) curve(ctx, gx, gy, gw, gh, o, (x) => 2 * ls.reduce((t, l) => t + Ix(x, l), 0) / ls.length, '#f2f2f2', 1.6);
    else { const c = wlRGB(lam.v).map((v) => Math.round(255 * Math.max(.35, v))); curve(ctx, gx, gy, gw, gh, o, (x) => 2 * Ix(x, lam.v), `rgb(${c})`, 1.8); }
    const dx = lam.v * 1e-6 * s.v * 1000 / a.v, V = vis(lam.v);
    reads(B, [['무늬 간격 Δx = λs/a =', fmt(dx, 2) + ' mm'], ['첫 어두운 무늬 x =', fmt(dx / 2, 2) + ' mm'], ['가시도 |V| =', fmt(Math.abs(V), 2) + (V < 0 ? ' (명암 반전)' : '')], ['무늬 소멸 광원 폭 λL/a =', fmt(lam.v * 1e-6 * 500 / a.v, 2) + ' mm']]);
  }
  draw();
  return { poe: ['예측: 무늬 간격을 좁히는 조건을 모두 말해 보자(원고 질문 1).', '조작: λ, a, s를 하나씩 바꾸며 Δx = λs/a 가 맞는지 확인하고, "광원 폭"을 키워 무늬가 흐려지는 순간을 찾자.', '설명: 광원 폭이 λL/a 가 되면 무늬가 사라지는 이유를 그림 6-6(두 점광원 P₁, P₂)으로 설명하자. 백색광에서는 왜 중앙만 흰색이고 바깥은 색띠가 생기는가?'],
    note: '이 시뮬레이션은 슬릿 폭에 의한 회절 포락선을 무시한 이상적 이중 슬릿이다(회절 포락선은 7장).' };
}

/* =========================================================
   박막 계산 공통 (6-36, 6-37)
   ========================================================= */
function filmR(n0, n1, n2, d, l, cost = 1) {
  const r01 = (n0 - n1) / (n0 + n1), r12 = (n1 - n2) / (n1 + n2), del = 4 * Math.PI * n1 * d * cost / l, c = Math.cos(del);
  return (r01 * r01 + r12 * r12 + 2 * r01 * r12 * c) / (1 + r01 * r01 * r12 * r12 + 2 * r01 * r12 * c);
}

/* =========================================================
   3. 박막의 색 (6.3.1)
   ========================================================= */
function thinfilm(el) {
  const B = bench(el, { key: 'thinfilm', title: '얇은 막의 색 — 세워 둔 비누막', tag: '6.3' });
  const DMAX = 1200;
  const cv = canvas(B, (w) => w < 560 ? 1.1 : 0.52, draw);
  const n0 = slider(B, 'n0', '바깥 매질 n₀', 1.0, 1.6, 0.01, 1.0, (v) => fmt(v), draw);
  const n1 = slider(B, 'n1', '막 n₁', 1.1, 2.4, 0.01, 1.33, (v) => fmt(v), draw);
  const n2 = slider(B, 'n2', '아래 매질 n₂', 1.0, 1.8, 0.01, 1.0, (v) => fmt(v), draw);
  const th = slider(B, 'th', '보는 각 θᵢ', 0, 70, 1, 0, (v) => v + '°', draw);
  const d = slider(B, 'd', '살펴볼 두께 d', 0, DMAX, 5, 320, (v) => v + ' nm', draw);
  presets(B, [['공기 중 비누막', () => { n0.v = 1; n1.v = 1.33; n2.v = 1; draw(); }], ['물 위의 기름막', () => { n0.v = 1; n1.v = 1.45; n2.v = 1.33; draw(); }], ['유리 위의 물막', () => { n0.v = 1; n1.v = 1.33; n2.v = 1.52; draw(); }]]);
  let cache = { key: '', cols: [] };
  function cosT() { const st = n0.v * Math.sin(th.v * Math.PI / 180) / n1.v; return Math.sqrt(Math.max(0, 1 - st * st)); }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const stacked = W < 560, fw = stacked ? W - 20 : Math.min(260, W * 0.32), fh = stacked ? H * 0.42 : H - 40, fx = 10, fy = 22;
    const ct = cosT(), key = [n0.v, n1.v, n2.v, ct].join();
    if (cache.key !== key) { cache.cols = []; for (let i = 0; i <= 120; i++) { const dd = DMAX * i / 120; cache.cols.push(specRGB((l) => filmR(n0.v, n1.v, n2.v, dd, l, ct), 2.2)); } cache.key = key; }
    // 막(세로: 위가 얇다)
    ctx.fillStyle = '#c9cfdb'; ctx.font = '12px "IBM Plex Sans KR",sans-serif'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
    ctx.fillText(stacked ? '두께 0 (왼쪽) → ' + DMAX + ' nm (오른쪽)' : '두께 0 (위) → ' + DMAX + ' nm (아래)', fx, fy - 4);
    if (stacked) { for (let i = 0; i <= 120; i++) { ctx.fillStyle = `rgb(${cache.cols[i]})`; ctx.fillRect(fx + fw * i / 121, fy, fw / 121 + 1, fh); } }
    else { for (let i = 0; i <= 120; i++) { ctx.fillStyle = `rgb(${cache.cols[i]})`; ctx.fillRect(fx, fy + fh * i / 121, fw, fh / 121 + 1); } }
    const pos = d.v / DMAX;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    if (stacked) { ctx.strokeRect(fx + fw * pos - 2, fy - 3, 4, fh + 6); } else { ctx.strokeRect(fx - 3, fy + fh * pos - 2, fw + 6, 4); }
    // 스펙트럼
    const gx = stacked ? 46 : fx + fw + 56, gy = stacked ? fy + fh + 26 : 22, gw = W - gx - 16, gh = stacked ? H - gy - 34 : H - 58;
    const Rs = (l) => filmR(n0.v, n1.v, n2.v, d.v, l, ct);
    let mx = 0; for (let l = 380; l <= 780; l += 2) mx = Math.max(mx, Rs(l));
    const top = Math.max(0.05, Math.ceil(mx * 20 + 0.5) / 20);
    const o = { x0: 380, x1: 780, y0: 0, y1: top, xl: 'λ (nm)', yl: '반사율 R', xt: [400, 500, 600, 700].map((v) => [v, String(v)]), yt: [[0, '0'], [top / 2, fmt(top * 50, 1) + '%'], [top, fmt(top * 100, 1) + '%']] };
    axes(ctx, gx, gy, gw, gh, o);
    for (let i = 0; i < gw; i += 2) { const l = 380 + 400 * i / gw, c = wlRGB(l), r = Rs(l), hh = gh * r / top; ctx.fillStyle = `rgba(${c.map((v) => Math.round(v * 255))},.55)`; ctx.fillRect(gx + i, gy + gh - hh, 2, hh); }
    curve(ctx, gx, gy, gw, gh, o, Rs, '#fff', 1.6);
    const sw = specRGB(Rs, 2.2);
    ctx.fillStyle = `rgb(${sw})`; ctx.fillRect(gx + gw - 54, gy + 8, 44, 30); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(gx + gw - 54 + .5, gy + 8.5, 44, 30);
    const one = (n0.v < n1.v) !== (n1.v < n2.v);
    const opd = 2 * n1.v * d.v * ct;
    let peak = []; for (let m = 0; m < 12; m++) { const l = one ? opd / (m + 0.5) : opd / m; if (l >= 380 && l <= 780) peak.push(Math.round(l)); }
    reads(B, [['반사 위상변화', one ? '한 번(π) → 보강: 2n₁d cosθₜ = (m+½)λ' : '0 또는 두 번 → 보강: 2n₁d cosθₜ = mλ'], ['광경로차 2n₁d cosθₜ =', Math.round(opd) + ' nm'], ['가시광 보강 파장', peak.length ? peak.join(', ') + ' nm' : '없음']]);
  }
  draw();
  return { poe: ['예측: 세워 둔 비누막의 맨 위(두께 ≈ 0)는 무슨 색일까? 물 위의 기름막이라면?', '조작: 세 가지 경우를 바꾸어 가며 두께 0 부근의 색을 비교하고, 보는 각 θᵢ를 키워 색이 어떻게 바뀌는지 보자.', '설명: "한 번 반사 위상변화"가 있을 때와 없을 때 맨 위의 색이 다른 이유, 각도에 따라 색이 변하는 이유를 식(6-30)으로 설명하자.'],
    note: '등에너지 백색광 조명, 다중반사를 포함한 식(6-36)으로 계산하였다. 비스듬한 입사에서도 반사계수는 수직 입사 값으로 근사하였다.' };
}

/* =========================================================
   4. 다중반사 반사율 (6.3.2) — 원고 엑셀 프로그램(그림 6-12, 6-13) 대체
   ========================================================= */
function multilayer(el) {
  const B = bench(el, { key: 'multilayer', title: '다중반사 반사율 계산기', tag: '6.3.2' });
  const cv = canvas(B, (w) => w < 560 ? 1.5 : 0.62, draw, 300);
  const n0 = slider(B, 'n0', 'n₀', 1.0, 2.5, 0.01, 1.0, (v) => fmt(v), draw);
  const n1 = slider(B, 'n1', 'n₁ (막)', 1.0, 2.5, 0.01, 1.38, (v) => fmt(v), draw);
  const n2 = slider(B, 'n2', 'n₂ (기판)', 1.0, 2.5, 0.01, 1.52, (v) => fmt(v), draw);
  const lam = slider(B, 'lam', '파장 λ', 380, 780, 1, 550, (v) => v + ' nm', draw);
  const d = slider(B, 'd', '두께 d', 0, 1000, 0.5, 99.5, (v) => fmt(v, 1) + ' nm', draw);
  presets(B, [['MgF₂ 무반사 코팅', () => { n0.v = 1; n1.v = 1.38; n2.v = 1.52; lam.v = 550; d.v = 99.5; draw(); }],
    ['이상적 무반사 n₁ = √n₂', () => { n0.v = 1; n2.v = 1.52; n1.v = 1.23; lam.v = 550; d.v = Math.round(2 * 550 / 4 / 1.23) / 2; draw(); }],
    ['고반사 TiO₂ λ/4 막', () => { n0.v = 1; n1.v = 2.4; n2.v = 1.52; lam.v = 550; d.v = Math.round(2 * 550 / 4 / 2.4) / 2; draw(); }],
    ['원고 그림 6-13 값', () => { n0.v = 1.8; n1.v = 1.2; n2.v = 1.5; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const R = (dd, l) => filmR(n0.v, n1.v, n2.v, dd, l);
    const st = W < 560, cols = st ? 1 : 3, pad = 44;
    const pw = (W - pad * cols - 16) / cols, ph = st ? (H - 3 * 50) / 3 : H - 60;
    const r01 = (n0.v - n1.v) / (n0.v + n1.v), r12 = (n1.v - n2.v) / (n1.v + n2.v);
    const Rmax = Math.max((Math.abs(r01) + Math.abs(r12)) ** 2 / (1 + Math.abs(r01 * r12)) ** 2, 0.01);
    const top = Math.ceil(Rmax * 100 * 1.15) / 100;
    const yt = [[0, '0'], [top, fmt(top * 100, 0) + '%']];
    const box = (i) => st ? [pad, 14 + i * (ph + 50), pw + 2 * pad - 60, ph] : [pad + i * (pw + pad), 20, pw, ph];
    // ① R vs d
    let [x, y, w, h] = box(0); let o = { x0: 0, x1: 1000, y0: 0, y1: top, xl: 'd (nm)', yl: `λ = ${lam.v} nm`, xt: [0, 250, 500, 750, 1000].map((v) => [v, String(v)]), yt };
    axes(ctx, x, y, w, h, o); curve(ctx, x, y, w, h, o, (dd) => R(dd, lam.v), '#ffcf6b');
    let X = x + w * d.v / 1000; ctx.fillStyle = '#ff5a4f'; ctx.beginPath(); ctx.arc(X, y + h - h * R(d.v, lam.v) / top, 5, 0, TAU); ctx.fill();
    // ② R vs λ
    [x, y, w, h] = box(1); o = { x0: 380, x1: 780, y0: 0, y1: top, xl: 'λ (nm)', yl: `d = ${fmt(d.v, 1)} nm`, xt: [400, 500, 600, 700].map((v) => [v, String(v)]), yt };
    axes(ctx, x, y, w, h, o);
    for (let i = 0; i < w; i += 2) { const l = 380 + 400 * i / w, c = wlRGB(l), hh = h * R(d.v, l) / top; ctx.fillStyle = `rgba(${c.map((v) => Math.round(v * 255))},.45)`; ctx.fillRect(x + i, y + h - hh, 2, hh); }
    curve(ctx, x, y, w, h, o, (l) => R(d.v, l), '#fff', 1.6);
    X = x + w * (lam.v - 380) / 400; ctx.fillStyle = '#ff5a4f'; ctx.beginPath(); ctx.arc(X, y + h - h * R(d.v, lam.v) / top, 5, 0, TAU); ctx.fill();
    // ③ R vs δ
    [x, y, w, h] = box(2); o = { x0: 0, x1: 6 * Math.PI, y0: 0, y1: top, xl: 'δ', yl: '위상차', xt: [[0, '0'], [2 * Math.PI, '2π'], [4 * Math.PI, '4π'], [6 * Math.PI, '6π']], yt };
    axes(ctx, x, y, w, h, o);
    const Rd = (de) => { const c = Math.cos(de); return (r01 * r01 + r12 * r12 + 2 * r01 * r12 * c) / (1 + r01 * r01 * r12 * r12 + 2 * r01 * r12 * c); };
    curve(ctx, x, y, w, h, o, Rd, '#7ee3b0');
    const de = 4 * Math.PI * n1.v * d.v / lam.v; if (de <= 6 * Math.PI) { X = x + w * de / (6 * Math.PI); ctx.fillStyle = '#ff5a4f'; ctx.beginPath(); ctx.arc(X, y + h - h * Rd(de) / top, 5, 0, TAU); ctx.fill(); }
    const bare = ((n0.v - n2.v) / (n0.v + n2.v)) ** 2;
    reads(B, [['R(λ, d) =', fmt(R(d.v, lam.v) * 100, 2) + ' %'], ['막 없을 때 R =', fmt(bare * 100, 2) + ' %'], ['δ = 4πn₁d/λ =', fmt(de / Math.PI, 2) + 'π'], ['λ/4 두께 =', fmt(lam.v / 4 / n1.v, 1) + ' nm'], ['이상적 n₁ = √(n₀n₂) =', fmt(Math.sqrt(n0.v * n2.v), 3)]]);
  }
  draw();
  return { poe: ['예측: 유리(1.52)에 MgF₂(1.38)를 λ/4 두께로 입히면 반사율은 4%에서 몇 %로 줄어들까?', '조작: "MgF₂ 무반사 코팅" → "이상적 무반사" → "고반사 TiO₂" 순서로 눌러 ②번 그래프를 비교하자.', '설명: ②번 그래프에서 청색·적색 쪽 반사율이 올라가는 것으로 코팅 렌즈의 보랏빛을 설명하자. ③번 그래프에서 반사율이 최대·최소가 되는 δ의 조건은?'] };
}

/* =========================================================
   5. 뉴턴링 (6.4)
   ========================================================= */
function newton(el) {
  const B = bench(el, { key: 'newton', title: '뉴턴링', tag: '6.4' });
  const F = 5; // ±5 mm
  const cv = canvas(B, (w) => w < 560 ? 1.35 : 0.55, draw);
  const R = slider(B, 'R', '렌즈 곡률반경 R', 0.5, 10, 0.1, 2.0, (v) => fmt(v, 1) + ' m', draw);
  const lam = slider(B, 'lam', '파장 λ', 380, 700, 1, 589, (v) => v + ' nm', draw);
  const n = slider(B, 'n', '틈을 채운 물질 n', 1.0, 1.6, 0.01, 1.0, (v) => fmt(v), draw);
  const view = select(B, '보는 방향', [['r', '반사광(위에서)'], ['t', '투과광(아래에서)']], 'r', draw);
  const wl = check(B, '백색광 사용', false, draw);
  presets(B, [['나트륨등, R = 2 m', () => { lam.v = 589; R.v = 2; n.v = 1; wl.v = false; draw(); }], ['틈에 물 채우기', () => { n.v = 1.33; draw(); }], ['백색광', () => { wl.v = true; draw(); }]]);
  function I(t_mm, l) { const del = 4 * Math.PI * n.v * t_mm * 1e6 / l; const r = 0.5 * (1 - Math.cos(del)); return view.v === 'r' ? r : 1 - 0.12 * r; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, S = Math.round(st ? Math.min(W - 20, H * 0.6) : Math.min(H - 30, W * 0.48)), ox = 10, oy = 14;
    const N = Math.min(240, S), img = ctx.createImageData(N, N);
    const ls = wl.v ? [] : [lam.v]; if (wl.v) for (let l = 400; l <= 700; l += 12) ls.push(l);
    const col = ls.map(wlRGB), nm = [0, 0, 0]; col.forEach((c) => { nm[0] += c[0]; nm[1] += c[1]; nm[2] += c[2]; });
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -F + 2 * F * (i + .5) / N, y = -F + 2 * F * (j + .5) / N, r2 = x * x + y * y, t = r2 / (2 * R.v * 1000);
      let a = 0, b = 0, c = 0; ls.forEach((l, k) => { const v = I(t, l); a += v * col[k][0]; b += v * col[k][1]; c += v * col[k][2]; });
      const p = 4 * (j * N + i); img.data[p] = 255 * gam(a / nm[0]); img.data[p + 1] = 255 * gam(b / nm[1]); img.data[p + 2] = 255 * gam(c / nm[2]); img.data[p + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = tmp.height = N; tmp.getContext('2d').putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, ox, oy, S, S);
    ctx.strokeStyle = '#3a4050'; ctx.strokeRect(ox + .5, oy + .5, S, S);
    ctx.fillStyle = '#9aa3b4'; ctx.font = '12px "IBM Plex Sans KR",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('관측 영역 ±5 mm', ox + 6, oy + 6);
    // 단면 그래프
    const gx = st ? 46 : ox + S + 50, gy = st ? oy + S + 24 : oy, gw = W - gx - 14, gh = st ? H - gy - 34 : S - 30;
    const o = { x0: 0, x1: F, y0: 0, y1: 1.05, xl: '반경 x (mm)', yl: view.v === 'r' ? '반사광 세기' : '투과광 세기', xt: [0, 1, 2, 3, 4, 5].map((v) => [v, String(v)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o);
    curve(ctx, gx, gy, gw, gh, o, (x) => ls.reduce((s, l) => s + I(x * x / (2 * R.v * 1000), l), 0) / ls.length, wl.v ? '#fff' : `rgb(${wlRGB(lam.v).map((v) => Math.round(255 * Math.max(.4, v)))})`, 1.6, 800);
    const xm = (m) => Math.sqrt(m * lam.v * 1e-9 * R.v / n.v) * 1000;
    reads(B, [['어두운 고리 x<sub>m</sub> = √(mλR/n)', ''], ['m = 1:', fmt(xm(1), 2) + ' mm'], ['m = 5:', fmt(xm(5), 2) + ' mm'], ['m = 10:', fmt(xm(10), 2) + ' mm'], ['중심', view.v === 'r' ? '어두움' : '밝음']]);
  }
  draw();
  return { poe: ['예측: 반사광으로 본 중심은 밝을까 어두울까? 틈에 물을 채우면 고리는 커질까 작아질까?', '조작: 반사광↔투과광을 바꾸고, R과 n을 바꾸며 10번째 어두운 고리 반경의 변화를 기록하자.', '설명: 바깥 고리일수록 촘촘해지는 이유를 x<sub>m</sub> = √(mλR) 로 설명하자.'] };
}

/* =========================================================
   6. 마이컬슨 간섭계 (6.5 + 시간 가간섭성)
   ========================================================= */
function michelson(el) {
  const B = bench(el, { key: 'michelson', title: '마이컬슨 간섭계', tag: '6.5 · 6.6' });
  const TH = 0.06; // 시야 반각(rad)
  const SRC = { he: [632.8, 200, 'He-Ne 레이저'], na: [589.3, 3, '나트륨등 (lₒ ≈ 3 mm)'], w: [550, 0.0015, '백색광 (lₒ ≈ 1.5 μm)'] };
  let count0 = 0;
  const cv = canvas(B, (w) => w < 560 ? 1.4 : 0.47, draw);
  const src = select(B, '광원', [['he', 'He-Ne 레이저 632.8 nm'], ['na', '나트륨등 589 nm'], ['w', '백색광']], 'he', () => { count0 = fine.v; draw(); });
  const D = slider(B, 'D', '거울 M₂ 거친 위치 (두 팔 길이차)', 0, 5, 0.01, 1.00, (v) => fmt(v, 2) + ' mm', () => { draw(); });
  const fine = slider(B, 'f', '미세 이동 Δd', 0, 5, 0.005, 0, (v) => fmt(v, 3) + ' μm', draw);
  const run = check(B, '거울 천천히 움직이기', false, () => run.v ? L.start() : L.stop());
  const L = loop(B, (dt) => { let v = fine.v + 0.25 * dt; if (v > 5) { v = 0; count0 = 0; } fine.v = +v.toFixed(3); draw(); });
  const btn = $('<button type="button" class="btn">무늬 수 0으로</button>'); btn.onclick = () => { count0 = fine.v; draw(); };
  B.ctl.appendChild(btn);
  presets(B, [['백색광 영점(d ≈ 0)', () => { src.v = 'w'; D.v = 0; fine.v = 0; count0 = 0; draw(); }], ['나트륨등: 무늬가 사라지는 길이차', () => { src.v = 'na'; D.v = 2.5; draw(); }]]);
  function lens() { const s = SRC[src.v]; return s; }
  function Icenter(dmm, th) {
    const [l, lc] = lens();
    const opd = 2 * dmm * Math.cos(th); // mm
    if (src.v === 'w') { let s = 0, n = 0; for (let k = 420; k <= 680; k += 20) { s += 1 + Math.cos(TAU * opd * 1e6 / k); n++; } return s / (2 * n); }
    const V = Math.exp(-(((2 * dmm) / lc) ** 2));
    return 0.5 * (1 + V * Math.cos(TAU * opd * 1e6 / l));
  }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, S = Math.round(st ? Math.min(W - 20, H * 0.55) : Math.min(H - 30, W * 0.45)), ox = 10, oy = 14;
    const dmm = D.v + fine.v * 1e-3, [l, lc, name] = lens();
    const N = Math.min(220, S), img = ctx.createImageData(N, N);
    const rgb = src.v === 'w' ? null : wlRGB(l);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) / N * 2 - 1, y = (j + .5) / N * 2 - 1, r = Math.hypot(x, y) * TH, p = 4 * (j * N + i);
      if (src.v === 'w') {
        const opd = 2 * dmm * Math.cos(r) * 1e6; let c = [0, 0, 0], nn = [0, 0, 0];
        for (let k = 420; k <= 680; k += 20) { const w = wlRGB(k), v = 0.5 * (1 + Math.cos(TAU * opd / k)); for (let q = 0; q < 3; q++) { c[q] += v * w[q]; nn[q] += w[q]; } }
        for (let q = 0; q < 3; q++) img.data[p + q] = 255 * gam(c[q] / nn[q]);
      } else { const v = Icenter(dmm, r); for (let q = 0; q < 3; q++) img.data[p + q] = 255 * gam(v * rgb[q]); }
      img.data[p + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = tmp.height = N; tmp.getContext('2d').putImageData(img, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.arc(ox + S / 2, oy + S / 2, S / 2, 0, TAU); ctx.clip(); ctx.drawImage(tmp, ox, oy, S, S); ctx.restore();
    ctx.strokeStyle = '#3a4050'; ctx.beginPath(); ctx.arc(ox + S / 2, oy + S / 2, S / 2, 0, TAU); ctx.stroke();
    // 중심 세기 vs 미세 이동(인터페로그램)
    const gx = st ? 46 : ox + S + 50, gy = st ? oy + S + 24 : oy, gw = W - gx - 14, gh = st ? H - gy - 34 : S - 30;
    const o = { x0: 0, x1: 5, y0: 0, y1: 1.05, xl: 'Δd (μm)', yl: '중심 세기', xt: [0, 1, 2, 3, 4, 5].map((v) => [v, String(v)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o);
    curve(ctx, gx, gy, gw, gh, o, (f) => Icenter(D.v + f * 1e-3, 0), '#ffcf6b', 1.5, 1200);
    const X = gx + gw * fine.v / 5; ctx.strokeStyle = '#ff5a4f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, gy); ctx.lineTo(X, gy + gh); ctx.stroke();
    const Np = Math.floor(2 * (fine.v - count0) * 1000 / l + 1e-9);
    const V = src.v === 'w' ? null : Math.exp(-(((2 * dmm) / lc) ** 2));
    reads(B, [['지나간 밝은 무늬 N =', src.v === 'w' ? '—' : String(Math.max(0, Np))], ['d = Nλ/2 =', src.v === 'w' ? '—' : fmt(Math.max(0, Np) * l / 2 / 1000, 3) + ' μm'], ['경로차 2d =', fmt(2 * dmm, 4) + ' mm'], ['가시도', V === null ? '영점 부근에서만 색 무늬' : fmt(V, 3)]]);
  }
  draw();
  return { poe: ['예측: 거울을 λ/2만큼 움직이면 중심의 밝은 무늬는 몇 개 지나갈까? 나트륨등으로 두 팔 길이차를 3 mm 이상 벌리면?', '조작: "거울 천천히 움직이기"로 무늬 수 N과 미세 이동 Δd를 비교하고(d = Nλ/2), 광원과 거친 위치를 바꾸어 무늬가 사라지는 길이차를 찾자.', '설명: 백색광 무늬가 두 팔의 길이가 거의 같을 때만 보이는 이유를 가간섭 길이로 설명하자.'],
    note: '가시도는 가간섭 길이 lₒ에 대한 가우스 모형 V = exp[−(2d/lₒ)²]으로 근사하였다.' };
}

/* =========================================================
   7. 가간섭성 — 원형 물결파 (6.6) — 원고 그림 6-16 대체
   ========================================================= */
function coherence(el) {
  const B = bench(el, { key: 'coherence', title: '두 점파원과 가간섭성', tag: '6.6' });
  const GW = 200, GH = 130;
  const cv = canvas(B, (w) => w < 560 ? 0.75 : 0.56, draw);
  const sep = slider(B, 'sep', '파원 간격', 10, 60, 1, 30, (v) => v + ' 칸', reset);
  const fa = slider(B, 'fa', 'A 진동수', 2, 8, 0.1, 5, (v) => fmt(v, 1), reset);
  const fb = slider(B, 'fb', 'B 진동수', 2, 8, 0.1, 5, (v) => fmt(v, 1), reset);
  const pa = slider(B, 'pa', 'A 위상', 0, 360, 5, 0, (v) => v + '°', reset);
  const pb = slider(B, 'pb', 'B 위상', 0, 360, 5, 0, (v) => v + '°', reset);
  const ra = check(B, 'A 무작위 진동', false, reset);
  const rb = check(B, 'B 무작위 진동', false, reset);
  const view = select(B, '화면', [['i', '순간 물결'], ['a', '시간평균 세기(무늬)']], 'i', reset);
  presets(B, [['질문 1: 위상·진동수 같게', () => set(5, 5, 0, 0, false, false)], ['질문 2: 진동수 다르게', () => set(5, 5.6, 0, 0, false, false)], ['질문 3: 위상 다르게', () => set(5, 5, 0, 120, false, false)], ['질문 4: 둘 다 무작위', () => set(5, 5, 0, 0, true, true)]]);
  function set(a, b, x, y, r1, r2) { fa.v = a; fb.v = b; pa.v = x; pb.v = y; ra.v = r1; rb.v = r2; view.v = 'a'; reset(); }
  let t = 0, acc = new Float32Array(GW * GH), nacc = 0, jA = 0, jB = 0, tj = 0;
  const off = document.createElement('canvas'); off.width = GW; off.height = GH; const octx = off.getContext('2d'); const img = octx.createImageData(GW, GH);
  function reset() { acc.fill(0); nacc = 0; draw(); }
  const L = loop(B, (dt) => { t += dt; tj += dt; if (tj > 0.12) { tj = 0; if (ra.v) jA = Math.random() * TAU; if (rb.v) jB = Math.random() * TAU; } draw(); });
  L.start();
  function draw() {
    const { ctx, W, H } = cv;
    const k = 0.42, ax = GW * 0.18, ay = GH / 2 - sep.v / 2, by = GH / 2 + sep.v / 2;
    const wA = TAU * fa.v * 0.35, wB = TAU * fb.v * 0.35, phA = pa.v * Math.PI / 180 + (ra.v ? jA : 0), phB = pb.v * Math.PI / 180 + (rb.v ? jB : 0);
    const kA = k * fa.v / 5, kB = k * fb.v / 5; nacc++;
    const avg = view.v === 'a';
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const r1 = Math.hypot(i - ax, j - ay) + 1, r2 = Math.hypot(i - ax, j - by) + 1;
      const u = Math.cos(kA * r1 - wA * t + phA) / Math.sqrt(r1 / 6 + 1) + Math.cos(kB * r2 - wB * t + phB) / Math.sqrt(r2 / 6 + 1);
      const q = j * GW + i, p = 4 * q;
      if (avg) { acc[q] += u * u; const v = Math.min(1, acc[q] / nacc / 1.6); img.data[p] = 255 * v; img.data[p + 1] = 200 * v + 20 * v; img.data[p + 2] = 120 * v; }
      else { const v = 0.5 + 0.28 * u; img.data[p] = 40 + 90 * v; img.data[p + 1] = 90 + 140 * v; img.data[p + 2] = 140 + 115 * v; }
      img.data[p + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
    const sx = W / GW, sy = H / GH;
    for (const [y, nm] of [[ay, 'A'], [by, 'B']]) { ctx.fillStyle = '#ff5a4f'; ctx.beginPath(); ctx.arc(ax * sx, y * sy, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '13px "IBM Plex Sans KR",sans-serif'; ctx.fillText(nm, ax * sx - 18, y * sy + 4); }
    const coh = !ra.v && !rb.v && Math.abs(fa.v - fb.v) < 1e-9;
    reads(B, [['위상차', coh ? '일정 (' + ((pb.v - pa.v + 360) % 360) + '°)' : (ra.v || rb.v ? '무작위로 변함' : '시간에 따라 계속 변함')], ['예상', coh ? '고정된 마디선 → 간섭무늬 보임' : '마디선이 움직임 → 시간평균하면 무늬 사라짐'], ['평균 프레임', String(nacc)]]);
  }
  draw();
  return { poe: ['예측: 원고의 질문 1~4 각각에서 간섭무늬(고정된 마디선)가 생길지 먼저 표시해 보자.', '조작: 위의 질문 버튼을 차례로 누르고 "시간평균 세기" 화면에서 무늬가 남는지 확인하자. "순간 물결"로 바꾸어 마디선이 움직이는지도 보자.', '설명: 무늬가 남는 조건을 "위상차가 시간에 대해 일정하다"는 말로 정리하고, 이것이 가간섭성의 정의와 어떻게 연결되는지 설명하자.'] };
}

window.SIMS = Object.assign(window.SIMS || {}, {
  superpose: { title: '두 파동의 중첩과 간섭항', ch: 6, sec: '6.1', mount: superpose },
  young: { title: '영의 이중 슬릿 실험', ch: 6, sec: '6.2', mount: young },
  thinfilm: { title: '얇은 막의 색', ch: 6, sec: '6.3', mount: thinfilm },
  multilayer: { title: '다중반사 반사율 계산기', ch: 6, sec: '6.3.2', mount: multilayer },
  newton: { title: '뉴턴링', ch: 6, sec: '6.4', mount: newton },
  michelson: { title: '마이컬슨 간섭계', ch: 6, sec: '6.5', mount: michelson },
  coherence: { title: '두 점파원과 가간섭성', ch: 6, sec: '6.6', mount: coherence }
});
window.OPTICS = { specRGB, wlRGB, gam, filmR };
window.SIMKIT = { $, fmt, TAU, bench, slider, check, select, presets, canvas, loop, axes, curve, reads, wlRGB, gam, specRGB, cmf, xyz2lin };
})();
