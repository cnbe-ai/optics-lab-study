/* 7~10장 실험대 */
(function () {
'use strict';
const K = window.SIMKIT, { $, fmt, TAU, bench, slider, check, select, presets, canvas, loop, axes, curve, reads, wlRGB, gam } = K;
const { line, label, dot, traceLens, opticalView, arrowUp } = K.extra;

/* 베셀 함수 (Numerical Recipes 근사) */
function J0(x) { const ax = Math.abs(x); if (ax < 8) { const y = x * x; return (57568490574.0 + y * (-13362590354.0 + y * (651619640.7 + y * (-11214424.18 + y * (77392.33017 + y * -184.9052456))))) / (57568490411.0 + y * (1029532985.0 + y * (9494680.718 + y * (59272.64853 + y * (267.8532712 + y))))); } const z = 8 / ax, y = z * z, xx = ax - 0.785398164; const a1 = 1 + y * (-0.1098628627e-2 + y * (0.2734510407e-4 + y * (-0.2073370639e-5 + y * 0.2093887211e-6))), a2 = -0.1562499995e-1 + y * (0.1430488765e-3 + y * (-0.6911147651e-5 + y * (0.7621095161e-6 - y * 0.934935152e-7))); return Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * a1 - z * Math.sin(xx) * a2); }
function J1(x) { const ax = Math.abs(x); if (ax < 8) { const y = x * x; return x * (72362614232.0 + y * (-7895059235.0 + y * (242396853.1 + y * (-2972611.439 + y * (15704.48260 + y * -30.16036606))))) / (144725228442.0 + y * (2300535178.0 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y))))); } const z = 8 / ax, y = z * z, xx = ax - 2.356194491; const a1 = 1 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 + y * -0.240337019e-6))), a2 = 0.04687499995 + y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6))); const r = Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * a1 - z * Math.sin(xx) * a2); return x < 0 ? -r : r; }
const airy = (v) => Math.abs(v) < 1e-6 ? 1 : (2 * J1(v) / v) ** 2;
const sinc2 = (b) => Math.abs(b) < 1e-9 ? 1 : (Math.sin(b) / b) ** 2;
function strip(ctx, x0, y0, w, h, f, rgb, g = 0.5) { const W = Math.max(1, Math.round(w)), img = ctx.createImageData(W, 1); for (let i = 0; i < W; i++) { const v = Math.pow(Math.max(0, Math.min(1, f(i / (W - 1)))), g); img.data[4 * i] = 255 * rgb[0] * v; img.data[4 * i + 1] = 255 * rgb[1] * v; img.data[4 * i + 2] = 255 * rgb[2] * v; img.data[4 * i + 3] = 255; } const t = document.createElement('canvas'); t.width = W; t.height = 1; t.getContext('2d').putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(t, x0, y0, w, h); }
const colOf = (l) => wlRGB(l).map((v) => Math.max(0.15, v));

