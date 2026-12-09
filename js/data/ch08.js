/* 8장 프레넬 회절 */
window.CH = window.CH || {};
window.CH[8] = {
  n: 8, title: '프레넬 회절', en: 'Fresnel Diffraction',
  intro: String.raw`광원이나 스크린이 회절면에 가까우면 파면의 곡률을 무시할 수 없고, 무늬는 프라운호퍼 회절보다 섬세하고 복잡해진다. 이 장은 정확한 적분 대신 파면을 <b>프레넬 반주기대</b>로 나누어 위상자를 더하는 방법으로 원형 구멍·원형 장애물(포아송 밝은 점)·구역판을 설명하고, 띠 분할의 진동곡선인 <b>코르뉴 나선</b>과 프레넬 적분으로 슬릿과 칼날 뒤의 무늬를 구한다.`,
  goals: ['프레넬 회절 무늬의 형성 과정을 이해하고 반주기대·진동곡선으로 해석하는 방법을 익힌다.', '원형 구멍(장애물), 직선 구멍(단일 슬릿), 반무한 장애물에 의한 프레넬 회절을 이해하고 수식을 전개할 수 있다.', '코르뉴 나선의 개념을 이해하고 이를 이용해 프레넬 회절 무늬를 해석할 수 있다.'],
  sections: [
  {
    id: 'ch8-1', no: '8.1', title: '프레넬 회절이란', en: 'What is Fresnel diffraction', orig: '8.1',
    html: String.raw`
<p>호이겐스–프레넬 원리: 파면 위 모든 점은 새 구면파의 파원이고, 그 중첩이 다음 파면을 만든다. 그런데 2차파가 광원 쪽으로도 퍼진다면 실제와 맞지 않으므로, 진행 방향과 이루는 각 $\theta$ 에 따라 진폭을 줄이는 <b>경사인자</b>를 둔다(키르히호프 스칼라 회절 이론에서 유도).</p>
<div class="eqbox">$$K(\theta)=\frac12(1+\cos\theta)\tag{8-01}$$</div>
<p>앞 방향($\theta=0$)은 $K=1$, 뒤 방향($\theta=180^\circ$)은 $K=0$ 이다.</p>`,
    sims: [],
    quiz: [
      { q: '경사인자 K(θ)가 필요한 이유는?', opts: ['파장이 바뀌기 때문', '2차파가 광원 쪽(뒤)으로 전파되지 않도록 하기 위해', '빛의 속력이 각도에 따라 달라서', '편광 때문'], a: 1, why: 'K(180°) = 0 이므로 뒤로 가는 2차파를 없앤다.' }
    ]
  },
  {
    id: 'ch8-2', no: '8.2', title: '프레넬 반주기대', en: 'Half-period zones', orig: '8.2',
    html: String.raw`
<p>파면을 관측점 B까지의 거리가 $\lambda/2$ 씩 차이 나는 고리로 나눈 것이 <b>반주기대</b>이다. 광원–파면 $r_a$, 파면–관측점 $r_b$ 일 때 반지름 $r$ 인 점의 추가 경로는 $\delta\approx\dfrac{r^2}2\left(\dfrac1{r_a}+\dfrac1{r_b}\right)$ 이므로</p>
<div class="eqbox">$$r_m^2=m\lambda\frac{r_ar_b}{r_a+r_b},\qquad S_m=\pi(r_m^2-r_{m-1}^2)=\pi\lambda\frac{r_ar_b}{r_a+r_b}\tag{8-08, 8-09}$$</div>
<p>모든 반주기대의 <b>넓이가 같다</b>. 이웃한 대끼리는 위상이 반대이고, 진폭은 경사인자 때문에 천천히 줄어든다.</p>
<div class="eqbox">$$E=E_1-E_2+E_3-\cdots\pm E_m\approx\frac{E_1}2\pm\frac{E_m}2\ \ (m\ \text{홀/짝}),\qquad E_{\text{전체}}\approx\frac{E_1}{2}\tag{8-13 ~ 8-15}$$</div>
<p>곧 가리는 것이 없을 때의 진폭은 첫 반주기대 하나의 <b>절반</b>이다. 첫 반주기대만 열어 두면 진폭은 2배, 세기는 <b>4배</b>가 된다.</p>`,
    sims: ['zones'],
    quiz: [
      { q: '평면파(r_a → ∞), 파장 500 nm, 관측점까지 1 m 일 때 첫 반주기대의 반지름은?', opts: ['0.22 mm', '0.71 mm', '1.0 mm', '2.2 mm'], a: 1, why: String.raw`$r_1=\sqrt{\lambda r_b}=\sqrt{5\times10^{-7}\times1}\approx7.1\times10^{-4}\ \mathrm m$.` }
    ]
  },
  {
    id: 'ch8-3', no: '8.3', title: '원형 구멍과 장애물', en: 'Circular aperture & disc', orig: '8.3',
    html: String.raw`
<p>관측점에서 본 구멍 안 반주기대의 수는</p>
<div class="eqbox">$$m\approx\frac{\pi r^2}{S}=\frac{(r_a+r_b)r^2}{r_ar_b\lambda}\tag{8-19}$$</div>
<table class="t"><tr><th>$m$ 홀수</th><td>$E\approx E_1$ → 세기는 가리지 않을 때의 약 4배(밝음)</td></tr><tr><th>$m$ 짝수</th><td>$E\approx0$ → 중심이 어두움</td></tr></table>
<p>예: $r_a=r_b=4\ \mathrm m$, $\lambda=500\ \mathrm{nm}$, $r=\sqrt2\ \mathrm{mm}$ → $m=2$ (중심이 어두움). 관측점을 앞뒤로 옮기면 $m$ 이 바뀌어 중심이 밝아졌다 어두워졌다 한다.</p>
<h3 class="sub">포아송의 밝은 점</h3>
<p>프랑스 학술원의 회절 현상 공모(1818년 공고, 1819년 심사)에서 심사위원 포아송은 프레넬의 파동 이론에 대해 "그렇다면 둥근 장애물 그림자 한가운데에 밝은 점이 생겨야 한다"며 반박했다. 함께 심사위원이던 아라고가 실험해 보니 실제로 밝은 점이 나타났고, 파동설은 오히려 더 큰 신뢰를 얻었다. 처음 $l$ 개 대를 가린 원판 뒤의 축 위 진폭은</p>
<div class="eqbox">$$E=E_{l+1}-E_{l+2}+\cdots\approx\frac{E_{l+1}}2\tag{8-21}$$</div>
<p>로 자유 전파 때와 거의 같다.</p>`,
    sims: ['zones'],
    quiz: [
      { q: '원형 구멍 안에 반주기대가 정확히 3개 들어 있을 때 축 위 관측점의 세기는 가리지 않을 때의 약 몇 배인가?', opts: ['0', '1', '2', '4'], a: 3, why: String.raw`홀수 → $E\approx E_1=2\times(E_1/2)$ → 세기 4배.` }
    ]
  },
  {
    id: 'ch8-4', no: '8.4', title: '구역판에 의한 집광', en: 'Zone plate', orig: '8.4',
    html: String.raw`
<p>짝수(또는 홀수) 번째 반주기대만 하나 건너 가리면 남은 대의 빛이 모두 같은 위상으로 더해진다. 처음 20개 대 가운데 홀수 10개만 열면</p>
<div class="eqbox">$$E=E_1+E_3+\cdots+E_{19}\approx10E_1=20\times\frac{E_1}{2}\tag{8-22}$$</div>
<p>진폭 20배, 세기 <b>400배</b>. 렌즈처럼 빛을 모으므로 <b>프레넬 구역판</b>이라 한다. 평면파에서 초점거리 $f$ 의 구역판은 $r_m=\sqrt{m\lambda f}$ 로 만든다(초점거리가 파장에 반비례 — 색수차가 크다).</p>`,
    sims: [],
    quiz: [
      { q: '파장 1 cm 마이크로파로 초점거리 1 m 인 구역판을 만들 때 첫째 경계의 반지름은?', opts: ['1 cm', '3.2 cm', '10 cm', '31.6 cm'], a: 2, why: String.raw`$r_1=\sqrt{\lambda f}=\sqrt{0.01\times1}=0.1\ \mathrm m$. 이후 $r_m=10\sqrt m\ \mathrm{cm}$.` }
    ]
  },
  {
    id: 'ch8-5', no: '8.5', title: '원형 분할의 진동곡선', en: 'Vibration curve (zones)', orig: '8.5',
    html: String.raw`
<p>첫 반주기대를 잘게 나눠 위상자를 이으면 반원이 되고, 대 하나마다 위상이 $\pi$ 씩 돌면서 경사인자 때문에 반지름이 조금씩 줄어든다. 대를 무한히 잘게 나누면 매끄럽게 감겨 들어가는 와선(진동곡선)이 되고, 전체 합은 시작점 $O$ 에서 와선의 중심 $O'$ 까지의 길이 — 곧 첫 반주기대 지름($\overline{OW_1}$)의 절반, $E_1/2$ 이다. 7장 프라운호퍼 위상벡터 사슬(진폭 일정)과 달리 길이가 점점 줄어드는 사슬이다.</p>`,
    sims: [],
    quiz: [
      { q: '원형 분할 진동곡선이 원이 아니라 안으로 감기는 와선인 이유는?', opts: ['반주기대 넓이가 줄어서', '경사인자 때문에 바깥 대의 진폭이 줄어서', '파장이 바뀌어서', '위상차가 없어서'], a: 1, why: '원형 반주기대는 넓이가 같으므로 진폭 감소는 경사인자에서 온다.' }
    ]
  },
  {
    id: 'ch8-6', no: '8.6', title: '직선 구멍과 띠 분할', en: 'Strip division', orig: '8.6',
    html: String.raw`
<p>슬릿처럼 직선 구멍에서는 파면을 슬릿과 나란한 <b>반주기띠</b>로 나눈다. 원형 대와 달리 띠의 폭(넓이)이 바깥으로 갈수록 빠르게 줄어들므로, 경사인자를 무시해도 진동곡선이 빠르게 감겨 들어가는 나선이 된다. 이것이 코르뉴 나선이다.</p>
<table class="t"><tr><th>원형 분할</th><td>대의 넓이 일정, 진폭 감소는 경사인자 → 천천히 감기는 와선</td></tr><tr><th>띠 분할</th><td>띠의 넓이가 급감 → 빠르게 감기는 코르뉴 나선, 두 끝점 W, W′ 로 수렴</td></tr></table>`,
    sims: [],
    quiz: [
      { q: '띠 분할의 진동곡선에서 경사인자를 무시해도 되는 이유는?', opts: ['경사인자가 항상 1이라서', '띠 넓이 감소 효과가 경사인자보다 훨씬 커서', '슬릿이 좁아서', '평면파라서'], a: 1, why: '바깥 반주기띠의 폭이 급격히 줄어 진폭 감소를 지배한다.' }
    ]
  },
  {
    id: 'ch8-7', no: '8.7', title: '코르뉴 나선과 프레넬 적분', en: "Cornu's spiral", orig: '8.7',
    html: String.raw`
<p>축에서 높이 $r$ 인 띠의 위상차를 차원 없는 변수 $\ell$ 로 나타내면 모든 $r_a,r_b,\lambda$ 에 같은 나선을 쓸 수 있다.</p>
<div class="eqbox">$$\delta=\frac{\pi}{2}\ell^2,\qquad \ell=r\sqrt{\frac{2(r_a+r_b)}{r_ar_b\lambda}}\ \xrightarrow{r_a\to\infty}\ r\sqrt{\frac{2}{r_b\lambda}}\tag{8-24 ~ 8-26}$$</div>
<p>나선의 접선이 $x$ 축과 이루는 각이 $\delta$ 이므로 $dx=\cos\delta\,d\ell$, $dy=\sin\delta\,d\ell$, 곧 나선 위의 점은 <b>프레넬 적분</b>이다.</p>
<div class="eqbox">$$C(\ell)=\int_0^{\ell}\cos\frac{\pi\ell'^2}{2}d\ell',\qquad S(\ell)=\int_0^{\ell}\sin\frac{\pi\ell'^2}{2}d\ell'$$</div>
<p>$\ell$ 은 나선을 따라 잰 호의 길이이고, $\ell\to\pm\infty$ 에서 $W(\tfrac12,\tfrac12)$, $W'(-\tfrac12,-\tfrac12)$ 로 수렴한다. 관측점의 진폭은 열린 구간 $\ell_1\sim\ell_2$ 에 해당하는 나선 위 두 점을 잇는 <b>현의 길이</b>이고, 가리는 것이 없을 때의 현 $\overline{W'W}=\sqrt2$ 가 기준(세기 $I_0$)이다.</p>
<div class="key"><b class="t">원고 예제</b>500 nm 평면파, 폭 4 mm 슬릿, 4 m 뒤 중심: $\ell=\pm2$. $C(2)=0.4882$, $S(2)=0.3434$ → 현의 길이 $2\sqrt{0.4882^2+0.3434^2}\approx1.19$ → $I=\dfrac{1.19^2}{2}I_0\approx0.71I_0$ (원고는 반올림해 $0.72I_0$).</div>`,
    sims: ['cornu'],
    quiz: [
      { q: '코르뉴 나선에서 슬릿이 없을 때(모든 띠가 열림) 관측점의 진폭에 해당하는 길이는?', opts: ['1/√2', '1', '√2', '2'], a: 2, why: String.raw`$W'(-\tfrac12,-\tfrac12)$ 에서 $W(\tfrac12,\tfrac12)$ 까지의 거리 $\sqrt2$ 가 자유 전파의 기준이다.` }
    ]
  },
  {
    id: 'ch8-9', no: '8.9', title: '반무한 장애물 (칼날 뒤의 그림자)', en: 'Straight edge', orig: '8.9',
    html: String.raw`
<p>담이나 칼날처럼 한쪽을 무한히 가린 경우, 관측점마다 열린 구간은 $\ell_1\sim+\infty$ 이다. 진폭은 나선 위 점 $\ell_1$ 에서 $W$ 까지의 현이다.</p>
<table class="t"><tr><th>관측점</th><th>현</th><th>세기</th></tr>
<tr><td>기하학적 그림자 경계 ($\ell_1=0$)</td><td>$\overline{OW}=1/\sqrt2$</td><td>$\dfrac{(1/\sqrt2)^2}{(\sqrt2)^2}I_0=\dfrac14I_0$</td></tr>
<tr><td>밝은 쪽 ($\ell_1<0$)</td><td>나선 아래쪽을 따라 돌며 길어졌다 짧아졌다</td><td>진동하며 $I_0$ 로 수렴, 최대 약 $1.37I_0$ ($\ell_1\approx-1.2$)</td></tr>
<tr><td>그림자 안 ($\ell_1>0$)</td><td>점점 짧아짐</td><td>단조롭게 0 으로 감소</td></tr></table>
<p>면도날을 팔 길이쯤 떨어진 작은 광원 앞에 두고 눈을 가까이 대면 가장자리 밝은 쪽에 가는 줄무늬가 보인다.</p>`,
    sims: ['cornu'],
    quiz: [
      { q: '칼날의 기하학적 그림자 경계선 위에서 빛의 세기는?', opts: ['0', 'I₀/4', 'I₀/2', 'I₀'], a: 1, why: String.raw`진폭 $1/\sqrt2$ 를 자유 전파 진폭 $\sqrt2$ 와 비교하면 $(1/2)^2=1/4$.` }
    ]
  }],
  problems: [
    { id: 'p8-1', sec: '8.2', title: '반주기대의 넓이가 같음을 보이기', level: '심화',
      body: String.raw`그림 8-4에서 광원 O–파면 $r_a$, 파면–관측점 B $r_b$ 일 때 (가) 축에서 $r$ 떨어진 점을 지나는 경로의 추가 길이가 $\delta\approx\dfrac{r^2}{2}\left(\dfrac1{r_a}+\dfrac1{r_b}\right)$ 임을 이항전개로 보이시오. (나) $m$ 번째 반주기대의 반지름과 넓이를 구하고 넓이가 $m$ 과 무관함을 보이시오. (다) 원고 확인문제: 반주기대를 하나 건너 가리면 관측점의 진폭은 어떻게 되는가?`,
      points: [String.raw`(가) $\sqrt{r_a^2+r^2}\approx r_a+\dfrac{r^2}{2r_a}$, $r_b$ 쪽도 같은 방법`, String.raw`(나) $\delta=m\lambda/2$ → $r_m^2=m\lambda\dfrac{r_ar_b}{r_a+r_b}$, $S_m=\pi(r_m^2-r_{m-1}^2)=\pi\lambda\dfrac{r_ar_b}{r_a+r_b}$`, String.raw`(다) 같은 위상의 대만 남아 $E\approx E_1+E_3+\cdots$ → 크게 증가(구역판)`] },
    { id: 'p8-2', sec: '8.3', title: '원형 구멍 중심의 명암', level: '기본',
      body: String.raw`파장 500 nm 점광원이 반지름 $\sqrt2$ mm 인 원형 구멍 뒤 4 m 에, 스크린이 앞 4 m 에 있다. (가) 구멍 안 반주기대의 수를 구하고 스크린 중심이 밝은지 어두운지 판단하시오. (나) 스크린을 구멍에 가까이 옮겨 중심이 처음으로 가장 밝아지는 거리 $r_b$ 를 구하시오.`,
      points: [String.raw`(가) $m=\dfrac{(4+4)(2\times10^{-6})}{4\times4\times5\times10^{-7}}=2$ → 짝수, 어두움`, String.raw`(나) $m=3$: $\dfrac{(4+r_b)\,2\times10^{-6}}{4r_b\times5\times10^{-7}}=3$ → $(4+r_b)=3r_b$ → $r_b=2\ \mathrm m$`] },
    { id: 'p8-3', sec: '8.4', title: '구역판 설계', level: '기본',
      body: String.raw`(가) 원고 확인문제: 파장 1 cm 마이크로파로 초점거리 1 m 인 구역판의 처음 다섯 경계의 반지름을 구하시오. (나) 홀수 대 10개만 열었을 때 초점의 세기가 가리지 않을 때의 몇 배인지 설명하시오. (다) 같은 구역판에 파장 2 cm 를 쓰면 초점거리는?`,
      points: [String.raw`(가) $r_m=\sqrt{m\lambda f}=10\sqrt m\ \mathrm{cm}$: 10, 14.1, 17.3, 20, 22.4 cm`, String.raw`(나) $E\approx10E_1$ vs $E_1/2$ → 진폭 20배, 세기 400배`, String.raw`(다) $f=r_m^2/(m\lambda)\propto1/\lambda$ → 0.5 m`] },
    { id: 'p8-4', sec: '8.7', title: '코르뉴 나선으로 슬릿 중심의 세기 구하기', level: '심화',
      body: String.raw`파장 500 nm 평면파가 폭 4 mm 인 슬릿에 입사하고 4 m 뒤에서 관측한다. (가) 슬릿 중심 정면에서 $\ell_1,\ell_2$ 를 구하시오. (나) $C(2)=0.4882$, $S(2)=0.3434$ 를 이용해 세기를 $I_0$ 로 나타내시오. (다) 관측 거리를 16 m 로 늘리면 $\ell$ 은 얼마가 되며, 무늬는 프라운호퍼 무늬에 가까워지는가? ($C(1)=0.7799$, $S(1)=0.4383$)`,
      points: [String.raw`(가) $\ell=r\sqrt{2/(r_b\lambda)}=\pm2$`, String.raw`(나) 현 $=2\sqrt{0.4882^2+0.3434^2}\approx1.19$ → $I\approx1.19^2/2\,I_0\approx0.71I_0$`, String.raw`(다) $\ell=\pm1$ → 현 $2\sqrt{0.7799^2+0.4383^2}\approx1.79$ → $I\approx1.60I_0$. $\ell$ 범위가 좁아질수록(먼 거리, $b^2/\lambda L$ 작음) 프라운호퍼 영역에 다가간다`] }
  ]
};
