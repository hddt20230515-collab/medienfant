# 메디앙팡 MediEnfant

한국어 병명(예: 돌발성 난청, 역류성 식도염, 대상포진)을 입력하면 **표준 영문 의학용어·약어**, **한국어 발음**, **쉬운 3단 해설**, **추천 진료과와 내 주변 병원**, **주요 대학병원 · EBS 〈명의〉 참고 의료진**, **Google 이미지 검색 바로가기**, **믿을 수 있는 영문 의료 사이트 카드**를 한 화면에 정리해 주는 참고용 건강 정보 웹앱입니다.

- 프레임워크: **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4**
- AI: **Google Gemini API** (`gemini-3.5-flash-lite` 기본, REST `fetch` + 구조화 JSON 출력, 사진 분석은 멀티모달 호출)
- 첫 접속 시 빈 화면이 아니라 **'돌발성 난청 (SSNHL)' 예시 결과**가 바로 보입니다.
- 검색하거나 추천 칩을 누르면 서버 라우트 `GET /api/search?q=...` 를 호출합니다.

> ⚠️ 메디앙팡은 의학적 진단·치료를 대체하지 않습니다. 자세한 면책 문구는 화면 하단에 항상 표시됩니다.

---

## 1단계 고도화 기능 (4가지)

1. **사진으로 찾기 (외상·증상 사진 업로드 → 후보 리스트)**
   - 검색창 아래 **사진 촬영**(`capture="environment"`) / **앨범 선택** 버튼으로 사진을 고릅니다.
   - 클라이언트에서 긴 변 1024px 이하·JPEG(품질 0.82)로 줄여 base64 data URL 로 `POST /api/analyze-image` 에 보냅니다.
   - 서버는 Gemini 멀티모달 호출로 한글 병명·영문 의학용어·특징 설명·예상 가능성·추천 진료과를 담은 후보 3~5개를 돌려줍니다.
   - 후보 카드를 누르면 해당 한글 병명으로 `/api/search` 를 호출해 전체 해설·이미지·병원·의료진 결과로 이어집니다.
   - 하단에 "AI 사진 분석은 참고용이며 응급/외상은 반드시 전문의 진료를 받으세요" 안내가 항상 표시됩니다.
2. **Google 이미지 검색 바로가기**
   - '이미지 · 의학 다이어그램' 섹션에서 정확한 영문 의학용어와 약어로 만든 Google 이미지 검색 바로가기 버튼을 제공합니다.
   - 별도의 이미지 API 호출 없이 검색 결과를 보여 주어 검색 속도가 빠르고, 병명과 무관한 이미지가 섞이지 않습니다.
3. **추천 진료과 + 내 주변 병원 바로 찾기**
   - Gemini 응답 스키마에 `recommendedDepartment` 를 추가하고 '진료받을 곳' 섹션에 추천 진료과 배지와 **카카오맵** 검색 링크를 제공합니다.
   - **"📍 내 주변 {진료과} 찾기"** 버튼을 누르면 브라우저 위치 권한으로 좌표를 받아 `GET /api/hospitals` (카카오 로컬 키워드 검색 API, 반경 5km·거리순 10곳)를 호출해 병원명·거리·주소·전화 걸기·카카오맵 위치 보기 링크를 앱 화면 안에 바로 보여 줍니다.
   - 위치 권한이 거부되거나 직접 입력하고 싶을 때는 **지역명 입력 + `지역으로 찾기`** 로 `GET /api/hospitals?region=송도&department=피부과` (카카오 로컬 키워드 검색 `category_group_code=HP8`, 응급의학과는 `{region} 응급실` 폴백)를 호출할 수 있습니다.
   - 섹션 안에 **🌙 달빛어린이병원 (야간·휴일 소아진료)** 바로가기 링크(`https://www.e-gen.or.kr/moonlight/main.do`)를 제공합니다.
   - `KAKAO_REST_API_KEY` 가 없거나 위치 권한이 거부되어도 카카오맵 바로가기 링크가 폴백으로 동작합니다.
