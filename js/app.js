/* 빛과 파동 학습실 — 라우팅, 화면, 기록 */
{
'use strict';
const main = document.getElementById('main'), side = document.getElementById('side');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'optics-lab.v1';
window.TOC.forEach((c) => { c.ready = !!(window.CH && window.CH[c.n]); });

/* ---------- 기록(브라우저 저장) ---------- */
const store = {
  data: { done: {}, quiz: {}, prob: {} },
  load() { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && typeof d === 'object') this.data = Object.assign({ done: {}, quiz: {}, prob: {} }, d); } catch (e) { /* 저장 불가 환경 */ } },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); return true; } catch (e) { return false; } }
};
store.load();
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('복사했습니다'); return true; } catch (e) { toast('자동 복사가 막혀 있어 글을 선택해 두었습니다. Ctrl+C로 복사하세요'); return false; } }
function selectAll(el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }

/* ---------- 수식 ---------- */
function math(el) {
  if (!window.renderMathInElement) return;
  renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }, { left: '$', right: '$', display: false }], throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'] });
}

/* ---------- 목차(사이드) ---------- */
function progress(n) {
  const ch = window.CH[n]; if (!ch) return 0;
  const ids = ch.sections.map((s) => s.id); return ids.filter((i) => store.data.done[i]).length / ids.length;
}
function renderSide(route) {
  const cur = (route.match(/^(?:ch|orig)(\d+)/) || [])[1];
  const wide = matchMedia('(min-width: 901px)').matches, wasOpen = side.querySelector('details')?.open;
  side.innerHTML = `<details ${wide || wasOpen ? 'open' : ''}><summary>목차</summary>` + window.TOC.map((c) => {
    const open = String(c.n) === cur;
    const ch = window.CH[c.n];
    const secs = c.ready && ch ? ch.sections.map((s) => `<a href="#${s.id}" class="${route === s.id ? 'on' : ''}"><span class="num">${s.no}</span><span>${esc(s.title)}</span>${store.data.done[s.id] ? '<span class="d" aria-label="학습 완료">✓</span>' : ''}</a>`).join('') + `<a href="#ch${c.n}-prob" class="${route === 'ch' + c.n + '-prob' ? 'on' : ''}"><span class="num">✎</span><span>문제 풀이</span></a><a href="#orig${c.n}"><span class="num">≡</span><span>원문 보기</span></a>`
      : c.secs.map((s) => `<a class="off" href="#ch${c.n}"><span class="num">${s[0]}</span><span>${esc(s[1])}</span></a>`).join('');
    return `<a href="#ch${c.n}" class="${route === 'ch' + c.n ? 'on' : ''} ${c.ready ? '' : 'off'}"><span class="num">${c.n}장</span><span>${esc(c.title)}</span>${c.ready ? '' : '<span class="d" style="color:var(--mute)">준비 중</span>'}</a><div class="grp ${open ? 'open' : ''}" style="padding-left:12px;${open ? '' : 'display:none'}">${secs}</div>`;
  }).join('') + '</details>';
}

/* ---------- 홈 ---------- */
function viewHome() {
  const ready = window.TOC.filter((c) => c.ready).length;
  main.innerHTML = `<div class="col" style="max-width:1100px">
  <section class="hero"><div class="txt"><div class="kicker" style="color:#ff8a80">광학 · 빛과 파동</div><h1>빛과 파동 학습실</h1>
  <p>빛은 왜 꺾이고, 겹치면 밝아졌다 어두워지며, 좁은 틈을 지나면 퍼질까요? 파동의 기초에서 출발해 렌즈와 수차, 간섭과 회절, 레이저와 응용까지 빛을 파동으로 이해하는 길을 차례로 걷습니다. 핵심 식을 읽고, 실험대에서 조건을 직접 바꿔 보고, 문제로 확인하세요.</p>
  <form class="finder" role="search" id="homeFind"><label class="sr" for="homeQ">개념·식·실험 찾기</label><input type="search" id="homeQ" autocomplete="off" placeholder="개념·식·실험 찾기 (예: 브루스터각)"><button class="btn pri" type="submit">찾기</button><div class="sugg" id="homeSugg" hidden></div></form>
  <div class="row jumprow"><label for="homeJump" class="sr">장으로 바로 가기</label><select id="homeJump"><option value="">장으로 바로 가기…</option>${window.TOC.map((c) => `<option value="ch${c.n}">${c.n}장 ${esc(c.title)}</option>`).join('')}</select><a class="btn ghost" href="#lab" style="text-decoration:none;color:#fff;border-color:#3a4050">실험실 둘러보기</a></div></div>
  <div class="pic"><canvas id="heroCv" aria-label="두 점파원의 간섭무늬 그림" role="img"></canvas></div></section>
  <h2 style="margin-top:40px;font-size:26px">장별 학습</h2><p class="note">${ready}개 장 · 실험대 ${Object.keys(window.SIMS || {}).length}종. 어느 장에서 시작해도 됩니다. 앞 장의 개념이 필요한 곳에는 해당 절로 가는 안내가 있습니다.</p>
  <div class="cards">${window.TOC.map((c) => { const p = progress(c.n); return `<a class="card ${c.ready ? 'ready' : ''}" href="#ch${c.n}"><span class="n">${c.n}장 ${c.ready ? '· 학습 가능' : '· 준비 중'}</span><b>${esc(c.title)}</b><span class="s">${c.secs.map((s) => esc(s[1].replace(/\(.*?\)/g, '').trim())).slice(0, 4).join(' · ')}</span>${c.ready ? `<div class="bar" title="학습 완료 비율"><i style="width:${Math.round(p * 100)}%"></i></div>` : ''}</a>`; }).join('')}</div>
  <h2 style="margin-top:40px;font-size:26px">이렇게 공부하세요</h2>
  <table class="t stack"><thead><tr><th>단계</th><th>할 일</th><th>어디서</th></tr></thead><tbody>
  <tr><td>1. 요약 읽기</td><td>절마다 핵심 식과 조건을 먼저 정리합니다.</td><td>학습하기 → 각 장</td></tr>
  <tr><td>2. 예측하고 조작하기</td><td>실험대 아래 질문에 먼저 답을 예측한 뒤 값을 바꿔 확인합니다.</td><td>각 절의 실험대, 실험실</td></tr>
  <tr><td>3. 개념 확인</td><td>절 끝 문항으로 이해를 점검합니다.</td><td>각 절 끝</td></tr>
  <tr><td>4. 서술형 풀이와 AI 검토</td><td>직접 풀이를 쓰고, AI 검토 요청문을 복사해 나의 AI에게 피드백을 받은 뒤 다시 씁니다.</td><td>각 장의 문제 풀이</td></tr>
  <tr><td>5. 원문 확인</td><td>유도 과정 전체와 원고 그림은 원문에서 봅니다.</td><td>원문 자료</td></tr></tbody></table>
  </div>`;
  heroPic(document.getElementById('heroCv'));
  wireFinder(document.getElementById('homeFind'), document.getElementById('homeQ'), document.getElementById('homeSugg'));
  document.getElementById('homeJump').onchange = (e) => { if (e.target.value) location.hash = e.target.value; };
  window.scrollTo(0, 0);
}

