/* 7장 프라운호퍼 회절 */
window.CH = window.CH || {};
window.CH[7] = {
  n: 7, title: '프라운호퍼 회절', en: 'Fraunhofer Diffraction',
  intro: String.raw`현미경·망원경·카메라의 상이 무한히 선명해질 수 없는 이유는 빛이 조리개와 렌즈를 지나며 <b>회절</b>하기 때문이다. 이 장은 호이겐스 원리로 슬릿 위의 점파원을 모두 더해 단일 슬릿의 $\left(\dfrac{\sin\beta}{\beta}\right)^2$, 이중·다중 슬릿의 $\left(\dfrac{\sin N\alpha}{\sin\alpha}\right)^2$, 원형 구멍의 에어리 원판을 차례로 구하고, 두 점을 구별하는 한계인 <b>레일리 분해능</b> $\theta=1.22\lambda/d$ 로 마무리한다.`,
  goals: ['회절 현상을 호이겐스 원리로 설명할 수 있다.', '프라운호퍼 회절과 프레넬 회절의 차이를 설명할 수 있다.', '단일·이중·다중 슬릿, 직사각형·원형 구멍의 프라운호퍼 회절 공식을 유도하고 무늬의 특성을 이해한다.', '분해능의 정의를 말할 수 있다.'],
  sections: [
  {
    id: 'ch7-1', no: '7.1', title: '호이겐스의 원리와 회절', en: "Huygens' principle", orig: '7.1',
    html: String.raw`
<p><b>회절</b>은 파동이 좁은 틈이나 장애물을 만나 그림자 영역까지 퍼지는 현상이다. 호이겐스 원리(1678): 파면 위의 모든 점은 새로운 구면파의 파원이고, 그 중첩이 다음 파면을 만든다. 점광원의 구면파는 거리에 반비례하여 약해진다.</p>
<div class="eqbox">$$E=\frac{E_0}{r}\sin(\omega t-kr),\qquad \omega=\frac{2\pi}{T},\quad k=\frac{2\pi}{\lambda}\tag{7-01, 7-02}$$</div>
<p>관측점이 고정되면 진폭 $E_0/r$ 은 일정하고 위상만 시간에 따라 변한다. 관측점이 움직이면 진폭과 위상이 함께 바뀐다. 회절 계산은 결국 "모든 점파원의 $\dfrac{E_0}{r}\sin(\omega t-kr)$ 를 더하는 일"이다.</p>`,
    sims: [],
    quiz: [
      { q: '호이겐스 원리로 회절무늬를 계산할 때 하는 일은?', opts: ['광선의 굴절각을 구한다', '틈 위 모든 점파원에서 온 파동을 중첩한다', '빛의 입자 수를 센다', '틈의 넓이만 고려한다'], a: 1, why: '틈 위의 각 점을 2차 파원으로 보고 관측점에서 위상까지 고려해 더한다(적분).' }
    ]
  },
  {
    id: 'ch7-2', no: '7.2', title: '프라운호퍼 회절과 프레넬 회절', en: 'Fraunhofer vs Fresnel', orig: '7.2',
    html: String.raw`
<table class="t"><tr><th></th><th>프라운호퍼 회절</th><th>프레넬 회절 (8장)</th></tr>
<tr><td>거리</td><td>광원–회절면, 회절면–스크린이 모두 멀다</td><td>어느 한쪽이라도 가깝다</td></tr>
<tr><td>파면</td><td>평면파로 근사</td><td>구면파로 다뤄야 함</td></tr>
<tr><td>계산</td><td>경로차가 위치에 대해 1차($x\sin\theta$) → 비교적 쉬움</td><td>경로차가 2차 항까지 → 프레넬 적분</td></tr>
<tr><td>무늬</td><td>거리를 바꾸면 크기만 비례해서 변함</td><td>거리에 따라 모양 자체가 변함</td></tr></table>
<p>엄밀하게는 언제나 구면파이지만, 실제 장치는 대부분 프라운호퍼 조건(또는 렌즈로 무한대를 만든 경우)이라 이 근사를 따로 공부한다. 대략 $L\gg b^2/\lambda$ 이면 프라운호퍼 조건이다.</p>`,
    sims: [],
    quiz: [
      { q: '폭 0.5 mm 슬릿, 파장 500 nm 에서 프라운호퍼 조건을 만족하려면 스크린은 대략 몇 m보다 멀어야 하나?', opts: ['0.05 m', '0.5 m', '5 m', '50 m'], a: 1, why: String.raw`$b^2/\lambda=(5\times10^{-4})^2/(5\times10^{-7})=0.5\ \mathrm m$. 이보다 충분히 멀거나 렌즈를 써야 한다.` }
    ]
  },
  {
    id: 'ch7-3', no: '7.3', title: '단일 슬릿', en: 'Single slit', orig: '7.3',
    html: String.raw`
<p>폭 $b$ 인 슬릿 위의 점파원을 적분하며 두 가지 근사를 쓴다. 진폭: $r_i\approx L$, 위상: 평행한 광선으로 보아 $r_i\approx L-x\sin\theta$. 그러면</p>
<div class="eqbox">$$E=\frac{E_0b}{L}\frac{\sin\beta}{\beta}\sin(\omega t-kL),\qquad \beta=\frac{kb}{2}\sin\theta=\frac{\pi b\sin\theta}{\lambda}\tag{7-06, 7-07}$$
$$I=I_{\theta=0}\left(\frac{\sin\beta}{\beta}\right)^2\tag{7-09}$$</div>
<table class="t"><tr><th>어두운 곳</th><td>$\sin\beta=0$, $\beta=\pm\pi,\pm2\pi,\cdots$ → $b\sin\theta=m\lambda$</td></tr>
<tr><th>밝은 곳</th><td>$\beta=\tan\beta$ → $\beta\approx1.43\pi,\ 2.46\pi,\cdots$ (어두운 곳의 정중앙보다 조금 안쪽), 세기 약 4.7%, 1.7%</td></tr>
<tr><th>중앙 극대 폭</th><td>$2\lambda L/b$ — 슬릿이 좁을수록 넓게 퍼진다</td></tr></table>
<h3 class="sub">직관: 슬릿을 둘로 나누기</h3>
<p>양 끝의 경로차 $b\sin\theta=\lambda$ 이면 슬릿을 위·아래 반으로 나눌 때 대응하는 점파원끼리 경로차가 $\lambda/2$ 이므로 모두 상쇄된다. $2\lambda$ 이면 네 부분으로 나눠 같은 논리를 쓴다.</p>
<h3 class="sub">위상벡터(phasor) 방법</h3>
<p>슬릿을 같은 길이의 위상벡터 사슬로 나타내면, 중앙에서는 일직선(길이 $E_0$), 각도가 생기면 사슬이 원호로 휜다. 양 끝 위상차가 $2\beta$ 이고 호의 길이가 $E_0=2\beta R$, 현의 길이가 $E=2R\sin\beta$ 이므로</p>
<div class="eqbox">$$\frac{E}{E_0}=\frac{\sin\beta}{\beta}\tag{7-12}$$</div>
<p>위상차가 $2\pi$ 가 되면 사슬이 원을 한 바퀴 닫아 합이 0(어두운 곳)이 된다.</p>`,
    sims: ['phasor', 'fraun'],
    quiz: [
      { q: '파장 600 nm, 슬릿 폭 0.10 mm, 스크린 거리 2.0 m 일 때 중앙 밝은 무늬의 폭은?', opts: ['6 mm', '12 mm', '24 mm', '48 mm'], a: 2, why: String.raw`첫 어두운 곳 $x=\lambda L/b=12\ \mathrm{mm}$ 이므로 중앙 극대 폭은 24 mm.` },
      { q: '위상벡터 사슬이 원을 정확히 한 바퀴 닫을 때 양 끝 점파원의 경로차는?', opts: ['λ/2', 'λ', '3λ/2', '2λ'], a: 1, why: String.raw`양 끝 위상차 $2\beta=2\pi$ → 경로차 $\lambda$, 곧 첫 번째 어두운 곳이다.` }
    ]
  },
  {
    id: 'ch7-4', no: '7.4', title: '이중 슬릿', en: 'Double slit', orig: '7.4',
    html: String.raw`
<p>폭 $b$, 중심 간격 $a$ 인 두 슬릿의 적분을 더하면</p>
<div class="eqbox">$$I=4I_{\theta=0}\left(\frac{\sin\beta}{\beta}\right)^2\cos^2\alpha,\qquad \beta=\frac{kb}{2}\sin\theta,\quad \alpha=\frac{ka}{2}\sin\theta\tag{7-15}$$</div>
<table class="t"><tr><th>$b\to0$</th><td>$I=4I_0\cos^2\alpha$ — 6장 영의 간섭</td></tr><tr><th>$a\to0$</th><td>$I=4I_0(\sin\beta/\beta)^2$ — 단일 슬릿</td></tr></table>
<p>곧 이중 슬릿 무늬 = <b>간섭 무늬 × 단일 슬릿 회절 포락선</b>. 무늬 간격은 $\lambda L/a$ 로 $a$ 가 정하고, 포락선의 폭은 $b$ 가 정한다.</p>
<h3 class="sub">사라진 극대점(missing order)</h3>
<p>간섭 극대 $a\sin\theta=m\lambda$ 와 회절 극소 $b\sin\theta=n\lambda$ 가 겹치는 곳은 0 이 된다.</p>
<div class="eqbox">$$\frac ma=\frac nb\qquad(n\ne0)$$</div>
<p>예: $a=3b$ 이면 $m=\pm3,\pm6,\cdots$ 의 밝은 무늬가 사라지고, 중앙 포락선 안에 무늬 5개($m=0,\pm1,\pm2$)가 보인다.</p>
<div class="key"><b class="t">한쪽 슬릿 앞에 유리를 두면 · 점광원이 필요한 이유</b>유리는 그 슬릿의 초기 위상을 바꾸어 무늬 전체를 옮긴다(6장 문제의 운모 박편). 광원이 크면 광원의 각 점이 어긋난 무늬를 만들어 겹치므로, 이중 슬릿 앞의 단일 슬릿 폭을 줄일수록 무늬가 뚜렷해진다(그림 7-24~7-28, 6.2.2·6.6절의 공간 가간섭성).</div>`,
    sims: ['fraun'],
    quiz: [
      { q: '슬릿 폭 b = 0.05 mm, 간격 a = 0.20 mm 인 이중 슬릿에서 처음으로 사라지는 밝은 무늬의 차수는?', opts: ['2차', '3차', '4차', '사라지지 않는다'], a: 2, why: String.raw`$m/a=n/b$ → $m=n\,a/b=4n$ → $m=\pm4$ 가 처음 사라진다. 중앙 포락선 안에는 $m=0,\pm1,\pm2,\pm3$ 의 7개가 보인다.` }
    ]
  },
  {
    id: 'ch7-5', no: '7.5', title: '다중 슬릿 (회절격자)', en: 'Multiple slits', orig: '7.5',
    html: String.raw`
<div class="eqbox">$$I(\theta)=I_{\theta=0}\left(\frac{\sin\beta}{\beta}\right)^2\left(\frac{\sin N\alpha}{\sin\alpha}\right)^2\tag{7-19}$$</div>
<table class="t"><tr><th>주극대</th><td>$\alpha=0,\pm\pi,\pm2\pi,\cdots$ ($a\sin\theta=m\lambda$), 세기 $N^2$ 배</td></tr>
<tr><th>극소</th><td>$\alpha=\pm\dfrac{\pi}{N},\pm\dfrac{2\pi}{N},\cdots$ (단, $N$ 의 배수 제외) — 주극대 사이에 $N-1$ 개</td></tr>
<tr><th>부극대</th><td>주극대 사이에 $N-2$ 개, 매우 약함</td></tr></table>
<p>$N=1$ 이면 단일 슬릿, $N=2$ 이면 이중 슬릿 식과 같다. 슬릿 수가 늘수록 주극대의 위치는 그대로이고 <b>폭은 $1/N$ 로 좁아져</b> 날카로워진다. 그래서 회절격자는 파장을 정밀하게 가르는 분광 소자로 쓰인다(색마다 $a\sin\theta=m\lambda$ 의 각이 다름).</p>`,
    sims: ['fraun'],
    quiz: [
      { q: 'N = 6 인 다중 슬릿에서 이웃한 두 주극대 사이에 있는 극소의 개수는?', opts: ['4', '5', '6', '7'], a: 1, why: String.raw`$\alpha=\pi/6,\ 2\pi/6,\cdots,5\pi/6$ 의 $N-1=5$ 개. 부극대는 $N-2=4$ 개.` }
    ]
  },
  {
    id: 'ch7-6', no: '7.6', title: '직사각형 구멍', en: 'Rectangular aperture', orig: '7.6',
    html: String.raw`
<p>면적 요소 $dS=dx\,dy$ 를 직사각형 위에서 적분하면 두 방향의 단일 슬릿 결과가 곱해진다.</p>
<div class="eqbox">$$I(X,Y)\propto\left(\frac{\sin\alpha}{\alpha}\right)^2\left(\frac{\sin\beta}{\beta}\right)^2,\qquad \alpha=\frac{kaY}{2L},\quad \beta=\frac{kbX}{2L}\tag{7-23}$$</div>
<p>극소는 $\alpha=m\pi$, $\beta=n\pi$ 인 직선들 위에 있고, 무늬는 십자형으로 퍼진다. 중앙 극대의 크기는 <b>그 방향 구멍 폭에 반비례</b>한다 — 세로로 긴 구멍은 가로로 긴 무늬를 만든다. $a\to0$ 이면 단일 슬릿이 된다.</p>`,
    sims: ['aperture'],
    quiz: [
      { q: '가로 2 mm, 세로 0.5 mm 인 직사각형 구멍의 프라운호퍼 무늬 중앙 극대는 어떤 모양인가?', opts: ['가로로 긴 직사각형', '세로로 긴 직사각형', '정사각형', '원'], a: 1, why: '폭에 반비례하므로 좁은 세로 방향으로 4배 더 넓게 퍼져 세로로 긴 모양이 된다.' }
    ]
  },
  {
    id: 'ch7-7', no: '7.7', title: '원형 구멍', en: 'Circular aperture', orig: '7.7',
    html: String.raw`
<div class="eqbox">$$I(\theta)=I(0)\left[\frac{2J_1\!\left(k\frac d2\sin\theta\right)}{k\frac d2\sin\theta}\right]^2\tag{7-26}$$</div>
<p>$J_1$ 은 1차 베셀 함수이며, $J_1(v)=0$ 의 첫 근은 $v=3.83$ 이다($v=0$ 은 극대). 따라서 중앙의 밝은 원 — <b>에어리 원판</b>(통과한 빛의 약 84%) — 의 반지름은</p>
<div class="eqbox">$$k\frac d2\sin\theta=3.83\ \Rightarrow\ \sin\theta=1.22\frac{\lambda}{d},\qquad q\approx1.22\frac{L\lambda}{d}\tag{7-28}$$</div>
<p>구멍이 클수록, 파장이 짧을수록 에어리 원판이 작아져 빛이 작은 점에 모인다. 둘째 어두운 고리는 $v=7.02$ 에서 생긴다.</p>`,
    sims: ['aperture'],
    quiz: [
      { q: '지름 5.0 mm 인 렌즈(초점거리 50 mm)로 파장 500 nm 의 평행광을 모을 때 에어리 원판의 반지름은?', opts: ['1.2 μm', '6.1 μm', '12 μm', '61 μm'], a: 1, why: String.raw`$q=1.22\lambda f/d=1.22\times500\ \mathrm{nm}\times50/5=6.1\ \mu\mathrm m$.` }
    ]
  },
  {
    id: 'ch7-8', no: '7.8', title: '분해능', en: 'Resolving power', orig: '7.8',
    html: String.raw`
<p>가까운 두 점광원의 상은 각각 에어리 원판으로 퍼지므로 너무 가까우면 하나로 보인다. <b>레일리 기준</b>: 한 상의 중심이 다른 상의 첫 번째 어두운 고리에 놓일 때 "겨우 분해된다".</p>
<div class="eqbox">$$\theta_{\min}\approx1.22\frac{\lambda}{d}\tag{7-29}$$</div>
<p>이때 두 상 사이 세기는 봉우리의 약 73%로 내려간다. 망원경 대물렌즈·현미경·카메라·눈의 동공 모두 이 식으로 분해 한계를 어림한다(10장 현미경·망원경의 분해능).</p>`,
    sims: ['rayleigh'],
    quiz: [
      { q: '동공 지름 3 mm, 파장 550 nm 일 때 눈의 각분해능은?', opts: ['약 2 × 10⁻⁵ rad', '약 2 × 10⁻⁴ rad', '약 2 × 10⁻³ rad', '약 2 × 10⁻² rad'], a: 1, why: String.raw`$1.22\times550\times10^{-9}/3\times10^{-3}\approx2.2\times10^{-4}\ \mathrm{rad}$ (약 0.77′).` }
    ]
  }],
  problems: [
    { id: 'p7-1', sec: '7.3', title: '단일 슬릿 회절 무늬 (원고 가상실험 1)', level: '기본',
      body: String.raw`파장 600 nm 의 빛이 폭 0.10 mm 슬릿을 지나 2.0 m 떨어진 스크린에 무늬를 만든다. (가) 첫째·둘째 어두운 무늬의 위치, (나) 중앙 극대의 폭, (다) 슬릿 폭·파장·스크린 거리를 각각 두 배로 할 때 무늬 간격의 변화를 쓰시오.`,
      points: [String.raw`(가) $x_m=m\lambda L/b$: 12 mm, 24 mm`, '(나) 24 mm', String.raw`(다) 폭 2배 → 간격 1/2, 파장 2배 → 2배, 거리 2배 → 2배 ($x\propto\lambda L/b$)`] },
    { id: 'p7-2', sec: '7.3.3', title: '부극대의 위치와 세기', level: '심화',
      body: String.raw`단일 슬릿 세기 $I=I_0(\sin\beta/\beta)^2$ 에서 (가) 극값 조건이 $\sin\beta=0$ 또는 $\beta=\tan\beta$ 임을 보이시오. (나) $\beta=\tan\beta$ 의 첫 번째 양의 해를 그래프 또는 반복법으로 구하고, 그 위치가 두 어두운 곳의 정중앙($1.5\pi$)보다 안쪽인 이유를 설명하시오. (다) 첫 부극대의 상대 세기를 구하시오.`,
      points: [String.raw`(가) $dI/d\beta\propto\sin\beta(\beta\cos\beta-\sin\beta)/\beta^3=0$`, String.raw`(나) $\beta\approx4.493=1.430\pi$. $1/\beta^2$ 인자가 바깥으로 갈수록 줄어 극대를 안쪽으로 끌어당긴다`, String.raw`(다) $(\sin4.493/4.493)^2\approx0.047$ (약 4.7%)`] },
    { id: 'p7-3', sec: '7.4.4', title: '이중 슬릿과 사라진 극대', level: '기본',
      body: String.raw`폭 $b=0.05\ \mathrm{mm}$, 중심 간격 $a=0.20\ \mathrm{mm}$ 인 이중 슬릿에 파장 500 nm 를 비추고 2.0 m 거리에서 본다. (가) 간섭 무늬 간격, (나) 회절 포락선의 첫 극소 위치, (다) 중앙 포락선 안에 보이는 밝은 무늬의 수와 사라지는 차수를 구하시오. (라) 원고 가상실험 2의 질문 4: 이중 슬릿의 극대 위치가 영의 간섭 극대와 정확히 일치하지 않는 이유는?`,
      points: [String.raw`(가) $\lambda L/a=5\ \mathrm{mm}$`, String.raw`(나) $\lambda L/b=20\ \mathrm{mm}$`, String.raw`(다) $m=a/b\cdot n=4n$ 이 사라짐 → 중앙 포락선 안 $m=0,\pm1,\pm2,\pm3$ 의 7개`, '(라) 세기가 cos²α 와 기울어진 포락선 (sinβ/β)² 의 곱이라 극대가 포락선 중심 쪽으로 약간 밀린다. b → 0 이면 일치한다.'] },
    { id: 'p7-4', sec: '7.5', title: '회절격자의 주극대와 날카로움', level: '심화',
      body: String.raw`(가) 식 (7-19)에서 $\theta=0$ 의 세기가 $N^2I_{\theta=0}$ 임을 보이시오. (나) 주극대 옆 첫 극소까지의 각 거리가 $\Delta(\sin\theta)=\lambda/(Na)$ 임을 보이고, $N$ 이 클수록 무늬가 날카로워지는 이유를 쓰시오. (다) 1 mm 당 600 개의 홈이 있는 격자에 수직으로 빛을 비출 때, 파장 589.0 nm 와 589.6 nm 의 1차 회절각 차이를 구하시오.`,
      points: [String.raw`(가) $\alpha\to0$ 에서 $\sin N\alpha/\sin\alpha\to N$`, String.raw`(나) 주극대 $\alpha=m\pi$ 옆 극소 $\alpha=m\pi+\pi/N$ → $\Delta\alpha=\pi/N$, $\alpha=\pi a\sin\theta/\lambda$ 이므로 $\Delta\sin\theta=\lambda/(Na)$`, String.raw`(다) $a=1/600\ \mathrm{mm}$, $\sin\theta=\lambda/a$: 20.70°와 20.72° → 차이 약 0.022°($3.8\times10^{-4}$ rad)`] },
    { id: 'p7-5', sec: '7.8', title: '레일리 기준과 분해 거리', level: '기본',
      body: String.raw`(가) 동공 지름 3.0 mm, 파장 550 nm 일 때 사람 눈의 최소 분해각을 구하시오. (나) 간격 1.4 m 인 자동차 전조등 두 개를 구별할 수 있는 최대 거리는? (다) 지름 10 cm 망원경으로 같은 전조등을 구별할 수 있는 최대 거리는? (라) 실제로는 (나)보다 짧은 거리에서만 구별되는 이유를 쓰시오.`,
      points: [String.raw`(가) $\theta=1.22\times550\times10^{-9}/3\times10^{-3}\approx2.2\times10^{-4}\ \mathrm{rad}$`, String.raw`(나) $1.4/2.2\times10^{-4}\approx6.3\ \mathrm{km}$`, String.raw`(다) $\theta\approx6.7\times10^{-6}$ → 약 210 km`, '(라) 대기 흔들림, 눈의 수차, 망막 시세포 간격 등 회절 외의 한계'] }
  ]
};
