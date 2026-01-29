# SEAWEEDDX Logo Editor

React + Vite 기반의 로고 편집기입니다. 글자 간격, 크기, 색상, 쉐이더 효과를 조정할 수 있습니다.

## 🖼️ 스크린샷

> 💡 `npm run dev` 실행 후 `http://localhost:5173`에서 확인

---

## 🚀 시작하기

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

---

## 📖 사용법

### 1. 글자 간격 조정 ⭐ (핵심 기능)

**글자 사이의 빈 공간(투명 영역)을 클릭**하면 해당 간격을 조절할 수 있습니다!

- 클릭 시 파란색 점선으로 하이라이트
- 하단 패널에서 슬라이더로 간격 비율 조정 (0.5x ~ 2.0x)
- "빠른 선택" 버튼으로 프리셋 값 적용 가능

### 2. A 글자 가로 스케일

**A 글자를 클릭**하면 가로 비율을 조정할 수 있습니다.

- 기본값 100%: X 글자의 기울기와 맞추기 위해 설정
- 더 좁게 해도 됨 (80~100% 권장)

### 3. DX 크기 및 색상

**D, X 글자(오른쪽)를 클릭**하면:

- **스케일**: 전체 크기 조정 (80% ~ 200%)
- **기준점**: 
  - 좌측 하단: 바닥선 고정
  - 좌측 중심: 세로 중앙 기준
- **색상**: 개별 색상 변경 가능

### 4. 쉐이더 효과 (웹 확장용)

하단 패널의 쉐이더 섹션:

- **없음**: 단색 (기본)
- **Warp fBM**: 핑크 노이즈 애니메이션
- **Fire Ball**: 불꽃 효과

> 💡 **이 기능은 나중에 웹사이트에 올릴 때 확장 가능합니다.**
> 
> [Shadertoy](https://www.shadertoy.com/)에서 쉐이더를 찾아 "커스텀 코드"에 붙여넣을 수 있습니다.
> 
> 변환 필요: `mainImage` → `main`, `fragCoord` → `gl_FragCoord`, `fragColor` → `gl_FragColor`

### 5. 애니메이션 프리뷰

상단 툴바의 **▶ 애니메이션** 버튼:

- 타입: 페이드, 슬라이드, 스케일
- 방향: 왼→오른, 오른→왼, 중앙→바깥
- 속도/딜레이 조정

로고 등장 애니메이션을 미리 확인할 수 있습니다.

### 6. 되돌리기 (Undo/Redo)

- **Ctrl+Z**: 되돌리기
- **Ctrl+Y** 또는 **Ctrl+Shift+Z**: 다시 실행
- 툴바 왼쪽에 버튼도 있음

### 7. 자동 저장

- **로컬스토리지에 자동 저장**: 브라우저를 닫아도 작업 상태 유지
- **영구 저장**: 마음에 들 때만 "내보내기 → JSON"으로 저장

### 8. 내보내기

**내보내기** 버튼으로:

- **SVG**: 벡터 (인쇄용, 무한 확대 가능)
- **PNG**: 래스터 (웹용, 1x~4x 해상도)
- **JSON**: 설정값만 저장 (나중에 불러오기 가능)

오른쪽에 **실시간 미리보기** 표시!

---

## 🤖 AI를 위한 기술 문서

> 이 프로젝트는 AI 도구(Claude, Copilot 등)로 수정할 수 있도록 설계되었습니다.

### 프로젝트 구조

```
src/
├── components/
│   ├── Canvas/          # 메인 캔버스 (Canvas.jsx)
│   ├── Panel/           # 하단 컨트롤 패널
│   │   ├── BottomPanel.jsx  # 패널 라우팅
│   │   ├── GapControl.jsx   # 간격 조정
│   │   ├── AWidthControl.jsx # A 가로 비율
│   │   ├── DXScaleControl.jsx # DX 스케일
│   │   ├── ColorControl.jsx  # 색상
│   │   └── ShaderControl.jsx # 쉐이더
│   ├── Toolbar/         # 상단 툴바
│   ├── Shader/          # WebGL 쉐이더 (ShaderCanvas.jsx)
│   ├── Animation/       # 애니메이션 프리뷰
│   ├── Export/          # 내보내기 (미리보기 포함)
│   ├── Compare/         # 비교 모드
│   └── Preset/          # 프리셋 관리
├── store/
│   └── logoStore.js     # Zustand 상태 관리 (핵심!)
├── assets/
│   └── letters/         # SVG 글자 파일
└── index.css            # 전역 스타일 + CSS 변수
```

### 핵심 파일: `src/store/logoStore.js`

모든 상태와 로직이 여기에 있습니다:

```javascript
// 주요 상태
baseGap: 20,              // 기본 글자 간격 (px)
gapRatios: {...},         // 각 간격별 비율 (S-E, E-A, A-W, ...)
aWidthRatio: 100,         // A 가로 비율 (%)
dxScale: 105,             // DX 스케일 (%)
dxOrigin: 'bottomLeft',   // DX 기준점
colors: { seaweed, dx },  // 색상
shaders: {...},           // 쉐이더 설정

// 자동 저장
- 로컬스토리지 키: 'seaweeddx_autosave'
- loadFromStorage() / saveToStorage() 함수
```

### 글자 메타데이터

```javascript
LETTER_DATA = {
  S: { width: 89.04, height: 74.12, file: 's.svg' },
  E: { width: 89.03, height: 74.23, file: 'e.svg' },
  A: { width: 94.49, height: 74.12, file: 'a.svg' },
  W: { width: 106.80, height: 74.27, file: 'w.svg' },
  D: { width: 89.59, height: 74.06, file: 'd.svg' },
  X: { width: 88.98, height: 74.16, file: 'x.svg' }
}
```

### 수정 가이드

#### 기본값 변경하기
`logoStore.js`의 `DEFAULT_STATE` 수정:
```javascript
const DEFAULT_STATE = {
    baseGap: 20,  // ← 이 값 변경
    gapRatios: { 'S-E': 1, 'E-A': 0.6, ... },
    ...
}
```

#### 새 쉐이더 추가하기
1. `ShaderCanvas.jsx`에 GLSL 코드 추가
2. `SHADER_PRESETS` 배열에 새 항목 추가:
```javascript
{ id: 'myShader', name: '내 쉐이더', shader: MY_SHADER_CODE }
```

#### 색상 프리셋 추가하기
`ColorControl.jsx`의 빠른 선택 버튼 부분 수정

---

## 📁 프리셋 저장/로드

1. 프리셋 패널에서 "현재 상태 저장" → JSON 파일 다운로드
2. `presets/` 폴더에 JSON 파일 저장
3. 앱 새로고침 시 자동 로드

---

## ⚠️ 주의사항

- SVG 파일은 `src/assets/letters/` 폴더에 있음
- 글자 크기 변경 시 `LETTER_DATA` 업데이트 필요
- 쉐이더는 WebGL 지원 브라우저에서만 동작

---

## 🛠️ 기술 스택

- **React 18** + **Vite**
- **Zustand** (상태 관리)
- **WebGL** (쉐이더 렌더링)
- **CSS Variables** (테마)

---

## 📞 문의

개발: 이승훈