/* ---------- 찾아보기 ---------- */
let IDX = null;
const plainS = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$]*\$/g, ' ').replace(/\\\([\s\S]*?\\\)/g, ' ').replace(/\s+/g, ' ').trim();
const norm = (s) => s.toLowerCase().replace(/\s+/g, '');
function buildIndex() {
  if (IDX) return IDX;
  IDX = [];
  const simUse = {};
  window.TOC.forEach((c) => {
    const ch = window.CH[c.n]; if (!ch) return;
    IDX.push({ kind: '장', n: c.n, title: `${c.n}장 ${ch.title}`, sub: ch.en || '', href: `#ch${c.n}`, text: plainS(ch.intro) + ' ' + (ch.goals || []).map(plainS).join(' ') });
    ch.sections.forEach((s) => {
      IDX.push({ kind: '절', n: c.n, title: `${s.no} ${s.title}`, sub: s.en || '', href: `#${s.id}`, text: plainS(s.html) + ' ' + (s.quiz || []).map((q) => plainS(q.q)).join(' ') });
      (s.sims || []).forEach((k) => { (simUse[k] = simUse[k] || []).push(`${s.no} ${s.title}`); });
    });
    (ch.problems || []).forEach((p) => IDX.push({ kind: '문제', n: c.n, title: `${c.n}장 문제 · ${p.title}`, sub: p.level || '', href: `#ch${c.n}-prob`, text: plainS(p.body) }));
    const O = (window.ORIG || {})[c.n] || []; let cur = null;
    O.forEach((b) => {
      if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') { cur = { kind: '원문', n: c.n, title: `${c.n}장 원문 · ${plainS(b.html)}`, sub: '', href: `#orig${c.n}`, text: '' }; IDX.push(cur); }
      else if (cur && (b.type === 'p' || b.type === 'lab')) cur.text += ' ' + plainS(b.html);
    });
  });
  Object.entries(window.SIMS || {}).forEach(([k, S]) => IDX.push({ kind: '실험대', n: 0, title: S.title || k, sub: (simUse[k] || []).join(' · '), href: `#sim-${k}`, text: (simUse[k] || []).join(' ') }));
  IDX.forEach((e) => { e.nt = norm(e.title + ' ' + e.sub); e.nx = norm(e.text); });
  return IDX;
}
const SYN = [['결맞음', '가간섭', '코히어런스', 'coherence', 'coherent'], ['반전분포', '밀도반전', '분포반전', '밀도역전', '역전분포', 'populationinversion'], ['분해능', '분해력', 'resolvingpower', 'resolution'], ['굴절률', '굴절지수', 'refractiveindex'], ['회절격자', '격자', 'grating'], ['수차', 'aberration'], ['편광', 'polarization'], ['브루스터', 'brewster'], ['에어리', 'airy'], ['레일리', 'rayleigh'], ['프라운호퍼', 'fraunhofer'], ['프레넬', 'fresnel'], ['마이컬슨', '마이켈슨', 'michelson'], ['뉴턴', '뉴톤', 'newton'], ['간섭계', 'interferometer'], ['광선추적', 'raytrace', 'raytracing'], ['근축', 'paraxial'], ['박막', '얇은막', 'thinfilm'], ['스넬', 'snell'], ['호이겐스', '하위헌스', 'huygens']];
const alts = (t) => { const g = SYN.find((a) => a.some((w) => t.includes(w) || w === t)); if (!g) return [t]; const hit = g.find((w) => t.includes(w)) || t; return [...new Set(g.map((w) => t.replace(hit, w)).concat(t))]; };
function search(q) {
  const r = search1(q); if (r.length || !/\s/.test(q.trim())) return r;
  return search1(q.replace(/\s+/g, ''));
}
function search1(q) {
  const terms = q.trim().split(/\s+/).map(norm).filter(Boolean).map(alts); if (!terms.length) return [];
  const W = { 장: 3, 절: 4, 실험대: 4, 문제: 2, 원문: 1 };
  return buildIndex().map((e) => {
    let sc = 0;
    for (const ts of terms) {
      const inT = ts.some((t) => e.nt.includes(t)), cnt = ts.reduce((a, t) => a + e.nx.split(t).length - 1, 0);
      if (!inT && !cnt) return null;
      sc += (inT ? 20 : 0) + Math.min(cnt, 8);
    }
    return { e, sc: sc * W[e.kind] };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc).map((r) => r.e);
}
function snippet(e, q) {
  const txt = e.text, lo = txt.toLowerCase(); let t = '', i = -1;
  for (const a of alts(norm(q.trim().split(/\s+/)[0] || ''))) { const k = lo.indexOf(a); if (k >= 0) { t = a; i = k; break; } }
  if (!txt) return '';
  if (i < 0) return esc(txt.slice(0, 110)) + (txt.length > 110 ? '…' : '');
  const a = Math.max(0, i - 45), b = Math.min(txt.length, i + t.length + 70);
  return (a ? '…' : '') + esc(txt.slice(a, i)) + '<mark>' + esc(txt.slice(i, i + t.length)) + '</mark>' + esc(txt.slice(i + t.length, b)) + (b < txt.length ? '…' : '');
}
function resultItem(e, q) {
  return `<a class="hit" href="${e.href}"><span class="k k-${e.kind}">${e.kind}</span><span class="b"><b>${esc(e.title)}</b>${e.sub && e.kind !== '실험대' ? `<i>${esc(e.sub)}</i>` : ''}<span class="sn">${e.kind === '실험대' ? (e.sub ? '쓰이는 절: ' + esc(e.sub) : '') : snippet(e, q)}</span></span></a>`;
}
function wireFinder(form, input, sugg) {
  const show = () => {
    const q = input.value; if (!sugg) return;
    if (q.trim().length < 1) { sugg.hidden = true; return; }
    const r = search(q);
    sugg.innerHTML = r.length ? r.slice(0, 6).map((e) => resultItem(e, q)).join('') + `<a class="more" href="#search=${encodeURIComponent(q.trim())}">결과 ${r.length}건 모두 보기 →</a>` : '<p class="none">찾는 말이 없습니다. 다른 낱말(예: 영문 용어, 식 이름)로 바꿔 보세요.</p>';
    sugg.hidden = false;
  };
  let h; input.addEventListener('input', () => { clearTimeout(h); h = setTimeout(show, 120); });
  input.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && sugg) sugg.hidden = true; });
  form.addEventListener('submit', (ev) => { ev.preventDefault(); const q = input.value.trim(); if (q) location.hash = 'search=' + encodeURIComponent(q); });
  if (sugg) document.addEventListener('click', (ev) => { if (!form.contains(ev.target)) sugg.hidden = true; });
}
function viewSearch(q) {
  const res = q ? search(q) : [];
  const kinds = ['장', '절', '실험대', '문제', '원문'];
  const cnt = Object.fromEntries(kinds.map((k) => [k, res.filter((e) => e.kind === k).length]));
  main.innerHTML = `<div class="col"><div class="kicker">찾아보기</div><h1 class="h1">개념·식·실험 찾기</h1>
  <form class="finder light" role="search" id="pgFind"><label class="sr" for="pgQ">찾을 말</label><input type="search" id="pgQ" autocomplete="off" value="${esc(q)}" placeholder="예: 브루스터각, 결맞음 길이, 에어리 원반, Rayleigh"><button class="btn pri" type="submit">찾기</button></form>
  <div class="row jumprow" style="margin:12px 0 4px"><label for="pgJump" class="sr">장으로 바로 가기</label><select id="pgJump"><option value="">장으로 바로 가기…</option>${window.TOC.map((c) => `<option value="ch${c.n}">${c.n}장 ${esc(c.title)}</option>`).join('')}</select></div>
  ${q ? `<p class="note">「${esc(q)}」 결과 ${res.length}건${res.length ? ' — ' + kinds.filter((k) => cnt[k]).map((k) => `<button type="button" class="chip" data-k="${k}">${k} ${cnt[k]}</button>`).join(' ') + ' <button type="button" class="chip on" data-k="">전체</button>' : ''}</p>
  <div class="hits" id="hits">${res.map((e) => resultItem(e, q)).join('') || '<p class="none">찾는 말이 없습니다. 띄어쓰기를 빼거나 영문 용어로 바꿔 보세요.</p>'}</div>`
  : `<p class="note">장·절 제목, 요약 본문, 실험대, 서술형 문제, 원문을 함께 찾습니다. 여러 낱말을 띄어 쓰면 모두 들어 있는 곳만 보여 줍니다.</p>
  <h2 class="sub" style="margin-top:28px">자주 찾는 말</h2><p>${['굴절률', '스넬', '브루스터', '박막', '마이컬슨', '가간섭성', '회절격자', '에어리', '분해능', '프레넬', '수차', '반전분포', '공진기', '편광'].map((w) => `<a class="chip" href="#search=${encodeURIComponent(w)}">${w}</a>`).join(' ')}</p>`}
  </div>`;
  wireFinder(document.getElementById('pgFind'), document.getElementById('pgQ'), null);
  document.getElementById('pgJump').onchange = (e) => { if (e.target.value) location.hash = e.target.value; };
  main.querySelectorAll('button.chip').forEach((b) => b.onclick = () => {
    main.querySelectorAll('button.chip').forEach((x) => x.classList.toggle('on', x === b));
    const k = b.dataset.k; main.querySelectorAll('#hits .hit').forEach((h) => { h.hidden = !!k && h.querySelector('.k').textContent !== k; });
  });
  if (!q) document.getElementById('pgQ').focus();
  window.scrollTo(0, 0);
}
addEventListener('keydown', (ev) => {
  if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || /^(input|textarea|select)$/i.test(document.activeElement?.tagName || '')) return;
  ev.preventDefault(); const i = document.getElementById('homeQ') || document.getElementById('pgQ');
  if (i) i.focus(); else location.hash = 'search';
});
function heroPic(c) {
  if (!c) return;
  const ctx = c.getContext('2d'), GW = 180, GH = 120, off = document.createElement('canvas'); off.width = GW; off.height = GH;
  const o = off.getContext('2d'), img = o.createImageData(GW, GH); let t = 0, raf = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = () => {
    const w = c.clientWidth, h = c.clientHeight; if (!w) return;
    if (c.width !== w) { c.width = w; c.height = h; }
    const ax = 18, ay1 = GH / 2 - 9, ay2 = GH / 2 + 9, k = 0.55;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const r1 = Math.hypot(i - ax, j - ay1), r2 = Math.hypot(i - ax, j - ay2);
      const u = (Math.cos(k * r1 - t) + Math.cos(k * r2 - t)) / 2, env = Math.cos(k * (r1 - r2) / 2) ** 2;
      const v = Math.max(0, u) * env, p = 4 * (j * GW + i);
      img.data[p] = 20 + 235 * v; img.data[p + 1] = 22 + 60 * v * v; img.data[p + 2] = 28 + 40 * v * v; img.data[p + 3] = 255;
    }
    o.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, c.width, c.height);
    t += 0.06; if (!reduce && document.body.contains(c)) raf = requestAnimationFrame(frame);
  };
  frame();
}

