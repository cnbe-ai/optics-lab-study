/* 4~5장 실험대: 근축광선추적 계산기, 정확한 광선추적, 렌즈 굽힘, 자이델 수차, 색수차 */
(function () {
'use strict';
const K = window.SIMKIT, { $, fmt, TAU, bench, slider, check, select, presets, canvas, axes, curve, reads, wlRGB } = K;
const { line, label, dot } = K.extra;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- 근축 추적 엔진 ---------- */
// S: [{c, t, n}] — c: 면의 곡률, t: 다음 면까지 거리, n: 면 뒤 매질 굴절률. n0: 물체 공간 굴절률
function paraxial(S, n0, y1, nu0) {
  const rows = []; let y = y1, nu = nu0, nPrev = n0;
  S.forEach((s, j) => {
    if (j > 0) { const tp = S[j - 1].t / S[j - 1].n; y = y + tp * nu; }
    const pw = s.c * (nPrev - s.n); nu = nu + y * pw;
    rows.push({ y, nu, pw, tn: s.t / s.n }); nPrev = s.n;
  });
  return rows;
}
function cardinal(S, n0) {
  const last = S[S.length - 1];
  // 정방향: 평행광
  const R = paraxial(S, n0, 1, 0), e = R[R.length - 1], u = e.nu / last.n;
  const efl = -1 / u * (last.n === 1 ? 1 : 1); // f' = −y1/u_k
  const bfl = -e.y / u; // 마지막 면에서 F₂ 까지
  // 역방향: 뒤집은 계
  const Sr = []; const N = S.length; for (let j = N - 1; j >= 0; j--) { const nb = j > 0 ? S[j - 1].n : n0; Sr.push({ c: -S[j].c, t: j > 0 ? S[j - 1].t : 0, n: nb }); }
  const R2 = paraxial(Sr, last.n, 1, 0), e2 = R2[R2.length - 1], u2 = e2.nu / Sr[Sr.length - 1].n;
  const ffl = -e2.y / u2, efl1 = -1 / u2;
  return { efl, bfl, ffl, efl1 };
}

/* ---------- 근축광선추적 계산기 ---------- */
const PRESETS = {
  single: { name: '단일 굴절면 (표 4-4)', t0: 10, inf: false, S: [{ r: 2.5, t: 0, n: 1.5 }] },
  thick: { name: '두꺼운 양볼록렌즈', t0: 30, inf: true, S: [{ r: 10, t: 2, n: 1.5 }, { r: -10, t: 0, n: 1 }] },
  book427: { name: '원고 확인문제 두꺼운 렌즈 (그림 4-27)', t0: 30, inf: true, S: [{ r: 5, t: 1, n: 1.5 }, { r: -10, t: 0, n: 1 }] },
  pair: { name: '얇은 렌즈 2개, 간격 50 (확인문제)', t0: 100, inf: true, S: [{ r: 10, t: 0, n: 1.5 }, { r: -10, t: 50, n: 1 }, { r: 10, t: 0, n: 1.5 }, { r: -10, t: 0, n: 1 }] },
  triplet: { name: '쿡 삼중렌즈(예시)', t0: 200, inf: true, S: [{ r: 21.25, t: 2.0, n: 1.6116 }, { r: -158.65, t: 5.26, n: 1 }, { r: -20.25, t: 1.25, n: 1.6053 }, { r: 19.6, t: 4.69, n: 1 }, { r: 79.4, t: 2.25, n: 1.6116 }, { r: -18.2, t: 0, n: 1 }] }
};
function raytrace(el) {
  const B = bench(el, { key: 'raytrace', title: '근축광선추적 계산기 (광선추적표)', tag: '4.3 ~ 4.5' });
  let st = JSON.parse(JSON.stringify(PRESETS.single));
  const cv = canvas(B, (w) => w < 560 ? 0.75 : 0.36, draw, 220);
  const pre = select(B, '예제 광학계', Object.entries(PRESETS).map(([k, v]) => [k, v.name]), 'single', () => { st = JSON.parse(JSON.stringify(PRESETS[pre.v])); build(); draw(); });
  const inf = $('<label class="chk"><input type="checkbox"><span>물체가 무한대(평행광)</span></label>'); B.ctl.appendChild(inf);
  const infI = inf.querySelector('input'); infI.onchange = () => { st.inf = infI.checked; draw(); };
  const t0L = $('<label><span>물체 거리 t₀</span><span></span><input type="number" step="0.1" style="grid-column:1/-1;background:#11131a;border:1px solid #333a48;border-radius:8px;padding:8px;color:#fff;font-size:16px"></label>'); B.ctl.appendChild(t0L);
  const t0I = t0L.querySelector('input'); t0I.oninput = () => { st.t0 = +t0I.value || 0; draw(); };
  const tbl = $('<div class="scroll" style="padding:0 16px 12px;background:var(--bench2)"></div>'); B.root.insertBefore(tbl, B.read);
  const out = $('<div class="scroll" style="padding:12px 16px;background:#121419;border-top:1px solid #2a2e39"></div>'); B.root.insertBefore(out, B.read);
  const inp = 'style="width:84px;background:#11131a;border:1px solid #333a48;border-radius:6px;padding:6px;color:#fff;font-size:15px"';
  function build() {
    infI.checked = st.inf; t0I.value = st.t0;
    tbl.innerHTML = `<table class="t" style="background:#11131a;color:#e8eaf0;font-size:14px;min-width:420px"><tr><th style="background:#1d2029">면</th><th style="background:#1d2029">곡률반경 r (0 = 평면)</th><th style="background:#1d2029">다음 면까지 t</th><th style="background:#1d2029">면 뒤 굴절률 n</th><th style="background:#1d2029"></th></tr>${st.S.map((s, j) => `<tr><td>${j + 1}</td><td><input data-k="r" data-j="${j}" type="number" step="0.1" value="${s.r}" ${inp}></td><td>${j === st.S.length - 1 ? '<span style="color:#9aa3b4">상면까지 자동</span>' : `<input data-k="t" data-j="${j}" type="number" step="0.1" value="${s.t}" ${inp}>`}</td><td><input data-k="n" data-j="${j}" type="number" step="0.01" value="${s.n}" ${inp}></td><td><button type="button" data-del="${j}" class="btn" style="min-height:34px;padding:4px 10px">삭제</button></td></tr>`).join('')}</table><button type="button" class="btn" data-add style="margin-top:8px">면 추가</button>`;
    tbl.querySelectorAll('input').forEach((i) => i.oninput = () => { st.S[+i.dataset.j][i.dataset.k] = +i.value; draw(); });
    tbl.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { if (st.S.length > 1) { st.S.splice(+b.dataset.del, 1); build(); draw(); } });
    tbl.querySelector('[data-add]').onclick = () => { const L = st.S[st.S.length - 1]; if (st.S.length < 10) { L.t = L.t || 5; st.S.push({ r: -20, t: 0, n: 1 }); build(); draw(); } };
  }
  function sys() { return st.S.map((s) => ({ c: s.r ? 1 / s.r : 0, t: s.t, n: s.n })); }
  function draw() {
    const S = sys(), n0 = 1; if (!S.length) return;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const cd = cardinal(S, n0);
    // 축상 광선
    let R, yk, uk, tk, m;
    if (st.inf) { R = paraxial(S, n0, 1, 0); }
    else { R = paraxial(S, n0, 1, n0 * 1 / st.t0); }
    const e = R[R.length - 1], nL = S[S.length - 1].n; uk = e.nu / nL; tk = -e.y / uk;
    m = st.inf ? null : (n0 / st.t0) / e.nu;
    // 비스듬한 광선: 물체 높이 1, 첫 면 꼭짓점 통과(ȳ₁=0)
    const Rb = st.inf ? paraxial(S, n0, 0, 0.1) : paraxial(S, n0, 0, -n0 * 1 / st.t0);
    // 그리기
    const zs = [0]; S.forEach((s, j) => { if (j < S.length - 1) zs.push(zs[j] + s.t); });
    const zEnd = zs[zs.length - 1] + (isFinite(tk) && Math.abs(tk) < 1e4 ? Math.max(tk, 0) : 50);
    const zStart = st.inf ? -Math.max(10, (zEnd) * 0.3) : -st.t0;
    let ymax = 1.2; R.forEach((r) => ymax = Math.max(ymax, Math.abs(r.y) * 1.15)); if (!st.inf) ymax = Math.max(ymax, 1.3);
    const X = (z) => 30 + (W - 60) * (z - zStart) / (zEnd - zStart || 1), Y = (y) => H / 2 - y * (H / 2 - 16) / ymax;
    line(ctx, 0, Y(0), W, Y(0), '#3a4050', 1);
    S.forEach((s, j) => { const z = zs[j], sd = ymax * 0.95; ctx.save(); ctx.strokeStyle = '#a9c8ff'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = -20; k <= 20; k++) { const y = sd * k / 20, sag = s.c ? (s.c * y * y / 2) : 0; const px = X(z + Math.max(-ymax, Math.min(ymax, sag))); k === -20 ? ctx.moveTo(px, Y(y)) : ctx.lineTo(px, Y(y)); } ctx.stroke(); ctx.restore(); label(ctx, String(j + 1), X(z), 4, '#9aa3b4'); });
    // 축상 광선 경로
    const pts = [[st.inf ? zStart : -st.t0, st.inf ? 1 : 0]]; R.forEach((r, j) => pts.push([zs[j], r.y]));
    if (isFinite(tk)) pts.push([zs[zs.length - 1] + tk, 0]);
    ctx.save(); ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach(([z, y], i) => i ? ctx.lineTo(X(z), Y(y)) : ctx.moveTo(X(z), Y(y))); ctx.stroke();
    ctx.strokeStyle = '#7ee3b0'; ctx.setLineDash([6, 4]); ctx.beginPath(); const p2 = [[st.inf ? zStart : -st.t0, st.inf ? -0.1 * (0 - zStart) : 1]]; Rb.forEach((r, j) => p2.push([zs[j], r.y])); const eb = Rb[Rb.length - 1]; p2.push([zs[zs.length - 1] + (isFinite(tk) ? tk : 20), eb.y + (isFinite(tk) ? tk : 20) * eb.nu / nL]); p2.forEach(([z, y], i) => i ? ctx.lineTo(X(z), Y(y)) : ctx.moveTo(X(z), Y(y))); ctx.stroke(); ctx.restore();
    // 주요점
    const zL = zs[zs.length - 1], F2 = zL + cd.bfl, P2 = F2 - cd.efl, F1 = -cd.ffl, P1 = F1 + cd.efl1;
    for (const [z, n, c] of [[F1, 'F₁', '#ff8a80'], [P1, 'P₁', '#d6a8ff'], [P2, 'P₂', '#d6a8ff'], [F2, 'F₂', '#ff8a80']]) if (isFinite(z) && z > zStart && z < zEnd + 50) { const x = X(z); if (x > 0 && x < W) { line(ctx, x, Y(0) - 8, x, Y(0) + 8, c, 2); label(ctx, n, x, Y(0) + 10, c); } }
    // 추적표
    const rows = [['면', '물체', ...S.map((_, j) => j + 1), '상면'], ['c', '0', ...S.map((s) => fmt(s.c, 4)), '0'], ['t', st.inf ? '∞' : fmt(st.t0, 2), ...S.map((s, j) => j === S.length - 1 ? fmt(tk, 3) : fmt(s.t, 2)), ''], ['n', '1', ...S.map((s) => fmt(s.n, 4)), ''],
      ['c(n₋₁ − n)', '', ...R.map((r) => fmt(r.pw, 4)), ''], ['y', st.inf ? '—' : '0', ...R.map((r) => fmt(r.y, 4)), '0'], ['nu', st.inf ? '0' : fmt(1 / st.t0, 4), ...R.map((r) => fmt(r.nu, 4)), ''], ['ȳ', st.inf ? '—' : '1', ...Rb.map((r) => fmt(r.y, 4)), isFinite(tk) ? fmt(eb.y + tk * eb.nu / nL, 4) : ''], ['nū', '', ...Rb.map((r) => fmt(r.nu, 4)), '']];
    out.innerHTML = `<table class="t" style="background:#11131a;color:#e8eaf0;font-size:13.5px;font-variant-numeric:tabular-nums;min-width:480px">${rows.map((r, i) => `<tr>${r.map((c, k) => i === 0 || k === 0 ? `<th style="background:#1d2029">${esc(c)}</th>` : `<td style="text-align:right">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    reads(B, [['상 위치(마지막 면 기준) t<sub>k−1</sub> =', isFinite(tk) ? fmt(tk, 3) : '∞'], ['횡배율 m = n₀u₀/(nu) =', m === null ? '— (물체 무한대)' : fmt(m, 3)], ["등가 초점거리 f′ = −y₁/u =", fmt(cd.efl, 3)], ['후초점거리 BFL =', fmt(cd.bfl, 3)], ['전초점거리 FFL =', fmt(cd.ffl, 3)], ['P₂ (마지막 면 기준)', fmt(cd.bfl - cd.efl, 3)], ['P₁ (첫 면 기준)', fmt(-cd.ffl + cd.efl1, 3)]]);
  }
  build(); draw();
  return { poe: ['예측: 표 4-4(c = 0.4, n: 1 → 1.5, 물체 거리 10)에서 상은 면에서 얼마나 떨어진 곳에 생길까? 두꺼운 렌즈의 주점 P₁, P₂는 렌즈 안에 있을까 밖에 있을까?', '조작: 예제를 바꾸고 곡률반경·두께·굴절률을 직접 고쳐 표의 y, nu 값과 주요점이 어떻게 바뀌는지 보자. "얇은 렌즈 2개"에서 합성 초점거리가 음수가 되는지 확인하자.', '설명: 광선추적표의 각 칸이 전파 공식(4-23)과 굴절 공식(4-24) 중 무엇으로 계산되는지, 배율을 축상 광선만으로 구할 수 있는 이유(광학불변량)를 설명하자.'],
    note: '노란 실선: 축상 근축광선(y, u), 초록 점선: 비스듬한 근축광선(ȳ, ū). 그림의 면 모양은 근축 곡률로 그린 모식도이다. 쿡 삼중렌즈 값은 교재 밖 예시이다.' };
}

/* ---------- 정확한 광선추적 공통 ---------- */
function interSphere(z0, y0, dz, dy, zv, c) { // 광선과 면(꼭짓점 zv, 곡률 c)의 교점
  if (Math.abs(c) < 1e-12) { const t = (zv - z0) / dz; return [zv, y0 + dy * t, [-1, 0]]; }
  const R = 1 / c, zc = zv + R; const oz = z0 - zc, oy = y0; const b = oz * dz + oy * dy, cc = oz * oz + oy * oy - R * R, disc = b * b - cc;
  if (disc < 0) return null; const sq = Math.sqrt(disc); let t = R > 0 ? -b - sq : -b + sq; if (t < -1e-9) t = -b + sq;
  const z = z0 + dz * t, y = y0 + dy * t; const nz = (z - zc) / R, ny = y / R; return [z, y, [-Math.abs(nz) * Math.sign(R) * Math.sign(nz) * Math.sign(R) || -1, 0], nz, ny];
}
function refract(dz, dy, nz, ny, n1, n2) { // (nz,ny)는 입사 쪽을 향하는 단위 법선
  const c1 = -(dz * nz + dy * ny), r = n1 / n2, k = 1 - r * r * (1 - c1 * c1); if (k < 0) return null;
  const c2 = Math.sqrt(k); return [r * dz + (r * c1 - c2) * nz, r * dy + (r * c1 - c2) * ny];
}
function traceExact(surf, n0, z0, y0, dz, dy) { // surf: [{zv,c,n}] → 점 목록과 마지막 방향
  const pts = [[z0, y0]]; let z = z0, y = y0, n = n0;
  for (const s of surf) {
    let hit;
    if (Math.abs(s.c) < 1e-12) { const t = (s.zv - z) / dz; hit = [s.zv, y + dy * t, -1, 0]; }
    else { const R = 1 / s.c, zc = s.zv + R, oz = z - zc, oy = y, b = oz * dz + oy * dy, cc = oz * oz + oy * oy - R * R, disc = b * b - cc; if (disc < 0) return null; const sq = Math.sqrt(disc); const t = R > 0 ? -b - sq : -b + sq; const hz = z + dz * t, hy = y + dy * t; let nz = (hz - zc) / R * Math.sign(R), ny = hy / R * Math.sign(R); if (nz * dz + ny * dy > 0) { nz = -nz; ny = -ny; } hit = [hz, hy, nz, ny]; if (Math.abs(hy) > Math.abs(R)) return null; }
    const d = refract(dz, dy, hit[2], hit[3], n, s.n); if (!d) return null;
    z = hit[0]; y = hit[1]; dz = d[0]; dy = d[1]; n = s.n; pts.push([z, y]);
  }
  return { pts, z, y, dz, dy };
}

/* ---------- 정확한 광선추적 vs 근축 (단일 굴절면) ---------- */
function exact(el) {
  const B = bench(el, { key: 'exact', title: '정확한 광선추적과 근축 근사 (단일 굴절면)', tag: '4.2' });
  const cv = canvas(B, (w) => w < 560 ? 1.0 : 0.45, draw);
  const r = slider(B, 'r', '곡률반경 r₁', 5, 30, 0.5, 10, (v) => fmt(v, 1), draw);
  const n1 = slider(B, 'n1', '굴절률 n₁', 1.2, 2.0, 0.01, 1.5, (v) => fmt(v), draw);
  const hm = slider(B, 'h', '최대 입사 높이 y₁', 0.5, 9, 0.1, 7, (v) => fmt(v, 1), draw);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, pw = st ? W : W * 0.6, ph = st ? H * 0.55 : H;
    const fP = n1.v / (n1.v - 1) * r.v, zmax = fP * 1.15, zmin = -r.v * 0.5;
    const ymx = Math.max(hm.v, r.v * 0.9) * 1.1, X = (z) => 20 + (pw - 40) * (z - zmin) / (zmax - zmin), sy = Math.min((ph - 30) / 2 / ymx, (pw - 40) / (zmax - zmin) * 1.6), Y = (y) => ph / 2 - y * sy;
    ctx.fillStyle = 'rgba(169,200,255,.10)'; ctx.beginPath(); for (let k = -40; k <= 40; k++) { const y = r.v * 0.98 * k / 40, z = r.v - Math.sqrt(r.v * r.v - y * y); k === -40 ? ctx.moveTo(X(z), Y(y)) : ctx.lineTo(X(z), Y(y)); } ctx.lineTo(X(zmax), Y(-r.v)); ctx.lineTo(X(zmax), Y(r.v)); ctx.fill();
    line(ctx, 0, Y(0), pw, Y(0), '#3a4050', 1);
    const res = [];
    for (let k = -8; k <= 8; k++) { if (!k) continue; const y = hm.v * k / 8; const tr = traceExact([{ zv: 0, c: 1 / r.v, n: n1.v }], 1, zmin, y, 1, 0); if (!tr) continue; const zc = tr.z - tr.y * tr.dz / tr.dy; res.push([Math.abs(y), zc]);
      const col = `hsl(${40 + 30 * Math.abs(k) / 8},95%,${65 - 20 * Math.abs(k) / 8}%)`; line(ctx, X(zmin), Y(y), X(tr.z), Y(tr.y), col, 1.2); const ze = zmax; line(ctx, X(tr.z), Y(tr.y), X(ze), Y(tr.y + (ze - tr.z) * tr.dy / tr.dz), col, 1.2); }
    dot(ctx, X(fP), Y(0), '#7ee3b0', 5); label(ctx, '근축 초점 ' + fmt(fP, 2), X(fP), Y(0) + 8, '#7ee3b0');
    // 종수차 그래프
    const gx = st ? 46 : pw + 44, gy = st ? ph + 14 : 18, gw = st ? W - 60 : W - gx - 14, gh = st ? H - gy - 34 : H - 54;
    res.sort((a, b) => a[0] - b[0]); const lsa = res.map(([h, z]) => [h, fP - z]); const mx = Math.max(0.01, ...lsa.map((v) => v[1]));
    const o = { x0: 0, x1: hm.v, y0: 0, y1: mx * 1.15, xl: '입사 높이 y₁', yl: '종 구면수차 (f − z)', xt: [[0, '0'], [hm.v / 2, fmt(hm.v / 2, 1)], [hm.v, fmt(hm.v, 1)]], yt: [[0, '0'], [mx, fmt(mx, 2)]] };
    axes(ctx, gx, gy, gw, gh, o);
    const f = (h) => { const tr = traceExact([{ zv: 0, c: 1 / r.v, n: n1.v }], 1, -1, h, 1, 0); return tr ? fP - (tr.z - tr.y * tr.dz / tr.dy) : NaN; };
    curve(ctx, gx, gy, gw, gh, o, (h) => h < 1e-3 ? 0 : f(h), '#ffcf6b', 2);
    const a = f(hm.v * 0.2) / (hm.v * 0.2) ** 2; curve(ctx, gx, gy, gw, gh, o, (h) => a * h * h, '#7fb2ff', 1.2);
    label(ctx, '파랑: 3차 근사 ah²', gx + 6, gy + 22, '#7fb2ff', 'left');
    const top = lsa[lsa.length - 1] || [0, 0];
    reads(B, [['근축 초점 f′ = n₁r/(n₁ − 1) =', fmt(fP, 3)], [`y₁ = ${fmt(top[0], 1)} 광선의 교점`, fmt(fP - top[1], 3)], ['종 구면수차 =', fmt(top[1], 3)]]);
  }
  draw();
  return { poe: ['예측: 입사 높이가 두 배가 되면 종 구면수차는 대략 몇 배가 될까?', '조작: 최대 높이를 바꾸며 그래프의 노란 곡선(정확)과 파란 곡선(ah²)을 비교하고, 굴절률을 키워 수차가 어떻게 변하는지 보자.', '설명: 작은 높이에서 수차가 h²에 비례하는 이유를 sin 전개의 3차 항으로 설명하고, 높이가 클 때 어긋나는 이유(5차 항)를 말해 보자.'] };
}

/* ---------- 렌즈 굽힘과 구면수차 ---------- */
function bending(el) {
  const B = bench(el, { key: 'bending', title: '렌즈 모양(곡면인자 q)과 구면수차', tag: '5.2.1' });
  const cv = canvas(B, (w) => w < 560 ? 1.1 : 0.46, draw);
  const q = slider(B, 'q', '곡면인자 q', -2, 2, 0.05, 0.6, (v) => fmt(v), draw);
  const n = slider(B, 'n', '굴절률 n', 1.45, 1.9, 0.01, 1.5168, (v) => fmt(v, 4), draw);
  const h = slider(B, 'h', '입사 높이(구경 반지름)', 4, 16, 0.5, 12, (v) => fmt(v, 1) + ' mm', draw);
  const fT = 100, tk = 4;
  function lensSurf(qq, nn) { const C = 1 / (fT * (nn - 1)); return [{ zv: 0, c: (qq + 1) / 2 * C, n: nn }, { zv: tk, c: (qq - 1) / 2 * C, n: 1 }]; }
  function lsa(qq, nn, hh) {
    const S = lensSurf(qq, nn);
    const cross = (y) => { const t = traceExact(S, 1, -20, y, 1, 0); return t ? t.z - t.y * t.dz / t.dy : NaN; };
    return cross(0.05) - cross(hh);
  }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, pw = st ? W : W * 0.56, ph = st ? H * 0.5 : H;
    const S = lensSurf(q.v, n.v), zmin = -25, zmax = 125, sy = (ph - 30) / 2 / 20, X = (z) => 16 + (pw - 32) * (z - zmin) / (zmax - zmin), Y = (y) => ph / 2 - y * sy;
    line(ctx, 0, Y(0), pw, Y(0), '#3a4050', 1);
    // 렌즈 모양
    ctx.save(); ctx.fillStyle = 'rgba(169,200,255,.18)'; ctx.strokeStyle = '#a9c8ff'; ctx.beginPath(); const D = 18;
    const sag = (c, y) => c ? (1 / c - Math.sign(c) * Math.sqrt(Math.max(0, 1 / (c * c) - y * y))) : 0;
    for (let k = -20; k <= 20; k++) { const y = D * k / 20; const z = S[0].zv + sag(S[0].c, y); k === -20 ? ctx.moveTo(X(z), Y(y)) : ctx.lineTo(X(z), Y(y)); }
    for (let k = 20; k >= -20; k--) { const y = D * k / 20; ctx.lineTo(X(S[1].zv + sag(S[1].c, y)), Y(y)); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    let fz = NaN;
    for (let k = -6; k <= 6; k++) { if (!k) continue; const y = h.v * k / 6, t = traceExact(S, 1, zmin, y, 1, 0); if (!t) continue; const col = `hsl(${40 + 25 * Math.abs(k) / 6},95%,${66 - 18 * Math.abs(k) / 6}%)`; for (let i = 0; i < t.pts.length - 1; i++) line(ctx, X(t.pts[i][0]), Y(t.pts[i][1]), X(t.pts[i + 1][0]), Y(t.pts[i + 1][1]), col, 1.2); line(ctx, X(t.z), Y(t.y), X(zmax), Y(t.y + (zmax - t.z) * t.dy / t.dz), col, 1.2); }
    { const t = traceExact(S, 1, -20, 0.05, 1, 0); fz = t ? t.z - t.y * t.dz / t.dy : NaN; }
    if (isFinite(fz)) { dot(ctx, X(fz), Y(0), '#7ee3b0', 4); label(ctx, '근축 초점', X(fz), Y(0) + 8, '#7ee3b0'); }
    // q–종수차 그래프
    const gx = st ? 46 : pw + 44, gy = st ? ph + 14 : 18, gw = st ? W - 60 : W - gx - 14, gh = st ? H - gy - 34 : H - 54;
    let mx = 0; for (let x = -2; x <= 2; x += 0.1) { const v = lsa(x, n.v, h.v); if (isFinite(v)) mx = Math.max(mx, v); }
    const o = { x0: -2, x1: 2, y0: 0, y1: mx * 1.1 || 1, xl: '곡면인자 q', yl: '종 구면수차 (mm)', xt: [-2, -1, 0, 1, 2].map((v) => [v, String(v)]), yt: [[0, '0'], [mx, fmt(mx, 2)]] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, (x) => lsa(x, n.v, h.v), '#ffcf6b', 2, 200);
    const cur = lsa(q.v, n.v, h.v); dot(ctx, gx + gw * (q.v + 2) / 4, gy + gh - gh * cur / o.y1, '#ff5a4f', 5);
    let best = [0, Infinity]; for (let x = -2; x <= 2; x += 0.02) { const v = lsa(x, n.v, h.v); if (v < best[1]) best = [x, v]; }
    const shape = q.v < -1 ? '오목 메니스커스(빛 쪽 오목)' : q.v === -1 ? '평볼록(평면이 빛 쪽)' : q.v < 1 ? (Math.abs(q.v) < 0.05 ? '대칭 양볼록' : '양볼록') : Math.abs(q.v - 1) < 0.03 ? '평볼록(볼록면이 빛 쪽)' : '볼록 메니스커스';
    reads(B, [['렌즈 모양', shape], ['r₁, r₂ =', `${fmt(1 / S[0].c, 1)}, ${Math.abs(S[1].c) < 1e-9 ? '∞' : fmt(1 / S[1].c, 1)} mm`], ['종 구면수차 =', fmt(cur, 3) + ' mm'], ['최소가 되는 q ≈', fmt(best[0], 2) + ` (${fmt(best[1], 3)} mm)`]]);
  }
  draw();
  return { poe: ['예측: 초점거리가 같다면 평볼록렌즈의 평면을 빛 쪽으로 놓을 때와 볼록면을 빛 쪽으로 놓을 때 중 어느 쪽 수차가 클까?', '조작: q를 −2에서 2까지 바꾸며 광선 다발과 그래프를 보고, 수차가 최소인 q를 찾자. 굴절률을 높이면 최소 수차가 어떻게 변할까?', '설명: q ≈ 0.7 부근(n = 1.5)에서 수차가 작은 이유를 "두 면에 굴절을 고르게 나눈다"는 관점에서 설명하자.'],
    note: '초점거리 100 mm, 두께 4 mm인 렌즈에 축과 나란한 광선을 넣어 두 면에서 스넬 법칙을 정확히 적용한 결과이다. 곡률은 얇은 렌즈 식으로 정했다.' };
}

/* ---------- 자이델 수차 점상도 ---------- */
function seidel(el) {
  const B = bench(el, { key: 'seidel', title: '자이델 5수차 — 점상(spot)과 바둑판', tag: '5.2' });
  const cv = canvas(B, (w) => w < 560 ? 1.05 : 0.48, draw);
  const kind = select(B, '수차', [['sa', '구면수차 W₀₄₀ρ⁴'], ['co', '코마 W₁₃₁hρ³cosθ'], ['as', '비점수차 W₂₂₂h²ρ²cos²θ'], ['fc', '상면의 휨 W₂₂₀h²ρ²'], ['di', '찌그러짐 W₃₁₁h³ρcosθ']], 'co', draw);
  const amt = slider(B, 'a', '수차 계수', -1, 1, 0.05, 0.6, (v) => fmt(v), draw);
  const hh = slider(B, 'h', '시야(물체 높이) h', 0, 1, 0.05, 1, (v) => fmt(v), draw);
  const df = slider(B, 'df', '초점 이동(디포커스)', -1, 1, 0.05, 0, (v) => fmt(v), draw);
  presets(B, [['비점: 자오상점', () => { kind.v = 'as'; amt.v = 0.6; df.v = -0.6; draw(); }], ['비점: 적도상점', () => { kind.v = 'as'; amt.v = 0.6; df.v = 0; draw(); }], ['비점: 최소 착란원', () => { kind.v = 'as'; amt.v = 0.6; df.v = -0.3; draw(); }], ['술통형', () => { kind.v = 'di'; amt.v = -0.6; draw(); }], ['방석형', () => { kind.v = 'di'; amt.v = 0.6; draw(); }]]);
  function grad(px, py) { // W 의 기울기 → 횡수차
    const a = amt.v, h = hh.v, r2 = px * px + py * py; let gx = 2 * df.v * px, gy = 2 * df.v * py;
    if (kind.v === 'sa') { gx += a * 4 * r2 * px; gy += a * 4 * r2 * py; }
    if (kind.v === 'co') { gx += a * h * 2 * px * py; gy += a * h * (r2 + 2 * py * py); }
    if (kind.v === 'as') { gy += a * h * h * 2 * py; }
    if (kind.v === 'fc') { gx += a * h * h * 2 * px; gy += a * h * h * 2 * py; }
    if (kind.v === 'di') { gy += a * h * h * h; }
    return [-gx, -gy];
  }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, half = st ? H / 2 : H, pw = st ? W : W / 2;
    // 왼쪽: 입사동
    const s1 = Math.min(pw, half) * 0.36, c1 = [pw * 0.5, half * 0.5];
    if (kind.v !== 'di') {
      ctx.strokeStyle = '#3a4050'; ctx.beginPath(); ctx.arc(c1[0], c1[1], s1, 0, TAU); ctx.stroke(); label(ctx, '입사동(색 = 광선이 지나는 위치)', c1[0], c1[1] + s1 + 8, '#9aa3b4');
      const c2 = st ? [W / 2, half + half / 2] : [pw + pw / 2, H / 2], s2 = Math.min(pw, half) * 0.36;
      line(ctx, c2[0] - s2, c2[1], c2[0] + s2, c2[1], '#262b36', 1); line(ctx, c2[0], c2[1] - s2, c2[0], c2[1] + s2, '#262b36', 1);
      label(ctx, '상면의 점상 (가우스 상점 = 십자 중심)', c2[0], c2[1] + s2 + 8, '#9aa3b4');
      for (let ri = 1; ri <= 6; ri++) for (let ti = 0; ti < 36; ti++) {
        const rho = ri / 6, th = ti / 36 * TAU, px = rho * Math.sin(th), py = rho * Math.cos(th), col = `hsl(${ti * 10},80%,${40 + ri * 6}%)`;
        dot(ctx, c1[0] + px * s1, c1[1] - py * s1, col, 2.2);
        const [ex, ey] = grad(px, py); dot(ctx, c2[0] + ex * s2 * 0.45, c2[1] - ey * s2 * 0.45, col, 2.2);
      }
    } else {
      // 찌그러짐: 바둑판
      const c = [W / 2, H / 2], s = Math.min(W, H) * 0.4;
      const map = (x, y) => { const r2 = x * x + y * y, k = 1 + amt.v * 0.35 * r2; return [c[0] + x * k * s, c[1] - y * k * s]; };
      for (let i = -5; i <= 5; i++) { ctx.strokeStyle = '#3a4050'; ctx.beginPath(); ctx.moveTo(c[0] + i / 5 * s, c[1] - s); ctx.lineTo(c[0] + i / 5 * s, c[1] + s); ctx.moveTo(c[0] - s, c[1] + i / 5 * s); ctx.lineTo(c[0] + s, c[1] + i / 5 * s); ctx.stroke(); }
      ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 1.6;
      for (let i = -5; i <= 5; i++) { ctx.beginPath(); for (let j = -50; j <= 50; j++) { const [x, y] = map(i / 5, j / 50); j === -50 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.beginPath(); for (let j = -50; j <= 50; j++) { const [x, y] = map(j / 50, i / 5); j === -50 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.lineWidth = 1; label(ctx, '회색: 이상적인 상, 노랑: 찌그러진 상', c[0], 6, '#9aa3b4');
    }
    const desc = { sa: '축 위에서도 생김. 디포커스로 최소 착란원을 찾을 수 있다', co: '구경 원(같은 ρ)이 상면에서 원이 되며 혜성 모양, 꼭지각 60°', as: '선 모양 상 두 개(자오·적도) 사이에 원형 최소 착란원', fc: '점상이 원판으로 퍼지지만 디포커스(휜 상면)로 다시 점이 됨', di: amt.v < 0 ? '배율이 높이에 따라 감소 → 술통형' : '배율이 높이에 따라 증가 → 방석형' };
    reads(B, [['특징', desc[kind.v]], ['h 의존성', { sa: 'h⁰ (시야와 무관)', co: 'h¹', as: 'h²', fc: 'h²', di: 'h³' }[kind.v]]]);
  }
  draw();
  return { poe: ['예측: 코마의 점상에서 입사동 가장자리를 한 바퀴 돈 광선(같은 색 고리)은 상면에서 몇 바퀴 돌까?', '조작: 수차를 하나씩 고르고 시야 h와 디포커스를 바꿔 보자. 비점수차 버튼 세 개로 두 선상과 최소 착란원을 확인하자.', '설명: 구면수차만 시야(h)와 무관한 이유, 코마 꼭지각이 60°인 이유, 찌그러짐은 상이 선명한데도 수차인 이유를 설명하자.'],
    note: '파면수차 W의 한 항만 두고 횡수차 ∝ −∇W 로 계산한 모형이다. 계수 크기는 상대적이다.' };
}

/* ---------- 색수차와 색지움 렌즈 ---------- */
function chroma(el) {
  const B = bench(el, { key: 'chroma', title: '색수차와 색지움 이중렌즈', tag: '5.3' });
  const G = { bk7: [1.5046, 4200], f2: [1.5942, 8951] }; const nn = (g, l) => G[g][0] + G[g][1] / (l * l);
  const cv = canvas(B, (w) => w < 560 ? 1.1 : 0.46, draw);
  const kind = select(B, '렌즈', [['s', '크라운(BK7) 단렌즈'], ['a', '색지움 이중렌즈 BK7 + F2']], 's', draw);
  const f = slider(B, 'f', '초점거리 (d선)', 50, 300, 5, 100, (v) => v + ' mm', draw);
  function power(l) {
    const fd = f.v, ld = 587.6;
    if (kind.v === 's') { const Kc = 1 / (fd * (nn('bk7', ld) - 1)); return (nn('bk7', l) - 1) * Kc; }
    const V1 = (nn('bk7', ld) - 1) / (nn('bk7', 486.1) - nn('bk7', 656.3)), V2 = (nn('f2', ld) - 1) / (nn('f2', 486.1) - nn('f2', 656.3));
    const p1 = V1 / (V1 - V2) / fd, p2 = -V2 / (V1 - V2) / fd;
    return (nn('bk7', l) - 1) * p1 / (nn('bk7', ld) - 1) + (nn('f2', l) - 1) * p2 / (nn('f2', ld) - 1);
  }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, pw = st ? W : W * 0.56, ph = st ? H * 0.5 : H;
    const fd = f.v, zmax = fd * 1.25, X = (z) => 20 + (pw - 40) * (z + fd * 0.25) / (zmax + fd * 0.25), Y = (y) => ph / 2 - y * (ph / 2 - 20) / 12;
    line(ctx, 0, Y(0), pw, Y(0), '#3a4050', 1);
    line(ctx, X(0), Y(11), X(0), Y(-11), kind.v === 's' ? '#a9c8ff' : '#d6a8ff', 3); if (kind.v === 'a') label(ctx, '크라운 + 플린트', X(0), 4, '#d6a8ff');
    const L = [[486.1, 'F선'], [587.6, 'd선'], [656.3, 'C선']];
    for (const [l] of L) { const fl = 1 / power(l), col = `rgb(${wlRGB(l).map((v) => Math.round(255 * Math.max(.3, v)))})`; for (const y of [10, -10, 5, -5]) { line(ctx, X(-fd * 0.25), Y(y), X(0), Y(y), col, 1.1); line(ctx, X(0), Y(y), X(zmax), Y(y - y / fl * zmax), col, 1.1); } }
    // 초점 이동 곡선
    const gx = st ? 46 : pw + 44, gy = st ? ph + 14 : 18, gw = st ? W - 60 : W - gx - 14, gh = st ? H - gy - 34 : H - 54;
    const sh = (l) => 1 / power(l) - fd; let mn = 0, mx = 0; for (let l = 420; l <= 700; l += 5) { mn = Math.min(mn, sh(l)); mx = Math.max(mx, sh(l)); }
    const pad = (mx - mn) * 0.1 || 0.1, o = { x0: 420, x1: 700, y0: mn - pad, y1: mx + pad, xl: 'λ (nm)', yl: '초점 이동 f(λ) − f_d (mm)', xt: [450, 550, 650].map((v) => [v, String(v)]), yt: [[mn, fmt(mn, 2)], [mx, fmt(mx, 2)]] };
    axes(ctx, gx, gy, gw, gh, o);
    for (let i = 0; i < gw; i += 2) { const l = 420 + 280 * i / gw; ctx.fillStyle = `rgba(${wlRGB(l).map((v) => Math.round(255 * v))},.22)`; ctx.fillRect(gx + i, gy, 2, gh); }
    curve(ctx, gx, gy, gw, gh, o, sh, '#fff', 2);
    const dFC = 1 / power(656.3) - 1 / power(486.1);
    reads(B, [['f(F선 486 nm) =', fmt(1 / power(486.1), 2) + ' mm'], ['f(d선 588 nm) =', fmt(1 / power(587.6), 2) + ' mm'], ['f(C선 656 nm) =', fmt(1 / power(656.3), 2) + ' mm'], ['축상 색수차 f<sub>C</sub> − f<sub>F</sub> =', fmt(dFC, 3) + ' mm']]);
  }
  draw();
  return { poe: ['예측: 단렌즈에서 파랑(F선)과 빨강(C선) 중 어느 초점이 렌즈에 가까울까? 색지움 렌즈에서는 F선과 C선의 초점이 어떻게 될까?', '조작: 단렌즈와 이중렌즈를 바꿔 보며 오른쪽 곡선과 f<sub>C</sub> − f<sub>F</sub> 값을 비교하자.', '설명: 색지움 렌즈에서도 곡선이 완전히 평평하지 않고 U자 모양으로 남는 이유(2차 스펙트럼)와, 크라운 볼록 + 플린트 오목 조합이 전체 굴절력을 양으로 유지하는 이유를 설명하자.'],
    note: '얇은 렌즈 모형. 굴절률은 코시 식 n = A + B/λ²: BK7(A = 1.5046, B = 4200 nm²), F2(A = 1.5942, B = 8951 nm²).' };
}

window.SIMS = Object.assign(window.SIMS || {}, {
  raytrace: { title: '근축광선추적 계산기', ch: 4, sec: '4.3', mount: raytrace },
  exact: { title: '정확한 광선추적과 근축 근사', ch: 4, sec: '4.2', mount: exact },
  bending: { title: '렌즈 모양과 구면수차', ch: 5, sec: '5.2.1', mount: bending },
  seidel: { title: '자이델 5수차 점상도', ch: 5, sec: '5.2', mount: seidel },
  chroma: { title: '색수차와 색지움 이중렌즈', ch: 5, sec: '5.3', mount: chroma }
});
})();
