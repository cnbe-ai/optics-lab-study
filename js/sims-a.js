/* 1~3장 실험대 */
(function () {
'use strict';
const K = window.SIMKIT, { $, fmt, TAU, bench, slider, check, select, presets, canvas, loop, axes, curve, reads, wlRGB } = K;
const FONT = '12px "IBM Plex Sans KR",sans-serif';
function line(ctx, x1, y1, x2, y2, col, w = 1.5, dash) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); }
function arrowUp(ctx, x, y0, y1, col, w = 3, dash) { line(ctx, x, y0, x, y1, col, w, dash); const s = Math.sign(y1 - y0) || 1; ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - 6, y1 - 9 * s); ctx.lineTo(x + 6, y1 - 9 * s); ctx.fill(); ctx.restore(); }
function label(ctx, t, x, y, col = '#c9cfdb', al = 'center', bl = 'top') { ctx.save(); ctx.fillStyle = col; ctx.font = FONT; ctx.textAlign = al; ctx.textBaseline = bl; ctx.fillText(t, x, y); ctx.restore(); }
function dot(ctx, x, y, col, r = 4) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }

/* ---------- 1장: 진행파 ---------- */
function travel(el) {
  const B = bench(el, { key: 'travel', title: '진행하는 파동 u(x, t)', tag: '1.2' });
  let t = 0;
  const cv = canvas(B, (w) => w < 560 ? 0.8 : 0.42, draw);
  const mode = select(B, '파동', [['h', '단조화파 A sin(kx ∓ ωt)'], ['p', '펄스 f(x − vt)'], ['2', '두 펄스의 중첩 f(x − vt) + g(x + vt)']], 'h', () => { t = 0; draw(); });
  const A = slider(B, 'A', '진폭 A', 0.2, 1, 0.05, 0.8, (v) => fmt(v) + ' m', draw);
  const lam = slider(B, 'lam', '파장 λ', 0.5, 4, 0.1, 2, (v) => fmt(v, 1) + ' m', draw);
  const fr = slider(B, 'f', '진동수 f', 0.1, 1.5, 0.05, 0.5, (v) => fmt(v) + ' Hz', draw);
  const neg = check(B, '−x 방향으로 진행', false, draw);
  const play = check(B, '재생', true, () => play.v ? L.start() : L.stop());
  const L = loop(B, (dt) => { t += dt; if (mode.v !== 'h' && t > 12) t = 0; draw(); });
  L.start();
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const X = 10, gx = 40, gy = 16, gw = W - 56, gh = H - 64;
    const o = { x0: 0, x1: X, y0: -2.1, y1: 2.1, xl: 'x (m)', yl: 'u', xt: [0, 2, 4, 6, 8, 10].map((v) => [v, String(v)]), yt: [[-2, '−2'], [0, '0'], [2, '2']] };
    axes(ctx, gx, gy, gw, gh, o);
    const k = TAU / lam.v, w = TAU * fr.v, v = fr.v * lam.v, s = neg.v ? -1 : 1;
    const gp = (z, wd = 0.6) => Math.exp(-(z * z) / (wd * wd));
    const skew = (z) => z < 0 ? Math.exp(-(z * z) / 0.15) : Math.exp(-(z * z) / 1.2);
    let f;
    if (mode.v === 'h') { f = (x) => A.v * Math.sin(k * x - s * w * t); curve(ctx, gx, gy, gw, gh, o, f, '#ffcf6b', 2.4); }
    else if (mode.v === 'p') { const x0 = neg.v ? X - 1 : 1; f = (x) => A.v * 1.6 * skew(s * (x - x0 - s * v * t) * -1); curve(ctx, gx, gy, gw, gh, o, f, '#ffcf6b', 2.4); }
    else {
      const f1 = (x) => A.v * 1.5 * gp(x - 1.5 - v * t), f2 = (x) => -A.v * 1.0 * skew(-(x - (X - 1.5) + v * t));
      curve(ctx, gx, gy, gw, gh, o, f1, '#7fb2ff', 1.4); curve(ctx, gx, gy, gw, gh, o, f2, '#7ee3b0', 1.4);
      f = (x) => f1(x) + f2(x); curve(ctx, gx, gy, gw, gh, o, f, '#ffcf6b', 2.6);
      label(ctx, '파랑: f(x − vt)   초록: g(x + vt)   노랑: 합', gx + 8, gy + 6, '#c9cfdb', 'left');
    }
    // 매질의 한 점
    const xp = 5, yp = f(xp), PX = gx + gw * xp / X, PY = gy + gh - gh * (yp + 2.1) / 4.2;
    line(ctx, PX, gy, PX, gy + gh, '#3a4050', 1, [4, 4]); dot(ctx, PX, PY, '#ff5a4f', 6); label(ctx, 'x = 5 m 의 매질', PX + 8, PY - 18, '#ff8a80', 'left');
    reads(B, mode.v === 'h' ? [['k = 2π/λ =', fmt(k, 2) + ' rad/m'], ['ω = 2πf =', fmt(w, 2) + ' rad/s'], ['주기 τ =', fmt(1 / fr.v, 2) + ' s'], ['v = fλ = ω/k =', fmt(v, 2) + ' m/s'], ['t =', fmt(t, 1) + ' s']] : [['속력 v = fλ =', fmt(v, 2) + ' m/s'], ['t =', fmt(t, 1) + ' s'], ['모양', '변하지 않고 이동']]);
  }
  draw();
  return { poe: ['예측: 진동수를 두 배로 하면 파장이 그대로일 때 속력은? 빨간 점(매질)은 파동을 따라 x 방향으로 움직일까?', '조작: λ와 f를 바꾸며 v = fλ 를 확인하고, "−x 방향"을 켜 sin(kx + ωt)와 비교하자. "두 펄스의 중첩"에서 충돌 후 모양을 보자.', '설명: 파동함수가 f(x − vt) 꼴이면 왜 모양이 유지된 채 +x로 이동하는지, 중첩 후 두 펄스가 원래 모양을 되찾는 이유(파동방정식의 선형성)를 설명하자.'] };
}