/* ---------- 장 화면 ---------- */
function fringeBanner(el) {
  const c = el.querySelector('canvas'), ctx = c.getContext('2d');
  const draw = () => { const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; c.width = w; c.height = h; const g = ctx.createImageData(w, 1);
    for (let i = 0; i < w; i++) { const x = (i / w - 0.5) * 2; const I = Math.cos(Math.PI * 9 * x) ** 2 * Math.exp(-x * x * 1.2); g.data[4 * i] = 255 * Math.pow(I, .8); g.data[4 * i + 1] = 40 * I; g.data[4 * i + 2] = 30 * I; g.data[4 * i + 3] = 255; }
    for (let j = 0; j < h; j++) ctx.putImageData(g, 0, j); };
  new ResizeObserver(draw).observe(c);
}
function quizHTML(sec, qi, q) {
  const id = `${sec.id}-${qi}`, st = store.data.quiz[id];
  return `<div class="quiz ${st ? 'done' : ''}" data-q="${id}" data-a="${q.a}"><div class="q">개념 확인 ${qi + 1}. ${q.q}</div><div class="opts">${q.opts.map((o, i) => `<button type="button" data-i="${i}" class="${st ? (i === q.a ? 'right' : (i === st.pick ? 'wrong' : '')) : ''}">${String.fromCharCode(9312 + i)} ${o}</button>`).join('')}</div><div class="why"><b>해설</b> ${q.why}</div></div>`;
}
function simSlot(key) { return `<div class="simslot" data-sim="${key}"></div>`; }
function mountSims(root) {
  const seen = new Set();
  root.querySelectorAll('.simslot').forEach((slot) => {
    const S = window.SIMS[slot.dataset.sim]; if (!S) return;
    if (seen.has(slot.dataset.sim)) {
      const b = document.createElement('p'); b.className = 'key';
      b.innerHTML = `<b class="t">실험대</b>앞에서 쓴 「${esc(S.title)}」 실험대를 이 절의 조건으로 다시 조작해 보세요. <button type="button" class="btn" style="margin-left:6px">그 실험대로 이동</button> <a href="#sim-${slot.dataset.sim}">크게 보기</a>`;
      b.querySelector('button').onclick = () => { const t = root.querySelector('#sim-' + slot.dataset.sim); if (t) t.scrollIntoView({ block: 'start' }); };
      slot.appendChild(b); return;
    }
    seen.add(slot.dataset.sim);
    const box = document.createElement('div'); slot.appendChild(box);
    let info = {}; try { info = S.mount(box) || {}; } catch (e) { box.innerHTML = '<p class="note">이 실험대를 불러오지 못했습니다.</p>'; console.error(e); }
    if (info.poe) { const p = document.createElement('div'); p.className = 'poe'; p.innerHTML = `<b>예측 → 조작 → 설명</b><ol>${info.poe.map((x) => `<li>${x}</li>`).join('')}</ol>${info.note ? `<div class="note" style="margin-top:6px">※ ${info.note}</div>` : ''}`; slot.appendChild(p); }
  });
}
function viewChapter(n, focus) {
  const ch = window.CH[n], c = window.TOC.find((x) => x.n === n);
  if (!c) return viewNotFound();
  if (!ch) {
    main.innerHTML = `<div class="col"><div class="kicker">${n}장</div><h1 class="h1">${esc(c.title)}</h1><p class="lead">이 장은 6장과 같은 형식(핵심 요약 · 실험대 · 개념 확인 · 서술형 문제)으로 제작 중입니다.</p><table class="t"><tr><th>절</th><th>제목</th></tr>${c.secs.map((s) => `<tr><td>${s[0]}</td><td>${esc(s[1])}</td></tr>`).join('')}</table><p><a href="#ch6">← 열려 있는 6장으로 가기</a></p></div>`;
    return;
  }
  const probs = ch.problems;
  main.innerHTML = `<div class="col">
    <div class="kicker">${n}장 · ${esc(ch.en)}</div><h1 class="h1">${esc(ch.title)}</h1>
    <div class="fringe"><canvas></canvas>${n === 6 ? '<span>I = 4I₀ cos²(πax/λs) — 영의 실험 간섭무늬</span>' : ''}</div>
    <p class="lead">${ch.intro}</p>
    <h3 class="sub">학습 목표</h3><ul class="goals">${ch.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
    <div class="row"><a class="orig-link" href="#orig${n}">원문 전체 보기 →</a><span class="note">· 문제 ${probs.length}개 · 실험대 ${ch.sections.reduce((s, x) => s + x.sims.length, 0)}개</span></div>
    ${ch.sections.map((s) => `<section class="sec" id="${s.id}"><h2><span>${s.no} ${esc(s.title)}</span><small>${esc(s.en)}</small></h2>
      ${s.html}
      ${s.sims.map(simSlot).join('')}
      ${s.quiz.map((q, i) => quizHTML(s, i, q)).join('')}
      <div class="row" style="margin-top:14px"><button type="button" class="btn ${store.data.done[s.id] ? '' : 'pri'}" data-done="${s.id}">${store.data.done[s.id] ? '✓ 학습 완료됨 (취소)' : '이 절 학습 완료'}</button><a class="orig-link" href="#orig${n}" data-osec="${s.orig}">원문 ${s.orig}절 보기</a></div>
    </section>`).join('')}
    <section class="sec" id="ch${n}-prob"><h2><span>문제 풀이</span><small>서술형 · AI 검토</small></h2>
      <p>풀이를 직접 쓴 뒤 <b>AI 검토 요청문</b>을 만들어 복사하고, 사용하는 AI(Claude, ChatGPT, Gemini 등)에 붙여 넣어 피드백을 받으세요. 피드백을 읽고 <b>자기 말로 다시 쓰는 것</b>까지가 한 번의 학습입니다. 풀이는 이 브라우저에 자동 저장됩니다.</p>
      ${probs.map((p) => probHTML(ch, p)).join('')}
    </section>
    <div class="foot">자료: 「빛과 파동」 원고 ${n}장. 시뮬레이션은 원고의 Java 애플릿·엑셀 프로그램을 웹으로 다시 구현한 것입니다.</div></div>`;
  fringeBanner(main.querySelector('.fringe'));
  math(main);
  mountSims(main);
  bindChapter(ch);
  if (focus) { const t = document.getElementById(focus); if (t) requestAnimationFrame(() => t.scrollIntoView()); } else window.scrollTo(0, 0);
}
function probHTML(ch, p) {
  const st = store.data.prob[p.id] || {};
  return `<div class="prob" data-p="${p.id}"><div class="ph"><b>문제 ${p.id.split('-')[1]}. ${esc(p.title)}</b><span class="pill">${p.sec}</span><span class="pill">${p.level}</span></div>
  <p>${p.body}</p>
  <label class="note" for="ta-${p.id}">나의 풀이 (수식은 $\\lambda s/a$ 처럼 LaTeX로 써도 됩니다)</label>
  <textarea id="ta-${p.id}" placeholder="풀이 과정을 단계별로 써 보세요. 사용한 식, 근거, 단위를 함께 적습니다.">${esc(st.text || '')}</textarea>
  <div class="row" style="margin-top:8px"><button type="button" class="btn pri" data-ai="${p.id}">AI 검토 요청문 만들기</button><span class="saved" data-sv="${p.id}">${st.t ? '저장됨 · ' + new Date(st.t).toLocaleString('ko-KR') : ''}</span></div>
  <div class="ai" data-aibox="${p.id}"><div class="row"><b>AI 검토 요청문</b><button type="button" class="btn" data-cp="${p.id}">복사</button><button type="button" class="btn ghost" data-sel="${p.id}">전체 선택</button></div><pre></pre><div class="note">사용하는 AI에 붙여 넣으세요. 피드백을 받은 뒤 위 풀이를 고쳐 다시 저장하세요.</div></div>
  <details data-key="${p.id}" ${st.text && st.text.trim().length >= 20 ? '' : 'hidden'}><summary>풀이 요점 (교수자 제공)</summary><ul>${p.points.map((x) => `<li>${x}</li>`).join('')}</ul></details>
  </div>`;
}
function plain(html) { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); }
function aiPrompt(ch, p, text) {
  return `당신은 대학 물리교육과 「광학(빛과 파동)」 과목의 풀이 검토자입니다. 아래 학생(예비 물리교사)의 서술형 풀이를 검토해 주세요.

[단원] ${ch.n}장 ${ch.title} — ${p.sec} ${p.title} (${p.level})

[문제]
${plain(p.body)}

[학생 풀이]
${text.trim()}

[검토 기준: 교수자가 제시한 핵심 요소]
${p.points.map((x, i) => `${i + 1}) ${plain(x)}`).join('\n')}

[요청]
1. 핵심 요소별로 '충족 / 부분 충족 / 미충족'을 표로 판정하고, 학생 풀이의 해당 부분을 근거로 드세요.
2. 물리 개념 오류, 식 세우기·전개 오류, 계산·단위·유효숫자 오류를 구분해 지적하세요.
3. 정답 풀이를 통째로 주지 말고, 학생이 스스로 고칠 수 있도록 단계적인 힌트 질문을 2~3개 주세요.
4. 임용시험 서술형 채점 관점에서 답안에 꼭 들어가야 할 표현이나 근거를 한 문단으로 정리하세요.
5. 수식은 LaTeX로 쓰고, 답변은 한국어로 하세요.`;
}
function bindChapter(ch) {
  main.querySelectorAll('.quiz').forEach((qz) => qz.querySelectorAll('.opts button').forEach((b) => b.addEventListener('click', () => {
    const a = +qz.dataset.a, i = +b.dataset.i;
    qz.querySelectorAll('.opts button').forEach((x, k) => { x.className = k === a ? 'right' : (k === i ? 'wrong' : ''); });
    qz.classList.add('done'); store.data.quiz[qz.dataset.q] = { pick: i, ok: i === a, t: Date.now() }; store.save();
  })));
  main.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.done; if (store.data.done[id]) delete store.data.done[id]; else store.data.done[id] = Date.now();
    store.save(); b.className = 'btn ' + (store.data.done[id] ? '' : 'pri'); b.textContent = store.data.done[id] ? '✓ 학습 완료됨 (취소)' : '이 절 학습 완료';
    renderSide(location.hash.slice(1) || 'home'); if (store.data.done[id]) toast('학습 완료로 기록했습니다');
  }));
  main.querySelectorAll('[data-osec]').forEach((a) => a.addEventListener('click', () => { pendingOrig = a.dataset.osec; }));
  main.querySelectorAll('.prob').forEach((box) => {
    const id = box.dataset.p, p = ch.problems.find((x) => x.id === id), ta = box.querySelector('textarea');
    let h; ta.addEventListener('input', () => { clearTimeout(h); h = setTimeout(() => {
      store.data.prob[id] = { text: ta.value, t: Date.now() }; const ok = store.save();
      box.querySelector('[data-sv]').textContent = ok ? '저장됨 · ' + new Date().toLocaleTimeString('ko-KR') : '이 브라우저에서는 저장할 수 없습니다';
      if (ta.value.trim().length >= 20) box.querySelector('details').hidden = false;
    }, 500); });
    box.querySelector('[data-ai]').addEventListener('click', () => {
      if (ta.value.trim().length < 20) { toast('먼저 풀이를 20자 이상 써 주세요'); ta.focus(); return; }
      const ai = box.querySelector('[data-aibox]'); ai.classList.add('on'); ai.querySelector('pre').textContent = aiPrompt(ch, p, ta.value);
      box.querySelector('details').hidden = false;
      store.data.prob[id] = Object.assign(store.data.prob[id] || {}, { text: ta.value, t: Date.now(), ai: (store.data.prob[id]?.ai || 0) + 1 }); store.save();
    });
    box.querySelector('[data-cp]').addEventListener('click', async () => { const pre = box.querySelector('pre'); if (!(await copy(pre.textContent))) selectAll(pre); });
    box.querySelector('[data-sel]').addEventListener('click', () => selectAll(box.querySelector('pre')));
  });
}

