/* 6장 간섭 — 원고 핵심 요약 (원문은 ch06-original.js) */
window.CH = window.CH || {};
window.CH[6] = {
  n: 6, title: '간섭', en: 'Interference',
  intro: String.raw`비눗방울의 무지개색, 공작 깃털이 보는 각도에 따라 바뀌는 색은 물감이 아니라 빛의 간섭이 만든 색이다. 이 장은 두 파동의 중첩에서 나오는 <b>간섭항</b>을 출발점으로, 영의 실험·얇은 막·뉴턴링·마이컬슨 간섭계를 하나의 식 $I=I_1+I_2+2\sqrt{I_1I_2}\cos\delta$ 로 묶어 이해하고, 간섭이 일어나기 위한 조건인 <b>가간섭성</b>까지 다룬다.`,
  goals: [
    '두 파동이 중첩될 때의 간섭항을 전개하고, 이를 이용해 간섭 현상을 설명할 수 있다.',
    '영의 실험을 통해 빛의 간섭 현상을 이해한다.',
    '얇은 막에 의한 간섭과 이를 응용한 다중박막의 반사·투과 특성을 이해할 수 있다.',
    '뉴턴링과 마이컬슨 간섭계의 간섭 원리를 이해하고 각 경우의 간섭무늬를 설명할 수 있다.',
    '가간섭성의 개념을 이해하고 그것이 간섭 현상에서 가지는 의미를 설명할 수 있다.'
  ],
  sections: [
  {
    id: 'ch6-1', no: '6.1', title: '중첩의 원리', en: 'Superposition', orig: '6.1',
    html: String.raw`
<p>Maxwell 방정식은 <b>선형</b> 미분방정식이므로, 해들의 합도 해가 된다. 따라서 한 점의 전기장은 각 파동이 만드는 전기장의 벡터합이다.</p>
<div class="eqbox">$$\mathbf E=\mathbf E_1+\mathbf E_2+\mathbf E_3+\cdots\tag{6-01}$$</div>
<p>관측되는 것은 전기장이 아니라 <b>세기</b>, 곧 전기장 제곱의 시간평균이다. 진동수가 같은 두 파동 $\mathbf E_j=\mathbf E_{j0}\cos(\mathbf k_j\!\cdot\!\mathbf r-\omega t+\phi_j)$ 를 더해 제곱하면</p>
<div class="eqbox">$$I=\langle E^2\rangle=I_1+I_2+I_{12},\qquad I_{12}=2\langle\mathbf E_1\!\cdot\!\mathbf E_2\rangle\tag{6-05}$$</div>
<p>마지막 항 $I_{12}$ 가 <b>간섭항</b>이다. 시간평균에서 $\langle\cos\omega t\sin\omega t\rangle=0$, $\langle\cos^2\omega t\rangle=\langle\sin^2\omega t\rangle=\tfrac12$ 을 쓰면 간섭항은 두 파동의 <b>위상차</b> $\delta$ 만의 함수가 된다. 두 전기장이 나란할 때</p>
<div class="eqbox">$$I=I_1+I_2+2\sqrt{I_1I_2}\,\cos\delta,\qquad \delta=(\mathbf k_1\!\cdot\!\mathbf r+\phi_1)-(\mathbf k_2\!\cdot\!\mathbf r+\phi_2)\tag{6-13}$$</div>
<table class="t"><tr><th>조건</th><th>위상차 $\delta$</th><th>세기</th></tr>
<tr><td>보강간섭</td><td>$0,\ \pm2\pi,\ \pm4\pi,\cdots$</td><td>$I_{\max}=I_1+I_2+2\sqrt{I_1I_2}$</td></tr>
<tr><td>상쇄간섭</td><td>$\pm\pi,\ \pm3\pi,\cdots$</td><td>$I_{\min}=I_1+I_2-2\sqrt{I_1I_2}$</td></tr></table>
<p>두 세기가 같으면($I_1=I_2=I_0$) 다음과 같고, 최대 $4I_0$, 최소 $0$ 이 된다.</p>
<div class="eqbox">$$I=2I_0(1+\cos\delta)=4I_0\cos^2\frac{\delta}{2}\tag{6-16}$$</div>
<div class="key"><b class="t">핵심 정리</b>위상차 $\delta$ 는 <b>경로에 의한 위상차</b> $(\mathbf k_1-\mathbf k_2)\cdot\mathbf r$ 와 <b>초기 위상차</b> $\phi_1-\phi_2$ 의 합이다. 이 장의 모든 간섭 장치는 "$\delta$ 를 무엇이 결정하는가"만 다르다.<br><span class="note">덧붙임: 무늬의 뚜렷함은 가시도(visibility) $V=\dfrac{I_{\max}-I_{\min}}{I_{\max}+I_{\min}}=\dfrac{2\sqrt{I_1I_2}}{I_1+I_2}$ 로 나타내며, 두 세기가 같을 때 $V=1$ 로 가장 크다.</span></div>`,
    sims: ['superpose'],
    quiz: [
      { q: String.raw`$I_1=I_0$, $I_2=4I_0$ 인 두 결맞은 빛이 겹칠 때 최대 세기는?`, opts: ['$5I_0$', '$9I_0$', '$16I_0$', '$25I_0$'], a: 1,
        why: String.raw`$I_{\max}=I_1+I_2+2\sqrt{I_1I_2}=I_0+4I_0+2\cdot2I_0=9I_0$. 진폭을 더한 뒤 제곱한 것과 같다: $(1+2)^2=9$.` },
      { q: '간섭항이 시간평균 후에도 사라지지 않으려면 두 파동에 무엇이 필요한가?', opts: ['진폭이 같아야 한다', '진동수가 같고 위상차가 일정해야 한다', '진행 방향이 같아야 한다', '편광이 서로 수직이어야 한다'], a: 1,
        why: String.raw`진동수가 다르거나 위상차가 시간에 따라 무작위로 바뀌면 $\langle\cos\delta\rangle=0$ 이 되어 간섭항이 평균 0 이 된다(6.6 가간섭성). 편광이 수직이면 $\mathbf E_1\cdot\mathbf E_2=0$ 이라 오히려 간섭항이 없다.` }
    ]
  },
  {
    id: 'ch6-2', no: '6.2', title: '영의 실험', en: "Young's Experiment", orig: '6.2',
    html: String.raw`
<p>토마스 영은 작은 구멍을 지난 햇빛을 다시 두 구멍에 통과시켜 스크린에 명암 무늬를 얻었다. 입자설로는 설명할 수 없는 결과로, 빛의 파동성을 처음으로 분명히 보여 준 실험이다. 오늘날에는 <b>단일 슬릿 → 이중 슬릿 → 스크린</b> 배치에 단색광(필터 또는 레이저)을 쓴다.</p>
<figure class="figi"><img src="assets/img/ch6/fig125.jpg" alt="영의 실험 모식도: 이중슬릿 간격 a, 스크린 거리 s, 경로차 Δ" loading="lazy"><figcaption>[그림 6-2] 영의 실험 모식도 (원고)</figcaption></figure>
<p>두 슬릿의 빛은 한 파동에서 갈라졌으므로 파장·진동수가 같고, 위상차는 <b>경로차</b> $\Delta$ 로만 정해진다. 슬릿 간격을 $a$, 스크린까지 거리를 $s$ 라 하면</p>
<div class="eqbox">$$\Delta=a\sin\theta,\qquad \delta=\frac{2\pi}{\lambda}\,a\sin\theta\tag{6-18, 6-19}$$</div>
<table class="t"><tr><th>밝은 무늬(보강)</th><td>$a\sin\theta=m\lambda$</td></tr><tr><th>어두운 무늬(상쇄)</th><td>$a\sin\theta=\left(m+\tfrac12\right)\lambda$</td></tr><tr><td colspan="2" class="note">$m=0,1,2,\cdots$</td></tr></table>
<p>스크린이 충분히 멀어 $\sin\theta\approx x/s$ 로 근사하면 스크린 위의 세기 분포와 <b>무늬 간격</b>은</p>
<div class="eqbox">$$I=4I_0\cos^2\!\left(\frac{\pi a x}{\lambda s}\right),\qquad \Delta x=\frac{\lambda s}{a}\tag{6-21}$$</div>
<div class="key"><b class="t">무늬 간격을 좁히려면</b>파장 $\lambda$ 를 줄이거나, 슬릿 간격 $a$ 를 늘리거나, 스크린 거리 $s$ 를 줄인다. (원고의 가상실험 질문 1)</div>
<h3 class="sub">6.2.2 단일 슬릿의 역할</h3>
<p>광원이 한 점이 아니라 두 점 $P_1,P_2$ 로 이루어져 있다고 하자. 각 점광원은 서로 어긋난 무늬를 만들고, 스크린에는 두 무늬의 <b>세기의 합</b>이 나타난다. $P_1$ 무늬의 밝은 곳에 $P_2$ 무늬의 어두운 곳이 겹치면 무늬가 사라진다. 크기가 있는 광원은 이런 점광원의 집합이므로 무늬가 흐려지고, 그래서 이중 슬릿 앞에 단일 슬릿을 두어 사실상 <b>하나의 점광원</b>을 만든다. 이는 6.6절의 <b>공간 가간섭성</b>과 같은 이야기이다.</p>
<p class="note">아래 실험대의 "광원 폭"을 키우면 이 효과를 직접 볼 수 있다.</p>`,
    sims: ['young'],
    quiz: [
      { q: String.raw`$\lambda=600\ \mathrm{nm}$, $a=0.30\ \mathrm{mm}$, $s=1.2\ \mathrm m$ 일 때 밝은 무늬 사이 간격은?`, opts: ['0.24 mm', '1.2 mm', '2.4 mm', '4.8 mm'], a: 2,
        why: String.raw`$\Delta x=\lambda s/a=(600\times10^{-9})(1.2)/(3.0\times10^{-4})=2.4\times10^{-3}\ \mathrm m$.` },
      { q: '실험 장치 전체를 물(n = 1.33) 속에 넣으면 무늬 간격은?', opts: ['1.33배로 넓어진다', '변하지 않는다', '1/1.33배로 좁아진다', '무늬가 사라진다'], a: 2,
        why: String.raw`물속 파장이 $\lambda/n$ 으로 짧아지므로 $\Delta x=\lambda s/(na)$ 로 좁아진다.` }
    ]
  },
  {
    id: 'ch6-3', no: '6.3', title: '얇은 막에서의 간섭', en: 'Thin Film', orig: '6.3',
    html: String.raw`
<p>비누막·기름막의 색은 막의 <b>윗면 A</b>에서 반사된 빛과 <b>아랫면 B</b>에서 반사되어 나온 빛의 간섭이다. 반사율이 작으면 두 광선만 생각하면 되고, 위상차는 두 가지로 정해진다.</p>
<figure class="figi"><img src="assets/img/ch6/fig130.jpg" alt="얇은 막에서의 간섭: 두께 d, 굴절률 n0 n1 n2, 반사점 A와 B" loading="lazy"><figcaption>[그림 6-8] 얇은 막에서의 간섭 (원고)</figcaption></figure>
<h3 class="sub">① 경로차</h3>
<div class="eqbox">$$\Delta=n_1\left(\overline{AB}+\overline{BC}\right)-n_0\overline{AD}=2n_1d\cos\theta_t,\qquad \delta=\frac{4\pi}{\lambda}n_1d\cos\theta_t\tag{6-29, 6-30}$$</div>
<h3 class="sub">② 반사에 의한 위상 변화</h3>
<p>굴절률이 <b>작은 매질에서 큰 매질로</b> 가다가 반사하면 위상이 $\pi$ 바뀐다(자유단·고정단 반사와 같은 논리).</p>
<table class="t"><tr><th>경우</th><th>굴절률 관계</th><th>반사 위상 변화</th><th>보강간섭 조건</th></tr>
<tr><td>1) 예: 유리 위 물막</td><td>$n_0\lt n_1\lt n_2$</td><td>A, B 모두 $\pi$</td><td rowspan="2">$2n_1d\cos\theta_t=m\lambda$</td></tr>
<tr><td>4)</td><td>$n_0\gt n_1\gt n_2$</td><td>둘 다 없음</td></tr>
<tr><td>2) 예: 공기 중 비누막</td><td>$n_0\lt n_1\gt n_2$</td><td>A에서만 $\pi$</td><td rowspan="2">$2n_1d\cos\theta_t=\left(m+\tfrac12\right)\lambda$</td></tr>
<tr><td>3)</td><td>$n_0\gt n_1\lt n_2$</td><td>B에서만 $\pi$</td></tr></table>
<p>상쇄간섭 조건은 각각 서로 맞바뀐다. 반사 위상 변화가 "한 번"이면 반파장이 덧붙는다고 기억하면 된다.</p>
<div class="key"><b class="t">비누막이 위에서부터 검게 보이는 이유</b>세워 둔 비누막은 중력으로 흘러내려 위가 얇다. 두께가 0에 가까우면 경로차는 0이지만 A에서만 $\pi$ 의 위상 변화가 있어 <b>상쇄간섭</b>이 일어나므로 검게 보인다. 아래로 갈수록 두꺼워져 검정 → 파랑 → 초록 → 빨강의 띠가 나타난다.</div>
<h3 class="sub">6.3.2 박막에서의 다중반사</h3>
<p>면의 반사율을 무시할 수 없으면 막 안에서 여러 번 반사된 빛을 모두 더해야 한다. Fresnel 반사계수 $r_{01},r_{12}$ 와 무한등비급수를 쓰면</p>
<div class="eqbox">$$\bar R=\frac{r_{01}+r_{12}e^{i\delta}}{1+r_{01}r_{12}e^{i\delta}},\qquad R=|\bar R|^2=\frac{r_{01}^2+r_{12}^2+2r_{01}r_{12}\cos\delta}{1+r_{01}^2r_{12}^2+2r_{01}r_{12}\cos\delta}\tag{6-33, 6-36}$$</div>
<p>수직 입사에서는 $r_{01}=\dfrac{n_0-n_1}{n_0+n_1}$, $r_{12}=\dfrac{n_1-n_2}{n_1+n_2}$, $\delta=\dfrac{4\pi n_1d}{\lambda}$ 이다. 두께가 바뀌면 반사율이 최대가 되는 파장이 바뀌므로, 위치마다 두께가 다른 나비 날개는 여러 색으로 보이고, $\delta$ 가 보는 각도에 따라 변하므로 공작 깃털의 색은 각도에 따라 바뀐다.</p>
<h3 class="sub">무반사 코팅</h3>
<p>유리 한 면의 반사율은 약 4%이다. 광학적 두께가 $\lambda/4$ 인 막을 입히면($\delta=\pi$)</p>
<div class="eqbox">$$R=\left(\frac{n_0n_2-n_1^2}{n_0n_2+n_1^2}\right)^2\ \Rightarrow\ R=0\ \text{이려면}\ n_1=\sqrt{n_0n_2}\tag{6-38, 6-39}$$</div>
<p>공기($n_0=1$)와 유리($n_2=1.52$)라면 $n_1\approx1.23$ 이 이상적이다. 실제로는 이 값의 물질을 얻기 어려워 $\mathrm{MgF_2}$($n=1.38$)를 쓰며, 설계 파장에서 반사율이 약 4.3%에서 약 1.3%로 줄어든다($R=\left(\frac{1.52-1.38^2}{1.52+1.38^2}\right)^2\approx0.013$). 설계 파장에서 벗어난 청색·적색의 반사가 상대적으로 커서 코팅 렌즈는 약간 보랏빛(청+적)을 띤다.</p>
<p class="note">원고에는 $n_2=1.52$ 일 때 이상적인 막의 굴절률이 1.22 로 되어 있으나 $\sqrt{1.52}\approx1.233$ 이다(1.22 는 $n_2\approx1.49$ 에 해당). 또 MgF₂ 코팅 후 반사율 "1%" 는 어림값이며 설계 파장에서 계산하면 약 1.3% 이다.</p>
<p class="note">원고의 엑셀 계산 프로그램 두 개(그림 6-12, 6-13)는 아래 "다중반사 반사율" 실험대로 대체하였다.</p>`,
    sims: ['thinfilm', 'multilayer'],
    quiz: [
      { q: '공기 중의 비누막(n = 1.33)에 수직으로 빛을 비출 때, 반사광이 보강간섭하는 조건은?', opts: ['$2nd=m\\lambda$', '$2nd=(m+\\tfrac12)\\lambda$', '$nd=m\\lambda$', '$2d=m\\lambda/n$'], a: 1,
        why: String.raw`$n_0\lt n_1\gt n_2$ 이므로 윗면 반사에서만 $\pi$ 가 바뀐다. 반파장이 덧붙어 $2nd=(m+\tfrac12)\lambda$ 일 때 보강된다.` },
      { q: String.raw`유리(1.52)에 MgF$_2$(1.38)를 550 nm용 무반사 코팅할 때 최소 두께는?`, opts: ['약 50 nm', '약 100 nm', '약 200 nm', '약 400 nm'], a: 1,
        why: String.raw`$n_0\lt n_1\lt n_2$ 라 두 반사 모두 $\pi$ 가 바뀌므로 상쇄 조건은 $2n_1d=\lambda/2$, 곧 $d=\lambda/(4n_1)=550/(4\times1.38)\approx99.6\ \mathrm{nm}$.` }
    ]
  },
  {
    id: 'ch6-4', no: '6.4', title: '뉴턴링', en: "Newton's Ring", orig: '6.4',
    html: String.raw`
<p>곡률반경이 큰 렌즈를 평평한 유리판 위에 올려 단색광을 비추면, 렌즈와 판 사이의 얇은 <b>공기 쐐기</b> 때문에 동심원 무늬가 생긴다.</p>
<figure class="figi"><img src="assets/img/ch6/fig135.jpg" alt="뉴턴링 실험 기하: 곡률반경 R, 공기층 두께 t, 반경 x" loading="lazy"><figcaption>[그림 6-14] 뉴턴링 실험 (원고)</figcaption></figure>
<p>접점에서 반경 $x$ 인 곳의 공기층 두께를 $t$ 라 하면 피타고라스 정리와 $R\gg t$ 근사로</p>
<div class="eqbox">$$R^2=x^2+(R-t)^2\ \Rightarrow\ x^2\approx2Rt,\qquad t=\frac{x^2}{2R}\tag{6-40 ~ 6-42}$$</div>
<p>경로차는 $2t$ 이고, <b>아래 유리판에서 반사된 빛만</b> $\pi$ 가 바뀐다(공기→유리). 따라서 반사광에서</p>
<table class="t"><tr><th>어두운 고리</th><td>$2t=\dfrac{x^2}{R}=m\lambda$ &nbsp;→&nbsp; $x_m=\sqrt{m\lambda R}$</td></tr><tr><th>밝은 고리</th><td>$\dfrac{x^2}{R}=\left(m+\tfrac12\right)\lambda$</td></tr></table>
<p>중심($m=0$, $t=0$)은 <b>어둡다</b>. 고리 반경은 $\sqrt m$ 에 비례하므로 바깥으로 갈수록 고리 간격이 촘촘해진다.</p>
<p>틈을 굴절률 $n$ 인 물질로 채우면 <b>광경로차</b> $2nt$ 를 써야 하므로 밝은 고리 조건은 $2nt=\left(m+\tfrac12\right)\lambda$ 가 되고, 고리 반경은 $1/\sqrt n$ 배로 줄어든다.</p>`,
    sims: ['newton'],
    quiz: [
      { q: '반사광으로 본 뉴턴링의 중심이 어두운 까닭은?', opts: ['렌즈 중심이 빛을 흡수하므로', '두께가 0이라 경로차가 없고 한 반사에서만 π가 바뀌므로', '중심에서 회절이 일어나므로', '렌즈 중심의 곡률이 가장 크므로'], a: 1,
        why: '경로차 0 에 반파장 위상 변화 한 번이 더해져 상쇄간섭이 된다. 투과광으로 보면 반대로 중심이 밝다.' },
      { q: String.raw`$m$ 번째 어두운 고리의 반경은 $m$ 에 어떻게 의존하는가?`, opts: ['$m$ 에 비례', '$\\sqrt m$ 에 비례', '$m^2$ 에 비례', '$m$ 과 무관'], a: 1,
        why: String.raw`$x_m=\sqrt{m\lambda R}$. 그래서 바깥쪽 고리일수록 간격이 좁아진다.` }
    ]
  },
  {
    id: 'ch6-5', no: '6.5', title: '마이컬슨 간섭계', en: 'Michelson Interferometer', orig: '6.5',
    html: String.raw`
<p>1880년경 마이컬슨이 만든 간섭계는 거리를 <b>빛의 파장 단위</b>로 잰다. 반투명 거울 O가 빛을 둘로 나누어 거울 $M_1$, $M_2$ 로 보내고, 되돌아온 두 빛이 스크린에서 다시 만난다. 보정판 C는 두 경로가 유리를 같은 횟수(세 번)만큼 지나게 하여 광경로를 정확히 맞추므로, 이 조건에서는 <b>백색광</b>으로도 무늬가 생긴다.</p>
<figure class="figi"><img src="assets/img/ch6/fig136.jpg" alt="마이컬슨 간섭계 구성: 광원, 반투명 거울 O, 보정판 C, 거울 M1과 M2, 스크린" loading="lazy"><figcaption>[그림 6-15] 마이컬슨 간섭계 (원고)</figcaption></figure>
<p>$M_2$ 를 $d$ 만큼 움직이면 빛이 왕복하므로 경로차는 $2d$ 만큼 변한다. $\lambda/4$ 이동 → 경로차 $\lambda/2$ → 밝은 무늬가 어두운 무늬로 바뀐다. 따라서 무늬 하나가 지나갈 때마다 거울은 $\lambda/2$ 움직인 것이고, 지나간(솟아나거나 꺼진) 밝은 무늬 수를 $N$ 이라 하면</p>
<div class="eqbox">$$d=\frac{1}{2}N\lambda\tag{6-44}$$</div>
<div class="key"><b class="t">무늬가 원형인 이유</b>스크린의 각 점은 광축과 각 $\theta$ 를 이루는 빛에 해당하고, 그 경로차는 $2d\cos\theta$ 이다. 같은 $\theta$ 끼리 같은 밝기를 가지므로 동심원이 된다. $d$ 가 커지면 중심에서 고리가 <b>솟아나고</b>, 줄어들면 중심으로 <b>빨려 든다</b>.</div>`,
    sims: ['michelson'],
    quiz: [
      { q: 'He-Ne 레이저(632.8 nm)로 거울을 움직였더니 밝은 무늬 100개가 지나갔다. 거울의 이동 거리는?', opts: ['15.8 μm', '31.6 μm', '63.3 μm', '126.6 μm'], a: 1,
        why: String.raw`$d=N\lambda/2=100\times632.8\ \mathrm{nm}/2=31.64\ \mu\mathrm m$.` }
    ]
  },
  {
    id: 'ch6-6', no: '6.6', title: '가간섭성', en: 'Coherence', orig: '6.6',
    html: String.raw`
<p>두 점파원(이중 슬릿의 두 슬릿)이 있을 때 간섭무늬가 보이는지는 두 파원의 <b>위상차가 시간에 대해 일정한가</b>에 달려 있다.</p>
<table class="t"><tr><th>두 파원의 상태</th><th>마디선</th><th>간섭무늬</th></tr>
<tr><td>진동수 같음, 위상 같음</td><td>고정</td><td>보임</td></tr>
<tr><td>진동수 같음, 위상 다름(일정)</td><td>고정(위치만 이동)</td><td>보임</td></tr>
<tr><td>진동수 다름</td><td>계속 움직임</td><td>시간평균하면 사라짐</td></tr>
<tr><td>위상이 무작위로 변함</td><td>매우 빠르게 무질서하게 이동</td><td>보이지 않음</td></tr></table>
<p><b>가간섭성(coherence)</b>은 일정한 시간 간격 동안 빛의 위상차가 일정하게 유지되는 정도이다. 가간섭성이 좋은 빛일수록 간섭무늬를 잘 만든다.</p>
<table class="t"><tr><th>시간 가간섭성</th><td>한 파열(wave train)이 위상을 유지하는 길이가 <b>가간섭 길이</b> $l_c$, 이를 빛의 속력으로 나눈 값이 <b>가간섭 시간</b> $\tau_c=l_c/c$. 두 경로의 광경로차가 $l_c$ 를 넘으면 무늬가 사라진다. 예: 나트륨등은 $l_c\approx3\ \mathrm{mm}$ 라서, 한쪽 경로에 수 mm 유리판을 넣으면 무늬가 없어진다.</td></tr>
<tr><th>공간 가간섭성</th><td>광원의 서로 다른 지점에서 나온 빛 사이의 위상 관계가 일정한 정도. 영의 실험의 단일 슬릿은 광원을 작게 만들어 공간 가간섭성을 높인다. 백열등 같은 광원은 단일 슬릿 없이는 무늬를 만들지 못한다.</td></tr></table>
<div class="key"><b class="t">연결</b>6.2.2(광원의 크기) ↔ 공간 가간섭성, 6.5(마이컬슨 간섭계의 경로차) ↔ 시간 가간섭성. 레이저의 가간섭성은 9.6절에서 다시 다룬다.</div>`,
    sims: ['coherence'],
    quiz: [
      { q: '두 파원의 진동수가 약간 다를 때 스크린에 고정된 간섭무늬가 보이지 않는 가장 직접적인 이유는?', opts: ['진폭이 달라지기 때문', '위상차가 시간에 따라 계속 변해 무늬가 움직이기 때문', '파장이 짧아지기 때문', '두 파동이 서로 흡수하기 때문'], a: 1,
        why: String.raw`$\delta(t)=(\omega_1-\omega_2)t+\cdots$ 가 계속 변하므로 무늬가 흘러가고, 눈이나 검출기가 시간평균하면 $\langle\cos\delta\rangle\to0$ 이 된다.` }
    ]
  }],
  problems: [
    { id: 'p6-1', sec: '6.1', title: '세기가 다른 두 빛의 간섭', level: '기본',
      body: String.raw`세기가 각각 $I_0$, $4I_0$ 인 두 결맞은 단색광이 같은 편광으로 겹친다. (가) 최대 세기와 최소 세기를 구하고, (나) 무늬의 가시도 $V$ 를 구하시오. (다) 두 빛의 세기가 같을 때와 비교하여 무늬의 뚜렷함을 논하시오.`,
      points: [String.raw`$I_{\max}=(\sqrt{I_1}+\sqrt{I_2})^2=9I_0$, $I_{\min}=(\sqrt{I_1}-\sqrt{I_2})^2=I_0$`, String.raw`$V=(9-1)/(9+1)=0.8$`, '세기가 같으면 I_min = 0 이라 V = 1 로 가장 뚜렷하다. 세기 차이가 클수록 어두운 무늬가 완전히 어두워지지 않는다.'] },
    { id: 'p6-2', sec: '6.2', title: '영의 실험과 운모 박편', level: '기본',
      body: String.raw`(가) $\lambda=600\ \mathrm{nm}$, 슬릿 간격 $a=0.20\ \mathrm{mm}$, 스크린 거리 $s=1.5\ \mathrm m$ 일 때 무늬 간격을 구하시오. (나) 같은 장치에서 $\lambda=550\ \mathrm{nm}$ 의 빛을 쓰고 한쪽 슬릿을 굴절률 1.58 인 얇은 운모 박편으로 덮었더니 중앙 밝은 무늬가 7개 무늬만큼 이동하였다. 박편의 두께를 구하고, 무늬가 어느 쪽으로 이동하는지 설명하시오.`,
      points: [String.raw`(가) $\Delta x=\lambda s/a=4.5\ \mathrm{mm}$`, String.raw`(나) 추가 광경로 $(n-1)t=7\lambda$ → $t=7(550\ \mathrm{nm})/0.58\approx6.6\ \mu\mathrm m$`, '박편을 덮은 슬릿 쪽 경로가 광학적으로 길어지므로, 경로차 0 인 중앙 무늬는 박편을 덮은 슬릿 쪽으로 이동한다.'] },
    { id: 'p6-3', sec: '6.2.2', title: '두 점광원과 무늬의 소멸', level: '심화',
      body: String.raw`이중 슬릿(간격 $a=0.50\ \mathrm{mm}$) 앞 $L=0.50\ \mathrm m$ 위치에, 광축에 수직한 방향으로 간격 $b$ 만큼 떨어진 두 점광원 $P_1$, $P_2$ 가 있다($\lambda=500\ \mathrm{nm}$, 두 광원은 서로 결맞지 않음). 스크린에서 간섭무늬가 사라지는 가장 작은 $b$ 를 구하고, 그 까닭을 원고의 그림 6-6 논리로 설명하시오.`,
      points: [String.raw`광원이 축에서 $b$ 벗어나면 두 슬릿까지의 경로차가 $a\,(b/L)$ 만큼 생겨 무늬 전체가 이동한다.`, String.raw`$P_2$ 무늬의 극소가 $P_1$ 무늬의 극대에 오려면 $a b/L=\lambda/2$ → $b=\lambda L/(2a)=0.25\ \mathrm{mm}$`, '결맞지 않은 두 광원의 무늬는 세기로 더해지므로 극대와 극소가 겹쳐 균일한 밝기가 된다 → 단일 슬릿으로 광원을 작게 만드는 이유(공간 가간섭성).'] },
    { id: 'p6-4', sec: '6.3', title: '비누막의 색', level: '기본',
      body: String.raw`공기 중에 있는 두께 $320\ \mathrm{nm}$, 굴절률 1.33 의 비누막에 백색광을 수직으로 비춘다. 반사광에서 가장 강하게 보이는 가시광 파장과 가장 약하게 보이는 가시광 파장을 구하고, 막이 어떤 색으로 보일지 예측하시오.`,
      points: [String.raw`공기–비누–공기: 윗면 반사에서만 $\pi$ → 보강 $2nd=(m+\tfrac12)\lambda$`, String.raw`$2nd=851.2\ \mathrm{nm}$ → 보강 $\lambda=1702,\ 567,\ 340\ \mathrm{nm}$ 중 가시광은 약 567 nm`, String.raw`상쇄 $2nd=m\lambda$ → 851, 426 nm 중 가시광은 약 426 nm(보라)`, '황록색 계열로 보인다(실험대의 박막 색 시뮬레이션으로 확인).'] },
    { id: 'p6-5', sec: '6.3.2', title: '무반사 코팅 설계', level: '심화',
      body: String.raw`유리($n_2=1.52$) 렌즈에 $\mathrm{MgF_2}$($n_1=1.38$)를 입혀 $550\ \mathrm{nm}$ 에서 반사를 줄이려 한다. (가) 최소 막 두께를 구하시오. (나) 코팅 전과 후의 수직 입사 반사율을 각각 구하시오. (다) 반사율을 0 으로 만드는 이상적인 막의 굴절률을 구하고, 실제 코팅 렌즈가 보랏빛을 띠는 이유를 설명하시오.`,
      points: [String.raw`(가) 두 반사 모두 $\pi$ → $2n_1d=\lambda/2$, $d=\lambda/4n_1\approx99.6\ \mathrm{nm}$`, String.raw`(나) 코팅 전 $R=\left(\frac{1.52-1}{1.52+1}\right)^2\approx4.3\%$; 코팅 후 $R=\left(\frac{1.52-1.38^2}{1.52+1.38^2}\right)^2\approx1.3\%$`, String.raw`(다) $n_1=\sqrt{1.52}\approx1.23$. 설계 파장(초록)에서 멀어진 청·적색의 반사율이 커져 보랏빛이 된다.`] },
    { id: 'p6-6', sec: '6.4', title: '뉴턴링으로 곡률반경 측정', level: '기본',
      body: String.raw`곡률반경 $R=2.0\ \mathrm m$ 인 평볼록렌즈로 나트륨등($589\ \mathrm{nm}$) 뉴턴링을 반사광으로 관찰한다. (가) 10 번째 어두운 고리의 반경을 구하시오. (나) 틈을 물($n=1.33$)로 채우면 이 반경은 얼마가 되는가? (다) 실험에서 렌즈를 살짝 눌러 접촉점이 완전히 닿지 않을 때 $x_m^2$–$m$ 그래프를 이용하면 왜 유리한지 설명하시오.`,
      points: [String.raw`(가) $x_m=\sqrt{m\lambda R}=\sqrt{10\times589\times10^{-9}\times2.0}\approx3.43\ \mathrm{mm}$`, String.raw`(나) $x_m=\sqrt{m\lambda R/n}\approx2.98\ \mathrm{mm}$`, String.raw`(다) 틈 $t_0$ 이 있으면 $x_m^2=R(m\lambda-2t_0)$ 이 되어 절편만 바뀌고 기울기 $R\lambda$ 는 그대로이므로, 기울기로 $R$ 을 구하면 접촉 상태의 오차가 제거된다.`] },
    { id: 'p6-7', sec: '6.5', title: '마이컬슨 간섭계로 길이·굴절률 측정', level: '심화',
      body: String.raw`He-Ne 레이저($632.8\ \mathrm{nm}$)를 쓴 마이컬슨 간섭계에서 (가) 거울 $M_2$ 를 옮기는 동안 밝은 무늬 250 개가 지나갔다. 이동 거리를 구하시오. (나) 한쪽 팔에 길이 $5.0\ \mathrm{cm}$ 인 진공 셀을 넣고 기체를 천천히 채웠더니 무늬 44 개가 지나갔다. 기체의 굴절률을 구하시오.`,
      points: [String.raw`(가) $d=N\lambda/2=250\times632.8/2\ \mathrm{nm}\approx79.1\ \mu\mathrm m$`, String.raw`(나) 빛이 셀을 왕복하므로 광경로 변화 $2L(n-1)=N\lambda$`, String.raw`$n-1=\dfrac{44\times632.8\times10^{-9}}{2\times0.050}\approx2.78\times10^{-4}$ → $n\approx1.00028$`] },
    { id: 'p6-8', sec: '6.6', title: '가간섭 길이와 유리판', level: '심화',
      body: String.raw`나트륨등의 가간섭 길이를 약 $3\ \mathrm{mm}$ 로 보자. (가) 가간섭 시간을 구하시오. (나) 영의 실험에서 한쪽 슬릿 앞에 굴절률 1.5 인 유리판을 놓을 때, 무늬가 사라지기 시작하는 대략적인 유리판 두께를 구하시오. (다) He-Ne 레이저로 같은 실험을 하면 결과가 어떻게 달라지는지 시간 가간섭성으로 설명하시오.`,
      points: [String.raw`(가) $\tau_c=l_c/c=3\times10^{-3}/3\times10^8=1\times10^{-11}\ \mathrm s$`, String.raw`(나) 추가 광경로 $(n-1)t\gtrsim l_c$ → $t\gtrsim6\ \mathrm{mm}$ (원고: "수 mm 유리판")`, '(다) 레이저는 가간섭 길이가 훨씬 길어(수십 cm 이상) 같은 유리판을 넣어도 무늬가 유지된다(무늬 위치만 이동).'] }
  ]
};