/* ---------- 1장: 전자기파 ---------- */
function emwave(el) {
  const B = bench(el, { key: 'emwave', title: '전자기파와 스펙트럼', tag: '1.3' });
  let t = 0;
  const cv = canvas(B, (w) => w < 560 ? 0.95 : 0.46, draw);
  const lg = slider(B, 'lg', '파장 λ (로그 눈금)', -12, 3, 0.01, Math.log10(550e-9), (v) => fmtL(10 ** v), draw);
  const play = check(B, '재생', true, () => play.v ? L.start() : L.stop());
  const L = loop(B, (dt) => { t += dt; draw(); }); L.start();
  presets(B, [['가시광 550 nm', () => { lg.v = Math.log10(550e-9); draw(); }], ['X선 0.1 nm', () => { lg.v = -10; draw(); }], ['전자레인지 12 cm', () => { lg.v = Math.log10(0.122); draw(); }], ['FM 라디오 3 m', () => { lg.v = Math.log10(3); draw(); }]]);
  function fmtL(l) { return l >= 1 ? fmt(l, 2) + ' m' : l >= 1e-2 ? fmt(l * 100, 1) + ' cm' : l >= 1e-3 ? fmt(l * 1000, 1) + ' mm' : l >= 1e-6 ? fmt(l * 1e6, 1) + ' μm' : l >= 1e-9 ? fmt(l * 1e9, 1) + ' nm' : fmt(l * 1e12, 2) + ' pm'; }
  const BANDS = [[-12, -11, '감마선'], [-11, -8, 'X선'], [-8, Math.log10(380e-9), '자외선'], [Math.log10(380e-9), Math.log10(780e-9), '가시광'], [Math.log10(780e-9), -3, '적외선'], [-3, 0, '마이크로파'], [0, 3, '전파']];
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const top = H * 0.66, cx = 40, cw = W - 80, cy = top * 0.52, amp = top * 0.3;
    const l = 10 ** lg.v, vis = l >= 380e-9 && l <= 780e-9, ecol = vis ? `rgb(${wlRGB(l * 1e9).map((v) => Math.round(80 + 175 * v))})` : '#ff5a4f';
    // 축
    line(ctx, cx, cy, cx + cw, cy, '#5b6475', 1.2); label(ctx, '진행 방향 x', cx + cw, cy + 6, '#9aa3b4', 'right');
    const per = 2.5, ph = t * 3;
    const P = (x, y, z) => [cx + x + z * 0.45, cy - y + z * 0.25];
    ctx.save(); ctx.lineWidth = 2.2;
    for (const [col, isE] of [[ecol, true], ['#7fb2ff', false]]) {
      ctx.strokeStyle = col; ctx.beginPath();
      for (let i = 0; i <= cw; i += 3) { const s = Math.sin(TAU * per * i / cw - ph) * amp; const [X, Y] = isE ? P(i, s, 0) : P(i, 0, s * 0.8); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke();
      for (let i = 0; i <= cw; i += 14) { const s = Math.sin(TAU * per * i / cw - ph) * amp; const [X0, Y0] = P(i, 0, 0), [X1, Y1] = isE ? P(i, s, 0) : P(i, 0, s * 0.8); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    ctx.restore();
    label(ctx, 'E (전기장)', cx + 4, 8, ecol, 'left'); label(ctx, 'B (자기장)', cx + 90, 8, '#7fb2ff', 'left');
    // 스펙트럼 띠
    const sy = top + 12, sh = 26, x0 = 30, sw = W - 60, X = (v) => x0 + sw * (v + 12) / 15;
    BANDS.forEach(([a, b, n], i) => {
      ctx.fillStyle = n === '가시광' ? 'transparent' : ['#3b2a5e', '#2f3a6e', '#45307a', '#000', '#5a2a2a', '#4a3a1e', '#2e4a2e'][i];
      ctx.fillRect(X(a), sy, X(b) - X(a), sh);
      if (n === '가시광') { for (let q = X(a); q < X(b); q++) { const ll = 380 + 400 * (q - X(a)) / (X(b) - X(a)); ctx.fillStyle = `rgb(${wlRGB(ll).map((v) => Math.round(255 * v))})`; ctx.fillRect(q, sy, 1.5, sh); } }
      if (W > 520 || n === '가시광' || n === 'X선' || n === '전파') label(ctx, n, (X(a) + X(b)) / 2, sy + sh + 4, '#c9cfdb');
    });
    const mx = X(lg.v); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(mx, sy - 2); ctx.lineTo(mx - 7, sy - 12); ctx.lineTo(mx + 7, sy - 12); ctx.fill();
    const c = 1 / Math.sqrt(4 * Math.PI * 1e-7 * 8.854e-12), f = c / l, E = 6.626e-34 * f / 1.602e-19;
    const band = BANDS.find(([a, b]) => lg.v >= a && lg.v < b) || BANDS[BANDS.length - 1];
    reads(B, [['영역', band[2]], ['진동수 f = c/λ =', f.toExponential(2) + ' Hz'], ['광자 에너지 hf =', (E >= 0.01 ? fmt(E, 2) : E.toExponential(2)) + ' eV'], ['c = 1/√(μ₀ε₀) =', c.toExponential(4) + ' m/s']]);
  }
  draw();
  return { poe: ['예측: 파장이 1000배 짧아지면 진동수와 광자 에너지는 어떻게 될까? 전파의 속력은 가시광보다 빠를까?', '조작: 버튼으로 X선·가시광·마이크로파·라디오를 오가며 f와 광자 에너지를 비교하자.', '설명: 모든 영역의 전자기파가 같은 속력 1/√(μ₀ε₀)로 진행하는 이유를 Maxwell 방정식에서 나온 파동방정식으로 설명하자. E와 B의 방향과 진행 방향은 어떤 관계인가?'] };
}

/* ---------- 1장: 피조의 톱니바퀴 ---------- */
function fizeau(el) {
  const B = bench(el, { key: 'fizeau', title: '피조의 톱니바퀴 광속 측정', tag: '1.3' });
  let ang = 0;
  const cv = canvas(B, (w) => w < 560 ? 1.0 : 0.42, draw);
  const L = slider(B, 'L', '거울까지 거리 L', 1000, 12000, 1, 8633, (v) => v + ' m', draw);
  const N = slider(B, 'N', '톱니 수 N', 100, 1000, 10, 720, (v) => v, draw);
  const f = slider(B, 'f', '회전수 f', 0, 40, 0.1, 6, (v) => fmt(v, 1) + ' 회/s', draw);
  presets(B, [['원고 조건: 처음 어두워짐', () => { L.v = 8633; N.v = 720; f.v = 12.6; draw(); }], ['다시 밝아짐 (2배)', () => { f.v = 25.2; draw(); }]]);
  const c = 3.13e8; // 피조 시대 측정값과 맞추기 위한 기준(원고 값)
  const lp = loop(B, (dt) => { ang += f.v * dt * 0.05 * TAU; draw(); }); lp.start();
  function pass(ff) { const s = 2 * L.v / c * ff * N.v; const p = s - Math.floor(s); return 1 - 2 * Math.min(p, 1 - p); }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, r = Math.min(st ? W * 0.18 : H * 0.32, 90), wx = 30 + r, wy = st ? r + 24 : H * 0.42;
    // 바퀴(모식: 톱니 36개로 표시)
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang);
    for (let i = 0; i < 36; i++) { ctx.fillStyle = i % 2 ? '#2a2f3c' : '#8f98ab'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * TAU / 36, (i + 1) * TAU / 36); ctx.fill(); }
    ctx.fillStyle = '#14161c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, TAU); ctx.fill(); ctx.restore();
    label(ctx, '톱니바퀴(모식)', wx, wy + r + 6);
    const I = pass(f.v), by = wy - r * 0.85, ex = st ? W - 30 : W * 0.5;
    line(ctx, wx, by - 2, ex, by - 2, '#ffcf6b', 2); line(ctx, ex, by + 4, wx, by + 4, `rgba(255,207,107,${0.15 + 0.85 * I})`, 3);
    ctx.fillStyle = '#c9cfdb'; ctx.fillRect(ex, by - 14, 6, 28); label(ctx, `거울 (L = ${L.v} m)`, ex - 4, by + 18, '#9aa3b4', 'right');
    dot(ctx, wx - r - 10, by + 4, `rgba(255,240,180,${I})`, 8); label(ctx, '관측자', wx - r - 10, by + 16);
    // 밝기-회전수 그래프
    const gx = st ? 44 : W * 0.56, gy = st ? wy + r + 34 : 18, gw = (st ? W - 60 : W * 0.42), gh = st ? H - gy - 32 : H - 54;
    const o = { x0: 0, x1: 40, y0: 0, y1: 1.05, xl: 'f (회/s)', yl: '되돌아온 빛', xt: [0, 10, 20, 30, 40].map((v) => [v, String(v)]), yt: [[0, '0'], [1, '1']] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, pass, '#ffcf6b', 2, 600);
    line(ctx, gx + gw * f.v / 40, gy, gx + gw * f.v / 40, gy + gh, '#ff5a4f', 2);
    const f1 = c / (4 * N.v * L.v);
    reads(B, [['되돌아온 빛의 세기', fmt(I * 100, 0) + ' %'], ['처음 어두워지는 f₁ = c/(4NL) =', fmt(f1, 2) + ' 회/s'], ['이 f로 계산한 c = 4NLf =', (4 * N.v * L.v * f.v).toExponential(3) + ' m/s']]);
  }
  draw();
  return { poe: ['예측: 바퀴를 점점 빨리 돌리면 관측자에게 보이는 빛은 어떻게 변할까? 거리 L을 두 배로 하면 처음 어두워지는 회전수는?', '조작: "원고 조건"을 눌러 빛이 사라지는지 확인하고 회전수를 2배, 3배로 올려 보자.', '설명: 처음 어두워질 때 "왕복 시간 = 바퀴가 반 칸 도는 시간"이 되는 이유와 c = 4NLf 를 유도하자.'],
    note: '그래프는 원고 측정값 c = 3.13 × 10⁸ m/s 를 기준으로 그렸다. 톱니와 틈의 폭은 같다고 보았다.' };
}