/* ---------- 실험실 ---------- */
function viewLab() {
  const list = Object.entries(window.SIMS);
  main.innerHTML = `<div class="col"><div class="kicker">실험실</div><h1 class="h1">가상 실험대 모음</h1><p class="lead">10개 장의 실험대를 한곳에 모았습니다. 수업 중 화면에 띄워 쓰기 좋도록 "크게 보기"로 열 수 있습니다.</p>
  ${window.TOC.map((c) => { const items = list.filter(([, s]) => s.ch === c.n); return items.length ? `<h3 class="sub">${c.n}장 ${esc(c.title)}</h3><div class="cards" style="margin-top:8px">${items.map(([k, s]) => `<a class="card" href="#sim-${k}" style="min-height:110px"><span class="n">${s.sec}</span><b>${esc(s.title)}</b><span class="s">크게 보기 →</span></a>`).join('')}</div>` : ''; }).join('')}
  <p class="note" style="margin-top:22px">실험대 ${list.length}종. 각 실험대 아래의 "예측 → 조작 → 설명" 질문을 수업 활동지로 쓸 수 있습니다.</p></div>`;
  window.scrollTo(0, 0);
}
function viewSim(key) {
  const s = window.SIMS[key]; if (!s) return viewNotFound();
  main.innerHTML = `<div class="col" style="max-width:1100px"><div class="row"><a href="#lab">← 실험실</a><a href="#ch${s.ch}">${s.ch}장 본문에서 보기</a></div><h1 class="h1" style="margin-top:10px">${esc(s.title)}</h1>${simSlot(key)}</div>`;
  mountSims(main); math(main); window.scrollTo(0, 0);
}

