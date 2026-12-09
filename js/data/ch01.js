/* 1장 광학의 역사와 수학적 개념 — 원고 핵심 요약 */
window.CH = window.CH || {};
window.CH[1] = {
  n: 1, title: '광학의 역사와 수학적 개념', en: 'History of Optics & Waves',
  intro: String.raw`빛을 <b>입자</b>로 볼 것인가 <b>파동</b>으로 볼 것인가는 17세기부터 20세기까지 광학을 이끈 질문이었다. 이 장은 그 흐름을 짚은 뒤, 이후 모든 장의 언어가 될 <b>파동함수</b>와 <b>파동방정식</b> $\dfrac{\partial^2u}{\partial x^2}=\dfrac{1}{v^2}\dfrac{\partial^2u}{\partial t^2}$ 을 세우고, Maxwell 방정식에서 같은 꼴의 식이 나와 빛이 전자기파임을 확인한다.`,
  goals: ['광학의 역사를 통해 광학의 발전 과정과 주요 개념을 익힌다.', '단조화 파동을 파동함수로 표현할 수 있다.', '일반적인 파동방정식과 전자기파의 파동방정식을 비교하여 빛이 전자기파의 일부임을 안다.'],
  sections: [
  {
    id: 'ch1-1', no: '1.1', title: '광학 역사의 개요', en: 'A brief history', orig: '1.1',
    html: String.raw`
<p>안경·확대경은 이론 없이 쓰이던 도구였고, 17세기 초 망원경과 현미경이 과학적 탐구의 도구가 되면서 빛에 대한 본격적인 연구가 시작되었다. 이후 빛의 본성에 대한 견해는 크게 세 번 바뀐다.</p>
<table class="t"><tr><th>시기</th><th>주된 견해</th><th>발달한 광학</th></tr>
<tr><td>17~18세기</td><td>입자설(뉴턴). 굴절 법칙을 바탕으로 광선 경로를 계산</td><td>기하광학</td></tr>
<tr><td>19세기</td><td>파동설(영의 간섭, 프레넬의 회절·편광 이론), 맥스웰의 전자기파</td><td>파동광학</td></tr>
<tr><td>20세기 이후</td><td>입자성과 파동성을 함께 가짐(광전효과)</td><td>양자광학</td></tr></table>
<h3 class="sub">연표로 보는 주요 사건</h3>
<table class="t stack"><thead><tr><th>연도</th><th>인물</th><th>내용</th></tr></thead><tbody>
<tr><td>고대</td><td>—</td><td>빛의 직진과 반사 법칙을 "가장 짧은 경로"로 설명</td></tr>
<tr><td>1590경</td><td>—</td><td>복합현미경 발명</td></tr>
<tr><td>1608</td><td>한스</td><td>망원경 발명</td></tr>
<tr><td>1621</td><td>스넬</td><td>굴절의 법칙(입사각과 굴절각의 관계)</td></tr>
<tr><td>1672</td><td>뉴턴</td><td>입자설, 프리즘에 의한 백색광의 분산</td></tr>
<tr><td>1678</td><td>호이겐스</td><td>호이겐스 원리 — 파면의 모든 점이 2차파의 파원</td></tr>
<tr><td>1801</td><td>영</td><td>이중 슬릿 간섭을 파동설로 설명</td></tr>
<tr><td>1816</td><td>프레넬</td><td>회절과 간섭의 파동 이론</td></tr>
<tr><td>1865</td><td>맥스웰</td><td>전자기파의 속력 = 빛의 속력 → 빛은 전자기파</td></tr>
<tr><td>1905</td><td>아인슈타인</td><td>광전효과로 빛의 입자성 제시, 양자물리학의 계기</td></tr>
<tr><td>1941</td><td>앤더슨</td><td>Kerr cell을 쓴 간섭계로 광속 측정(299,776 km/s)</td></tr></tbody></table>
<figure class="figi"><img src="assets/img/ch1/fig2.jpg" alt="호이겐스의 원리: 파면 위 각 점에서 나온 2차파의 포락면이 새 파면이 된다" loading="lazy"><figcaption>[그림 1-2] 호이겐스의 원리 (원고)</figcaption></figure>
<div class="key"><b class="t">교수 포인트</b>학생들이 흔히 "입자설은 틀렸고 파동설이 맞았다"로 정리하지만, 실제 흐름은 <b>설명 범위가 넓은 이론으로의 교체</b>(기하광학 → 파동광학 → 양자광학)이다. 기하광학은 파장이 장치보다 훨씬 작을 때의 근사로 지금도 3~5장의 기초가 된다.</div>`,
    sims: [],
    quiz: [
      { q: '빛의 파동설이 널리 받아들여지는 데 결정적이었던 19세기 초의 실험은?', opts: ['뉴턴의 프리즘 분산', '영의 이중 슬릿 간섭', '스넬의 굴절 실험', '광전효과 실험'], a: 1,
        why: '입자설로 설명할 수 없는 간섭무늬를 파동설로 설명하였다. 이어 프레넬이 회절·편광까지 파동 이론으로 정리하였다.' },
      { q: '광전효과가 광학사에서 가지는 의미로 가장 알맞은 것은?', opts: ['빛이 전자기파임을 증명하였다', '빛의 입자성을 다시 부각시켜 양자물리학의 계기가 되었다', '광속을 정밀하게 측정하였다', '굴절 법칙을 발견하였다'], a: 1,
        why: '1905년 아인슈타인은 광전효과로 빛의 입자성을 역설하였고, 이후 빛은 입자성과 파동성을 함께 가진다는 견해가 자리 잡았다.' }
    ]
  },
  {
    id: 'ch1-2', no: '1.2', title: '파동', en: 'Waves', orig: '1.2',
    html: String.raw`
<h3 class="sub">1.2.1 1차원 파동방정식</h3>
<p>모양이 변하지 않고 속력 $v$ 로 $+x$ 방향으로 진행하는 파동을, 파동과 함께 움직이는 좌표계(좌표 $\xi$)에서 보면 멈춰 있는 모양 $u=f(\xi)$ 이다. 두 좌표 사이에 $x=\xi+vt$ 이므로</p>
<div class="eqbox">$$u=f(x-vt)\ \ (+x\ \text{방향}),\qquad u=f(x+vt)\ \ (-x\ \text{방향})\tag{1-03, 1-04}$$</div>
<p>$z=x-vt$ 로 두고 연쇄법칙으로 두 번 미분하면 $\dfrac{\partial^2u}{\partial x^2}=f''$, $\dfrac{\partial^2u}{\partial t^2}=v^2f''$ 이므로</p>
<div class="eqbox">$$\frac{\partial^2u}{\partial x^2}=\frac{1}{v^2}\frac{\partial^2u}{\partial t^2}\tag{1-09}$$</div>
<p>파동방정식은 <b>선형</b>이므로 해의 합도 해이다. 따라서 1차원의 임의의 파동은 $u=c_1f(x-vt)+c_2g(x+vt)$ 로 쓸 수 있다. (6장 중첩의 원리의 수학적 뿌리)</p>
<h3 class="sub">1.2.2 단조화 파동의 파동함수</h3>
<table class="t"><tr><th>용어</th><th>뜻</th><th>관계</th></tr>
<tr><td>진폭 $A$</td><td>진동 중심에서 마루(골)까지</td><td></td></tr>
<tr><td>파장 $\lambda$</td><td>마루와 마루 사이 거리</td><td>$k=2\pi/\lambda$ (전파상수)</td></tr>
<tr><td>주기 $\tau$, 진동수 $f$</td><td>한 파장 진행 시간, 1초당 진동 수</td><td>$\omega=2\pi/\tau=2\pi f$ (각진동수)</td></tr>
<tr><td>속력 $v$</td><td></td><td>$v=f\lambda=\omega/k$</td></tr></table>
<div class="eqbox">$$u(x,t)=A\sin(kx-\omega t)\ \ (+x),\qquad u(x,t)=A\sin(kx+\omega t)\ \ (-x)\tag{1-11 ~ 1-13}$$</div>
<div class="key"><b class="t">원고 문제 1·2의 핵심</b>$\sin$ 함수는 위상이 $2\pi$ 늘 때마다 반복된다. 공간에서 $\lambda$ 만큼 갈 때 위상이 $2\pi$ 늘어야 하므로 $k\lambda=2\pi$, 시간에서 $\tau$ 만큼 지날 때 위상이 $2\pi$ 늘어야 하므로 $\omega\tau=2\pi$ 이다.</div>`,
    sims: ['travel'],
    quiz: [
      { q: String.raw`$u=0.02\sin(4\pi x-600\pi t)$ (SI 단위)인 파동의 속력과 진행 방향은?`, opts: ['150 m/s, +x 방향', '150 m/s, −x 방향', '300 m/s, +x 방향', '2400 m/s, +x 방향'], a: 0,
        why: String.raw`$k=4\pi$ → $\lambda=0.5\ \mathrm m$, $\omega=600\pi$ → $f=300\ \mathrm{Hz}$. $v=\omega/k=150\ \mathrm{m/s}$. $kx-\omega t$ 꼴이므로 $+x$ 방향.` },
      { q: '다음 중 1차원 파동방정식의 해가 아닌 것은? (v는 상수)', opts: ['$e^{-(x-vt)^2}$', '$\\sin(x+vt)$', '$(x-vt)^3$', '$\\sin x\\,\\cos(2vt)$'], a: 3,
        why: String.raw`$\sin x\cos(2vt)=\tfrac12[\sin(x+2vt)+\sin(x-2vt)]$ 는 속력 $2v$ 인 파동의 합이므로 속력 $v$ 의 파동방정식은 만족하지 않는다. 나머지는 $f(x\mp vt)$ 꼴이다.` }
    ]
  },
  {
    id: 'ch1-3', no: '1.3', title: '전자기 이론에서의 빛', en: 'Light as an EM wave', orig: '1.3',
    html: String.raw`
<p>전하와 전류가 없는 자유공간에서 Maxwell 방정식은</p>
<div class="eqbox">$$\nabla\cdot\mathbf E=0,\quad \nabla\cdot\mathbf B=0,\quad \nabla\times\mathbf E=-\frac{\partial\mathbf B}{\partial t},\quad \nabla\times\mathbf B=\mu_0\epsilon_0\frac{\partial\mathbf E}{\partial t}$$</div>
<p>패러데이 법칙에 curl을 취하고 $\nabla\times\nabla\times\mathbf E=\nabla(\nabla\cdot\mathbf E)-\nabla^2\mathbf E$ 와 앙페르–맥스웰 법칙을 쓰면</p>
<div class="eqbox">$$\nabla^2\mathbf E=\mu_0\epsilon_0\frac{\partial^2\mathbf E}{\partial t^2},\qquad \nabla^2\mathbf B=\mu_0\epsilon_0\frac{\partial^2\mathbf B}{\partial t^2}\tag{1-16, 1-17}$$</div>
<p>역학적 파동방정식(1-09)과 비교하면 전파 속력은</p>
<div class="eqbox">$$v=\frac{1}{\sqrt{\mu_0\epsilon_0}}=\frac{1}{\sqrt{(4\pi\times10^{-7})(8.85\times10^{-12})}}\approx3\times10^{8}\ \mathrm{m/s}\tag{1-18 ~ 1-20}$$</div>
<p>이 값이 측정된 광속과 같다는 데서 맥스웰은 <b>빛이 전자기파</b>라고 추론하였다. 오늘날 가시광선은 전자기파 스펙트럼 가운데 사람 눈이 감지하는 좁은 영역(약 380~780 nm)이며, 미터 단위는 $c=2.99792458\times10^8\ \mathrm{m/s}$ 를 <b>정의값</b>으로 삼는다.</p>
<h3 class="sub">피조의 톱니바퀴 실험 (1849)</h3>
<p>톱니 사이를 지나 먼 거울 $L$ 에서 되돌아온 빛이, 그 사이 바퀴가 반 칸 돌아 <b>톱니에 가려지면</b> 보이지 않는다. 톱니 수 $N$, 회전수 $f$ 일 때 반 칸 도는 시간 $\dfrac{1}{2Nf}$ 이 왕복 시간 $\dfrac{2L}{c}$ 와 같으므로</p>
<div class="eqbox">$$c=4NLf=4(720)(8633\ \mathrm m)(12.6\ \mathrm{s^{-1}})\approx3.13\times10^8\ \mathrm{m/s}$$</div>`,
    sims: ['emwave', 'fizeau'],
    quiz: [
      { q: '맥스웰이 "빛은 전자기파"라고 추론한 직접적인 근거는?', opts: ['전자기파가 굴절하기 때문', '파동방정식에서 얻은 전파 속력이 측정된 광속과 같았기 때문', '빛이 간섭하기 때문', '빛이 진공에서도 전파하기 때문'], a: 1,
        why: String.raw`$1/\sqrt{\mu_0\epsilon_0}\approx3\times10^8\ \mathrm{m/s}$ 가 피조의 측정값과 일치했다.` },
      { q: '피조 실험에서 바퀴 회전수를 처음 어두워지는 값의 2배로 올리면?', opts: ['다시 어둡다', '다시 밝게 보인다', '절반만 밝다', '변화 없다'], a: 1,
        why: '그 사이 바퀴가 한 칸(톱니 하나와 틈 하나) 돌아 되돌아온 빛이 다음 틈을 지나므로 다시 보인다. 3배에서 다시 어두워진다.' }
    ]
  }],
  problems: [
    { id: 'p1-1', sec: '1.2.2', title: '전파상수와 각진동수 (원고 문제 1·2)', level: '기본',
      body: String.raw`(가) 식 (1-11)의 $u(x)=A\sin kx$ 에서 $k$ 가 $2\pi/\lambda$ 의 값을 가져야 하는 이유를 설명하시오. (나) $u=A\sin(kx-\omega t)$ 에서 $\omega=2\pi/\tau$ 임을 증명하시오. (다) 이를 이용하여 $v=f\lambda=\omega/k$ 를 보이시오.`,
      points: [String.raw`(가) 파장 $\lambda$ 떨어진 두 점은 같은 상태여야 한다: $\sin k(x+\lambda)=\sin kx$ → $k\lambda=2\pi$`, String.raw`(나) 고정된 $x$ 에서 $\tau$ 후 같은 상태: $\omega\tau=2\pi$`, String.raw`(다) 같은 위상점 $kx-\omega t=$ 일정 → $dx/dt=\omega/k=(2\pi/\tau)/(2\pi/\lambda)=\lambda/\tau=f\lambda$`] },
    { id: 'p1-2', sec: '1.2.1', title: '파동방정식의 해', level: '기본',
      body: String.raw`임의의 두 번 미분 가능한 함수 $f$ 에 대해 $u=f(x+vt)$ 가 파동방정식 (1-09)를 만족함을 보이시오. 또 $u=Ae^{-(x-3t)^2}$ 의 진행 방향과 속력을 구하고, $t=0$ 과 $t=1$ 의 모양을 비교하여 설명하시오.`,
      points: [String.raw`$z=x+vt$ 로 두면 $u_{xx}=f''$, $u_{tt}=v^2f''$ → $u_{xx}=u_{tt}/v^2$`, String.raw`$f(x-3t)$ 꼴이므로 $+x$ 방향, $v=3$ (단위 길이/단위 시간)`, '모양은 그대로이고 꼭짓점이 x = 0 에서 x = 3 으로 이동한다.'] },
    { id: 'p1-3', sec: '1.3', title: 'Maxwell 방정식에서 파동방정식 유도', level: '심화',
      body: String.raw`자유공간의 Maxwell 방정식에서 출발하여 $\nabla^2\mathbf E=\mu_0\epsilon_0\,\partial^2\mathbf E/\partial t^2$ 를 유도하고, $\mu_0=4\pi\times10^{-7}\ \mathrm{T\,m/A}$, $\epsilon_0=8.85\times10^{-12}\ \mathrm{C^2/N\,m^2}$ 로 전파 속력을 계산하시오. 유도 과정에서 $\nabla\cdot\mathbf E=0$ 이 쓰이는 단계를 밝히시오.`,
      points: [String.raw`패러데이 법칙에 curl: $\nabla\times(\nabla\times\mathbf E)=-\partial_t(\nabla\times\mathbf B)=-\mu_0\epsilon_0\partial_t^2\mathbf E$`, String.raw`벡터 항등식 $\nabla\times\nabla\times\mathbf E=\nabla(\nabla\cdot\mathbf E)-\nabla^2\mathbf E$ 에서 $\nabla\cdot\mathbf E=0$ (전하 없음)으로 첫 항이 사라진다`, String.raw`$v=1/\sqrt{\mu_0\epsilon_0}\approx3.00\times10^8\ \mathrm{m/s}$`] },
    { id: 'p1-4', sec: '1.3', title: '피조 실험 분석', level: '기본',
      body: String.raw`피조 실험에서 거울까지 거리 8633 m, 톱니 720개일 때 바퀴가 초당 12.6 회전하면 처음으로 빛이 보이지 않았다. (가) 광속을 구하시오. (나) 오늘날의 광속 값을 쓴다면 처음 어두워지는 회전수는 얼마인가? (다) 회전수 측정에 1%의 오차가 있다면 광속의 오차는 몇 %인가?`,
      points: [String.raw`(가) 반 칸 회전 시간 = 왕복 시간: $\dfrac{1}{2Nf}=\dfrac{2L}{c}$ → $c=4NLf\approx3.13\times10^8\ \mathrm{m/s}$`, String.raw`(나) $f=c/(4NL)=2.998\times10^8/(4\cdot720\cdot8633)\approx12.1\ \mathrm{s^{-1}}$`, '(다) c ∝ f 이므로 상대오차도 1%'] }
  ]
};