/* ---------- 2장: 줄의 펄스(중첩·반사·투과) ---------- */
function pulse(el) {
  const B = bench(el, { key: 'pulse', title: '줄에서의 펄스: 중첩과 반사·투과', tag: '2.1' });
  let t = 0;
  const cv = canvas(B, (w) => w < 560 ? 0.8 : 0.4, draw);
  const mode = select(B, '상황', [['col', '두 펄스의 충돌'], ['fix', '고정단 반사'], ['free', '자유단 반사'], ['ld', '가는 줄 → 굵은 줄'], ['dl', '굵은 줄 → 가는 줄']], 'col', reset);
  const A2 = slider(B, 'a2', '두 번째 펄스 진폭(충돌)', -1, 1, 0.05, -0.6, (v) => fmt(v), draw);
  const ratio = slider(B, 'r', '속력비 v₂/v₁(경계)', 0.2, 3, 0.05, 0.5, (v) => fmt(v), draw);
  const ghost = check(B, '경계 너머 가상 파동 보기', true, draw);
  const play = check(B, '재생', true, () => play.v ? lp.start() : lp.stop());
  const btn = $('<button type="button" class="btn">처음부터</button>'); btn.onclick = reset; B.ctl.appendChild(btn);
  const lp = loop(B, (dt) => { t += dt; if (t > 9) t = 0; draw(); }); lp.start();
  function reset() { t = 0; if (mode.v === 'ld') ratio.v = 0.5; if (mode.v === 'dl') ratio.v = 2; draw(); }
  const shape = (z) => z > 0 ? Math.exp(-z * z / 0.12) : Math.exp(-z * z / 0.9); // 앞(+)이 가파른 비대칭 펄스
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const X = 10, xb = 6, v1 = 1.2, gx = 20, gy = 20, gw = W - 40, gh = H - 50, sx = (x) => gx + gw * x / X, sy = (u) => gy + gh / 2 - u * gh * 0.36;
    let fn, parts = [];
    if (mode.v === 'col') {
      const p1 = (x) => shape(x - 2 - v1 * t), p2 = (x) => A2.v * shape(-(x - 8 + v1 * t));
      parts = [[p1, '#7fb2ff'], [p2, '#7ee3b0']]; fn = (x) => p1(x) + p2(x);
    } else {
      const v2 = mode.v === 'fix' ? 1e-9 : mode.v === 'free' ? 1e9 : v1 * ratio.v;
      const r = mode.v === 'fix' ? -1 : mode.v === 'free' ? 1 : (v2 - v1) / (v2 + v1), tr = mode.v === 'fix' || mode.v === 'free' ? 0 : 2 * v2 / (v1 + v2);
      const inc = (x) => shape(x - 1.5 - v1 * t), ref = (x) => r * shape((2 * xb - x) - 1.5 - v1 * t);
      fn = (x) => x <= xb ? inc(x) + ref(x) : tr * shape(xb + (x - xb) * v1 / v2 - 1.5 - v1 * t);
      if (ghost.v) parts = [[(x) => x <= xb ? inc(x) : NaN, '#7fb2ff'], [(x) => ref(x), '#7ee3b0']];
      // 매질 표시
      ctx.fillStyle = mode.v === 'fix' ? '#5b6475' : 'transparent'; ctx.fillRect(sx(xb), gy, 8, gh);
      if (mode.v === 'free') { line(ctx, sx(xb) + 3, gy, sx(xb) + 3, gy + gh, '#9aa3b4', 2, [3, 4]); label(ctx, '자유단(고리)', sx(xb) + 8, gy + 2, '#9aa3b4', 'left'); }
      if (mode.v === 'fix') label(ctx, '고정단', sx(xb) + 12, gy + 2, '#9aa3b4', 'left');
      if (mode.v === 'ld' || mode.v === 'dl') { line(ctx, sx(xb), gy, sx(xb), gy + gh, '#9aa3b4', 1, [3, 4]); label(ctx, `v₂/v₁ = ${fmt(ratio.v)}`, sx(xb) + 6, gy + 2, '#9aa3b4', 'left'); }
      reads(B, [['반사 계수 r = (v₂ − v₁)/(v₂ + v₁) =', fmt(r)], ['투과 계수 τ = 2v₂/(v₁ + v₂) =', fmt(tr)], ['반사파', r < 0 ? '뒤집힘(위상 π)' : r > 0 ? '같은 위상' : '없음']]);
    }
    line(ctx, gx, sy(0), gx + gw, sy(0), '#2a2f3a', 1);
    ctx.save(); ctx.setLineDash([5, 5]); for (const [p, c] of parts) curve(ctx, gx, gy, gw, gh, { x0: 0, x1: X, y0: -1.39, y1: 1.39 }, p, c, 1.3, 800); ctx.restore();
    // 줄(두께로 매질 표현)
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    for (let i = 0; i < 800; i++) { const x0 = X * i / 800, x1 = X * (i + 1) / 800; const thick = mode.v === 'ld' && x0 > xb ? 5 : mode.v === 'dl' && x0 <= xb ? 5 : 2.4; if (mode.v === 'fix' && x0 > xb) break; ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = thick; ctx.beginPath(); ctx.moveTo(sx(x0), sy(fn(x0))); ctx.lineTo(sx(x1), sy(fn(x1))); ctx.stroke(); }
    ctx.restore();
    if (mode.v === 'col') reads(B, [['노랑', '실제 줄 = 두 펄스 변위의 합'], ['점선', '각 펄스(충돌 후에도 모양 유지)']]);
  }
  reset();
  return { poe: ['예측: 고정단에서 반사된 펄스는 뒤집힐까? 가는 줄에서 굵은 줄로 갈 때와 그 반대일 때 반사파의 방향은?', '조작: 다섯 가지 상황을 차례로 보고, "경계 너머 가상 파동"을 켜서 반사파가 가상 파동과 일치하는지 확인하자.', '설명: 반사파가 뒤집히는 조건을 속력비(굵기)로 정리하고, 이것이 6장 얇은 막에서 반사 위상 변화 π와 어떻게 연결되는지 말해 보자.'] };
}