/* ---------- 원문 ---------- */
let pendingOrig = null;
const REPL = { '2-1': 'pulse', '2-12': 'coherence', '2-15': 'slit', '3-10': 'mirror', '3-31': 'lens', '3-33': 'lens', '4-6': 'exact', '4-9': 'raytrace', '4-17': 'raytrace', '4-28': 'raytrace', '5-10': 'bending', '5-14': 'seidel', '6-4': 'young', '6-5': 'young', '6-12': 'multilayer', '6-13': 'multilayer', '6-16': 'coherence', '7-8': 'fraun', '7-11': 'fraun', '7-16': 'young', '7-21': 'coherence', '7-32': 'fraun', '7-34': 'aperture', '7-36': 'aperture', '8-11': 'cornu', '8-15': 'cornu', '8-16': 'cornu', '8-21': 'cornu', '9-10': 'levels', '9-11': 'levels', '9-12': 'levels', '9-20': 'modes', '9-23': 'tem', '10-21': 'fresnel' };
function viewLibrary() {
  main.innerHTML = `<div class="col"><div class="kicker">원문 자료</div><h1 class="h1">원고 원문</h1><p class="lead">요약에서 줄인 유도 과정, 원고의 그림과 표를 그대로 볼 수 있습니다. 그림을 누르면 크게 보입니다.</p>
  <table class="t"><tr><th>장</th><th>제목</th><th>원문</th></tr>${window.TOC.map((c) => `<tr><td>${c.n}장</td><td>${esc(c.title)}</td><td>${window.ORIG && window.ORIG[c.n] ? `<a href="#orig${c.n}">열기</a>` : '<span class="note">준비 중</span>'}</td></tr>`).join('')}</table></div>`;
  window.scrollTo(0, 0);
}
function viewOrig(n) {
  const b = window.ORIG && window.ORIG[n]; if (!b) return viewLibrary();
  const html = b.map((x) => {
    if (x.type === 'img') {
      if (x.skip) return '';
      const cap = x.cap || ''; const fm = cap.match(/그림\s*(\d+-\d+)/); const rk = fm && REPL[fm[1]] && window.SIMS[REPL[fm[1]]] ? fm[1] : null;
      if (cap.length > 70) return `<figure><img src="assets/img/ch${n}/fig${x.src.replace('image', '')}.${x.ext || 'jpg'}" alt="원고 그림" loading="lazy"></figure><p>${esc(cap)}</p>`;
      return `<figure><img src="assets/img/ch${n}/fig${x.src.replace('image', '')}.${x.ext || 'jpg'}" alt="${esc(cap || '원고 그림')}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>${rk ? `<p class="replace">→ 웹 실험대: <a href="#sim-${REPL[rk]}">${esc(window.SIMS[REPL[rk]].title)} 열기</a></p>` : ''}`;
    }
    if (x.type === 'table') return `<div class="scroll"><table class="t" style="font-variant-numeric:tabular-nums">${x.rows.map((r) => `<tr>${r.map(([h, cs, rs]) => `<td${cs > 1 ? ` colspan="${cs}"` : ''}${rs > 1 ? ` rowspan="${rs}"` : ''}>${h}</td>`).join('')}</tr>`).join('')}</table></div>`;
    if (x.type === 'eq') return `<div class="eq"><div class="k" data-tex="${esc(x.tex)}"></div>${x.tag ? `<span class="tg">(${x.tag})</span>` : ''}</div>`;
    if (x.type === 'h1') return `<h1 class="h1">${x.html}</h1>`;
    if (x.type === 'h2') return `<h2 style="margin-top:40px;font-size:26px" id="o-${(x.html.match(/^\d+\.\d+/) || [''])[0]}">${x.html}</h2>`;
    if (x.type === 'h3') return `<h3 class="sub">${x.html}</h3>`;
    if (x.type === 'lab') return `<p class="lab">${x.html}</p>`;
    return `<p>${x.html}</p>`;
  }).join('');
  main.innerHTML = `<div class="col orig"><div class="row"><a href="#library">← 원문 자료</a><a href="#ch${n}">${n}장 요약으로</a></div>${html}<div class="foot">원고 수식은 한글 수식 문법에서 자동 변환되었습니다. 변환이 어색한 곳이 있으면 알려 주세요.</div></div>`;
  main.querySelectorAll('[data-tex]').forEach((e) => { try { katex.render(e.dataset.tex, e, { displayMode: true, throwOnError: false }); } catch (er) { e.textContent = e.dataset.tex; } });
  math(main);
  main.querySelectorAll('figure img').forEach((im) => im.addEventListener('click', () => { const m = document.getElementById('modal'); m.querySelector('img').src = im.src; m.querySelector('img').alt = im.alt; m.classList.add('on'); }));
  const t = pendingOrig && document.getElementById('o-' + pendingOrig); pendingOrig = null;
  if (t) requestAnimationFrame(() => t.scrollIntoView()); else window.scrollTo(0, 0);
}
document.getElementById('modal').addEventListener('click', (e) => e.currentTarget.classList.remove('on'));
addEventListener('keydown', (e) => { if (e.key === 'Escape') document.getElementById('modal').classList.remove('on'); });

