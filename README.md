# 메디맵 MediMap

한국어 병명(예: 돌발성 난청, 역류성 식도염, 대상포진)을 입력하면 **표준 영문 의학용어·약어**, **한국어 발음**, **쉬운 3단 해설**, **이미지·다이어그램 검색 링크**, **믿을 수 있는 영문 의료 사이트 카드**를 한 화면에 정리해 주는 참고용 건강 정보 웹앱입니다.

- 프레임워크: **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4**
- AI: **Google Gemini API** (`gemini-2.5-flash` 기본, REST `fetch` + 구조화 JSON 출력)
- 첫 접속 시 빈 화면이 아니라 **'돌발성 난청 (SSNHL)' 예시 결과**가 바로 보입니다.
- 검색하거나 추천 칩을 누르면 서버 라우트 `GET /api/search?q=...` 를 호출합니다.

> ⚠️ 메디맵은 의학적 진단·치료를 대체하지 않습니다. 자세한 면책 문구는 화면 하단에 항상 표시됩니다.

---

## 1. 빠른 시작 (로컬 실행)

### 요구 사항

- Node.js **20.9 이상** (권장: 22 LTS 이상)
- npm 10 이상

### 설치 및 실행

```bash
cd medimap-web
npm install

# 환경변수 파일 준비
cp .env.example .env.local
# .env.local 파일을 열어 GEMINI_API_KEY 값을 채워 주세요.
#   GEMINI_API_KEY=AIza...   ← https://aistudio.google.com/apikey 에서 무료 발급

npm run dev
```

브라우저에서 <http://localhost:3000> 을 열면 바로 예시 결과가 보입니다.

### 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 (Turbopack) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드 결과 실행 |
| `npm run typecheck` | TypeScript 타입 체크 (`tsc --noEmit`) |

### 환경변수

| 이름 | 필수 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | ✅ | – | Google AI Studio에서 발급한 Gemini API 키. 없으면 `/api/search` 가 `MISSING_API_KEY` 오류(HTTP 503)와 함께 안내 메시지를 반환하고, 화면에는 설정 방법 카드가 표시됩니다. |
| `GEMINI_MODEL` | – | `gemini-2.5-flash` | 사용할 Gemini 모델 이름. |
| `GEMINI_API_BASE_URL` | – | `https://generativelanguage.googleapis.com/v1beta/models` | (고급) 사내 프록시 등 다른 Gemini REST 주소를 쓸 때만 지정합니다. |

---

## 2. Vercel 배포 방법

### 방법 A. 웹 대시보드 (권장)