/* ---------- 2장: 단일 틈 회절(호이겐스 원리) ---------- */
function slit(el) {
  const B = bench(el, { key: 'slit', title: '물결파의 회절 — 호이겐스 원리', tag: '2.2.4' });
  const GW = 200, GH = 140, BY = 40; let t = 0, amp, phs, key = '';
  const cv = canvas(B, (w) => w < 560 ? 0.8 : 0.56, draw);
  const lam = slider(B, 'lam', '파장 λ', 4, 16, 0.5, 8, (v) => fmt(v, 1) + ' 칸', prep);
  const w = slider(B, 'w', '틈의 폭 a', 2, 80, 1, 24, (v) => v + ' 칸', prep);
  const view = select(B, '화면', [['i', '순간 물결'], ['a', '진폭(세기) 분포']], 'i', draw);
  const off = document.createElement('canvas'); off.width = GW; off.height = GH; const octx = off.getContext('2d'), img = octx.createImageData(GW, GH);
  const lp = loop(B, (dt) => { t += dt; draw(); }); lp.start();
  function prep() {
    const k = TAU / lam.v, n = Math.max(6, Math.ceil(w.v / lam.v * 6)), xs = [];
    for (let i = 0; i < n; i++) xs.push(GW / 2 - w.v / 2 + w.v * (i + 0.5) / n);
    amp = new Float32Array(GW * GH); phs = new Float32Array(GW * GH);
    for (let j = 0; j < GH - BY; j++) for (let i = 0; i < GW; i++) {
      let re = 0, im = 0; for (const x of xs) { const r = Math.hypot(i - x, j + 0.5) + 0.5; re += Math.cos(k * r) / Math.sqrt(r); im += Math.sin(k * r) / Math.sqrt(r); }
      const q = j * GW + i; amp[q] = Math.hypot(re, im) / n * 3.2; phs[q] = Math.atan2(im, re);
    }
    draw();
  }
  function draw() {
    if (!amp) return;
    const { ctx, W, H } = cv; const om = 4, k = TAU / lam.v;
    for (let J = 0; J < GH; J++) for (let i = 0; i < GW; i++) {
      const p = 4 * (J * GW + i); let v;
      const barrier = J >= GH - BY - 2 && J < GH - BY && Math.abs(i - GW / 2) > w.v / 2;
      if (barrier) { img.data[p] = 200; img.data[p + 1] = 205; img.data[p + 2] = 215; img.data[p + 3] = 255; continue; }
      if (J >= GH - BY) { const y = J - (GH - BY); v = view.v === 'a' ? 0.55 : Math.cos(k * y + om * t) * 0.55; }
      else { const q = (GH - BY - 1 - J) * GW + i; v = view.v === 'a' ? Math.min(1, amp[q]) : Math.min(1, amp[q]) * Math.cos(phs[q] - om * t); }
      if (view.v === 'a') { img.data[p] = 255 * v; img.data[p + 1] = 200 * v; img.data[p + 2] = 90 * v; }
      else { const s = 0.5 + 0.5 * v; img.data[p] = 30 + 70 * s; img.data[p + 1] = 80 + 150 * s; img.data[p + 2] = 130 + 125 * s; }
      img.data[p + 3] = 255;
    }
    octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
    const ratio = w.v / lam.v;
    reads(B, [['a / λ =', fmt(ratio, 2)], ['첫 어두운 방향 sinθ = λ/a =', ratio > 1 ? fmt(1 / ratio, 2) + ' (θ ≈ ' + fmt(Math.asin(1 / ratio) * 180 / Math.PI, 0) + '°)' : '1 이상 → 사방으로 퍼짐'], ['회절', ratio < 1.5 ? '매우 잘 일어남' : ratio < 5 ? '뚜렷함' : '약함(거의 직진)']]);
  }
  prep();
  return { poe: ['예측: 틈을 좁히면 틈을 지난 물결은 더 넓게 퍼질까, 덜 퍼질까? 파장을 늘리면?', '조작: 틈의 폭을 λ 정도로 줄였다가 10λ 이상으로 넓혀 보자. "진폭 분포"로 바꾸어 퍼지는 각도를 보자.', '설명: 원고 질문 1·2에 답하고, 틈의 각 점을 2차 파원으로 보는 호이겐스 원리로 회절을 설명하자.'],
    note: '틈 안에 같은 위상의 점파원들을 촘촘히 놓고 원형파(진폭 ∝ 1/√r)를 합하는 호이겐스 모형이다. 정량적 회절 무늬는 7장.' };
}