/* ---------- 나의 기록 ---------- */
function viewRecords() {
  const d = store.data, chs = Object.values(window.CH);
  const secs = chs.flatMap((c) => c.sections), qs = Object.values(d.quiz), pr = Object.entries(d.prob).filter(([, v]) => v.text && v.text.trim());
  main.innerHTML = `<div class="col"><div class="kicker">나의 기록</div><h1 class="h1">학습 기록</h1><p class="lead">기록은 지금 쓰는 브라우저에만 저장됩니다. 다른 기기로 옮기거나 제출하려면 아래에서 복사하세요.</p>
  <div class="stat"><div><b>${secs.filter((s) => d.done[s.id]).length}/${secs.length}</b>학습 완료한 절</div><div><b>${qs.filter((q) => q.ok).length}/${qs.length}</b>개념 확인 정답(최근 응답 기준)</div><div><b>${pr.length}</b>작성한 서술형 풀이</div></div>
  <h3 class="sub">절별 진행</h3><table class="t stack"><thead><tr><th>절</th><th>상태</th><th>개념 확인</th></tr></thead><tbody>${secs.map((s) => { const q = s.quiz.map((_, i) => d.quiz[`${s.id}-${i}`]); return `<tr><td><a href="#${s.id}">${s.no} ${esc(s.title)}</a></td><td>${d.done[s.id] ? '✓ 완료' : '—'}</td><td>${q.map((x) => x ? (x.ok ? '○' : '×') : '·').join(' ')}</td></tr>`; }).join('')}</tbody></table>
  <h3 class="sub">서술형 풀이</h3>${pr.length ? pr.map(([id, v]) => { const p = chs.flatMap((c) => c.problems).find((x) => x.id === id); return `<div class="prob"><div class="ph"><b>${p ? esc(p.title) : esc(id)}</b><span class="pill">${new Date(v.t).toLocaleString('ko-KR')}</span>${v.ai ? `<span class="pill">AI 검토 요청 ${v.ai}회</span>` : ''}</div><pre style="white-space:pre-wrap;font-size:15px;line-height:1.6;font-family:inherit;margin:10px 0 0"></pre></div>`; }).join('') : '<p class="note">아직 작성한 풀이가 없습니다.</p>'}
  <h3 class="sub">백업과 이동</h3><div class="row"><button type="button" class="btn pri" id="exp">기록 복사(JSON)</button><button type="button" class="btn" id="expT">풀이만 글로 복사</button><button type="button" class="btn ghost" id="clr">기록 지우기</button></div>
  <div id="clrBox" hidden class="key" style="margin-top:12px">모든 학습 기록과 풀이가 이 브라우저에서 지워집니다. 되돌릴 수 없습니다. <div class="row" style="margin-top:8px"><button type="button" class="btn pri" id="clrY">지우기</button><button type="button" class="btn" id="clrN">취소</button></div></div>
  <details style="margin-top:14px"><summary>다른 기기의 기록 불러오기</summary><textarea id="imp" style="width:100%;min-height:120px;margin-top:8px;border:1px solid var(--line);border-radius:8px;padding:10px;background:var(--paper)" placeholder="복사해 둔 JSON을 붙여 넣으세요"></textarea><button type="button" class="btn" id="impB" style="margin-top:6px">불러오기</button></details></div>`;
  main.querySelectorAll('.prob pre').forEach((el, i) => { el.textContent = pr[i][1].text; });
  const txt = () => pr.map(([id, v]) => { const p = chs.flatMap((c) => c.problems).find((x) => x.id === id); return `■ ${p ? p.title : id}\n${v.text.trim()}`; }).join('\n\n');
  main.querySelector('#exp').onclick = () => copy(JSON.stringify(d));
  main.querySelector('#expT').onclick = () => copy(txt() || '(작성한 풀이 없음)');
  main.querySelector('#clr').onclick = () => { main.querySelector('#clrBox').hidden = false; };
  main.querySelector('#clrN').onclick = () => { main.querySelector('#clrBox').hidden = true; };
  main.querySelector('#clrY').onclick = () => { store.data = { done: {}, quiz: {}, prob: {} }; store.save(); toast('기록을 지웠습니다'); route(); };
  main.querySelector('#impB').onclick = () => { try { const o = JSON.parse(main.querySelector('#imp').value); if (!o || typeof o !== 'object' || !('done' in o || 'prob' in o)) throw 0; store.data = Object.assign({ done: {}, quiz: {}, prob: {} }, o); store.save(); toast('기록을 불러왔습니다'); route(); } catch (e) { toast('형식이 올바르지 않습니다'); } };
  window.scrollTo(0, 0);
}