1. 이 프로젝트(`medimap-web/`)를 GitHub 저장소에 푸시합니다.
2. [Vercel](https://vercel.com/new) → **Add New… → Project** 에서 해당 저장소를 Import 합니다.
3. 프로젝트 루트가 `medimap-web` 하위라면 **Root Directory** 를 `medimap-web` 으로 지정합니다.
   (저장소 루트가 곧 이 폴더라면 그대로 두면 됩니다. Framework Preset 은 자동으로 **Next.js** 로 잡힙니다.)
4. **Environment Variables** 에 아래를 추가합니다.
   - Key: `GEMINI_API_KEY` / Value: 발급받은 키 (Production·Preview·Development 모두 체크)
   - (선택) `GEMINI_MODEL` = `gemini-2.5-flash`
5. **Deploy** 를 누르면 빌드(`npm run build`) 후 바로 배포됩니다.
   나중에 환경변수를 바꿨다면 **Deployments → … → Redeploy** 로 다시 배포해야 반영됩니다.

### 방법 B. Vercel CLI

```bash
npm i -g vercel
cd medimap-web
vercel            # 미리보기 배포 (처음에 프로젝트 연결 안내)
vercel env add GEMINI_API_KEY   # 키 입력 후 Production/Preview/Development 선택
vercel --prod     # 프로덕션 배포
```

### 배포 시 참고

- API 라우트는 `runtime = "nodejs"`, `maxDuration = 30` 으로 설정되어 있어 Gemini 응답을 최대 30초까지 기다립니다.
- 검색 결과 캐시는 **서버 인메모리(Map)** 라서 서버리스 인스턴스가 살아 있는 동안만 유지되는 best-effort 캐시입니다.
- Gemini 호출은 서버에서만 일어나므로 `GEMINI_API_KEY` 가 브라우저에 노출되지 않습니다. (`.env*.local` 은 `.gitignore` 처리되어 있습니다.)

---

## 3. API 레퍼런스

### `GET /api/search?q=돌발성%20난청`

### `POST /api/search` — body: `{ "query": "돌발성 난청" }`

#### 성공 응답 (200)

```json
{
  "ok": true,
  "result": {
    "query": "돌발성 난청",
    "koreanName": "돌발성 난청",
    "englishTerm": "Sudden Sensorineural Hearing Loss",
    "abbreviation": "SSNHL",
    "pronunciation": "설든 센서리뉴럴 히어링 로스",
    "abbreviationPronunciation": "에스에스엔에이치엘",
    "ipa": "/ˈsʌdən .../",
    "oneLiner": "72시간 이내에 갑자기 생기는 감각신경성 청력 저하 ...",
    "summary": { "body": "...", "points": ["..."] },
    "wordBreakdown": [{ "term": "Sudden", "meaning": "...", "note": "..." }],
    "checklist": ["..."],
    "questions": ["..."],
    "links": {
      "googleImages": "https://www.google.com/search?tbm=isch&q=...",
      "googleImagesQuery": "...",
      "wikimediaCommons": "https://commons.wikimedia.org/w/index.php?...",
      "wikimediaCommonsQuery": "..."
    },
    "sources": [
      {
        "id": "medlineplus",
        "name": "MedlinePlus",
        "nameKo": "메드라인플러스",
        "org": "미국 국립의학도서관 (NLM · NIH)",
        "tip": "이 사이트에서 무엇을 보면 좋은지 (한국어)",
        "url": "https://medlineplus.gov/...",
        "translateUrl": "https://medlineplus-gov.translate.goog/...?_x_tr_sl=en&_x_tr_tl=ko&_x_tr_hl=ko",
        "isSearchFallback": false,
        "searchUrl": "..."
      }
    ],
    "disclaimer": "...",
    "meta": { "origin": "gemini", "cached": false, "model": "gemini-2.5-flash", "generatedAt": "..." }
  }
}
```

응답 헤더 `X-Cache: HIT | MISS` 로 캐시 적중 여부를 확인할 수 있습니다.

#### 오류 응답

```json
{ "ok": false, "error": { "code": "MISSING_API_KEY", "message": "..." } }
```

| HTTP | `code` | 의미 |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | 빈 검색어, 60자 초과, 허용되지 않는 문자 등 |
| 422 | `NOT_RECOGNIZED` | 병명으로 인식되지 않음 (`error.suggestions` 에 추천 병명 포함) |
| 422 | `BLOCKED` | 안전 정책상 차단됨 |
| 429 | `RATE_LIMITED` | Gemini 요청 한도 초과 |
| 500 | `MISSING_API_KEY` / `INVALID_API_KEY` | 서버 환경변수 미설정 또는 잘못된 키 |
| 502 | `UPSTREAM_ERROR` / `BAD_RESPONSE` | Gemini 호출 실패 또는 응답 형식 오류 |
| 504 | `TIMEOUT` | Gemini 응답 시간 초과 (20초) |
| 500 | `INTERNAL_ERROR` | 기타 서버 오류 |

#### 입력 검증 · 캐시 · 안전 처리

- 검색어는 NFC 정규화, 공백 정리 후 **1~60자**, 한글·영문·숫자·괄호·띄어쓰기 등만 허용합니다.
- 결과는 `정규화된 검색어(소문자)` 기준으로 **6시간 TTL / 최대 200개** 인메모리 LRU 캐시에 저장됩니다.
- Gemini에는 `responseSchema` 로 JSON 구조를 강제하고, 서버에서 다시 한 번 방어적으로 정규화합니다.
- AI가 제시한 추천 사이트 URL은 **해당 사이트 도메인(https)일 때만** 사용하고, 아니면 그 사이트의 검색 URL로 대체합니다.
- 이미지·다이어그램은 직접 임베드/핫링크하지 않고 **Google 이미지 검색 / Wikimedia Commons 검색 링크**로만 연결합니다.

---

## 4. 폴더 구조

```text
medimap-web/
├─ .env.example                 # GEMINI_API_KEY= 예시
├─ .gitignore
├─ next.config.ts
├─ package.json
├─ postcss.config.mjs           # Tailwind CSS v4
├─ tsconfig.json
├─ README.md
└─ src/
   ├─ app/
   │  ├─ layout.tsx             # 메타데이터·전역 레이아웃
   │  ├─ page.tsx               # 첫 화면 (예시 결과 SSR)
   │  ├─ globals.css            # Tailwind 진입점 + 테마
   │  ├─ icon.svg               # 파비콘
   │  └─ api/
   │     └─ search/route.ts     # GET/POST /api/search (Gemini + 캐시 + 검증)
   ├─ components/
   │  ├─ MediMapApp.tsx         # 검색 UI·상태 관리 (클라이언트)
   │  ├─ ResultView.tsx         # 결과 4개 섹션 렌더링
   │  ├─ CopyButton.tsx         # 원클릭 복사 (클립보드 fallback 포함)
   │  ├─ SpeakButton.tsx        # 발음 듣기 (Web Speech API)
   │  ├─ Skeleton.tsx           # 로딩 스켈레톤
   │  ├─ Disclaimer.tsx         # 하단 면책 안내
   │  └─ icons.tsx              # 인라인 SVG 아이콘
   └─ lib/
      ├─ types.ts               # 공통 타입 · 면책 문구
      ├─ example-data.ts        # 기본 예시 (돌발성 난청 / SSNHL)
      ├─ sources.ts             # 신뢰 사이트 5곳 정의 · URL 도메인 검증
      ├─ links.ts               # 이미지 검색 · 구글 번역(translate.goog) 링크 생성
      ├─ build-result.ts        # 모델 출력 → 화면용 결과 정규화
      ├─ gemini.ts              # Gemini REST 호출 · 프롬프트 · 스키마 · 오류 매핑
      ├─ cache.ts               # 인메모리 TTL/LRU 캐시
      └─ validate.ts            # 검색어 검증
```

### 추천 사이트 목록

| id | 사이트 | 운영 |
| --- | --- | --- |
| `medlineplus` | MedlinePlus | 미국 국립의학도서관 (NLM · NIH) |
| `nidcd` | NIDCD (NIH) | 미국 국립난청·의사소통장애 연구소 |
| `mayoclinic` | Mayo Clinic | 미국 메이오 클리닉 |
| `clevelandclinic` | Cleveland Clinic | 미국 클리블랜드 클리닉 |
| `msdmanuals` | MSD Manuals | MSD · Merck Manuals |

각 카드에는 **원문 보기**(AI가 확인한 공식 글이 있으면 그 주소, 없으면 사이트 검색), **구글 번역으로 보기**(`translate.goog` 프록시), **이 사이트에서 더 찾기** 링크가 함께 제공됩니다.

---

## 5. 면책 안내

메디맵은 건강 정보를 쉽게 이해하도록 돕는 참고용 도구이며, **의학적 진단·치료를 대체하지 않습니다.** AI가 생성한 정보는 부정확할 수 있으니 반드시 의사·약사 등 의료 전문가와 상담하세요. 응급 상황이 의심되면 즉시 119 또는 가까운 응급실을 이용하세요.
