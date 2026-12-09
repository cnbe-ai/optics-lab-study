/* 9장 레이저 */
window.CH = window.CH || {};
window.CH[9] = {
  n: 9, title: '레이저', en: 'Lasers',
  intro: String.raw`LASER는 <b>L</b>ight <b>A</b>mplification by <b>S</b>timulated <b>E</b>mission of <b>R</b>adiation, 곧 "복사의 유도 방출에 의한 빛 증폭"이다. 이 장은 레이저 빛의 네 가지 특성(단색성·가간섭성·지향성·집광성)에서 출발해, 유도 흡수·자발 방출·유도 방출과 <b>반전분포</b>, 매질·펌핑·공진기로 이루어진 장치, 세로·가로 공진기 모드, 그리고 6장에서 다룬 가간섭성을 레이저의 관점에서 정량적으로 다룬다.`,
  goals: ['레이저 빛의 특성과 발생 원리를 설명할 수 있다.', '레이저 장치의 구조와 각 장치가 갖추어야 할 조건을 설명할 수 있다.', '레이저의 발진 모드와 가간섭성을 이해할 수 있다.', '레이저의 종류와 응용 범위를 설명할 수 있다.'],
  sections: [
  {
    id: 'ch9-1', no: '9.1', title: '레이저 빛의 특성', en: 'Properties of laser light', orig: '9.1',
    html: String.raw`
<table class="t stack"><thead><tr><th>특성</th><th>뜻</th><th>예</th></tr></thead><tbody>
<tr><td><b>단색성</b></td><td>스펙트럼이 매우 좁은 파장 영역에 모임</td><td>He-Ne 632.8 nm. 보통의 다중 모드 He-Ne 는 선폭 약 0.002 nm(1.5 GHz), 단일 모드는 약 $10^{-6}$ nm(1 MHz), 주파수 안정화하면 더 좁아진다. 기체 방전등의 스펙트럼선은 약 0.01~0.1 nm</td></tr>
<tr><td><b>가간섭성</b></td><td>위상 관계가 오래, 넓게 유지되어 간섭무늬를 잘 만듦</td><td>이중 슬릿에서 손전등은 희미, 레이저는 뚜렷한 무늬 (9.6절)</td></tr>
<tr><td><b>지향성</b></td><td>거의 퍼지지 않고 직진</td><td>퍼짐각 $\phi\approx1.27\,\lambda/D$ ($D$: 빔 지름)</td></tr>
<tr><td><b>집광성</b></td><td>평행광에 가까워 에어리 원판 크기(파장 정도)까지 모을 수 있음</td><td>Nd:YAG 약 $10^{11}\ \mathrm{W/cm^2}$ (태양 표면 약 $10^4\ \mathrm{W/cm^2}$)</td></tr></tbody></table>
<div class="key"><b class="t">안전</b>출력이 약한 레이저 포인터라도 눈에 직접 또는 거울에 반사되어 들어가면 망막의 한 점에 모여 영구 손상을 줄 수 있다. 수업에서 레이저를 쓸 때 반사면과 눈높이를 반드시 점검한다.</div>`,
    sims: [],
    quiz: [
      { q: '지름 2 mm, 파장 632.8 nm 인 He-Ne 레이저 빔의 퍼짐각은 약 얼마인가?', opts: ['0.04 mrad', '0.4 mrad', '4 mrad', '40 mrad'], a: 1, why: String.raw`$\phi\approx1.27\times632.8\times10^{-9}/2\times10^{-3}\approx4\times10^{-4}\ \mathrm{rad}$.` }
    ]
  },
  {
    id: 'ch9-2', no: '9.2', title: '레이저의 원리', en: 'Stimulated emission & inversion', orig: '9.2',
    html: String.raw`
<table class="t stack"><thead><tr><th>과정</th><th>내용</th></tr></thead><tbody>
<tr><td><b>유도 흡수</b></td><td>바닥상태 원자가 $h\nu=E_2-E_1$ 인 빛을 흡수해 들뜬 상태로 천이</td></tr>
<tr><td><b>자발 방출</b></td><td>들뜬 원자가 스스로 낮은 준위로 떨어지며 빛을 냄. 원자마다 무관하므로 방향·위상·파장이 제각각(보통의 빛)</td></tr>
<tr><td><b>유도 방출</b></td><td>들뜬 원자에 $h\nu$ 광자가 오면 같은 방향·파장·위상·편광의 광자가 하나 더 나옴(아인슈타인, 1916) → 결맞은 증폭</td></tr></tbody></table>
<p>유도 방출이 흡수보다 많으려면 위 준위의 원자 수가 아래 준위보다 많아야 한다: <b>반전분포</b>. 열평형에서는 볼츠만 분포 때문에 불가능하므로 특별한 준위 구조가 필요하다.</p>
<table class="t"><tr><th>2준위</th><td>펌핑 빛이 흡수와 <b>유도 방출</b>을 같은 비율로 일으키므로, 아무리 세게 펌핑해도 $N_2\to N_1$ (포화)까지만 간다 → 반전분포 불가</td></tr>
<tr><th>3준위 (루비)</th><td>위 준위 → 수명이 긴 <b>준안정 준위</b>로 비복사 천이. 바닥상태와 반전 → 원자의 절반 이상을 올려야 해서 효율이 낮음</td></tr>
<tr><th>4준위 (He-Ne, Nd)</th><td>레이저 천이의 아래 준위가 바닥상태가 아니라 거의 비어 있음 → 적은 펌핑으로 쉽게 반전, 연속 발진 가능</td></tr></table>
<p>반전된 매질에서 자발 방출 광자 하나가 유도 방출을 일으키면 2개, 4개, … 로 늘어나는 연쇄가 레이저 빛이다.</p>
<p class="note">원고의 "Simulated emission", "Amplication"은 각각 Stimulated emission, Amplification의 오기이다.</p>`,
    sims: ['levels'],
    quiz: [
      { q: '4준위 레이저가 3준위 레이저보다 효율적인 가장 큰 이유는?', opts: ['준위가 많아서 빛이 더 많이 나와서', '레이저 천이의 아래 준위가 거의 비어 있어 적은 펌핑으로 반전분포가 되기 때문', '파장이 짧아서', '공진기가 필요 없어서'], a: 1, why: '3준위는 바닥상태와 반전시켜야 해서 원자의 절반 이상을 들뜨게 해야 한다.' }
    ]
  },
  {
    id: 'ch9-3', no: '9.3', title: '레이저의 구성 요소', en: 'Medium, pumping, resonator', orig: '9.3',
    html: String.raw`
<table class="t stack"><thead><tr><th>요소</th><th>역할과 예</th></tr></thead><tbody>
<tr><td><b>레이저 매질</b></td><td>준안정 준위를 가진 3·4준위 물질. 기체(Ne, Ar, CO₂, N₂), 고체 결정·유리 속 이온(Nd³⁺, Cr³⁺, Ti³⁺, Er³⁺), 반도체, 색소 용액. 매질이 파장을 정한다</td></tr>
<tr><td><b>펌핑</b></td><td>반전분포를 만드는 에너지 공급. 기체: 전기 방전(준위 폭이 좁음), 고체: 광펌핑(준위가 넓은 띠라 넓은 파장의 램프 빛 사용), 전자빔, 다른 레이저</td></tr>
<tr><td><b>공진기</b></td><td>두 반사경(한쪽 100%, 다른 쪽 일부 투과)의 패브리–페로 구조. 축 방향 빛만 오가며 증폭되고, 공진기 길이에 맞는 정상파만 살아남는다</td></tr></tbody></table>`,
    sims: [],
    quiz: [
      { q: '공진기에서 축과 비스듬한 방향으로 유도 방출된 빛은 어떻게 되는가?', opts: ['가장 크게 증폭된다', '반사경을 벗어나 손실된다', '파장이 바뀐다', '흡수되어 펌핑에 쓰인다'], a: 1, why: '축 방향 빛만 반사경 사이를 오가며 계속 증폭된다. 이것이 높은 지향성의 이유이다.' }
    ]
  },
  {
    id: 'ch9-4', no: '9.4', title: '루비 레이저와 헬륨–네온 레이저', en: 'Ruby & He-Ne', orig: '9.4',
    html: String.raw`
<table class="t stack"><thead><tr><th></th><th>루비 레이저 (1960, 메이먼)</th><th>헬륨–네온 레이저 (1961)</th></tr></thead><tbody>
<tr><td>매질</td><td>인조 루비 막대 속 Cr 이온</td><td>He + Ne 혼합 기체</td></tr>
<tr><td>준위</td><td>3준위</td><td>4준위(들뜬 상태 사이 천이)</td></tr>
<tr><td>펌핑</td><td>나선형 크세논 섬광등(광펌핑)</td><td>전기 방전 → 들뜬 He 가 충돌로 Ne 의 5s, 4s 를 들뜨게 함</td></tr>
<tr><td>공진기</td><td>막대 양끝 은도금(100%, 일부 8% 투과)</td><td>외부 거울, 브루스터 창</td></tr>
<tr><td>파장</td><td>694.3 nm, 692.9 nm (빨강)</td><td>632.8 nm (가시), 1152.3 nm, 3391.2 nm (적외)</td></tr>
<tr><td>발진</td><td>펄스(에너지 축적 후 방출)</td><td>연속</td></tr></tbody></table>
<div class="key"><b class="t">브루스터 창 (더 알아보기)</b>창을 브루스터각으로 기울이면 p-편광은 반사 손실이 0 이고 s-편광은 매 왕복마다 일부 반사되어 빠진다. 수백 번 오가는 동안 p-편광만 발진하므로 출력이 직선 편광이 된다(10.4절 $R_p=0$).</div>`,
    sims: [],
    quiz: [
      { q: '루비 레이저가 주로 펄스로 동작하는 이유는?', opts: ['3준위라 반전분포를 연속으로 유지하기 어려워서', '파장이 길어서', '공진기가 없어서', '기체라서'], a: 0, why: '바닥상태 원자 절반 이상을 계속 올려 두기 어려워 에너지를 모았다가 한꺼번에 방출한다.' }
    ]
  },
  {
    id: 'ch9-5', no: '9.5', title: '레이저의 발진 모드', en: 'Cavity modes', orig: '9.5',
    html: String.raw`
<h3 class="sub">세로 공진기 모드</h3>
<p>거울 사이 거리 $L$ 에 반파장의 정수배가 들어맞는 빛만 정상파로 증폭된다.</p>
<div class="eqbox">$$m\frac\lambda2=L\ \Rightarrow\ \nu_m=\frac{mc}{2L},\qquad \Delta\nu=\frac{c}{2L}\tag{9-03, 9-04}$$</div>
<p>한편 움직이는 원자가 내는 빛은 도플러 효과로 종 모양의 이득 곡선을 가진다. 이 곡선 가운데 문턱보다 높은 곳에 걸린 모드들만 발진한다. 공진기를 짧게 해 $\Delta\nu$ 를 이득 폭보다 크게 하면 <b>단일 모드</b> 발진을 얻는다.</p>
<h3 class="sub">가로 공진기 모드 (TEM$_{mn}$)</h3>
<p>빔 단면의 2차원 정상파(북 표면의 진동과 비슷). 가운데가 가장 밝고 가우스 분포인 <b>TEM$_{00}$</b> 이 가간섭성이 가장 좋다. 매질을 가늘게 하거나 구면 거울을 써서 TEM$_{00}$ 만 발진시킨다.</p>`,
    sims: ['modes', 'tem'],
    quiz: [
      { q: '공진기 길이 30 cm 인 레이저의 세로 모드 간격은?', opts: ['50 MHz', '500 MHz', '1 GHz', '5 GHz'], a: 1, why: String.raw`$\Delta\nu=c/2L=3\times10^8/0.6=5\times10^8\ \mathrm{Hz}$.` }
    ]
  },
  {
    id: 'ch9-6', no: '9.6', title: '레이저의 가간섭성', en: 'Coherence of lasers', orig: '9.6',
    html: String.raw`
<p>보통 광원의 원자 하나가 빛을 내는 시간은 약 $10^{-8}$ s, 파열(wave train)의 길이는 약 3 m 이고, 원자마다 무관하게 방출하므로 간섭하지 못한다. 이상적인 레이저는 끝없는 사인파(시간 가간섭성 완벽)이지만, 실제로는 도플러 효과 등으로 선폭 $\Delta\nu$ 를 가진다.</p>
<div class="eqbox">$$t_c=\frac1{\Delta\nu},\qquad l_c=ct_c=\frac{c}{\Delta\nu}\tag{9-07, 9-08}$$</div>
<p>마이컬슨 간섭계의 광경로차 $\delta=2|\overline{M_2O}-\overline{M_1O}|$ 가 $l_c$ 보다 작아야 무늬가 보인다(6.5·6.6절 실험대). 백색광(백열등·햇빛)은 약 1 μm, 나트륨등 같은 방전등의 한 스펙트럼선은 수 mm~수 cm, 보통의 He-Ne 레이저는 약 20 cm, 단일 모드·주파수 안정화 레이저는 수백 m~수 km 에 이른다(홀로그램이 가능한 이유).</p>
<p class="note">원고에는 백열등의 가간섭 거리가 "수 mm에서 수십 cm" 로 되어 있으나, 이는 방전등의 스펙트럼선에 해당한다. 백색광은 선폭이 수백 nm 라 $l_c\approx\lambda^2/\Delta\lambda\approx1\ \mu\mathrm m$ 이다. 또 원고 9.1의 He-Ne 선폭 "약 $10^{-8}$ nm"(약 8 Hz)는 특수하게 안정화한 레이저의 값이다.</p>
<h3 class="sub">공간적 가간섭성</h3>
<p>크기 $a$ 인 광원에서 거리 $R$ 떨어진 간격 $D$ 의 두 구멍을 생각하자. 광원 위의 한 점이 축에서 $x$ 만큼 벗어나면 두 구멍까지의 경로차가 $xD/R$ 만큼 생긴다. 광원 양 끝 점이 만드는 이 경로차의 차이 $aD/R$ 가 $\lambda$ 에 이르면, 광원의 각 부분이 만든 무늬가 한 주기 전체에 고르게 퍼져 무늬가 사라진다(7장 단일 슬릿의 어두운 무늬와 같은 논리).</p>
<div class="eqbox">$$a\,\frac{D}{R}<\lambda\quad\Rightarrow\quad a<\frac{R}{D}\lambda\qquad\left(D<\frac{R}{a}\lambda:\ \text{공간적 가간섭 거리}\right)\tag{9-09}$$</div>
<p class="note">원고 9.6.4의 "special coherence"는 spatial coherence(공간적 가간섭성)의 오기이다. 또 원고 식 (9-09)는 $\sin\alpha\approx D/(2R)$ (한 구멍까지의 반각)을 써서 $a=2R\lambda/D$ 를 얻었으나, 경로차 $r_1-r_2$ 는 두 구멍을 보는 전체 각 $D/R$ 로 변하므로 균일한 광원에서 무늬가 처음 사라지는 조건은 $a=R\lambda/D$ 이다(반 시터르트–체르니케 정리의 결과와 같다).</p>`,
    sims: ['michelson'],
    quiz: [
      { q: '마이컬슨 간섭계에서 무늬가 보이는 최대 광경로차가 3 mm 인 광원의 가간섭 시간은?', opts: ['10⁻⁸ s', '10⁻¹¹ s', '10⁻¹⁴ s', '3 × 10⁻³ s'], a: 1, why: String.raw`$t_c=l_c/c=3\times10^{-3}/3\times10^8=10^{-11}\ \mathrm s$ (선폭 약 $10^{11}$ Hz).` }
    ]
  },
  {
    id: 'ch9-7', no: '9.7', title: '레이저의 종류와 응용', en: 'Types & applications', orig: '9.7',
    html: String.raw`
<table class="t stack"><thead><tr><th>종류</th><th>매질과 펌핑</th><th>파장·특징</th></tr></thead><tbody>
<tr><td>고체</td><td>결정·유리에 Nd, Er, Cr 이온. 크립톤·크세논 램프 광펌핑(타원 거울로 집광)</td><td>약 0.2~4 μm. 루비, Nd:YAG</td></tr>
<tr><td>기체</td><td>He-Ne, Ar, 금속 증기, CO₂. 전기 방전</td><td>0.1 μm~1 mm. 대부분 효율 약 0.1%; CO₂ 는 10.6 μm, 출력 100 kW 급, 효율 약 20%</td></tr>
<tr><td>색소</td><td>에탄올·물 등에 녹인 색소. 다른 레이저·섬광등으로 펌핑</td><td>0.2~5 μm, <b>파장 가변</b>(공진기 안 프리즘)</td></tr>
<tr><td>반도체</td><td>p-n 접합에 순방향 전류 → 접합부 반전, 전자–정공 재결합</td><td>작고(약 100 μm) 효율이 높음. CD, 프린터, 광통신</td></tr></tbody></table>
<p>응용: 생활용품, 의료(수술·안과), 통신, 재료 가공(절단·용접), 계측(거리·간섭), 군사, 홀로그래피, 과학 연구.</p>`,
    sims: [],
    quiz: [
      { q: '출력 파장을 연속적으로 바꿀 수 있는 것이 특징인 레이저는?', opts: ['루비 레이저', 'He-Ne 레이저', '색소 레이저', 'CO₂ 레이저'], a: 2, why: '색소의 에너지 준위가 거의 연속이라 공진기 안의 분산 소자로 파장을 고를 수 있다.' }
    ]
  }],
  problems: [
    { id: 'p9-1', sec: '9.1.3', title: '달에 비춘 레이저 (원고 연습문제)', level: '기본',
      body: String.raw`지름 1 m, 파장 632.8 nm 인 He-Ne 레이저 빛을 38만 km 떨어진 달에 비춘다. 퍼짐각 $\phi=1.27\lambda/D$ 를 이용하여 달 표면에서 빛이 퍼지는 넓이를 구하시오. 같은 레이저의 빔 지름이 1 mm 라면 어떻게 되는가? 지향성을 높이는 두 가지 방법을 쓰시오.`,
      points: [String.raw`$\phi=1.27\times632.8\times10^{-9}/1\approx8.0\times10^{-7}\ \mathrm{rad}$`, String.raw`지름 $\approx\phi L\approx8.0\times10^{-7}\times3.8\times10^8\approx305\ \mathrm m$ → 넓이 $\approx\pi(153)^2\approx7.3\times10^4\ \mathrm{m^2}$`, '빔 지름 1 mm 이면 퍼짐각이 1000배 → 지름 약 305 km', '지향성 향상: 빔 지름을 키운다(빔 확대기, 10장 망원경을 거꾸로), 파장이 짧은 레이저를 쓴다'] },
    { id: 'p9-2', sec: '9.6.1', title: '파열의 길이 (원고 확인문제)', level: '기본',
      body: String.raw`어떤 원자가 들뜬 상태에서 바닥상태로 천이하며 $10^{-8}$ 초 동안 파장 650 nm 의 빨간빛을 낸다. (가) 파열의 길이와 그 안의 파장 수를 구하시오. (나) 이 빛의 선폭(Hz)을 어림하시오. (원고의 "주파수가 650nm" 는 "파장이 650 nm" 의 오기)`,
      points: [String.raw`(가) $l=c\tau=3\times10^8\times10^{-8}=3\ \mathrm m$, 파장 수 $3/650\times10^{-9}\approx4.6\times10^6$`, String.raw`(나) $\Delta\nu\approx1/\tau=10^8\ \mathrm{Hz}$`] },
    { id: 'p9-3', sec: '9.5.1', title: '세로 모드 수와 단일 모드 조건', level: '심화',
      body: String.raw`He-Ne 레이저의 도플러 이득 폭(FWHM)이 약 1.5 GHz 이고, 이득이 문턱을 넘는 폭도 대략 이 정도라고 하자. (가) 공진기 길이 30 cm 일 때 모드 간격과 발진 가능한 모드 수를 어림하시오. (나) 단일 세로 모드를 얻으려면 공진기 길이를 대략 얼마 이하로 해야 하는가? (다) 공진기를 짧게 할 때 생기는 단점을 쓰시오.`,
      points: [String.raw`(가) $\Delta\nu=c/2L=500\ \mathrm{MHz}$ → 1.5 GHz 안에 약 3개`, String.raw`(나) $c/2L>1.5\ \mathrm{GHz}$ → $L<10\ \mathrm{cm}$`, '(다) 이득 매질이 짧아져 출력이 줄어든다(다른 방법: 공진기 안 에탈론으로 모드 선택)'] },
    { id: 'p9-4', sec: '9.2.5', title: '반전분포와 준위 구조', level: '심화',
      body: String.raw`(가) 열평형에서 $N_2/N_1=e^{-(E_2-E_1)/kT}$ 임을 이용하여, 상온(300 K)에서 632.8 nm 천이의 위·아래 준위 비를 어림하고 열평형으로는 반전분포가 불가능한 이유를 쓰시오. (나) 2준위·3준위·4준위 계에서 반전분포 가능 여부와 필요한 펌핑 정도를 비교하시오. (다) 펌핑을 멈추면 3준위와 4준위 계는 각각 어떻게 되는가?`,
      points: [String.raw`(가) $h\nu\approx1.96\ \mathrm{eV}$, $kT\approx0.026\ \mathrm{eV}$ → $N_2/N_1\approx e^{-75}\approx10^{-33}$. 열평형에서는 언제나 $N_2<N_1$`, '(나) 2준위: 펌핑이 흡수·유도방출을 같이 늘려 최대 N₂ = N₁ 까지만 → 불가. 3준위: 바닥상태 절반 이상을 준안정으로 → 강한 펌핑. 4준위: 아래 준위가 비어 있어 약한 펌핑으로 가능', '(다) 준안정 준위의 원자가 자발·유도 방출로 줄어 반전이 사라지고 발진이 멈춘다'] },
    { id: 'p9-5', sec: '9.6.4', title: '공간적 가간섭성과 광원 크기', level: '기본',
      body: String.raw`파장 550 nm 의 빛을 내는 광원에서 1.0 m 떨어진 곳에 간격 0.50 mm 인 두 구멍이 있다. 식 (9-09)를 이용해 간섭무늬가 생기기 위한 광원 크기의 상한을 구하고, 6장 문제 3(두 점광원과 무늬의 소멸)과 비교하시오.`,
      points: [String.raw`$a<\dfrac{R}{D}\lambda=\dfrac{1.0}{5\times10^{-4}}\times550\times10^{-9}=1.1\ \mathrm{mm}$ (원고 식 $a<2R\lambda/D$ 를 쓰면 2.2 mm 로 2배 크게 나온다)`, '6장의 두 점광원 문제에서는 무늬가 사라지는 간격이 λL/(2a); 광원의 양 끝에서 두 구멍까지의 경로차가 반파장(점광원 둘)인지 한 파장(연속 광원)인지에 따라 인자 2가 달라진다'] }
  ]
};