/* ---------- 이용 안내 ---------- */
function viewGuide() {
  main.innerHTML = `<div class="col"><div class="kicker">이용 안내</div><h1 class="h1">이 학습실을 쓰는 방법</h1>
  <h3 class="sub">구성</h3><table class="t stack"><thead><tr><th>메뉴</th><th>내용</th></tr></thead><tbody>
  <tr><td>학습하기</td><td>장별 핵심 요약, 실험대, 개념 확인, 서술형 문제</td></tr><tr><td>실험실</td><td>모든 실험대 모음, 크게 보기</td></tr>
  <tr><td>원문 자료</td><td>원고 전문(수식·그림 포함)</td></tr><tr><td>나의 기록</td><td>학습 완료, 개념 확인 결과, 풀이 백업</td></tr></tbody></table>
  <h3 class="sub">AI 검토는 이렇게</h3><ol><li>문제 풀이 칸에 <b>먼저 스스로</b> 풀이를 씁니다(20자 이상).</li><li>"AI 검토 요청문 만들기"를 누르면 문제·나의 풀이·핵심 채점 요소가 들어간 요청문이 만들어집니다.</li><li>"복사"를 눌러 사용하는 AI에 붙여 넣습니다. AI는 정답을 바로 주지 않고 판정표와 힌트 질문을 주도록 요청되어 있습니다.</li><li>피드백을 읽고 <b>자기 말로</b> 풀이를 고쳐 씁니다. 고친 풀이로 다시 검토를 요청해도 됩니다.</li></ol>
  <div class="key"><b class="t">주의</b>AI의 판정도 틀릴 수 있습니다. 판정이 의심스러우면 원문의 유도 과정과 실험대로 직접 확인하고, 그래도 다르면 수업에서 질문하세요.</div>
  <h3 class="sub">기록 저장</h3><p>풀이와 학습 기록은 이 브라우저에만 저장됩니다. 브라우저 데이터를 지우거나 다른 기기를 쓰면 보이지 않으니, "나의 기록"에서 복사해 두세요.</p>
  <h3 class="sub">시뮬레이션 모형</h3><p class="note">모든 실험대는 원고의 식을 그대로 계산합니다. 근사(근축, 얇은 렌즈, 프레넬 근사, 비율 방정식 등)를 쓴 경우 각 실험대 아래 ※ 표시로 가정을 적어 두었습니다. 원고의 Java 애플릿과 엑셀 프로그램은 웹 실험대로 바꾸었고, 원문 자료의 해당 그림 아래에 바로가기를 달았습니다.</p>
  <h3 class="sub">원고 수정 사항</h3><p class="note">요약을 작성하면서 확인한 원고의 오기와 계산 오류입니다. 해당 절에도 같은 내용을 표시했습니다.</p>
  <table class="t stack"><thead><tr><th>위치</th><th>원고</th><th>바로잡은 내용</th><th>근거</th></tr></thead><tbody>
  <tr><td>4.5 확인문제 (그림 4-27)</td><td>$V_2F_2=6.347$, $V_1F_1=6.576$, $P_1P_2=0.287$</td><td>$V_2F_2=6.364$, $V_1F_1=6.591$, $P_2V_2=0.455$, $P_1V_1=0.227$, $P_1P_2=0.318$</td><td>근축광선추적 재계산($r_1=5$, $r_2=-10$, $n=1.5$, 두께 1). 그림 4-28 엑셀표는 렌즈를 뒤집어 입력</td></tr>
  <tr><td>5.2.1 렌즈 굽힘</td><td>수차 최소 $q\\approx0.6$</td><td>구면수차 최소 $q\\approx0.71$, 코마 0 은 $q\\approx0.80$ ($n=1.5$)</td><td>3차 수차 이론, 실험대의 정확한 광선추적</td></tr>
  <tr><td>5.3 색수차</td><td>플린트 유리 "분산이 작고"</td><td>분산이 큼(아베수 50 이하)</td><td>아베수 정의</td></tr>
  <tr><td>6.3.2 무반사 코팅</td><td>$n_2=1.52$ 에서 이상적 굴절률 1.22, 반사율 1%</td><td>$\\sqrt{1.52}\\approx1.233$, MgF₂ 코팅 후 약 1.3%</td><td>$n_1=\\sqrt{n_0n_2}$, 식 (6-38)</td></tr>
  <tr><td>9.1 단색성</td><td>He-Ne 선폭 $10^{-8}$ nm</td><td>보통 약 0.002 nm(다중 모드)~$10^{-6}$ nm(단일 모드). $10^{-8}$ nm 는 특수 안정화 레이저</td><td>$\\Delta\\lambda=\\lambda^2\\Delta\\nu/c$</td></tr>
  <tr><td>9.2 용어</td><td>Simulated emission, Amplication</td><td>Stimulated emission, Amplification</td><td>오기</td></tr>
  <tr><td>9.6.3 가간섭 거리</td><td>백열등 수 mm~수십 cm</td><td>백색광 약 1 μm (수 mm~수 cm 는 방전등 스펙트럼선)</td><td>$l_c\\approx\\lambda^2/\\Delta\\lambda$</td></tr>
  <tr><td>9.6.4 공간적 가간섭성</td><td>special coherence, $a=2R\\lambda/D$</td><td>spatial coherence, $a=R\\lambda/D$</td><td>경로차는 두 구멍을 보는 전체 각 $D/R$ 로 변함</td></tr>
  <tr><td>9.6.1 확인문제</td><td>"주파수가 650nm"</td><td>파장이 650 nm</td><td>오기</td></tr>
  <tr><td>10.2 확인문제</td><td>1°×20 = 40°, "분해 한계각을 크게"</td><td>1°×40 = 40°, 작게</td><td>배율 40, 식 (10-15)</td></tr>
  <tr><td>10.4 굴절률 식 (10-23)</td><td>$r_s$ 인자가 $\\frac{1+r_s}{1-r_s}$</td><td>$n=\\sqrt{\\frac{(1-r_s)(1+r_p)}{(1+r_s)(1-r_p)}}$</td><td>식 (10-21), (10-22)에서 $\\cos\\theta_t$ 소거, $n=1.5$·45° 수치 확인</td></tr>
  <tr><td>10.4 확인문제</td><td>브루스터각에서 "s-편광"</td><td>p-편광의 반사가 0</td><td>$r_p=0$</td></tr></tbody></table></div>`;
  math(main);
  window.scrollTo(0, 0);
}
function viewNotFound() { main.innerHTML = `<div class="col"><h1 class="h1">페이지를 찾을 수 없습니다</h1><p><a href="#home">처음으로</a></p></div>`; }