4. **주요 대학병원 · EBS 〈명의〉 참고 (03 의료진)**
   - Gemini 응답 스키마에 `topDoctors`(최대 5명: `name`, `hospital`, `department`, `specialty`, `reason`)를 추가해 '주요 대학병원 의료진 참고 목록' 카드로 표시합니다. 순위·최고 표현 없이 "AI 요약 기반 참고 정보이며, 실제 소속·전문 분야·진료 일정은 각 병원 공식 페이지에서 확인해 주세요"라고 안내합니다.
   - `name` 에는 클리닉 이름이 아니라 실제 의사 성함(교수/전문의)을 적도록 프롬프트에서 지시하며, EBS 〈명의〉 출연진 → 국내 상급종합병원 대표 교수진 순으로 채웁니다.
   - `KAKAO_REST_API_KEY` 가 있으면 `/api/search` 가 Gemini 호출 전에 카카오 웹 검색 API(`https://dapi.kakao.com/v2/search/web`)로 **2개 쿼리를 병렬(`Promise.all`) 조회**해 제목·요약 스니펫을 합치고(중복 제거, 총 3,600자 이내), `[참고 웹 검색 결과]`로 프롬프트에 함께 전달합니다. 쿼리 A는 `{병명} EBS 명의 출연 교수 병원`(size=6), 쿼리 B는 `{병명} 서울대학교병원 OR 삼성서울병원 OR 세브란스병원 원인 치료`(size=4)이며 각 2초 타임아웃입니다. 키가 없거나 한쪽이 실패·타임아웃이어도 나머지 결과로 계속 진행합니다.
   - **EBS 〈명의〉 영상 바로 보기**: ① 먼저 YouTube 검색 결과 페이지(`https://www.youtube.com/results?search_query=EBS+명의+{병명}`, 2.5초 타임아웃)의 `ytInitialData` 에서 `videoRenderer` 를 직접 읽어, **채널명(`owner`)에 `EBS`가 포함되고 제목에 `명의`가 들어 있으며** 질환명이 제목에 맞는 **Shorts가 아닌** 공식 EBS 〈명의〉 영상만 찾습니다. `[EBS놀이터]`·`[#EBS평생학교]` 같은 키즈·일반 교양 프로그램 영상은 제목·채널명에 `명의`/`EBS`가 있어도 제외합니다. 질환명은 `소아중이염`·`급성위염`·`퇴행성관절염`처럼 수식어(`소아`, `어린이`, `급성`, `만성`, `퇴행성`, `아토피`, `질환`, `증후군` 등)가 붙어 있어도 수식어를 뺀 핵심 질환명(`coreQuery`, 예: `중이염`·`위염`·`관절염`·`피부염`)의 핵심 단어를 제목에서 인정하며, 1차 YouTube 검색에서 못 찾으면 `EBS 명의 {coreQuery}`로 한 번 더 조회합니다. ② YouTube 검색이 비어 있거나 막히면 카카오 웹 검색(`site:youtube.com/watch EBS 명의 {병명}`)으로 유튜브 후보를 모아 YouTube oEmbed(`https://www.youtube.com/oembed`)로 실제 `author_name`(EBS 포함)과 `title`(명의 포함, 키즈·교양 프로그램 제외)을 검증합니다. ③ 원래 검색어로 영상을 못 찾고 Gemini가 돌려준 표준 병명(`result.koreanName`)이 검색어와 다르면, 그 표준 병명으로 한 번 더 확인합니다(일상어·오타·구체 증상 검색 대응). ④ 그래도 못 찾으면 Gemini가 제시한 연관 병명(`suggestedQueries`) 상위 2개까지 순차 조회해(각 조회도 `owner`에 EBS + `title`에 명의 + 연관 병명 관련성 + Shorts 제외 조건을 모두 만족해야 채택, 전체 확장 예산 10초) 최대한 많은 질환이 실제 〈명의〉 영상과 연결되게 합니다. 모든 검증을 통과한 영상이 확인될 때만 그 직접 링크(`links.ebsYoutubeUrl`)와 제목(`links.ebsYoutubeTitle`)을 채워 섹션 상단에 버튼을 표시하며, 확인되지 않으면 유튜브 버튼을 표시하지 않습니다. (의료진 카드의 유튜브 검색 버튼은 두지 않습니다.)
   - "AI 요약 기반 참고 정보이며, 실제 소속·전문 분야·진료 일정은 각 병원 공식 페이지에서 확인해 주세요" 면책 안내와 병원명+의료진 네이버/구글 검색 바로가기 버튼을 제공합니다.