/* ---------- 2장: 페르마의 원리와 스넬 법칙 ---------- */
function snell(el) {
  const B = bench(el, { key: 'snell', title: '페르마의 원리 — 최소 시간 경로', tag: '2.3' });
  const cv = canvas(B, (w) => w < 560 ? 1.15 : 0.5, draw);
  const mode = select(B, '경로', [['r', '굴절 (s → 아래 매질의 b)'], ['f', '반사 (s → 같은 매질의 a)']], 'r', draw);
  const n1 = slider(B, 'n1', '위 매질 n₁', 1, 2, 0.01, 1.0, (v) => fmt(v), draw);
  const n2 = slider(B, 'n2', '아래 매질 n₂', 1, 2, 0.01, 1.5, (v) => fmt(v), draw);
  const x = slider(B, 'x', '경계 위의 점 O 위치 x', 0, 10, 0.01, 3, (v) => fmt(v) + ' m', draw);
  const btn = $('<button type="button" class="btn pri">최소 시간 경로 찾기</button>'); btn.onclick = () => { x.v = +xmin().toFixed(2); draw(); }; B.ctl.appendChild(btn);
  const h1 = 4, h3 = 4, Lx = 10, c = 3e8;
  function T(xx) { const a = Math.hypot(h1, xx) * n1.v / c, b = mode.v === 'r' ? Math.hypot(h3, Lx - xx) * n2.v / c : Math.hypot(h3, Lx - xx) * n1.v / c; return (a + b) * 1e9; }
  function xmin() { let lo = 0, hi = Lx; for (let i = 0; i < 80; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (T(m1) < T(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const st = W < 560, pw = st ? W - 20 : W * 0.56, ph = st ? H * 0.58 : H - 20, ox = 10, oy = 10;
    const sc = Math.min(pw / 12, ph / 10), X0 = ox + (pw - 12 * sc) / 2 + sc, Y0 = oy + ph / 2, P = (xx, yy) => [X0 + xx * sc, Y0 - yy * sc];
    ctx.fillStyle = `rgba(90,140,220,${0.08 + 0.25 * (n2.v - 1)})`; ctx.fillRect(ox, Y0, pw, ph / 2); ctx.fillStyle = `rgba(90,140,220,${0.08 + 0.25 * (n1.v - 1)})`; ctx.fillRect(ox, oy, pw, ph / 2);
    line(ctx, ox, Y0, ox + pw, Y0, '#9aa3b4', 1.2); label(ctx, 'n₁ = ' + fmt(n1.v), ox + 6, oy + 4, '#c9cfdb', 'left'); label(ctx, 'n₂ = ' + fmt(n2.v), ox + 6, Y0 + 6, '#c9cfdb', 'left');
    const s = P(0, h1), O = P(x.v, 0), b = mode.v === 'r' ? P(Lx, -h3) : P(Lx, h3);
    const xm = xmin(), Om = P(xm, 0);
    line(ctx, s[0], s[1], Om[0], Om[1], '#7ee3b0', 2, [6, 5]); line(ctx, Om[0], Om[1], b[0], b[1], '#7ee3b0', 2, [6, 5]);
    line(ctx, s[0], s[1], O[0], O[1], '#ffcf6b', 2.6); line(ctx, O[0], O[1], b[0], b[1], '#ffcf6b', 2.6);
    line(ctx, O[0], O[1] - 3 * sc, O[0], O[1] + 3 * sc, '#5b6475', 1, [3, 3]);
    dot(ctx, s[0], s[1], '#fff', 5); label(ctx, 's', s[0] - 10, s[1] - 16); dot(ctx, b[0], b[1], '#fff', 5); label(ctx, mode.v === 'r' ? 'b' : 'a', b[0] + 10, b[1] - 16); dot(ctx, O[0], O[1], '#ff5a4f', 5); label(ctx, 'O', O[0], O[1] + 6, '#ff8a80');
    // t(x) 그래프
    const gx = st ? 46 : ox + pw + 46, gy = st ? oy + ph + 22 : 18, gw = st ? W - 60 : W - gx - 14, gh = st ? H - gy - 34 : H - 54;
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const v = T(Lx * i / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const o = { x0: 0, x1: Lx, y0: lo - (hi - lo) * 0.08, y1: hi + (hi - lo) * 0.08, xl: 'x (m)', yl: '걸린 시간 t (ns)', xt: [0, 5, 10].map((v) => [v, String(v)]), yt: [[lo, fmt(lo, 1)], [hi, fmt(hi, 1)]] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, T, '#ffcf6b', 2);
    const px = (xx) => [gx + gw * xx / Lx, gy + gh - gh * (T(xx) - o.y0) / (o.y1 - o.y0)];
    let [a1, b1] = px(xm); dot(ctx, a1, b1, '#7ee3b0', 5); [a1, b1] = px(x.v); dot(ctx, a1, b1, '#ff5a4f', 5);
    const th1 = Math.atan2(x.v, h1), th2 = Math.atan2(Lx - x.v, h3);
    const crit = n1.v > n2.v ? fmt(Math.asin(n2.v / n1.v) * 180 / Math.PI, 1) + '°' : '없음(n₁ < n₂)';
    reads(B, [['θ₁ =', fmt(th1 * 180 / Math.PI, 1) + '°'], ['θ₂ =', fmt(th2 * 180 / Math.PI, 1) + '°'], mode.v === 'r' ? ['n₁sinθ₁ − n₂sinθ₂ =', fmt(n1.v * Math.sin(th1) - n2.v * Math.sin(th2), 3)] : ['θ₁ − θ₂ =', fmt((th1 - th2) * 180 / Math.PI, 1) + '°'], ['t(O) − t<sub>min</sub> =', fmt((T(x.v) - T(xm)) * 1000, 1) + ' ps'], ['임계각', crit]]);
  }
  draw();
  return { poe: ['예측: 빛이 s에서 b까지 가장 짧은 "거리"(직선)로 가지 않는 이유는? 최소 시간 경로에서 θ₁과 θ₂는 어떤 관계일까?', '조작: O를 움직여 t(x) 그래프의 최저점을 찾고, 그때 n₁sinθ₁ − n₂sinθ₂ 가 0이 되는지 확인하자. 반사 모드에서는 θ₁ = θ₂ 인지 보자.', '설명: dt/dx = 0 조건에서 스넬 법칙과 반사 법칙이 나오는 과정을 식 (2-21)~(2-24)로 설명하자.'] };
}

/* ---------- 3장 공통: 광선 그리기 ---------- */
function opticalView(cv, xr, yr) {
  const { W, H } = cv; const sx = (W - 20) / (xr[1] - xr[0]), sy = (H - 20) / (yr[1] - yr[0]), s = Math.min(sx, sy * 1.0);
  const X = (x) => 10 + (x - xr[0]) * sx, Y = (y) => H / 2 - y * Math.min(sy, sx * 1.6);
  return { X, Y };
}
function clipLine(ctx, p, q, col, w, dash, W, H) { // 반직선 그리기(화면 끝까지)
  line(ctx, p[0], p[1], q[0], q[1], col, w, dash);
}
function extend(p, q, len = 4000) { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; return [q[0] + dx / d * len, q[1] + dy / d * len]; }

/* ---------- 3장: 구면거울 ---------- */
function mirror(el) {
  const B = bench(el, { key: 'mirror', title: '구면거울에 의한 상의 작도', tag: '3.1' });
  const cv = canvas(B, (w) => w < 560 ? 0.9 : 0.46, draw);
  const kind = select(B, '거울', [['cc', '오목거울'], ['cx', '볼록거울']], 'cc', draw);
  const f = slider(B, 'f', '초점거리 |f| (r = 2f)', 8, 30, 0.5, 15, (v) => fmt(v, 1) + ' cm', draw);
  const a = slider(B, 'a', '물체 거리 a', 2, 100, 0.5, 45, (v) => fmt(v, 1) + ' cm', draw);
  presets(B, [['C 바깥', () => { kind.v = 'cc'; a.v = 3 * f.v; draw(); }], ['C와 F 사이', () => { kind.v = 'cc'; a.v = 1.5 * f.v; draw(); }], ['F 안쪽', () => { kind.v = 'cc'; a.v = 0.6 * f.v; draw(); }], ['볼록거울', () => { kind.v = 'cx'; a.v = 30; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const F = kind.v === 'cc' ? f.v : -f.v, h = 6;
    const b = Math.abs(a.v - F) < 1e-6 ? Infinity : 1 / (1 / F - 1 / a.v), m = -b / a.v;
    const v = opticalView(cv, [-110, 45], [-24, 24]), X = (x) => v.X(x), Y = (y) => v.Y(y);
    // 축, 거울(x = 0), 물체는 x = −a (왼쪽), 실상도 왼쪽(−b)
    line(ctx, 0, Y(0), W, Y(0), '#3a4050', 1);
    ctx.save(); ctx.strokeStyle = '#c9cfdb'; ctx.lineWidth = 3; ctx.beginPath(); const R = 2 * f.v;
    for (let y = -20; y <= 20; y += 0.5) { const sag = (kind.v === 'cc' ? -1 : 1) * y * y / (2 * R) * 0.9; const px = X(sag), py = Y(y); y === -20 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
    ctx.stroke(); ctx.restore();
    for (const [x, n] of [[-F, 'F'], [-2 * F, 'C']]) if (x > -110 && x < 45) { dot(ctx, X(x), Y(0), '#9aa3b4', 3); label(ctx, n, X(x), Y(0) + 6, '#9aa3b4'); }
    arrowUp(ctx, X(-a.v), Y(0), Y(h), '#ffcf6b');
    const tip = [X(-a.v), Y(h)], col = ['#ff5a4f', '#7ee3b0', '#7fb2ff'];
    const virt = !isFinite(b) ? false : b < 0;
    // 광선 1: 축에 평행 → 반사 후 F를 지남(볼록: F에서 나오는 듯)
    const M1 = [X(0), Y(h)]; line(ctx, tip[0], tip[1], M1[0], M1[1], col[0], 1.6);
    const Fp = [X(-F), Y(0)]; const d1 = kind.v === 'cc' ? [Fp[0] - M1[0], Fp[1] - M1[1]] : [M1[0] - Fp[0], M1[1] - Fp[1]];
    line(ctx, M1[0], M1[1], M1[0] + d1[0] * 40 * Math.sign(-d1[0] || 1) * Math.sign(-d1[0] || 1), M1[1] + d1[1] * 40, col[0], 1.6);
    if (kind.v === 'cx' || virt) line(ctx, M1[0], M1[1], kind.v === 'cx' ? Fp[0] : M1[0] - d1[0] * 40, kind.v === 'cx' ? Fp[1] : M1[1] - d1[1] * 40, col[0], 1, [5, 5]);
    // 광선 2: 꼭짓점으로 → 축 대칭으로 반사
    const M2 = [X(0), Y(0)]; line(ctx, tip[0], tip[1], M2[0], M2[1], col[1], 1.6); const d2 = [tip[0] - M2[0], -(tip[1] - M2[1])]; line(ctx, M2[0], M2[1], M2[0] + d2[0] * 40, M2[1] + d2[1] * 40, col[1], 1.6);
    if (virt || kind.v === 'cx') line(ctx, M2[0], M2[1], M2[0] - d2[0] * 40, M2[1] - d2[1] * 40, col[1], 1, [5, 5]);
    // 광선 3: 곡률중심 방향 → 되돌아옴
    const C = [X(-2 * F), Y(0)], d3a = [C[0] - tip[0], C[1] - tip[1]], d3 = d3a[0] > 0 ? d3a : [-d3a[0], -d3a[1]];
    const tt = (M2[0] - tip[0]) / d3[0]; const M3 = [M2[0], tip[1] + d3[1] * tt];
    if (isFinite(tt) && tt > 0) { line(ctx, tip[0], tip[1], M3[0], M3[1], col[2], 1.6); line(ctx, M3[0], M3[1], M3[0] - d3[0] * 40, M3[1] - d3[1] * 40, col[2], 1.6); if (virt || kind.v === 'cx') line(ctx, M3[0], M3[1], M3[0] + d3[0] * 40, M3[1] + d3[1] * 40, col[2], 1, [5, 5]); }
    if (isFinite(b) && Math.abs(m) < 8) arrowUp(ctx, X(-b), Y(0), Y(m * h), virt ? '#d6a8ff' : '#ff8a80', 3, virt ? [5, 4] : null);
    reads(B, [['상거리 b =', isFinite(b) ? fmt(b, 1) + ' cm' + (b < 0 ? ' (거울 뒤)' : ' (거울 앞)') : '∞ (상이 생기지 않음)'], ['배율 m = −b/a =', isFinite(b) ? fmt(m, 2) : '—'], ['상', !isFinite(b) ? '—' : (virt ? '허상' : '실상') + ', ' + (m > 0 ? '바로 선' : '거꾸로 선') + ', ' + (Math.abs(m) > 1 ? '확대' : Math.abs(m) < 1 ? '축소' : '같은 크기')]]);
  }
  draw();
  return { poe: ['예측: 오목거울에서 물체가 멀어지면 상은 어떻게 될까? 실상과 허상이 바뀌는 경계는 어디일까?', '조작: 버튼으로 C 바깥 → C와 F 사이 → F 안쪽 → 볼록거울을 차례로 보고, 상의 위치·크기·종류를 표로 기록하자.', '설명: 원고 질문 1~3과 확인 예제(확대된 상을 얻는 위치), 자동차 오른쪽 거울이 볼록거울인 이유를 설명하자.'],
    note: '근축 근사(1/a + 1/b = 1/f)로 계산하고, 거울은 꼭짓점 평면에서 반사하는 것으로 그렸다.' };
}

/* ---------- 3장: 얇은 렌즈 ---------- */
function traceLens(pts, lenses, x0, y0, slope, xEnd) { // 근축 광선추적: 반환 [x,y] 목록
  let x = x0, y = y0, s = slope; const out = [[x, y]];
  for (const L of lenses) { if (L.x <= x) continue; y += s * (L.x - x); x = L.x; out.push([x, y]); s = s - y / L.f; }
  y += s * (xEnd - x); x = xEnd; out.push([x, y]); return { pts: out, s };
}
function lens(el) {
  const B = bench(el, { key: 'lens', title: '얇은 렌즈에 의한 상의 작도', tag: '3.2.3' });
  const cv = canvas(B, (w) => w < 560 ? 0.9 : 0.46, draw);
  const kind = select(B, '렌즈', [['v', '볼록렌즈'], ['c', '오목렌즈']], 'v', draw);
  const f = slider(B, 'f', '초점거리 |f|', 5, 40, 0.5, 15, (v) => fmt(v, 1) + ' cm', draw);
  const a = slider(B, 'a', '물체 거리 a', 2, 100, 0.5, 40, (v) => fmt(v, 1) + ' cm', draw);
  presets(B, [['2f 바깥', () => { kind.v = 'v'; a.v = 3 * f.v; draw(); }], ['f와 2f 사이', () => { kind.v = 'v'; a.v = 1.5 * f.v; draw(); }], ['f 안쪽(돋보기)', () => { kind.v = 'v'; a.v = 0.6 * f.v; draw(); }], ['오목렌즈', () => { kind.v = 'c'; a.v = 30; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const F = kind.v === 'v' ? f.v : -f.v, h = 6, b = Math.abs(a.v - F) < 1e-6 ? Infinity : 1 / (1 / F - 1 / a.v), m = -b / a.v;
    const v = opticalView(cv, [-105, 105], [-26, 26]), X = v.X, Y = v.Y;
    line(ctx, 0, Y(0), W, Y(0), '#3a4050', 1);
    // 렌즈
    ctx.save(); ctx.strokeStyle = '#a9c8ff'; ctx.lineWidth = 3; line(ctx, X(0), Y(20), X(0), Y(-20), '#a9c8ff', 3);
    const tipA = kind.v === 'v' ? 1 : -1; for (const yy of [20, -20]) { const s = Math.sign(yy); ctx.beginPath(); ctx.moveTo(X(0) - 7, Y(yy) + 8 * s * tipA); ctx.lineTo(X(0), Y(yy)); ctx.lineTo(X(0) + 7, Y(yy) + 8 * s * tipA); ctx.stroke(); } ctx.restore();
    for (const [x, n] of [[-F, 'F'], [F, "F′"], [-2 * F, '2F'], [2 * F, "2F′"]]) { dot(ctx, X(x), Y(0), '#9aa3b4', 3); label(ctx, n, X(x), Y(0) + 6, '#9aa3b4'); }
    arrowUp(ctx, X(-a.v), Y(0), Y(h), '#ffcf6b');
    const cols = ['#ff5a4f', '#7ee3b0', '#7fb2ff'], L = [{ x: 0, f: F }];
    const rays = [0, h / a.v === 0 ? 0 : -h / a.v, (0 - h) / (-F - -a.v)];
    rays[1] = (0 - h) / (0 + a.v); // 중심 통과
    rays[2] = (0 - h) / (-F + a.v); // F 방향
    rays.forEach((s, i) => {
      if (!isFinite(s)) return;
      if (i === 2 && Math.abs(-F + a.v) < 0.5) return;
      const tr = traceLens([], L, -a.v, h, s, 105);
      const P = tr.pts.map(([x, y]) => [X(x), Y(y)]);
      line(ctx, P[0][0], P[0][1], P[1][0], P[1][1], cols[i], 1.6); line(ctx, P[1][0], P[1][1], P[2][0], P[2][1], cols[i], 1.6);
      if (b < 0 || kind.v === 'c') { const back = -105; const yb = tr.pts[1][1] + tr.s * (back - 0); line(ctx, P[1][0], P[1][1], X(back), Y(yb), cols[i], 1, [5, 5]); }
    });
    const virt = isFinite(b) && b < 0;
    if (isFinite(b) && Math.abs(m) < 8) arrowUp(ctx, X(b), Y(0), Y(m * h), virt ? '#d6a8ff' : '#ff8a80', 3, virt ? [5, 4] : null);
    reads(B, [['상거리 b =', isFinite(b) ? fmt(b, 1) + ' cm' + (b < 0 ? ' (물체 쪽)' : ' (렌즈 뒤)') : '∞'], ['배율 m = −b/a =', isFinite(b) ? fmt(m, 2) : '—'], ['상', !isFinite(b) ? '상이 무한대(평행광)' : (virt ? '허상' : '실상') + ', ' + (m > 0 ? '바로 선' : '거꾸로 선') + ', ' + (Math.abs(m) > 1 ? '확대' : '축소')], ['뉴턴 식 xx′ =', isFinite(b) ? fmt((a.v - F) * (b - F), 1) + ' = f² = ' + fmt(F * F, 1) : '—']]);
  }
  draw();
  return { poe: ['예측: 볼록렌즈에서 물체를 2f 바깥에서 f 안쪽까지 가까이 가져오면 상은 어떻게 변할까? 오목렌즈는?', '조작: 네 버튼을 차례로 눌러 상의 위치·크기·실허를 기록하고, 뉴턴 식 xx′ = f² 이 항상 성립하는지 확인하자.', '설명: 원고 가상실험 질문 1~3에 답하고, 오목렌즈가 언제나 물체 쪽에 축소 정립 허상을 만드는 이유를 작도로 설명하자.'],
    note: '빨강: 축에 평행한 광선, 초록: 렌즈 중심을 지나는 광선, 파랑: 초점 F를 향하는 광선. 점선은 허상을 찾기 위한 연장선.' };
}

/* ---------- 3장: 두 렌즈의 조합 ---------- */
function lens2(el) {
  const B = bench(el, { key: 'lens2', title: '두 얇은 렌즈의 조합 — 순차 광선추적', tag: '3.2.4' });
  const cv = canvas(B, (w) => w < 560 ? 0.9 : 0.46, draw);
  const f1 = slider(B, 'f1', '렌즈 1 초점거리 f₁', -60, 60, 1, 30, (v) => v + ' cm', draw);
  const f2 = slider(B, 'f2', '렌즈 2 초점거리 f₂', -60, 60, 1, 50, (v) => v + ' cm', draw);
  const d = slider(B, 'd', '렌즈 간격 d', 2, 60, 1, 20, (v) => v + ' cm', draw);
  const a = slider(B, 'a', '물체 거리 a₁', 5, 100, 1, 50, (v) => v + ' cm', draw);
  presets(B, [['원고 확인문제(30, 50, 20 cm, a = 50)', () => { f1.v = 30; f2.v = 50; d.v = 20; a.v = 50; draw(); }], ['오목 + 볼록(그림 3-35)', () => { f1.v = -20; f2.v = 25; d.v = 25; a.v = 35; draw(); }], ['케플러 망원경형', () => { f1.v = 40; f2.v = 10; d.v = 50; a.v = 100; draw(); }]]);
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const F1 = f1.v || 1e-6, F2 = f2.v || 1e-6, h = 5;
    const b1 = 1 / (1 / F1 - 1 / a.v), a2 = d.v - b1, b2 = 1 / (1 / F2 - 1 / a2), m1 = -b1 / a.v, m2 = -b2 / a2, m = m1 * m2;
    const Ft = 1 / (1 / F1 + 1 / F2 - d.v / (F1 * F2));
    const v = opticalView(cv, [-105, 125], [-26, 26]), X = v.X, Y = v.Y;
    line(ctx, 0, Y(0), W, Y(0), '#3a4050', 1);
    const Ls = [{ x: 0, f: F1 }, { x: d.v, f: F2 }];
    Ls.forEach((L, i) => { line(ctx, X(L.x), Y(20), X(L.x), Y(-20), L.f > 0 ? '#a9c8ff' : '#d6a8ff', 3); label(ctx, `L${i + 1} (${L.f > 0 ? '볼록' : '오목'})`, X(L.x), Y(20) - 16, '#c9cfdb'); dot(ctx, X(L.x - L.f), Y(0), '#5b6475', 2.5); dot(ctx, X(L.x + L.f), Y(0), '#5b6475', 2.5); });
    arrowUp(ctx, X(-a.v), Y(0), Y(h), '#ffcf6b');
    const cols = ['#ff5a4f', '#7ee3b0', '#7fb2ff'];
    [0, -h / a.v, h / a.v * 0.4].forEach((s, i) => {
      const tr = traceLens([], Ls, -a.v, h, s, 125); const P = tr.pts.map(([x, y]) => [X(x), Y(y)]);
      for (let k = 0; k < P.length - 1; k++) line(ctx, P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], cols[i], 1.5);
      if (b2 < 0 && isFinite(b2)) { const last = tr.pts[tr.pts.length - 2]; line(ctx, P[P.length - 2][0], P[P.length - 2][1], X(-105), Y(last[1] + tr.s * (-105 - last[0])), cols[i], 1, [5, 5]); }
    });
    if (isFinite(b1) && Math.abs(m1) < 10) { ctx.globalAlpha = 0.6; arrowUp(ctx, X(b1), Y(0), Y(m1 * h), '#9aa3b4', 2, [4, 4]); ctx.globalAlpha = 1; label(ctx, '중간 상', X(b1), Y(0) + 6, '#9aa3b4'); }
    const xf = d.v + b2; if (isFinite(b2) && Math.abs(m) < 10) arrowUp(ctx, X(xf), Y(0), Y(m * h), b2 < 0 ? '#d6a8ff' : '#ff8a80', 3, b2 < 0 ? [5, 4] : null);
    reads(B, [['렌즈 1: b₁ =', fmt(b1, 1) + ' cm, m₁ = ' + fmt(m1, 2)], ['렌즈 2 물체 a₂ = d − b₁ =', fmt(a2, 1) + ' cm' + (a2 < 0 ? ' (허물체)' : '')], ['렌즈 2: b₂ =', fmt(b2, 1) + ' cm' + (b2 < 0 ? ' (렌즈 2 앞, 허상)' : ' (렌즈 2 뒤, 실상)')], ['전체 배율 m = m₁m₂ =', fmt(m, 3)], ['합성 초점거리 F =', isFinite(Ft) && Math.abs(Ft) < 1e5 ? fmt(Ft, 1) + ' cm' : '∞ (무초점계)']]);
  }
  draw();
  return { poe: ['예측: 원고 확인문제(30 cm, 50 cm, 간격 20 cm, 물체 50 cm)에서 첫 렌즈의 상은 둘째 렌즈의 앞에 생길까 뒤에 생길까?', '조작: 첫 버튼을 눌러 a₂가 음수(허물체)가 되는 것을 확인하고, 간격 d를 바꾸며 최종 상과 합성 초점거리의 변화를 보자.', '설명: 첫 렌즈가 만든 상을 둘째 렌즈의 물체로 삼는 순차 계산과, 광선이 실제로 두 렌즈에서 꺾이는 모습이 같은 결과를 주는 이유를 설명하자.'] };
}

/* ---------- 3장: 프리즘 ---------- */
function prism(el) {
  const B = bench(el, { key: 'prism', title: '프리즘의 편향과 분산', tag: '3.3' });
  const GL = { bk7: [1.5046, 4200, 'BK7 크라운 유리'], sf: [1.6200, 13500, '플린트 유리'], wat: [1.3240, 3100, '물'] };
  const cv = canvas(B, (w) => w < 560 ? 1.15 : 0.5, draw);
  const al = slider(B, 'al', '꼭지각 α', 20, 80, 1, 60, (v) => v + '°', draw);
  const i1 = slider(B, 'i1', '입사각 i₁', 0, 89, 0.5, 48, (v) => fmt(v, 1) + '°', draw);
  const lam = slider(B, 'lam', '파장 λ', 400, 700, 1, 589, (v) => v + ' nm', draw);
  const gl = select(B, '재료 (코시 식 n = A + B/λ²)', [['bk7', 'BK7 크라운 유리'], ['sf', '플린트 유리'], ['wat', '물']], 'bk7', draw);
  const wl = check(B, '백색광(7가지 파장)', false, draw);
  const btn = $('<button type="button" class="btn pri">최소 편향으로 맞추기</button>'); btn.onclick = () => { i1.v = +(imin(n(lam.v)) * 180 / Math.PI).toFixed(1); draw(); }; B.ctl.appendChild(btn);
  const n = (l) => GL[gl.v][0] + GL[gl.v][1] / (l * l);
  const D = (i, nn, A) => { const s = Math.sin(A) * Math.sqrt(nn * nn - Math.sin(i) ** 2) - Math.sin(i) * Math.cos(A); return Math.abs(s) > 1 ? NaN : i + Math.asin(s) - A; };
  function imin(nn) { const A = al.v * Math.PI / 180; return Math.asin(nn * Math.sin(A / 2)); }
  function draw() {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const A = al.v * Math.PI / 180, st = W < 560, pw = st ? W : W * 0.55, ph = st ? H * 0.58 : H;
    const s = Math.min(pw, ph) * 0.42, cx = pw / 2, apex = [cx, ph * 0.12], L = [cx - s * Math.sin(A / 2) / Math.cos(A / 2) * 1.0, apex[1] + s], R = [cx + s * Math.tan(A / 2), apex[1] + s];
    ctx.fillStyle = 'rgba(169,200,255,.16)'; ctx.strokeStyle = '#a9c8ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...apex); ctx.lineTo(...L); ctx.lineTo(...R); ctx.closePath(); ctx.fill(); ctx.stroke();
    const P = [(apex[0] + L[0]) / 2, (apex[1] + L[1]) / 2];
    const nL = [-(Math.cos(A / 2)), -Math.sin(A / 2)]; // 왼쪽 면 바깥 법선(대략 왼쪽 아래)
    // 바깥 법선: 왼쪽 면 방향벡터 (L - apex) 정규화 후 회전
    const e = [L[0] - apex[0], L[1] - apex[1]], el2 = Math.hypot(...e), u = [e[0] / el2, e[1] / el2], no = [u[1], -u[0]].map((v) => v); // 화면 좌표 기준 바깥쪽
    const out = no[0] < 0 ? no : [-no[0], -no[1]];
    const lams = wl.v ? [410, 450, 490, 530, 570, 610, 660] : [lam.v];
    const inc = i1.v * Math.PI / 180;
    // 입사 방향: 법선(안쪽 = -out)에서 inc 만큼 기울어(아래쪽에서 올라오게)
    const inn = [-out[0], -out[1]], rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const d0 = rot(inn, -inc);
    line(ctx, P[0] - d0[0] * 400, P[1] - d0[1] * 400, P[0], P[1], '#fff', 2.2);
    line(ctx, P[0] + out[0] * 40, P[1] + out[1] * 40, P[0] - out[0] * 30, P[1] - out[1] * 30, '#5b6475', 1, [3, 3]);
    const refr = (d, nrm, n1, n2) => { const c1 = -(d[0] * nrm[0] + d[1] * nrm[1]), r = n1 / n2, k = 1 - r * r * (1 - c1 * c1); if (k < 0) return null; const c2 = Math.sqrt(k); return [r * d[0] + (r * c1 - c2) * nrm[0], r * d[1] + (r * c1 - c2) * nrm[1]]; };
    const e2 = [R[0] - apex[0], R[1] - apex[1]], l2 = Math.hypot(...e2), u2 = [e2[0] / l2, e2[1] / l2]; let out2 = [-u2[1], u2[0]]; if (out2[0] < 0) out2 = [-out2[0], -out2[1]];
    let dev = [];
    for (const l of lams) {
      const nn = n(l), col = `rgb(${wlRGB(l).map((v) => Math.round(255 * Math.max(0.25, v)))})`;
      const d1 = refr(d0, out, 1, nn); if (!d1) continue;
      // 오른쪽 면과 교차
      const den = d1[0] * u2[1] - d1[1] * u2[0]; const tt = ((apex[0] - P[0]) * u2[1] - (apex[1] - P[1]) * u2[0]) / den; const Q = [P[0] + d1[0] * tt, P[1] + d1[1] * tt];
      const along = ((Q[0] - apex[0]) * u2[0] + (Q[1] - apex[1]) * u2[1]); if (tt <= 0 || along < 0 || along > l2) continue;
      line(ctx, P[0], P[1], Q[0], Q[1], col, 1.8);
      const d2 = refr(d1, [-out2[0], -out2[1]], nn, 1);
      if (!d2) { label(ctx, '둘째 면에서 전반사', Q[0] + 8, Q[1], '#ff8a80', 'left'); continue; }
      line(ctx, Q[0], Q[1], Q[0] + d2[0] * 600, Q[1] + d2[1] * 600, col, 1.8);
      dev.push([l, D(inc, nn, A)]);
    }
    // 편향각 그래프
    const nn0 = n(lam.v), gx = st ? 44 : pw + 40, gy = st ? ph + 14 : 18, gw = st ? W - 58 : W - gx - 14, gh = st ? H - gy - 34 : H - 54;
    const o = { x0: 0, x1: 90, y0: 0, y1: 90, xl: 'i₁ (°)', yl: 'δ (°)', xt: [0, 30, 60, 90].map((v) => [v, String(v)]), yt: [[0, '0'], [30, '30'], [60, '60'], [90, '90']] };
    axes(ctx, gx, gy, gw, gh, o); curve(ctx, gx, gy, gw, gh, o, (x) => D(x * Math.PI / 180, nn0, A) * 180 / Math.PI, '#ffcf6b', 2, 600);
    const cur = D(inc, nn0, A) * 180 / Math.PI; if (isFinite(cur)) dot(ctx, gx + gw * i1.v / 90, gy + gh - gh * cur / 90, '#ff5a4f', 5);
    const im = imin(nn0), dm = (2 * im - A) * 180 / Math.PI;
    reads(B, [['n(λ) =', fmt(nn0, 4)], ['편향각 δ =', isFinite(cur) ? fmt(cur, 2) + '°' : '나오지 않음(전반사)'], ['최소 편향 δₘ =', isFinite(dm) ? fmt(dm, 2) + '° (i₁ = ' + fmt(im * 180 / Math.PI, 1) + '°)' : '—'], ['식 (3-18)로 구한 n =', isFinite(dm) ? fmt(Math.sin((dm * Math.PI / 180 + A) / 2) / Math.sin(A / 2), 4) : '—'], ...(wl.v && dev.length > 1 ? [['보라–빨강 편향 차', fmt((dev[0][1] - dev[dev.length - 1][1]) * 180 / Math.PI, 2) + '°']] : [])]);
  }
  draw();
  return { poe: ['예측: 입사각을 0°에서 늘려 가면 편향각은 계속 줄어들까? 백색광에서 가장 많이 꺾이는 색은?', '조작: 입사각을 바꾸며 그래프의 최저점을 찾고 "최소 편향으로 맞추기"로 확인하자. 프리즘 안의 광선이 밑면과 나란한지 보자. 백색광을 켜서 분산을 보자.', '설명: 최소 편향에서 i₁ = i₂ 인 이유(광로의 가역성)와 식 (3-18)로 굴절률을 재는 원리를 설명하자.'],
    note: '굴절률은 코시 식 n = A + B/λ² (λ: nm)으로 근사하였다.' };
}

window.SIMS = Object.assign(window.SIMS || {}, {
  travel: { title: '진행하는 파동 u(x, t)', ch: 1, sec: '1.2', mount: travel },
  emwave: { title: '전자기파와 스펙트럼', ch: 1, sec: '1.3', mount: emwave },
  fizeau: { title: '피조의 톱니바퀴 광속 측정', ch: 1, sec: '1.3', mount: fizeau },
  pulse: { title: '줄에서의 펄스: 중첩과 반사·투과', ch: 2, sec: '2.1', mount: pulse },
  slit: { title: '물결파의 회절 — 호이겐스 원리', ch: 2, sec: '2.2.4', mount: slit },
  snell: { title: '페르마의 원리 — 최소 시간 경로', ch: 2, sec: '2.3', mount: snell },
  mirror: { title: '구면거울에 의한 상의 작도', ch: 3, sec: '3.1', mount: mirror },
  lens: { title: '얇은 렌즈에 의한 상의 작도', ch: 3, sec: '3.2.3', mount: lens },
  lens2: { title: '두 얇은 렌즈의 조합', ch: 3, sec: '3.2.4', mount: lens2 },
  prism: { title: '프리즘의 편향과 분산', ch: 3, sec: '3.3', mount: prism }
});
window.SIMKIT.extra = { line, arrowUp, label, dot, traceLens, opticalView };
})();