/* ---------- 라우터 ---------- */
function route() {
  const r = location.hash.slice(1) || 'home';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const k = a.dataset.nav; a.classList.toggle('on', k === 'home' ? /^(home|ch\d)/.test(r) : k === 'lab' ? /^(lab|sim-)/.test(r) : k === 'library' ? /^(library|orig)/.test(r) : k === 'search' ? /^search/.test(r) : r === k);
  });
  renderSide(r);
  let m;
  if (r === 'home') viewHome();
  else if (r === 'lab') viewLab();
  else if ((m = r.match(/^sim-([a-z]+)$/))) viewSim(m[1]);
  else if (r === 'library') viewLibrary();
  else if ((m = r.match(/^orig(\d+)$/))) viewOrig(+m[1]);
  else if (r === 'records') viewRecords();
  else if (r === 'guide') viewGuide();
  else if ((m = r.match(/^search(?:=(.*))?$/))) { let q = ''; try { q = decodeURIComponent(m[1] || ''); } catch (e) { q = m[1] || ''; } viewSearch(q); }
  else if ((m = r.match(/^ch(\d+)(?:-(\d+|prob))?$/))) {
    const n = +m[1], cur = main.dataset.ch;
    if (cur === String(n) && document.getElementById(r)) { document.getElementById(r).scrollIntoView(); return; }
    viewChapter(n, m[2] ? r : null);
    main.dataset.ch = window.CH[n] ? String(n) : '';
    return;
  } else viewNotFound();
  main.dataset.ch = '';
}
addEventListener('hashchange', route);
route();
}