5. **🥗 음식 · 과일 · 식단 & 생활 관리 가이드**
   - Gemini 응답 스키마에 `dietGuide`(`helpfulFoods`, `helpfulFruits`, `mealTips`, `avoidFoods`, `lifestyleTips`)를 추가해 '쉬운 한국어 해설' 바로 다음 섹션에 표시합니다.
   - 약·영양제·건강기능식품 추천은 금지하고, 외상·골절처럼 식단 관련성이 낮은 질환도 단백질·비타민C 과일·수분·염증 악화 음식 기준으로 실용적으로 채웁니다.
   - '돌발성 난청' 예시 데이터에도 같은 항목을 넣어 첫 화면부터 확인할 수 있습니다.
6. **3사 AI 리뷰 공통 개선 4가지**
   - **상단 야간·응급 안내 바**: 헤더 바로 아래 `🚨 응급 119`(`tel:119`) · `📞 소아·보건상담 129`(`tel:129`) · `🌙 달빛어린이병원` 링크를 1줄로 배치했습니다.
   - **대상 연령 토글** (`👶 영유아·어린이` / `🧑 성인·전체`): 선택한 연령대에 맞춰 `GET /api/search?q=...&age=pediatric` (소아 기준 강조) 로 검색합니다. 소아 선택 시 프롬프트에 월령·체중·탈수·호흡곤란·고열 등 소아 응급 기준, 소아가 먹기 쉬운 식단, 소아청소년과 우선 안내를 추가합니다(캐시 키도 분리).
   - **증상 빠른 진입 버튼**: `🌡️ 열이 나요`, `😷 기침·콧물`, `🤢 구토·설사`, `🔴 발진·두드러기`, `🩹 다침·화상` 칩을 누르면 선택한 연령대에 맞춰(예: `소아 고열 발열`) 바로 검색합니다.
   - **예시 화면 배너·AI 배지**: 첫 화면 예시 결과 상단에 `📌 예시 화면 (돌발성 난청 샘플)` 배너를, 실제 AI 검색 결과에는 `🤖 AI 참고 요약` 배지를 표시합니다.
   - **사진 업로드 안전 가드**: 사진 분석 전 필수 동의 체크박스(Google Gemini(미국) 전송·보호자 확인)와 응급 상황·민감 부위 촬영 금지 경고를 추가하고, 사진 분석 결과 문구를 `진료 전 참고할 관찰 포인트 · 관련 가능 질환`으로 완화했습니다.
   - **응급 신호 체크리스트**: `🚨 지금 바로 병원 가야 할 때` 문장을 문장 부호·줄바꿈 등으로 나눠 짧은 불릿 체크리스트로 표시합니다.

---

## 2. 빠른 시작 (로컬 실행)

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
# 내 주변 병원 검색도 쓰려면 KAKAO_REST_API_KEY 도 채워 주세요(선택).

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
| `GEMINI_API_KEY` | ✅ | – | Google AI Studio에서 발급한 Gemini API 키. 없으면 `/api/search`·`/api/analyze-image` 가 `MISSING_API_KEY` 오류(HTTP 503)와 함께 안내 메시지를 반환하고, 화면에는 설정 방법 카드가 표시됩니다. |
| `GEMINI_MODEL` | – | `gemini-3.5-flash-lite` | 사용할 Gemini 모델 이름(병명 검색·사진 분석 공용). |
| `GEMINI_API_BASE_URL` | – | `https://generativelanguage.googleapis.com/v1beta/models` | (고급) 사내 프록시 등 다른 Gemini REST 주소를 쓸 때만 지정합니다. |
| `KAKAO_REST_API_KEY` | – | – | (선택) 카카오 REST API 키. 내 주변 병원 검색(`GET /api/hospitals`, 없으면 `MISSING_KAKAO_KEY`·HTTP 503), 의료진 참고 정보 웹 근거 보강, 그리고 그리고 EBS 〈명의〉 공식 유튜브 영상 2순위 폴백 확인(카카오 웹 검색 + YouTube oEmbed, 확인된 영상이 있을 때만 버튼 표시)에 사용합니다. |
| `KAKAO_WEB_API_BASE_URL` | – | `https://dapi.kakao.com` | (고급) 카카오 웹 검색 API 기본 주소. 보통은 비워 두세요. |
| `YOUTUBE_SEARCH_BASE_URL` | – | `https://www.youtube.com/results` | (고급) YouTube 검색 결과 페이지 기본 주소. 보통은 비워 두세요. |
| `YOUTUBE_OEMBED_BASE_URL` | – | `https://www.youtube.com/oembed` | (고급) YouTube oEmbed 기본 주소(2순위 폴백 검증용). 보통은 비워 두세요. |