/* ---------- 7장: 단일 슬릿 위상벡터 ---------- */
function phasor(el) {
  const B = bench(el, { key: 'phasor', title: '단일 슬릿의 위상벡터 사슬', tag: '7.3.4' });
  const cv = canvas(B, (w) => w < 560 ? 1.05 : 0.46, draw);
  const be = slider(B, 'b', '양 끝 위상차 2β', 0, 6 * Math.PI, 0.01, Math.PI, (v) => fmt(v / Math.PI, 2) + 'π', draw);
  const N = slider(B, 'n', '나눈 점파원 수', 3, 40, 1, 9, (v) => v, draw);
  presets(B, [['중앙(0)', () => { be.v = 0; draw(); }], ['경로차 λ/2 (π)', () => { be.v = Math.PI; draw(); }], ['첫 어두운 곳 (2π)', () => { be.v = 2 * Math.PI; draw(); }], ['첫 부극대 (≈2.86π)', () => { be.v = 2 * 4.493; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, pw = st ? W : W * 0.5, ph = st ? H * 0.55 : H, n = N.v, dphi = be.v / n, Lseg = Math.min(pw, ph) * 0.7 / n;
    // 사슬
    let x = 0, y = 0; const pts = [[0, 0]]; for (let i = 0; i < n; i++) { const a = i * dphi; x += Lseg * Math.cos(a); y += Lseg * Math.sin(a); pts.push([x, y]); }
    let mnx = 0, mxx = 0, mny = 0, mxy = 0; pts.forEach(([a, b]) => { mnx = Math.min(mnx, a); mxx = Math.max(mxx, a); mny = Math.min(mny, b); mxy = Math.max(mxy, b); });
    const ox = pw / 2 - (mnx + mxx) / 2, oy = ph / 2 + (mny + mxy) / 2;
    for (let i = 0; i < n; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; line(ctx, ox + a, oy - b, ox + c, oy - d, `hsl(${200 + 120 * i / n},80%,65%)`, 3); dot(ctx, ox + a, oy - b, '#c9cfdb', 2); }
    const [ex, ey] = pts[n]; line(ctx, ox, oy, ox + ex, oy - ey, '#ff5a4f', 3);
    label(ctx, '빨강: 합성 진폭 E', 10, 8, '#ff8a80', 'left');
    // 세기 그래프
    const gx = st ? 44 : pw + 40, gy = st ? ph + 12 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 32 : H - 54;
    const o = { x0: 0, x1: 6 * Math.PI, y0: 0, y1: 1.05, xl: '2β', yl: 'I/I₀', xt: [0, 2, 4, 6].map((v) => [v * Math.PI, v ? v + 'π' : '0']), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, (t) => sinc2(t / 2), '#ffcf6b', 2);
    const Ie = (Math.hypot(ex, ey) / (n * Lseg)) ** 2; dot(ctx, gx + gw * be.v / (6 * Math.PI), gy + gh - gh * Ie / 1.05, '#ff5a4f', 5);
    reads(B, [['β =', fmt(be.v / 2 / Math.PI, 3) + 'π'], ['사슬로 구한 (E/E₀)² =', fmt(Ie, 4)], ['(sinβ/β)² =', fmt(sinc2(be.v / 2), 4)]]);
  }
  draw();
  return { poe: ['예측: 양 끝 위상차가 2π일 때 사슬은 어떤 모양이 되고 세기는 얼마일까?', '조작: 버튼을 차례로 눌러 사슬이 휘어 원을 닫는 모습을 보고, 점파원 수를 늘려 (sinβ/β)²와 일치해 가는지 확인하자.', '설명: 호의 길이 E₀ = 2βR, 현의 길이 E = 2R sinβ 로부터 식(7-12)를 유도하자.'] };
}

/* ---------- 7장: 프라운호퍼 N-슬릿 ---------- */
function fraun(el) {
  const B = bench(el, { key: 'fraun', title: '프라운호퍼 회절: 단일·이중·다중 슬릿', tag: '7.3 ~ 7.5' });
  const cv = canvas(B, (w) => w < 560 ? 0.95 : 0.5, draw);
  const N = slider(B, 'N', '슬릿 수 N', 1, 20, 1, 2, (v) => v, draw);
  const b = slider(B, 'b', '슬릿 폭 b', 0.01, 0.3, 0.005, 0.05, (v) => fmt(v, 3) + ' mm', draw);
  const a = slider(B, 'a', '슬릿 간격 a', 0.02, 1.0, 0.005, 0.2, (v) => fmt(v, 3) + ' mm', draw);
  const lam = slider(B, 'lam', '파장 λ', 400, 700, 1, 500, (v) => v + ' nm', draw);
  const L = slider(B, 'L', '스크린 거리 L', 0.5, 5, 0.1, 2, (v) => fmt(v, 1) + ' m', draw);
  const env = check(B, '단일 슬릿 포락선 표시', true, draw);
  presets(B, [['단일 슬릿', () => { N.v = 1; draw(); }], ['이중 슬릿, a = 4b (4차 사라짐)', () => { N.v = 2; b.v = 0.05; a.v = 0.2; draw(); }], ['a = 3b', () => { N.v = 2; b.v = 0.05; a.v = 0.15; draw(); }], ['격자 N = 10', () => { N.v = 10; b.v = 0.03; a.v = 0.12; draw(); }]]);
  function I(xmm) { const th = xmm / (L.v * 1000), k = Math.PI / (lam.v * 1e-6); const be = k * b.v * th, al = k * a.v * th; const s = Math.abs(Math.sin(al)) < 1e-9 ? N.v : Math.sin(N.v * al) / Math.sin(al); return sinc2(be) * (s / N.v) ** 2; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const X = 2.2 * lam.v * 1e-6 * L.v * 1000 / b.v; // ±: 포락선 둘째 극소 너머
    const sh = Math.round(H * 0.26), gx = 44, gy = sh + 18, gw = W - 58, gh = H - sh - 52;
    strip(ctx, gx, 8, gw, sh - 6, (u) => I(-X + 2 * X * u), colOf(lam.v), 0.45);
    const o = { x0: -X, x1: X, y0: 0, y1: 1.05, xl: 'x (mm)', yl: 'I / I(0)', xt: [-X, -X / 2, 0, X / 2, X].map((v) => [v, fmt(v, v && Math.abs(v) < 10 ? 1 : 0)]), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o);
    if (env.v) { ctx.save(); ctx.setLineDash([5, 4]); curve(ctx, gx, gy, gw, gh, o, (x) => sinc2(Math.PI / (lam.v * 1e-6) * b.v * x / (L.v * 1000)), '#7fb2ff', 1.3, 800); ctx.restore(); }
    curve(ctx, gx, gy, gw, gh, o, I, `rgb(${colOf(lam.v).map((v) => Math.round(255 * Math.max(0.5, v)))})`, 1.8, 1600);
    const r = a.v / b.v; const miss = []; for (let m = 1; m <= 12 && miss.length < 3; m++) { const n = m / r; if (Math.abs(n - Math.round(n)) < 1e-6 && Math.round(n) >= 1) miss.push(m); }
    reads(B, [['간섭 무늬 간격 λL/a =', N.v > 1 ? fmt(lam.v * 1e-6 * L.v * 1000 / a.v, 2) + ' mm' : '—'], ['포락선 첫 극소 λL/b =', fmt(lam.v * 1e-6 * L.v * 1000 / b.v, 2) + ' mm'], ['a/b =', fmt(r, 2)], ['사라진 극대', N.v > 1 ? (miss.length ? miss.map((m) => '±' + m).join(', ') + '차' : '없음(a/b가 정수비 아님)') : '—'], ['주극대 사이 극소 수', N.v > 1 ? String(N.v - 1) : '—']]);
  }
  draw();
  return { poe: ['예측: 슬릿 폭 b만 넓히면 무늬 간격은 변할까? 간격 a만 넓히면? 슬릿 수 N을 늘리면 밝은 무늬의 위치와 폭은?', '조작: 원고 가상실험 1·2·6의 질문대로 b, a, λ, L, N을 하나씩 바꾸고, a = 4b와 a = 3b에서 사라진 극대를 찾자.', '설명: 무늬 = 간섭 인자 × 회절 포락선 이라는 구조로 사라진 극대의 조건 m/a = n/b 를 설명하자.'] };
}

/* ---------- 7장: 직사각형·원형 구멍 ---------- */
function aperture(el) {
  const B = bench(el, { key: 'aperture', title: '직사각형·원형 구멍의 회절 무늬', tag: '7.6 · 7.7' });
  const cv = canvas(B, (w) => w < 560 ? 1.2 : 0.5, draw);
  const kind = select(B, '구멍', [['r', '직사각형 a × b'], ['c', '원형 지름 d']], 'c', draw);
  const ax = slider(B, 'ax', '가로 폭 b (또는 지름 d)', 0.05, 1, 0.01, 0.3, (v) => fmt(v, 2) + ' mm', draw);
  const ay = slider(B, 'ay', '세로 폭 a (직사각형)', 0.05, 1, 0.01, 0.15, (v) => fmt(v, 2) + ' mm', draw);
  const lam = slider(B, 'lam', '파장 λ', 400, 700, 1, 550, (v) => v + ' nm', draw);
  const L = 2;
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, S = Math.round(st ? Math.min(W - 20, H * 0.55) : Math.min(H - 20, W * 0.5)), N = Math.min(200, S), ox = 10, oy = 10;
    const k = TAU / (lam.v * 1e-6), F = 3.5 * lam.v * 1e-6 * L * 1000 / Math.min(ax.v, kind.v === 'r' ? ay.v : ax.v); // ±mm
    const img = ctx.createImageData(N, N), c = colOf(lam.v);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = -F + 2 * F * (i + .5) / N, Y = -F + 2 * F * (j + .5) / N; let v;
      if (kind.v === 'r') v = sinc2(k * ax.v * X / (2 * L * 1000)) * sinc2(k * ay.v * Y / (2 * L * 1000));
      else v = airy(k * ax.v / 2 * Math.hypot(X, Y) / (L * 1000));
      v = Math.pow(v, 0.3); const p = 4 * (j * N + i); img.data[p] = 255 * c[0] * v; img.data[p + 1] = 255 * c[1] * v; img.data[p + 2] = 255 * c[2] * v; img.data[p + 3] = 255;
    }
    const t = document.createElement('canvas'); t.width = t.height = N; t.getContext('2d').putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(t, ox, oy, S, S);
    label(ctx, `스크린(L = 2 m), ±${fmt(F, 1)} mm, 밝기 감마 보정`, ox + 6, oy + 4, '#c9cfdb', 'left');
    const gx = st ? 44 : ox + S + 44, gy = st ? oy + S + 18 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 32 : S - 34;
    const o = { x0: -F, x1: F, y0: 0, y1: 1.05, xl: '가로 X (mm)', yl: '단면 세기', xt: [-F, 0, F].map((v) => [v, fmt(v, 1)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o);
    curve(ctx, gx, gy, gw, gh, o, (X) => kind.v === 'r' ? sinc2(k * ax.v * X / (2 * L * 1000)) : airy(k * ax.v / 2 * Math.abs(X) / (L * 1000)), '#ffcf6b', 2, 800);
    const q = 1.22 * lam.v * 1e-6 * L * 1000 / ax.v;
    reads(B, kind.v === 'r' ? [['가로 첫 극소 λL/b =', fmt(lam.v * 1e-6 * L * 1000 / ax.v, 2) + ' mm'], ['세로 첫 극소 λL/a =', fmt(lam.v * 1e-6 * L * 1000 / ay.v, 2) + ' mm']] : [['에어리 원판 반지름 1.22λL/d =', fmt(q, 2) + ' mm'], ['둘째 어두운 고리 (v = 7.02) =', fmt(q * 7.016 / 3.832, 2) + ' mm']]);
  }
  draw();
  return { poe: ['예측: 가로로 긴 직사각형 구멍의 무늬는 가로로 길까 세로로 길까? 원형 구멍을 두 배로 키우면 에어리 원판은?', '조작: 직사각형의 가로·세로 폭을 따로 바꾸고, 원형으로 바꿔 지름과 파장에 따른 에어리 원판의 크기를 확인하자.', '설명: 무늬의 크기가 구멍 크기에 반비례하는 이유를 위상차 k·(구멍 크기)·sinθ 로 설명하자.'] };
}

/* ---------- 7장: 레일리 분해능 ---------- */
function rayleigh(el) {
  const B = bench(el, { key: 'rayleigh', title: '두 점광원과 레일리 기준', tag: '7.8' });
  const cv = canvas(B, (w) => w < 560 ? 1.0 : 0.45, draw);
  const g = slider(B, 'g', '두 광원의 각 간격 γ / θ₁', 0, 2.5, 0.01, 1, (v) => fmt(v, 2), draw);
  const r = slider(B, 'r', '두 광원 밝기 비', 0.2, 1, 0.05, 1, (v) => fmt(v, 2), draw);
  presets(B, [['분해 안 됨 (0.6)', () => { g.v = 0.6; draw(); }], ['레일리 기준 (1.0)', () => { g.v = 1; draw(); }], ['잘 분해 (1.6)', () => { g.v = 1.6; draw(); }]]);
  const v1 = 3.8317;
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, S = Math.round(st ? Math.min(W - 20, H * 0.5) : Math.min(H - 20, W * 0.42)), N = Math.min(180, S);
    const sep = g.v * v1, R = 3.2 * v1, img = ctx.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -R + 2 * R * (i + .5) / N, y = -R + 2 * R * (j + .5) / N; const v = Math.pow((airy(Math.hypot(x + sep / 2, y)) + r.v * airy(Math.hypot(x - sep / 2, y))) / (1 + r.v), 0.45); const p = 4 * (j * N + i); img.data[p] = 255 * v; img.data[p + 1] = 235 * v; img.data[p + 2] = 200 * v; img.data[p + 3] = 255; }
    const t = document.createElement('canvas'); t.width = t.height = N; t.getContext('2d').putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(t, 10, 10, S, S);
    const gx = st ? 44 : S + 54, gy = st ? S + 26 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 32 : H - 54;
    const o = { x0: -R, x1: R, y0: 0, y1: 1.25, xl: '위치 (θ₁ 단위)', yl: '세기', xt: [-2, -1, 0, 1, 2].map((v) => [v * v1, String(v)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o);
    ctx.save(); ctx.setLineDash([4, 4]); curve(ctx, gx, gy, gw, gh, o, (x) => airy(x + sep / 2), '#7fb2ff', 1.2, 600); curve(ctx, gx, gy, gw, gh, o, (x) => r.v * airy(x - sep / 2), '#7ee3b0', 1.2, 600); ctx.restore();
    const sum = (x) => airy(x + sep / 2) + r.v * airy(x - sep / 2); curve(ctx, gx, gy, gw, gh, o, sum, '#ffcf6b', 2.2, 600);
    let mid = Infinity; for (let x = -sep / 2; x <= sep / 2; x += sep / 200 || 1) mid = Math.min(mid, sum(x)); const pk = Math.max(sum(-sep / 2), sum(sep / 2));
    const ratio = sep > 0 ? mid / pk : 1;
    reads(B, [['가운데 골/봉우리 =', fmt(ratio, 3)], ['판정', ratio < 0.99 ? (g.v >= 0.999 ? '분해됨' : '골은 있으나 레일리 기준 미만') : '하나로 보임'], ['θ₁ = 1.22λ/d', '에어리 첫 어두운 고리']]);
  }
  draw();
  return { poe: ['예측: 레일리 기준(γ = θ₁)에서 두 봉우리 사이의 골은 봉우리의 몇 %쯤일까?', '조작: 세 버튼을 차례로 누르고 간격을 천천히 줄여 하나로 보이기 시작하는 지점을 찾자. 밝기 비를 바꾸면 판정이 어떻게 달라지는가?', '설명: 망원경 구경을 키우거나 짧은 파장을 쓰면 분해능이 좋아지는 이유를 θ = 1.22λ/d 로 설명하자.'] };
}

/* ---------- 8장: 반주기대와 원형 구멍·원판 ---------- */
function zones(el) {
  const B = bench(el, { key: 'zones', title: '프레넬 반주기대 — 원형 구멍과 포아송 점', tag: '8.2 ~ 8.4' });
  const cv = canvas(B, (w) => w < 560 ? 1.0 : 0.42, draw);
  const kind = select(B, '가림판', [['ap', '원형 구멍'], ['disc', '원판(장애물)']], 'ap', draw);
  const R = slider(B, 'R', '반지름', 0.2, 3, 0.01, 1.41, (v) => fmt(v, 2) + ' mm', draw);
  const lam = slider(B, 'lam', '파장 λ', 400, 700, 1, 500, (v) => v + ' nm', draw);
  const rb = slider(B, 'rb', '스크린 거리 r_b', 0.5, 8, 0.05, 4, (v) => fmt(v, 2) + ' m', draw);
  const ra = slider(B, 'ra', '광원 거리 r_a (최댓값 = 평면파)', 1, 20, 0.5, 4, (v) => v >= 20 ? '∞' : fmt(v, 1) + ' m', draw);
  presets(B, [['원고 예: m = 2 (중심 어두움)', () => { kind.v = 'ap'; R.v = 1.41; lam.v = 500; rb.v = 4; ra.v = 4; draw(); }], ['m = 3 (밝음)', () => { kind.v = 'ap'; rb.v = 2; draw(); }], ['포아송의 밝은 점', () => { kind.v = 'disc'; R.v = 1.2; draw(); }]]);
  function zeff() { const a = ra.v >= 20 ? Infinity : ra.v; return 1 / (1 / rb.v + (isFinite(a) ? 1 / a : 0)); } // m
  function Uap(rho) { // 정규화된 복소 진폭 (구멍)
    const lz = lam.v * 1e-9 * zeff(), Rm = R.v * 1e-3, n = 260, kk = TAU / (lam.v * 1e-9); let re = 0, im = 0;
    for (let i = 0; i <= n; i++) { const r = Rm * i / n, w = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2), ph = Math.PI * r * r / lz, j = J0(kk * r * rho / rb.v); re += w * Math.cos(ph) * j * r; im += w * Math.sin(ph) * j * r; }
    const f = (Rm / n / 3) * TAU / lz; return [re * f, im * f];
  }
  function I(rho) { const [a, b] = Uap(rho); if (kind.v === 'ap') return a * a + b * b; const zf = zeff(), ph = -Math.PI * rho * rho * zf / (lam.v * 1e-9 * rb.v * rb.v); /* 자유 전파: i·exp(−iπρ²z_eff/(λr_b²)) */ const fr = -Math.sin(ph), fi = Math.cos(ph); return (fr - a) ** 2 + (fi - b) ** 2; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, m = (R.v * 1e-3) ** 2 / (lam.v * 1e-9 * zeff());
    // 반주기대 그림
    const S = st ? Math.min(W * 0.24, H * 0.2) : Math.min((H - 40) / 2, W * 0.15), cx = 14 + S, cy = 14 + S;
    const rmax = R.v * 1e-3 * 1.6, toPx = S / rmax, nZ = Math.ceil((rmax ** 2) / (lam.v * 1e-9 * zeff()));
    for (let z = Math.min(nZ, 400); z >= 1; z--) { const rz = Math.sqrt(z * lam.v * 1e-9 * zeff()) * toPx; ctx.fillStyle = z % 2 ? '#2b4a7a' : '#7a3b2b'; ctx.beginPath(); ctx.arc(cx, cy, Math.min(rz, S), 0, TAU); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.rect(cx - S, cy - S, 2 * S, 2 * S); ctx.arc(cx, cy, R.v * 1e-3 * toPx, 0, TAU, true); ctx.fillStyle = kind.v === 'ap' ? 'rgba(14,16,22,.88)' : 'transparent'; ctx.fill('evenodd'); ctx.restore();
    if (kind.v === 'disc') { ctx.fillStyle = 'rgba(14,16,22,.9)'; ctx.beginPath(); ctx.arc(cx, cy, R.v * 1e-3 * toPx, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, R.v * 1e-3 * toPx, 0, TAU); ctx.stroke();
    label(ctx, '반주기대(색: 위상 반대)', 14, cy + S + 6, '#9aa3b4', 'left');
    // 진동곡선(원형 분할): 첫 대 지름 = 1, 대마다 조금씩 줄어드는 와선
    const vx = cx + S + 30, vy = cy - S * 0.9, vr = S * 0.9;
    const eps = 0.02, zf = (t) => { const e = Math.exp(-eps * t), re = e * Math.cos(t) - 1, im = e * Math.sin(t); const d = 1 + eps * eps; return [(re * -eps + im * 1) / d, (im * -eps - re * 1) / d]; };
    const k0 = vr / Math.hypot(...zf(Math.PI)) * 1.0, P = (t) => { const [a, b] = zf(t); return [vx - b * k0 * 0, vy + vr - a * 0 - b * 0]; };
    const pt = (t) => { const [a, b] = zf(t); return [vx + b * k0, vy + vr - a * k0]; };
    ctx.strokeStyle = '#5b6475'; ctx.lineWidth = 1; ctx.beginPath(); for (let t = 0; t <= 40 * Math.PI; t += 0.05) { const [px, py] = pt(t); t ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    const e = pt(m * Math.PI), s0 = pt(0); line(ctx, s0[0], s0[1], e[0], e[1], '#ff5a4f', 2.5); dot(ctx, s0[0], s0[1], '#fff', 3);
    label(ctx, '진동곡선', vx + vr * 0.5, cy + S + 6, '#9aa3b4');
    // 반경 방향 세기
    const gx = st ? 44 : vx + vr * 1.2 + 50, gy = st ? cy + S + 34 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 32 : H - 54;
    const rhoMax = 3 * Math.sqrt(lam.v * 1e-9 * rb.v) + R.v * 1e-3 * 0.5;
    let mx = 1.2; const pts = []; for (let i = 0; i <= 140; i++) { const rho = rhoMax * i / 140, v = I(rho); pts.push(v); mx = Math.max(mx, v); }
    const o = { x0: 0, x1: rhoMax * 1000, y0: 0, y1: mx * 1.05, xl: '스크린 중심에서 거리 ρ (mm)', yl: 'I / I₀(가리지 않을 때)', xt: [[0, '0'], [rhoMax * 500, fmt(rhoMax * 500, 2)], [rhoMax * 1000, fmt(rhoMax * 1000, 2)]], yt: [[0, '0'], [1, '1'], [Math.floor(mx), String(Math.floor(mx))]] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, (x) => pts[Math.min(140, Math.round(x / (rhoMax * 1000) * 140))], '#ffcf6b', 2, 140);
    reads(B, [['열린(가린) 반주기대 수 m =', fmt(m, 2)], ['중심 세기 I/I₀ =', fmt(I(0), 2)], ['예상', kind.v === 'ap' ? (Math.abs(m - Math.round(m)) < 0.15 ? (Math.round(m) % 2 ? '홀수 → 약 4배 밝음' : '짝수 → 어두움') : '정수가 아님') : '원판 뒤 중심 ≈ I₀ (포아송 점)'], ['첫 반주기대 반지름 =', fmt(Math.sqrt(lam.v * 1e-9 * zeff()) * 1000, 3) + ' mm']]);
  }
  draw();
  return { poe: ['예측: 원고 예(m = 2)에서 스크린 중심은 밝을까 어두울까? 원판 그림자 한가운데는?', '조작: 스크린 거리를 줄여 m이 3, 4, 5로 바뀔 때 중심 세기가 4배와 0을 오가는지 확인하고, 원판으로 바꿔 포아송의 밝은 점을 보자.', '설명: 반주기대의 넓이가 같고 이웃 대의 위상이 반대라는 두 사실로 결과를 설명하고, 구역판이 렌즈처럼 빛을 모으는 이유를 말해 보자.'],
    note: '반경 방향 세기는 프레넬 근사의 회전대칭 적분으로 계산했고 경사인자는 무시했다. 진동곡선은 모식도이다.' };
}

/* ---------- 8장: 코르뉴 나선 ---------- */
const CT = (() => { const h = 0.004, n = Math.round(10 / h); const C = new Float64Array(n + 1), S = new Float64Array(n + 1); for (let i = 1; i <= n; i++) { const a = (i - 1) * h, b = i * h, m = (a + b) / 2; const f = (x) => [Math.cos(Math.PI * x * x / 2), Math.sin(Math.PI * x * x / 2)]; const [c1, s1] = f(a), [c2, s2] = f(m), [c3, s3] = f(b); C[i] = C[i - 1] + h / 6 * (c1 + 4 * c2 + c3); S[i] = S[i - 1] + h / 6 * (s1 + 4 * s2 + s3); } return { h, n, C, S }; })();
function fresnelCS(l) { if (!isFinite(l)) return l > 0 ? [0.5, 0.5] : [-0.5, -0.5]; const s = Math.sign(l), a = Math.abs(l); if (a >= 10) return [s * 0.5, s * 0.5]; const i = a / CT.h, i0 = Math.floor(i), f = i - i0; const c = CT.C[i0] + (CT.C[Math.min(CT.n, i0 + 1)] - CT.C[i0]) * f, ss = CT.S[i0] + (CT.S[Math.min(CT.n, i0 + 1)] - CT.S[i0]) * f; return [s * c, s * ss]; }
function cornu(el) {
  const B = bench(el, { key: 'cornu', title: '코르뉴 나선 — 슬릿과 칼날 뒤의 무늬', tag: '8.7 · 8.9' });
  const cv = canvas(B, (w) => w < 560 ? 1.3 : 0.5, draw);
  const kind = select(B, '가림판', [['slit', '슬릿(폭 w)'], ['edge', '반무한 장애물(칼날)']], 'slit', draw);
  const w = slider(B, 'w', '슬릿 폭 w', 0.2, 8, 0.05, 4, (v) => fmt(v, 2) + ' mm', draw);
  const lam = slider(B, 'lam', '파장 λ', 400, 700, 1, 500, (v) => v + ' nm', draw);
  const z = slider(B, 'z', '스크린 거리', 0.2, 16, 0.1, 4, (v) => fmt(v, 1) + ' m', draw);
  const x = slider(B, 'x', '관측점 위치 x', -6, 6, 0.01, 0, (v) => fmt(v, 2) + ' mm', draw);
  presets(B, [['원고 예: ℓ = ±2', () => { kind.v = 'slit'; w.v = 4; lam.v = 500; z.v = 4; x.v = 0; draw(); }], ['ℓ = ±1 (16 m)', () => { kind.v = 'slit'; z.v = 16; x.v = 0; draw(); }], ['칼날 경계 (I₀/4)', () => { kind.v = 'edge'; x.v = 0; draw(); }]]);
  const scale = () => Math.sqrt(2 / (lam.v * 1e-9 * z.v)) * 1e-3; // mm → ℓ
  function ends(xx) { const s = scale(); if (kind.v === 'slit') return [(-w.v / 2 - xx) * s, (w.v / 2 - xx) * s]; return [-xx * s, Infinity]; }
  function Iof(xx) { const [l1, l2] = ends(xx), [c1, s1] = fresnelCS(l1), [c2, s2] = fresnelCS(l2); return ((c2 - c1) ** 2 + (s2 - s1) ** 2) / 2; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, S = st ? Math.min(W - 20, H * 0.48) : Math.min(H - 20, W * 0.45), cx = 10 + S / 2, cy = 10 + S / 2, sc = S / 1.6;
    line(ctx, cx - S / 2, cy, cx + S / 2, cy, '#262b36', 1); line(ctx, cx, cy - S / 2, cx, cy + S / 2, '#262b36', 1);
    ctx.strokeStyle = '#7fb2ff'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let l = -6; l <= 6; l += 0.01) { const [c, s] = fresnelCS(l); const px = cx + c * sc, py = cy - s * sc; l === -6 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke();
    dot(ctx, cx + 0.5 * sc, cy - 0.5 * sc, '#c9cfdb', 3); label(ctx, 'W', cx + 0.5 * sc + 8, cy - 0.5 * sc - 6, '#c9cfdb'); dot(ctx, cx - 0.5 * sc, cy + 0.5 * sc, '#c9cfdb', 3); label(ctx, 'W′', cx - 0.5 * sc - 10, cy + 0.5 * sc, '#c9cfdb');
    const [l1, l2] = ends(x.v), p1 = fresnelCS(l1), p2 = fresnelCS(l2);
    // 열린 구간 강조
    ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 3; ctx.beginPath(); const lb = Math.max(-6, l1), le = Math.min(6, l2); for (let l = lb; l <= le; l += 0.01) { const [c, s] = fresnelCS(l); const px = cx + c * sc, py = cy - s * sc; l === lb ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke();
    line(ctx, cx + p1[0] * sc, cy - p1[1] * sc, cx + p2[0] * sc, cy - p2[1] * sc, '#ff5a4f', 2.5);
    label(ctx, '노랑: 열린 구간 ℓ₁ ~ ℓ₂, 빨강: 현 = 진폭', 14, 14, '#c9cfdb', 'left');
    // 세기 분포
    const gx = st ? 44 : 10 + S + 44, gy = st ? 10 + S + 18 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 32 : H - 54;
    let mx = 1.4; for (let i = 0; i <= 300; i++) mx = Math.max(mx, Iof(-6 + 12 * i / 300));
    const o = { x0: -6, x1: 6, y0: 0, y1: mx * 1.05, xl: 'x (mm)', yl: 'I / I₀', xt: [-6, -3, 0, 3, 6].map((v) => [v, String(v)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, Iof, '#ffcf6b', 2, 800);
    if (kind.v === 'slit') { ctx.fillStyle = 'rgba(169,200,255,.10)'; ctx.fillRect(gx + gw * (-w.v / 2 + 6) / 12, gy, gw * w.v / 12, gh); } else { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(gx, gy, gw / 2, gh); label(ctx, '기하학적 그림자', gx + 6, gy + 22, '#9aa3b4', 'left'); }
    dot(ctx, gx + gw * (x.v + 6) / 12, gy + gh - gh * Iof(x.v) / o.y1, '#ff5a4f', 5);
    reads(B, [['ℓ₁ =', fmt(l1, 3)], ['ℓ₂ =', isFinite(l2) ? fmt(l2, 3) : '∞'], ['현의 길이 =', fmt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), 3)], ['I / I₀ = 현²/2 =', fmt(Iof(x.v), 3)]]);
  }
  draw();
  return { poe: ['예측: 원고 예(폭 4 mm, 4 m)에서 슬릿 중심 정면의 세기는 I₀보다 클까 작을까? 칼날의 그림자 경계에서는?', '조작: 관측점 x를 움직이며 나선 위 열린 구간과 현이 어떻게 바뀌는지 보고, 칼날 모드에서 밝은 쪽 줄무늬와 그림자 안의 감소를 확인하자.', '설명: 칼날 경계에서 I₀/4 가 되는 이유, 거리를 늘리면(ℓ 범위가 좁아지면) 무늬가 프라운호퍼 모양에 다가가는 이유를 설명하자.'] };
}

/* ---------- 9장: 에너지 준위와 반전분포 ---------- */
function levels(el) {
  const B = bench(el, { key: 'levels', title: '2·3·4준위계와 반전분포', tag: '9.2' });
  const cv = canvas(B, (w) => w < 560 ? 1.0 : 0.46, draw);
  const kind = select(B, '준위 구조', [['2', '2준위'], ['3', '3준위 (루비형)'], ['4', '4준위 (He-Ne·Nd형)']], '3', reset);
  const Wp = slider(B, 'W', '펌핑 세기 W', 0, 5, 0.01, 1.5, (v) => fmt(v, 2), reset);
  const play = check(B, '재생', true, () => play.v ? lp.start() : lp.stop());
  let t = 0, Nn, hist = [];
  // 수명(임의 단위): 빠른 비복사 천이 0.02, 준안정 1.0, 레이저 아래 준위 빠른 비움 0.02
  function reset() { t = 0; hist = []; Nn = kind.v === '2' ? [1, 0] : kind.v === '3' ? [1, 0, 0] : [1, 0, 0, 0]; draw(); }
  function deriv(N) {
    const W = Wp.v;
    if (kind.v === '2') { const up = W * (N[0] - N[1]), dn = N[1] / 1.0; return [-up + dn, up - dn]; }
    if (kind.v === '3') { const p = W * (N[0] - N[2]), r32 = N[2] / 0.02, r21 = N[1] / 1.0; return [-p + r21, r32 - r21, p - r32]; }
    const p = W * (N[0] - N[3]), r43 = N[3] / 0.02, r32 = N[2] / 1.0, r21 = N[1] / 0.02; return [-p + r21, r32 - r21, r43 - r32, p - r43];
  }
  function step(dt) { const n = 20, h = dt / n; for (let k = 0; k < n; k++) { const d = deriv(Nn); Nn = Nn.map((v, i) => Math.max(0, v + h * d[i])); const s = Nn.reduce((a, b) => a + b, 0); Nn = Nn.map((v) => v / s); } t += dt; }
  const lp = loop(B, (dt) => { if (t < 8) { step(dt * 1.2); hist.push([t, inv()]); } draw(); }); lp.start();
  function inv() { return kind.v === '2' ? Nn[1] - Nn[0] : kind.v === '3' ? Nn[1] - Nn[0] : Nn[2] - Nn[1]; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, pw = st ? W : W * 0.5, ph = st ? H * 0.55 : H;
    const n = Nn.length, E = kind.v === '2' ? [0.1, 0.8] : kind.v === '3' ? [0.08, 0.62, 0.85] : [0.08, 0.3, 0.62, 0.85];
    const names = kind.v === '2' ? ['E₁ 바닥', 'E₂ 들뜸'] : kind.v === '3' ? ['E₁ 바닥', 'E₂ 준안정', 'E₃ 정상준위'] : ['E₁ 바닥', 'E₂ (빠르게 비움)', 'E₃ 준안정', 'E₄ 펌핑 준위'];
    const lasing = kind.v === '2' ? [1, 0] : kind.v === '3' ? [1, 0] : [2, 1];
    for (let i = 0; i < n; i++) {
      const y = ph - 20 - E[i] * (ph - 40), x0 = 30, x1 = pw * 0.55;
      line(ctx, x0, y, x1, y, i === lasing[0] || i === lasing[1] ? '#ffcf6b' : '#9aa3b4', 2.5);
      const bw = (pw * 0.38) * Nn[i]; ctx.fillStyle = i === lasing[0] ? '#ff5a4f' : i === lasing[1] ? '#7fb2ff' : '#5b6475'; ctx.fillRect(x1 + 10, y - 9, bw, 14);
      label(ctx, `${names[i]}  ${fmt(Nn[i] * 100, 0)}%`, x0, y - 22, '#c9cfdb', 'left');
    }
    const yl0 = ph - 20 - E[lasing[1]] * (ph - 40), yl1 = ph - 20 - E[lasing[0]] * (ph - 40);
    arrowUp(ctx, pw * 0.42, yl1 + 4, yl0 - 6, '#ff5a4f', 2.5); label(ctx, '레이저 천이', pw * 0.42 + 8, (yl0 + yl1) / 2, '#ff8a80', 'left');
    // 반전 시간 그래프
    const gx = st ? 44 : pw + 40, gy = st ? ph + 12 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 32 : H - 54;
    const o = { x0: 0, x1: 8, y0: -1, y1: 1, xl: '시간(준안정 수명 단위)', yl: '반전 ΔN = N(위) − N(아래)', xt: [0, 2, 4, 6, 8].map((v) => [v, String(v)]), yt: [[-1, '−1'], [0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o); line(ctx, gx, gy + gh / 2, gx + gw, gy + gh / 2, '#5b6475', 1, [4, 4]);
    ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach(([tt, v], i) => { const X = gx + gw * tt / 8, Y = gy + gh / 2 - v * gh / 2; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    const d = inv();
    reads(B, [['반전 ΔN =', fmt(d * 100, 1) + '%'], ['반전 문턱(정상상태)', kind.v === '2' ? '없음(최대 ΔN = 0)' : kind.v === '3' ? 'W ≳ 1/τ준안정 = 1 (현재 W = ' + fmt(Wp.v, 2) + ')' : 'W > 0 이면 반전'], ['상태', d > 0.001 ? '반전분포 → 유도 방출 증폭 가능' : '반전 없음 → 레이저 불가'], ['필요 조건', kind.v === '2' ? '펌핑이 흡수와 유도방출을 함께 늘려 N₂ ≤ N₁' : kind.v === '3' ? '바닥상태의 절반 이상을 올려야 함' : '아래 준위가 비어 있어 약한 펌핑에도 반전']]);
  }
  reset();
  return { poe: ['예측: 2준위계에서 펌핑을 아무리 세게 해도 반전분포가 될까? 같은 펌핑 세기라면 3준위와 4준위 중 어느 쪽이 먼저 반전될까?', '조작: 준위 구조를 바꾸며 펌핑 세기를 0.2, 0.5, 1, 3으로 바꿔 반전 ΔN 그래프를 비교하자.', '설명: 준안정 준위의 긴 수명과 4준위계의 "비어 있는 아래 준위"가 반전분포에 어떤 역할을 하는지 설명하자.'],
    note: '수명은 임의 단위(빠른 천이 0.02, 준안정 1)로 둔 비율 방정식 모형이며, 유도 방출에 의한 발진(빛의 세기)은 넣지 않았다.' };
}

/* ---------- 9장: 세로 공진기 모드 ---------- */
function modes(el) {
  const B = bench(el, { key: 'modes', title: '세로 공진기 모드와 이득 곡선', tag: '9.5.1' });
  const cv = canvas(B, (w) => w < 560 ? 0.8 : 0.42, draw);
  const L = slider(B, 'L', '공진기 길이 L', 3, 100, 0.5, 30, (v) => fmt(v, 1) + ' cm', draw);
  const fw = slider(B, 'fw', '이득 곡선 폭(FWHM)', 0.3, 3, 0.05, 1.5, (v) => fmt(v, 2) + ' GHz', draw);
  const th = slider(B, 'th', '발진 문턱(최대 이득 대비)', 0.05, 0.95, 0.01, 0.5, (v) => fmt(v, 2), draw);
  const off = slider(B, 'o', '모드 위치 미세 조정', 0, 1, 0.01, 0, (v) => fmt(v, 2), draw);
  presets(B, [['He-Ne 30 cm', () => { L.v = 30; fw.v = 1.5; draw(); }], ['단일 모드(짧은 공진기)', () => { L.v = 8; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const F = 3, dnu = 3e10 / (2 * L.v) / 1e9, sig = fw.v / 2.3548, g = (f) => Math.exp(-f * f / (2 * sig * sig));
    const gx = 44, gy = 16, gw = W - 58, gh = H - 52, o = { x0: -F, x1: F, y0: 0, y1: 1.1, xl: '중심에서 진동수 차 (GHz)', yl: '이득', xt: [-3, -2, -1, 0, 1, 2, 3].map((v) => [v, String(v)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, g, '#7fb2ff', 2);
    const Yth = gy + gh - gh * th.v / 1.1; line(ctx, gx, Yth, gx + gw, Yth, '#ff8a80', 1.2, [5, 4]); label(ctx, '문턱', gx + gw - 4, Yth - 16, '#ff8a80', 'right');
    let n = 0; const k0 = Math.ceil((-F - off.v * dnu) / dnu);
    for (let k = k0; ; k++) { const f = k * dnu + off.v * dnu; if (f > F) break; const X = gx + gw * (f + F) / (2 * F), on = g(f) > th.v; if (on) n++; line(ctx, X, gy + gh, X, gy + gh - gh * (on ? g(f) : 0.08) / 1.1, on ? '#ffcf6b' : '#5b6475', on ? 3 : 1.5); }
    const width = 2 * sig * Math.sqrt(2 * Math.log(1 / th.v));
    reads(B, [['모드 간격 Δν = c/2L =', fmt(dnu * 1000, 0) + ' MHz'], ['문턱 위 이득 폭 ≈', fmt(width, 2) + ' GHz'], ['발진 모드 수', String(n)], ['단일 모드가 되는 L <', fmt(3e10 / 2 / (width * 1e9), 1) + ' cm']]);
  }
  draw();
  return { poe: ['예측: 공진기 길이를 절반으로 하면 모드 간격은? 발진하는 모드 수는?', '조작: L을 줄여 문턱 위에 모드가 하나만 남는 길이를 찾고, "미세 조정"으로 모드가 이득 곡선 위를 지나갈 때 모드 수가 바뀌는 것을 보자.', '설명: ν_m = mc/2L 에서 모드 간격 식을 얻는 과정과, 단일 모드 레이저가 긴 가간섭 길이를 갖는 이유를 설명하자.'] };
}

/* ---------- 9장: 가로 공진기 모드 TEM ---------- */
function tem(el) {
  const B = bench(el, { key: 'tem', title: '가로 공진기 모드 TEMₘₙ', tag: '9.5.2' });
  const cv = canvas(B, (w) => w < 560 ? 0.75 : 0.42, draw);
  const m = slider(B, 'm', 'm (가로 마디 수)', 0, 4, 1, 0, (v) => v, draw);
  const n = slider(B, 'n', 'n (세로 마디 수)', 0, 4, 1, 0, (v) => v, draw);
  const Hm = (k, x) => { let a = 1, b = 2 * x; if (k === 0) return a; for (let i = 1; i < k; i++) { const c = 2 * x * b - 2 * i * a; a = b; b = c; } return b; };
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const S = Math.min(H - 20, W * 0.5), N = Math.min(160, Math.round(S)), img = ctx.createImageData(N, N); let mx = 0; const buf = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i / (N - 1) - 0.5) * 6, y = (j / (N - 1) - 0.5) * 6; const v = (Hm(m.v, Math.SQRT2 * x / 1.4) * Hm(n.v, Math.SQRT2 * y / 1.4)) ** 2 * Math.exp(-2 * (x * x + y * y) / (1.4 * 1.4)); buf[j * N + i] = v; mx = Math.max(mx, v); }
    for (let q = 0; q < N * N; q++) { const v = Math.sqrt(buf[q] / mx); img.data[4 * q] = 255 * v; img.data[4 * q + 1] = 70 * v * v; img.data[4 * q + 2] = 50 * v * v; img.data[4 * q + 3] = 255; }
    const t = document.createElement('canvas'); t.width = t.height = N; t.getContext('2d').putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(t, (W - S) / 2, 10, S, S);
    reads(B, [['모드', `TEM${m.v}${n.v}`], ['밝은 점 수', String((m.v + 1) * (n.v + 1))], ['특징', m.v + n.v === 0 ? '가우스 빔: 가장 작은 퍼짐, 가간섭성 최고' : '마디선이 있어 빔이 넓고 퍼짐이 큼']]);
  }
  draw();
  return { poe: ['예측: TEM₁₀과 TEM₀₁은 어떻게 다를까? TEM₁₁ 에는 밝은 점이 몇 개일까?', '조작: m과 n을 바꿔 원고 그림 9-23의 모드들을 재현해 보자.', '설명: 북 표면의 2차원 정상파와의 유사점을 말하고, 레이저에서 TEM₀₀만 발진시키려는 이유를 설명하자.'], note: '전기장 Hₘ(√2x/w)Hₙ(√2y/w)e^{−(x²+y²)/w²} (에르미트–가우스 모드)의 세기, 곧 그 제곱 분포를 밝기의 제곱근으로 그렸다.' };
}

/* ---------- 10장: 확대경·현미경·망원경 ---------- */
function scope(el) {
  const B = bench(el, { key: 'scope', title: '확대경·현미경·망원경의 배율', tag: '10.1 · 10.2' });
  const cv = canvas(B, (w) => w < 560 ? 0.9 : 0.44, draw);
  const kind = select(B, '기기', [['mag', '확대경'], ['mic', '현미경'], ['tel', '굴절 망원경']], 'mic', draw);
  const f1 = slider(B, 'f1', '대물렌즈 f₀ (확대경: 렌즈 f)', 0.4, 200, 0.1, 1.0, (v) => fmt(v, 1) + ' cm', draw);
  const f2 = slider(B, 'f2', '접안렌즈 fₑ', 0.5, 10, 0.1, 2.5, (v) => fmt(v, 1) + ' cm', draw);
  const s = slider(B, 's', '현미경 s (대물 상거리 − f₀)', 5, 25, 0.5, 16, (v) => fmt(v, 1) + ' cm', draw);
  presets(B, [['확대경 f = 5 cm', () => { kind.v = 'mag'; f1.v = 5; draw(); }], ['현미경 (원고형)', () => { kind.v = 'mic'; f1.v = 0.4; f2.v = 2.5; s.v = 16; draw(); }], ['망원경 1600 mm / 40 mm', () => { kind.v = 'tel'; f1.v = 160; f2.v = 4; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    let M, items;
    const sky = (x0, x1, y) => line(ctx, x0, y, x1, y, '#3a4050', 1);
    if (kind.v === 'mag') {
      const f = f1.v, a = 1 / (1 / f + 1 / 25); M = 25 / f + 1;
      const v = opticalView(cv, [-30, 12], [-8, 8]), X = v.X, Y = v.Y; sky(0, W, Y(0));
      line(ctx, X(0), Y(6), X(0), Y(-6), '#a9c8ff', 3); dot(ctx, X(-f), Y(0), '#9aa3b4', 3); label(ctx, 'F', X(-f), Y(0) + 6, '#9aa3b4');
      arrowUp(ctx, X(-a), Y(0), Y(1), '#ffcf6b'); arrowUp(ctx, X(-25), Y(0), Y(M), '#d6a8ff', 3, [5, 4]);
      for (const sl of [0, -1 / a]) { const tr = traceLens([], [{ x: 0, f }], -a, 1, sl, 12); const P = tr.pts.map(([x, y]) => [X(x), Y(y)]); line(ctx, P[0][0], P[0][1], P[1][0], P[1][1], '#ff5a4f', 1.5); line(ctx, P[1][0], P[1][1], P[2][0], P[2][1], '#ff5a4f', 1.5); line(ctx, P[1][0], P[1][1], X(-30), Y(tr.pts[1][1] + tr.s * (-30)), '#ff5a4f', 1, [4, 4]); }
      dot(ctx, X(10), Y(0), '#fff', 5); label(ctx, '눈', X(10), Y(0) + 8);
      items = [['물체 거리 s =', fmt(a, 2) + ' cm'], ['각배율 (허상 25 cm) M = 25/f + 1 =', fmt(M, 2)], ['상을 무한대에 둘 때 M = 25/f =', fmt(25 / f, 2)]];
    } else if (kind.v === 'mic') {
      const fo = f1.v, fe = f2.v, bimg = fo + s.v, a = 1 / (1 / fo - 1 / bimg), dlen = bimg + fe * 25 / (25 + fe); M = s.v / fo * (25 / fe + 1);
      const v = opticalView(cv, [-a - 2, dlen + 6], [-9, 9]), X = v.X, Y = v.Y; sky(0, W, Y(0));
      const Ls = [{ x: 0, f: fo }, { x: dlen, f: fe }]; Ls.forEach((Lz, i) => { line(ctx, X(Lz.x), Y(8), X(Lz.x), Y(-8), '#a9c8ff', 3); label(ctx, i ? '접안렌즈' : '대물렌즈', X(Lz.x), Y(8) - 16); });
      const h = 0.4; arrowUp(ctx, X(-a), Y(0), Y(h), '#ffcf6b');
      const hi = -s.v / fo * h; arrowUp(ctx, X(bimg), Y(0), Y(hi), '#9aa3b4', 2, [4, 4]); label(ctx, '중간 실상', X(bimg), Y(0) + 6, '#9aa3b4');
      for (const sl of [0, -h / a]) { const tr = traceLens([], Ls, -a, h, sl, dlen + 6); const P = tr.pts.map(([x, y]) => [X(x), Y(y)]); for (let k = 0; k < P.length - 1; k++) line(ctx, P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], '#ff5a4f', 1.4); }
      items = [['대물 배율 s/f₀ =', fmt(s.v / fo, 1)], ['접안 각배율 25/fₑ + 1 =', fmt(25 / fe + 1, 2)], ['전체 M =', fmt(M, 0)], ['렌즈 간격 ≈', fmt(dlen, 1) + ' cm']];
    } else {
      const fo = f1.v, fe = f2.v, d = fo + fe; M = -fo / fe; const al = 0.02;
      const v = opticalView(cv, [-d * 0.15, d * 1.25], [-3, 3]), X = v.X, Y = v.Y; sky(0, W, Y(0));
      const Ls = [{ x: 0, f: fo }, { x: d, f: fe }]; Ls.forEach((Lz, i) => { line(ctx, X(Lz.x), Y(i ? 1.2 : 2.6), X(Lz.x), Y(i ? -1.2 : -2.6), '#a9c8ff', 3); label(ctx, i ? '접안' : '대물', X(Lz.x), Y(i ? 1.2 : 2.6) - 16); });
      dot(ctx, X(fo), Y(0), '#9aa3b4', 3); label(ctx, '공통 초점', X(fo), Y(0) + 6, '#9aa3b4');
      for (const y0 of [2, 0, -2]) { const tr = traceLens([], Ls, -d * 0.15, y0 + al * d * 0.15, -al, d * 1.25); const P = tr.pts.map(([x, y]) => [X(x), Y(y)]); for (let k = 0; k < P.length - 1; k++) line(ctx, P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], '#ff5a4f', 1.4); }
      items = [['배율 M = −f₀/fₑ =', fmt(M, 1)], ['렌즈 간격 f₀ + fₑ =', fmt(d, 1) + ' cm'], ['1° 물체 →', fmt(Math.abs(M), 1) + '° (거꾸로 선 상)']];
    }
    reads(B, items);
  }
  draw();
  return { poe: ['예측: 현미경에서 대물렌즈 초점거리를 절반으로 하면 배율은? 망원경에서 접안렌즈만 바꾸면 무엇이 변할까?', '조작: 세 기기를 바꿔 보며 배율 식이 맞는지 확인하자. 망원경에서 들어온 평행광이 평행광으로 나가는지(무초점) 보자.', '설명: 배율을 아무리 키워도 더 작은 것을 볼 수 없는 이유(분해능, 10.1.3·10.2.3)를 7장의 에어리 원판으로 설명하자.'],
    note: '얇은 렌즈 근축 모형. 그림의 세로 크기는 보기 좋게 늘렸다.' };
}

/* ---------- 10장: 프레넬 반사율 ---------- */
function fresnel(el) {
  const B = bench(el, { key: 'fresnel', title: 's·p 편광의 반사율과 브루스터각', tag: '10.3 · 10.4' });
  const cv = canvas(B, (w) => w < 560 ? 0.9 : 0.46, draw);
  const n1 = slider(B, 'n1', '입사 매질 n₁', 1, 4, 0.01, 1, (v) => fmt(v), draw);
  const n2 = slider(B, 'n2', '투과 매질 n₂', 1, 4, 0.01, 1.5, (v) => fmt(v), draw);
  const th = slider(B, 'th', '입사각 θᵢ', 0, 89.5, 0.1, 45, (v) => fmt(v, 1) + '°', draw);
  presets(B, [['공기 → 유리', () => { n1.v = 1; n2.v = 1.5; draw(); }], ['유리 → 공기', () => { n1.v = 1.5; n2.v = 1; draw(); }], ['물 ↔ 유리 (동전 실험)', () => { n1.v = 1.33; n2.v = 1.5; th.v = 0; draw(); }], ['공기 → 반도체 (n = 4)', () => { n1.v = 1; n2.v = 4; th.v = 0; draw(); }]]);
  function rr(t) { const ti = t * Math.PI / 180, st = n1.v / n2.v * Math.sin(ti); if (st >= 1) return { tir: true, rs: -1, rp: 1, Rs: 1, Rp: 1 }; const tt = Math.asin(st), ci = Math.cos(ti), ct = Math.cos(tt); const rs = (n1.v * ci - n2.v * ct) / (n1.v * ci + n2.v * ct), rp = (n2.v * ci - n1.v * ct) / (n2.v * ci + n1.v * ct); return { rs, rp, Rs: rs * rs, Rp: rp * rp, tt }; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const gx = 44, gy = 18, gw = W - 58, gh = H - 54, o = { x0: 0, x1: 90, y0: 0, y1: 1.02, xl: '입사각 θᵢ (°)', yl: '반사율', xt: [0, 30, 60, 90].map((v) => [v, String(v)]), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o);
    curve(ctx, gx, gy, gw, gh, o, (t) => rr(t).Rs, '#7fb2ff', 2, 900); curve(ctx, gx, gy, gw, gh, o, (t) => rr(t).Rp, '#ff8a80', 2, 900);
    label(ctx, '파랑: Rₛ (s-편광)   빨강: Rₚ (p-편광)', gx + 8, gy + 22, '#c9cfdb', 'left');
    const tb = Math.atan(n2.v / n1.v) * 180 / Math.PI, tc = n1.v > n2.v ? Math.asin(n2.v / n1.v) * 180 / Math.PI : null;
    line(ctx, gx + gw * tb / 90, gy, gx + gw * tb / 90, gy + gh, '#ffcf6b', 1.2, [4, 4]); label(ctx, '브루스터 ' + fmt(tb, 1) + '°', gx + gw * tb / 90 + 4, gy + gh - 20, '#ffcf6b', 'left');
    if (tc) { line(ctx, gx + gw * tc / 90, gy, gx + gw * tc / 90, gy + gh, '#7ee3b0', 1.2, [4, 4]); label(ctx, '임계각 ' + fmt(tc, 1) + '°', gx + gw * tc / 90 + 4, gy + 40, '#7ee3b0', 'left'); }
    const r = rr(th.v); const X = gx + gw * th.v / 90; dot(ctx, X, gy + gh - gh * r.Rs / 1.02, '#7fb2ff', 5); dot(ctx, X, gy + gh - gh * r.Rp / 1.02, '#ff8a80', 5);
    let ninv = '—'; if (!r.tir && Math.abs(n1.v - 1) < 1e-9 && th.v > 0.5) { const v = (1 - r.rs) * (1 + r.rp) / ((1 + r.rs) * (1 - r.rp)); ninv = fmt(Math.sqrt(v), 4); }
    reads(B, [['rₛ =', r.tir ? '전반사' : fmt(r.rs, 4)], ['rₚ =', r.tir ? '전반사' : fmt(r.rp, 4)], ['Rₛ =', fmt(r.Rs * 100, 2) + ' %'], ['Rₚ =', fmt(r.Rp * 100, 2) + ' %'], ['수직 입사 R =', fmt(((n2.v - n1.v) / (n2.v + n1.v)) ** 2 * 100, 2) + ' %'], ['rₛ, rₚ 로 되구한 n (n₁ = 1일 때) =', ninv]]);
  }
  draw();
  return { poe: ['예측: 입사각을 0°에서 90°로 키우면 Rₛ와 Rₚ는 각각 어떻게 변할까? 어느 편광이 0이 되는 각이 있을까?', '조작: 네 버튼을 차례로 눌러 보고, 굴절률 차이를 키워 브루스터각이 어떻게 움직이는지 확인하자(원고 질문 1·2). 유리 → 공기에서 임계각을 찾자.', '설명: 동전 실험에서 물 묻은 손이 반사상을 지우는 이유, 반도체 레이저가 거울 없이 공진하는 이유를 반사율로 설명하자. 아래 n 값이 실제 n₂와 같은지 확인하자.'],
    note: '식 (10-21), (10-22)를 n₁ ≠ 1 로 일반화해 계산했다. 마지막 칸은 본문의 수정된 굴절률 식으로 되구한 값이다.' };
}

window.SIMS = Object.assign(window.SIMS || {}, {
  phasor: { title: '단일 슬릿의 위상벡터 사슬', ch: 7, sec: '7.3.4', mount: phasor },
  fraun: { title: '프라운호퍼 회절: 단일·이중·다중 슬릿', ch: 7, sec: '7.3 ~ 7.5', mount: fraun },
  aperture: { title: '직사각형·원형 구멍의 회절 무늬', ch: 7, sec: '7.6 · 7.7', mount: aperture },
  rayleigh: { title: '두 점광원과 레일리 기준', ch: 7, sec: '7.8', mount: rayleigh },
  zones: { title: '프레넬 반주기대 — 원형 구멍과 포아송 점', ch: 8, sec: '8.2 ~ 8.4', mount: zones },
  cornu: { title: '코르뉴 나선 — 슬릿과 칼날', ch: 8, sec: '8.7 · 8.9', mount: cornu },
  levels: { title: '2·3·4준위계와 반전분포', ch: 9, sec: '9.2', mount: levels },
  modes: { title: '세로 공진기 모드와 이득 곡선', ch: 9, sec: '9.5.1', mount: modes },
  tem: { title: '가로 공진기 모드 TEMₘₙ', ch: 9, sec: '9.5.2', mount: tem },
  scope: { title: '확대경·현미경·망원경의 배율', ch: 10, sec: '10.1 · 10.2', mount: scope },
  fresnel: { title: 's·p 편광의 반사율과 브루스터각', ch: 10, sec: '10.3 · 10.4', mount: fresnel }
});
})();