---

## 3. Vercel 배포 방법

### 방법 A. 웹 대시보드 (권장)

1. 이 프로젝트(`medimap-web/`)를 GitHub 저장소에 푸시합니다.
2. [Vercel](https://vercel.com/new) → **Add New… → Project** 에서 해당 저장소를 Import 합니다.
3. 프로젝트 루트가 `medimap-web` 하위라면 **Root Directory** 를 `medimap-web` 으로 지정합니다.
   (저장소 루트가 곧 이 폴더라면 그대로 두면 됩니다. Framework Preset 은 자동으로 **Next.js** 로 잡힙니다.)
4. **Environment Variables** 에 아래를 추가합니다.
   - Key: `GEMINI_API_KEY` / Value: 발급받은 키 (Production·Preview·Development 모두 체크)
   - (선택) `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - (선택) `KAKAO_REST_API_KEY` = 카카오 developers REST API 키 (내 주변 병원 검색)
5. **Deploy** 를 누르면 빌드(`npm run build`) 후 바로 배포됩니다.
   나중에 환경변수를 바꿨다면 **Deployments → … → Redeploy** 로 다시 배포해야 반영됩니다.

### 방법 B. Vercel CLI

```bash
npm i -g vercel
cd medimap-web
vercel            # 미리보기 배포 (처음에 프로젝트 연결 안내)
vercel env add GEMINI_API_KEY   # 키 입력 후 Production/Preview/Development 선택
vercel env add KAKAO_REST_API_KEY   # (선택) 내 주변 병원 검색용
vercel --prod     # 프로덕션 배포
```

### 배포 시 참고

- API 라우트는 `runtime = "nodejs"` 로 설정되어 있고, `/api/search`·`/api/analyze-image` 는 `maxDuration = 30`, `/api/hospitals` 는 `maxDuration = 15` 입니다.
- 검색 결과 캐시는 **서버 인메모리(Map)** 라서 서버리스 인스턴스가 살아 있는 동안만 유지되는 best-effort 캐시입니다.
- Gemini·카카오 호출은 서버에서만 일어나므로 API 키가 브라우저에 노출되지 않습니다. (`.env*.local` 은 `.gitignore` 처리되어 있습니다.)

---

## 4. API 레퍼런스

### `GET /api/search?q=돌발성%20난청` (선택: `&age=pediatric`)

### `POST /api/search` — body: `{ "query": "돌발성 난청", "age": "pediatric" (선택) }`

`age=pediatric` 이면 영유아·어린이 기준(월령·체중·탈수·호흡곤란·고열 응급 기준, 먹기 쉬운 식단, 소아청소년과 우선)을 강조해 생성합니다. 없거나 다른 값이면 기존 `general` 동작과 동일합니다.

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
    "summary": {
      "body": "...",
      "points": ["..."],
      "emergencyWarning": "갑자기 한쪽 귀가 안 들리거나 어지럼증·마비가 동반되면 오늘 바로 이비인후과를 찾으세요.",
      "causes": ["바이러스 감염 — 내이 또는 청신경에 바이러스 염증이 생긴 경우예요."],
      "symptoms": ["한쪽 귀가 갑자기 먹먹하고 소리가 잘 들리지 않아요."],
      "treatments": ["순음청력검사 — 어느 주파수에서 청력이 얼마나 떨어졌는지 확인해요."],
      "prevention": ["이어폰 음량을 줄이고 소음이 심한 곳에서는 귀마개를 사용해요."]
    },
    "wordBreakdown": [{ "term": "Sudden", "meaning": "...", "note": "..." }],
    "checklist": ["..."],
    "questions": ["..."],
    "links": {
      "googleImages": "https://www.google.com/search?tbm=isch&q=...",
      "googleImagesQuery": "..."
    },
    "sources": [
      {
        "id": "medlineplus",
        "name": "MedlinePlus",
        "nameKo": "메드라인플러스",
        "org": "미국 국립의학도서관 (NLM · NIH)",
        "tip": "이 사이트에서 무엇을 보면 좋은지 (한국어)",
        "url": "https://medlineplus.gov/...",
        "isSearchFallback": false,
        "searchUrl": "..."
      }
    ],
    "recommendedDepartment": "이비인후과",
    "departmentLinks": {
      "kakaoMap": "https://map.kakao.com/link/search/%EC%9D%B4%EB%B9%84%EC%9D%B8%ED%9B%84%EA%B3%BC"
    },
    "topDoctors": [
      {
        "name": "문일준",
        "hospital": "삼성서울병원",
        "department": "이비인후과",
        "specialty": "인공와우이식, 돌발성 난청, 난청(청력소실), 이명, 보청기",
        "reason": "돌발성 난청과 난청(청력소실)을 주요 진료분야로 ..."
      }
    ],
    "disclaimer": "...",
    "meta": { "origin": "gemini", "cached": false, "model": "gemini-3.5-flash-lite", "generatedAt": "..." }
  }
}
```

응답 헤더 `X-Cache: HIT | MISS` 로 캐시 적중 여부를 확인할 수 있습니다.

`summary.emergencyWarning`·`causes`·`symptoms`·`treatments`·`prevention` 은 선택(optional) 필드로, 기존 캐시·응답과의 호환을 위해 없을 수도 있습니다. 없으면 화면은 기존 `body`·`points` 카드로 자동 폴백합니다.

#### 결과 화면의 챕터 구성

결과 화면은 상단 점프 바(`01 질환설명` · `02 병원찾기` · `03 명의` · `04 식단·팁` · `05 해외자료`)와 `id="chapter-1"`~`id="chapter-5"` 앵커로 나뉘며, 탭을 누르면 `scrollIntoView({ behavior: "smooth" })` 로 해당 챕터로 이동합니다. 01 챕터는 🚨 응급 신호 → 대표 증상 → 원인·검사/치료 → 예방법 → 기존 요약·체크리스트·질문 아코디언 순서로 보여 줍니다.

### `POST /api/analyze-image` — body: `{ "image": "data:image/jpeg;base64,..." }`

사진(base64 data URL, `imageBase64` + `mimeType` 도 허용)을 Gemini 멀티모달로 분석해 후보 3~5개를 돌려줍니다. 요청은 `data:image/(jpeg|png|webp|gif);base64,...` 형식이어야 하며 약 4.5MB(base64 기준 600만 자)까지 받습니다.

#### 성공 응답 (200)

```json
{
  "ok": true,
  "analysis": {
    "observation": "사진에서 보이는 객관적 소견 요약",
    "candidates": [
      {
        "koreanName": "접촉성 피부염",
        "englishTerm": "Contact Dermatitis",
        "description": "붉은 발진과 ...",
        "likelihood": "가능성 높음 — ...",
        "recommendedDepartment": "피부과"
      }
    ],
    "disclaimer": "AI 사진 분석은 참고용이며 응급/외상은 반드시 전문의 진료를 받으세요."
  }
}
```

| HTTP | `code` | 의미 |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | 사진 데이터 형식 오류, 용량 초과, JSON 오류 |
| 422 | `NOT_RECOGNIZED` | 의학 사진으로 인식되지 않았거나 후보가 없음 |
| 422 | `BLOCKED` | 안전 정책상 차단됨 |
| 429 | `RATE_LIMITED` | Gemini 요청 한도 초과 |
| 500 | `INVALID_API_KEY` | 잘못된 Gemini 키 |
| 502 | `UPSTREAM_ERROR` / `BAD_RESPONSE` | Gemini 호출 실패 또는 응답 형식 오류 |
| 503 | `MISSING_API_KEY` | `GEMINI_API_KEY` 미설정 |
| 504 | `TIMEOUT` | Gemini 응답 시간 초과 (25초) |

### `GET /api/hospitals?lat=37.5665&lng=126.9780&department=이비인후과`

카카오 로컬 키워드 검색 API(`https://dapi.kakao.com/v2/local/search/keyword.json`)를 서버에서 호출해 현재 위치 반경 5km 내 `department` 병원을 거리순 최대 10곳 돌려줍니다.

- 병원 카테고리 그룹 코드 `category_group_code=HP8` 을 고정해 약국·일반 업체가 섞이지 않습니다.
- 일반 진료과는 반경 5km 결과가 0건이면 반경 10km(`10000`m)로 한 번만 자동 확장 재검색하며, 응답의 `radius` 는 실제로 사용된 반경입니다.
- `department` 가 `응급의학과` 또는 `응급실` 이면 먼저 `응급의학과` 로 검색하고, 결과가 2건 미만이면 `응급실` 키워드로 반경 10km까지 재검색해 실제 응급실(종합·대학병원)을 반환합니다.

#### 성공 응답 (200)

```json
{
  "ok": true,
  "department": "이비인후과",
  "radius": 5000,
  "totalCount": 42,
  "hospitals": [
    {
      "id": "123456789",
      "name": "OO이비인후과의원",
      "address": "서울특별시 ...",
      "distance": 320,
      "phone": "02-123-4567",
      "placeUrl": "https://place.map.kakao.com/123456789",
      "lat": 37.5665,
      "lng": 126.978,
      "category": "의료,건강 > 병원 > 이비인후과"
    }
  ]
}
```

| HTTP | `code` | 의미 |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | `lat`/`lng`/`department` 누락 또는 형식 오류 |
| 429 | `RATE_LIMITED` | 카카오 API 요청 한도 초과 |
| 500 | `INVALID_KAKAO_KEY` | 카카오 REST API 키 거부(401/403) |
| 502 | `UPSTREAM_ERROR` / `BAD_RESPONSE` | 카카오 호출 실패 또는 응답 형식 오류 |
| 503 | `MISSING_KAKAO_KEY` | `KAKAO_REST_API_KEY` 미설정 |
| 504 | `TIMEOUT` | 카카오 응답 시간 초과 (6초) |

#### 오류 응답 예시

```json
{ "ok": false, "error": { "code": "MISSING_API_KEY", "message": "..." } }
```

### `/api/search` 오류 코드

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
- 사진 업로드 이미지는 브라우저에서 1024px·JPEG로 줄여 보내며, 서버에는 저장하지 않습니다.

---

## 5. 폴더 구조

```text
medimap-web/
├─ .env.example                 # GEMINI_API_KEY / KAKAO_REST_API_KEY 예시
├─ .gitignore
├─ next.config.ts               # Next.js 설정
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
   │     ├─ search/route.ts         # GET/POST /api/search (카카오 웹 보강 + Gemini + 캐시)
   │     ├─ analyze-image/route.ts  # POST /api/analyze-image (사진 분석)
   │     └─ hospitals/route.ts      # GET /api/hospitals (카카오 로컬 내 주변 병원)
   ├─ components/
   │  ├─ MediMapApp.tsx         # 검색 UI·상태 관리·사진 업로드 (클라이언트)
   │  ├─ ResultView.tsx         # 결과 섹션 렌더링
   │  ├─ ImageAnalysisCard.tsx  # 사진 분석 후보 리스트 카드
   │  ├─ HospitalFinder.tsx     # 내 주변 병원 찾기·지도 링크
   │  ├─ CopyButton.tsx         # 원클릭 복사 (클립보드 fallback 포함)
   │  ├─ SpeakButton.tsx        # 발음 듣기 (Web Speech API)
   │  ├─ Skeleton.tsx           # 로딩 스켈레톤
   │  ├─ Disclaimer.tsx         # 하단 면책 안내
   │  └─ icons.tsx              # 인라인 SVG 아이콘
   └─ lib/
      ├─ types.ts               # 공통 타입 · 면책 문구
      ├─ example-data.ts        # 기본 예시 (돌발성 난청 / SSNHL)
      ├─ sources.ts             # 진료과별 해외 전문 자료 카탈로그(협회·대학병원·FDA·PubMed) · URL 도메인 검증
      ├─ verify-sources.ts      # URL 실제 접속 검증(HEAD/GET, 1.8초) · PubMed 실제 논문 자동 연결(E-utilities)
      ├─ links.ts               # Google 이미지 검색 · 카카오맵 · 검색 링크 생성
      ├─ image-compress.ts      # 클라이언트 이미지 축소·JPEG 압축
      ├─ build-result.ts        # 모델 출력 → 화면용 결과 정규화
      ├─ gemini.ts              # Gemini REST 호출(병명·사진) · 프롬프트 · 스키마 · 오류 매핑
      ├─ kakao-web.ts           # 카카오 웹 검색 스니펫 보강(2초 타임아웃, 실패 시 빈 문자열)
      ├─ cache.ts               # 인메모리 TTL/LRU 캐시
      └─ validate.ts            # 검색어 검증
```

### 해외 전문 자료 카탈로그

진료과(`recommendedDepartment`)에 맞는 해외 전문 기관 카탈로그를 `src/lib/sources.ts`에 정의합니다. 카드에는 진료과 기관 3~4개 + 공통 의학 논문 **PubMed 1건**(실제 PMID로 자동 연결)이 포함됩니다.

| id | 사이트 | 운영 |
| --- | --- | --- |
| `healthychildren` | HealthyChildren.org | 미국소아과학회 (AAP) |
| `aad` | AAD | 미국피부과학회 |
| `enthealth` | ENT Health | 미국이비인후과학회 (AAO-HNS) |
| `nidcd` | NIDCD (NIH) | 미국 국립난청·의사소통장애 연구소 |
| `orthoinfo` | OrthoInfo | 미국정형외과학회 (AAOS) |
| `aao` / `nei` | AAO Eye Health / NEI (NIH) | 미국안과학회 / 미국 국립안연구소 |
| `gi` / `niddk` | ACG / NIDDK (NIH) | 미국소화기학회 / 미국 국립당뇨병·소화기·신장병 연구소 |
| `ninds` / `aan` | NINDS (NIH) / AAN | 미국 국립신경질환·뇌졸중 연구소 / 미국신경과학회 |
| `aaaai` / `cdc` / `acog` / `fda` | AAAAI / CDC / ACOG / FDA | 미국 알레르기·천식·면역학회 / CDC / 미국산부인과학회 / 미국 식품의약국 |
| `medlineplus` / `mayoclinic` / `clevelandclinic` / `hopkinsmedicine` | MedlinePlus / Mayo Clinic / Cleveland Clinic / Johns Hopkins Medicine | NLM(NIH) / 메이오 클리닉 / 클리블랜드 클리닉 / 존스홉킨스 의대·병원 |
| `pubmed` | PubMed (NIH) | 미국 국립의학도서관 (NLM · NIH) |

- **진료과별**: 소아청소년과(healthychildren·medlineplus·mayoclinic·fda), 피부과(aad·mayoclinic·clevelandclinic·medlineplus), 이비인후과(enthealth·nidcd·mayoclinic·clevelandclinic), 정형외과·재활의학과(orthoinfo·mayoclinic·clevelandclinic·hopkinsmedicine), 안과(aao·nei·mayoclinic), 소화기내과(gi·niddk·mayoclinic), 신경과(ninds·aan·hopkinsmedicine), 기타(aaaai·cdc·acog·fda·hopkinsmedicine·medlineplus) + 공통 `pubmed`.
- **링크 검증**: AI가 제시한 URL은 HTTP `HEAD`(거부 시 `GET`+Range, 1.8초 타임아웃)로 실제 200~399 정상 응답이고 404/에러 페이지가 아닐 때만 직접 링크로 노출합니다. 실패·빈 URL은 공식 도메인 검색 URL로 대체하고 `isSearchFallback: true`로 표시합니다.
- **PubMed**: NIH E-utilities(esearch, 1.5초 타임아웃)로 실제 PMID를 조회해 `https://pubmed.ncbi.nlm.nih.gov/{pmid}/`로 연결합니다(실패 시 PubMed 검색 링크).

각 카드에는 **글 바로 보기**(검증된 직접 링크) 또는 **사이트 내 관련글 검색**(검색 폴백) 버튼과, 직접 링크일 때 **이 사이트에서 더 찾기** 링크가 함께 제공됩니다.

---

## 6. 면책 안내

메디앙팡은 건강 정보를 쉽게 이해하도록 돕는 참고용 도구이며, **의학적 진단·치료를 대체하지 않습니다.** AI가 생성한 정보는 부정확할 수 있으니 반드시 의사·약사 등 의료 전문가와 상담하세요. 응급 상황이 의심되면 즉시 119 또는 가까운 응급실을 이용하세요.

- 사진 분석: "AI 사진 분석은 참고용이며 응급/외상은 반드시 전문의 진료를 받으세요."
- 의료진 참고: "AI 요약 기반 참고 정보이며, 실제 소속·전문 분야·진료 일정은 각 병원 공식 페이지에서 확인해 주세요."
- 사진 업로드: "올리신 사진은 AI 분석을 위해 Google Gemini로 일시 전송되며 서버에 저장하지 않습니다. 얼굴·이름표 등 개인정보가 보이지 않게 가려 주세요."
