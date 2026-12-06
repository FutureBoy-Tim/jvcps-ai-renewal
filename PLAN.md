# PLAN — 쥬벤스성형외과 리뉴얼 · AI 앰배서더 연동

> 이 문서는 **집 PC의 클로드코드 · 코덱스가 이어받아 상용 고도화**를 진행하기 위한 인수인계 문서입니다.
> 시연 사이트: <https://futureboy-tim.github.io/jvcps-ai-renewal/>
> 저장소: <https://github.com/FutureBoy-Tim/jvcps-ai-renewal> (Public — 무료 GitHub Pages 배포용)
> 작성: 2026-12-05 · 미래소년 AI 마케팅 연구소 (이형진)

---

## 0. 한눈에 보는 현재 상태

| 구분 | 상태 |
|---|---|
| 리뉴얼 홈페이지 (정적) | ✅ 배포 완료 (`index.html` + `styles.css` + `app.js`) |
| AI 앰배서더 위젯 | ✅ 동작 (규칙 기반 응답 · 상담 접수 폼 · CRM 전송 데이터 미리보기) |
| 닥터 세린 인테이크 API | ⬜ 미구현 (이 문서 §2) |
| LLM(원장님 톤) 실연결 | ⬜ 미구현 (이 문서 §3) |
| `jvcps.co.kr` 도메인 이전 | ⬜ 미착수 (이 문서 §4) |

**중요 원칙**

1. 이 저장소는 **Public**입니다. `hospital-inout-system` 내부 코드, API 키, 환자 정보, 개인 대화·메모리를 **절대 커밋하지 마세요.**
2. 사이트의 진료시간·주소·약력은 **쥬벤스 공개 홈페이지/유튜브에서 확인한 사실만** 반영했습니다. 확인되지 않은 가격·후기 수치·이벤트는 넣지 않았습니다(§5 참고).
3. 모든 화면에 `리뉴얼 & AI 앰배서더 결합 제안 시연본` 배지와 "실제 예약·진료가 이루어지지 않습니다" 문구가 있어야 합니다. 상용 전환 시 이 배지만 제거합니다.

---

## 1. 시연본 구조

### 1-1. 파일

```
/
├─ index.html        # 홈페이지 전체 (히어로·시그니처·원장·유튜브·AI·오시는 길·푸터)
├─ styles.css        # 홈페이지 스타일 (아이보리/차콜/샴페인 골드 톤, 반응형 1280 / 820 / 560)
├─ app.js            # 헤더 스크롤 상태, 섹션 등장 애니메이션, 모바일 메뉴, 앵커 오프셋
├─ widget.js         # ★ AI 앰배서더 위젯 (단독 모듈, Vanilla JS)
├─ widget.css        # ★ 위젯 스타일 (.jv-amb 스코프로 격리)
├─ assets/
│  ├─ hero-beauty-art.jpg        # 히어로 아트워크 (샴페인 골드 뷰티 일러스트 4:5 · 실사 아님)
│  ├─ kim-yujeong-editorial.jpg   # 전 히어로 초상 (제공 사진 크롭·웜톤 보정, 520×693 — 미사용 · 보관)
│  ├─ kim-yujeong-portrait.jpg   # 원본 크롭 (미사용 · 보관)
│  ├─ kim-yujeong-scene.jpg      # 원장 섹션 (올리지오 XM 런칭 현장)
│  ├─ kim-yujeong-avatar.jpg     # 위젯/채널 아바타
│  ├─ yt-*.jpg                   # 유튜브 실제 영상 썸네일 4종
│  ├─ og.jpg                     # OG 이미지
│  └─ favicon.svg
└─ PLAN.md
```

빌드 도구 없음. 파일을 그대로 올리면 끝. (Jekyll 처리 방지를 위해 루트에 `.nojekyll`을 추가해도 무방)

### 1-2. 디자인 토큰

```
--ivory:#FAF8F5;  --ivory-2:#F2EDE6;  --charcoal:#1A1918;
--gold:#B89B72;   --muted:#6F6A63;
--serif:"Noto Serif KR";  --sans:"Pretendard";
```

### 1-2-1. 히어로 레이아웃 (2026-12-06 갱신)

- 구조: `.hero-grid` 그리드 4항목 — `.hero-head`(아이브로우·H1) / `.hero-figure`(아트워크 프레임) / `.hero-body`(카피·CTA) / `.hero-facts`(약력 3항목).
- 데스크톱·태블릿(721px 이상)은 2컬럼(`head`·`body`·`facts` 왼쪽 / `figure` 오른쪽 세로 전체). 720px 이하만 1컬럼이며 순서는 **head → figure → body → facts**.
- 아트워크 프레임: `.hero-mat`(아이보리~샴페인 그라데이션 매트, 1px 골드 테두리 + 안쪽 헤어라인) 안에 `.hero-photo.hero-photo--art`(4:5, 모바일 5:6)와 `.hero-caption`(골드 헤어라인 + `Jouvence · Beauty Study` + `빛과 선으로 그린, 얼굴의 균형`). 뒤에 `.hero-frame::after` 골드 오프셋 선과 라디얼 글로우.
- `.hero-figure`의 `max-width`는 `80vh - 268px` 기준 — 768px 높이 노트북에서도 하단 캡션이 첫 화면에 들어오고 플로팅 위젯(런처 64px)과 겹치지 않게 하기 위함. 고정 px로 바꾸면 1024×768·1280×800에서 캡션이 잘린다.
- 1080px 이하에서 `.hero-facts`는 가로 바 대신 세로 약력 리스트가 된다(왼쪽 컬럼 유지 → 우측 하단 위젯과 겹치지 않음).
- 히어로 비주얼은 **실사 사진이 아니라 생성형 아트워크**다(2026-12-06 형진 님 지시: "이미지는 실사가 아니라 고급스런 다른 스타일 … 고급·뷰티·미인 컨셉"). 원장님 실사는 원장 섹션(`kim-yujeong-scene.jpg`)과 위젯·채널 아바타(`kim-yujeong-avatar.jpg`)에만 쓴다. 아트워크는 쥬벤스 팔레트(아이보리·샴페인 골드)에 맞춘 것이며, 환자·시술 결과 이미지로 오인되지 않도록 캡션을 "Beauty Study" 아트워크 라벨로 표기한다.

### 1-3. 위젯 붙이는 방법 (기존 홈페이지에도 그대로 적용 가능)

```
<link rel="stylesheet" href="https://futureboy-tim.github.io/jvcps-ai-renewal/widget.css">
<script src="https://futureboy-tim.github.io/jvcps-ai-renewal/widget.js"
        data-jv-avatar="https://futureboy-tim.github.io/jvcps-ai-renewal/assets/kim-yujeong-avatar.jpg"
        data-jv-doctor="김유정 원장님" defer></script>
```

- 여는 버튼: `data-jv-open` 속성을 아무 요소에나 붙임
- 특정 질문으로 열기: `data-jv-ask="실리프팅 종류가 어떻게 다른가요?"`
- JS API: `window.JVAmbassador.open()` / `.close()` / `.ask('질문')`
- 위젯은 `.jv-amb` 스코프 안에서만 스타일이 적용되므로 기존 사이트 CSS와 충돌하지 않습니다.
  단, 기존 사이트에 `!important` 전역 버튼/폰트 규칙이 있으면 위젯 내부에서 한 번 확인 필요.

### 1-4. 위젯이 지금 보내는 데이터 (실제 코드 기준)

접수 완료 시 화면의 `닥터 세린으로 전송될 데이터` 토글에 그대로 출력되는 JSON입니다.

```
{
  "source": "ai_ambassador",
  "hospital": "jouvence-cheongdam",
  "lead_id": "JV-261205-4818",
  "submitted_at": "2026-12-05T08:52:43.584Z",
  "patient": { "name": "김서연", "phone": "01012345678" },
  "interest": "실리프팅",
  "preferred_time": "평일 오후 (14–18시)",
  "conversation": {
    "turns": 2,
    "topics": ["예약·상담"],
    "last_intent": "예약·상담"
  },
  "page": "https://futureboy-tim.github.io/jvcps-ai-renewal/",
  "consent": { "privacy": true, "marketing": false }
}
```

`interest` 선택지: 실리프팅 / 울쎄라·튠페이스 / 아이롱주사·셀럽주사 / 필러·보톡스·쁘띠 / 눈·코 성형 / 스킨케어·스킨부스터 / 잘 모르겠어요
`preferred_time` 선택지: 평일 오전(10–12) / 평일 오후(14–18) / 수요일 야간(18–20) / 토요일 오전(10–12) / 무관

---

## 2. 1단계 — 닥터 세린 인테이크 API (`POST /api/leads/ambassador`)

> 작업 위치: 집 PC의 `hospital-inout-system` 작업 사본. 저장소 규칙상 코드·노트는 `intake/jvcps/`(신규) 아래 **기여 브랜치**로 올리고, 환자 데이터·키·운영 DB는 커밋 금지.

### 2-1. 엔드포인트 계약

```
POST /api/leads/ambassador
Content-Type: application/json
X-Hospital-Key: <병원별 공개 인테이크 토큰>
Idempotency-Key: JV-261205-4818   (선택, 권장)
Origin: https://jvcps.co.kr  (또는 github.io 시연 도메인)
```

**요청 바디**: §1-4와 동일. 서버는 아래를 검증합니다.

| 필드 | 검증 |
|---|---|
| `hospital` | 화이트리스트 (`jouvence-cheongdam`) |
| `patient.name` | 2~20자, 공백 정리 |
| `patient.phone` | 숫자 9~11자리, `^0\d{8,10}$` |
| `interest` / `preferred_time` | 허용 목록에 포함 |
| `consent.privacy` | `true` 필수 (false면 422) |
| `lead_id` | 없으면 서버 생성, 있으면 멱등 처리 |

**응답**

```
201 Created
{ "ok": true, "lead_id": "JV-261205-4818", "crm_url": "https://<crm>/leads/<id>" }
```

- `400` 필드 오류 / `401` 토큰 불일치 / `403` Origin 불일치 / `409` 중복(같은 Idempotency-Key) / `429` 요청 제한 / `5xx` 서버 오류
- 실패 시 위젯은 "접수는 화면에만 남고 전송은 실패했습니다"를 표시하도록 `widget.js`의 접수 완료 핸들러를 확장(§2-4).

### 2-2. 보안 — 공개 위젯의 숨은 함정

`widget.js`는 누구나 읽을 수 있는 **공개 파일**입니다. 따라서:

1. **비밀 키를 위젯에 넣지 마세요.** `X-Hospital-Key`에는 "이 병원 앞단에서만 쓰는 제한 토큰"만 넣고, 실제 CRM 권한 키는 서버에서만 사용합니다.
2. 최소 방어선: ① Origin 화이트리스트 ② IP·토큰별 rate limit(예: 분당 5건) ③ 허니팟 필드(자동 입력 감지) ④ 전화번호 중복 시 24시간 내 1건만 생성 ⑤ 본문 크기 제한 8KB.
3. 권장 구조(2단계에서): 위젯 → **프록시 함수**(Cloudflare Worker / Vercel Edge) → 닥터 세린 내부 API. 프록시가 토큰·레이트리밋·스팸 필터를 담당하고, 내부 API는 사설망/서비스 토큰으로만 접근.
4. 개인정보: 이름·연락처는 **암호화 저장**, 접근 로그 기록, 보관 기간(예: 상담 목적 달성 후 1년)과 파기 정책을 개인정보처리방침에 명시. 동의 문구는 현재 위젯에 포함되어 있음(수집 항목·목적·보유 기간 문구로 교체 필요).

### 2-3. 데이터 모델 제안

```
-- leads (신규 상담 카드)
id            bigserial primary key
hospital_id   text not null              -- 'jouvence-cheongdam'
source        text not null              -- 'ai_ambassador' | 'web' | 'phone'
channel_badge text                       -- 'AI 챗 유입' 표시용
name          text not null
phone_enc     bytea not null             -- 암호화 저장
phone_hash    text not null              -- 중복 탐지용
interest      text
preferred_time text
summary       text                       -- 대화 요약(3단계에서 LLM 생성)
topics        jsonb                      -- ["실리프팅","회복기간"]
page_url      text
consent_privacy   boolean not null
consent_marketing boolean default false
status        text default 'new'         -- new | assigned | contacted | booked | closed
assigned_to   bigint references staff(id)
created_at    timestamptz default now()
last_contact_at timestamptz
```

### 2-4. 화면(닥터 세린) 작업

1. **상담 리스트**: `source='ai_ambassador'`인 카드에 `AI 챗 유입` 배지(색: 골드 계열, 텍스트는 관리자 화면 톤에 맞춤). 필터 칩 `AI 챗 유입` 추가.
2. **카드 상세**: 이름·연락처(마스킹 해제는 권한자만)·관심 시술·희망 시간·유입 시각·페이지 URL·대화 topics. `원본 대화 보기`는 3단계에서 연결.
3. **배정·해피콜**: 권한별 배정(원장 / 상담실장 / 데스크). 접수 후 10분 내 미배정 시 알림(슬랙/문자).
4. **상태 전이**: `new → assigned → contacted → booked` 로그를 남기고, `booked` 시 예약 테이블과 연결.
5. **위젯 쪽 후속 작업**: `widget.js`의 접수 완료 처리에 실제 `fetch(POST /api/leads/ambassador)`를 넣고, 응답의 `lead_id`를 화면에 표시. 실패 시 재시도 1회 + "전화 02.6204.5579" 안내. (시연 모드에서는 `data-jv-endpoint`가 없으면 지금처럼 로컬 미리보기만 유지)

```
// widget.js 확장 예시 (시연 모드 유지)
const EP = document.currentScript?.dataset.jvEndpoint; // 없으면 로컬 미리보기
if (EP) {
  const res = await fetch(EP, { method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify(payload) });
}
```

---

## 3. 2단계 — 원장님 톤 LLM 연결

### 3-1. 지식 소스

- 김유정 원장 수업 녹취록(형진 님 보유) → 시술 설명·표현·비유·환자 응대 톤
- 공개 홈페이지 시술 페이지 텍스트(§5에 정리된 시술명)
- 유튜브 `청담의사누나` 영상 자막(공개분)

### 3-2. 시스템 프롬프트 구조 (JSON으로 관리 권장)

```
{
  "persona": {
    "name": "김유정",
    "role": "쥬벤스성형외과 대표원장 (성형외과 전문의)",
    "tone": ["차분한 존댓말", "짧은 문장", "과장 없이 근거 중심", "환자 걱정을 먼저 인정"],
    "forbidden": ["치료 효과 보장", "최저가·할인 유도", "타 병원 비교 비하", "진단·처방 단정"]
  },
  "guardrails": [
    "가격은 '상담에서 상태를 보고 견적'으로만 답한다.",
    "진료시간·주소·약력은 knowledge_base 값만 사용한다.",
    "응급 증상(호흡곤란·심한 출혈·고열) 언급 시 즉시 119 및 02.6204.5579 안내.",
    "임신·수유·복용약은 시술 결정 전 반드시 확인하도록 안내.",
    "확실하지 않으면 '원장님께 전달'로 넘기고 접수 폼을 권한다.",
    "의료법상 금지 표현(체험담·전후사진·최저가)을 생성하지 않는다."
  ],
  "handoff": { "after_unresolved_turns": 2, "cta": "상담 예약 접수" },
  "knowledge_base": "kb/jvcps.json (시술 20종 · FAQ 60문항 · 주의사항)"
}
```

### 3-3. 구현 순서

1. **KB 구축**: 녹취록 → 시술별 `{정의, 대상, 과정, 회복, 주의, 금기, FAQ}` JSON. 원장님 검수 1회(의료 표현).
2. **프록시 API**: `POST /api/chat` (스트리밍). 모델 키는 서버에만. 세션 ID로 대화 로그 저장(익명).
3. **RAG**: KB 임베딩 후 top-k 검색, 답변에 근거 문서 ID 첨부(내부 로그용).
4. **위젯 연결**: `widget.js`의 `ask()`를 `data-jv-chat-endpoint`가 있으면 서버 응답 사용, 없으면 현재 규칙 기반(triage)으로 폴백. 규칙 기반은 **LLM 장애 시 안전망**으로 계속 유지.
5. **평가**: 실제 문의 50건 골든셋(질문→기대 답변 요지). ①금지 표현 0건 ②진료시간·주소 정확도 100% ③접수 전환율 ④평균 응답 3초 이내.
6. **비용·한도**: 세션당 토큰 상한, 일일 호출 상한, 이상 트래픽 자동 차단.

### 3-4. 대화 로그·개인정보

- 상담 접수 전 대화는 **익명 세션**으로 저장, 접수 시에만 리드와 연결.
- 로그 보관 90일, 원장님·상담실장만 열람.

---

## 4. 3단계 — `jvcps.co.kr` 도메인 · HTTPS 이전 체크리스트

> ⚠️ 현재 `jvcps.co.kr`은 2019년에 만든 별도 호스팅(제작사 관리)일 가능성이 큽니다. **도메인 등록기관(가비아/후이즈 등) 계정과 DNS 수정 권한**을 먼저 확보해야 합니다. 소유권 확인 없이 진행하면 기존 홈페이지·메일이 끊길 수 있습니다.

### 4-1. 사전 확인

- [ ] 도메인 등록기관·계정 보유자 확인 (whois + 담당자)
- [ ] 현재 DNS 레코드 전체 백업 (A, CNAME, MX, TXT/SPF, DKIM)
- [ ] `jvcps.co.kr` 메일 사용 여부 확인 (MX 있으면 **A 레코드만** 바꾸고 MX는 유지)
- [ ] 기존 홈페이지에서 실제로 쓰이는 URL 목록 수집 (`/new2019/...`, 예약/상담 폼, 게시판)
- [ ] 네이버 플레이스·블로그·카카오 채널·인스타 프로필에 걸린 링크 목록

### 4-2. GitHub Pages 연결

1. 저장소 루트에 `CNAME` 파일 생성 → 내용: `jvcps.co.kr`
2. DNS (등록기관 관리 콘솔)
   - `A @ 185.199.108.153` / `185.199.109.153` / `185.199.110.153` / `185.199.111.153`
   - `AAAA @ 2606:50c0:8000::153` … (4개, 선택)
   - `CNAME www → futureboy-tim.github.io`
3. GitHub → Settings → Pages → Custom domain `jvcps.co.kr` 저장 → DNS Check 통과 확인
4. 인증서 발급(수 분~수십 분) 후 **Enforce HTTPS** 체크
5. `www.jvcps.co.kr` → `jvcps.co.kr` 리다이렉트 확인 (Pages가 자동 처리, 안 되면 Cloudflare 규칙)

### 4-3. 이전 시 놓치기 쉬운 것

- [ ] **기존 URL 301**: `/new2019/...` 주요 페이지 → 새 섹션으로 매핑. 정적 호스팅이므로 `_redirects`(Cloudflare Pages) 또는 각 경로에 meta refresh 페이지 생성. 검색 유입 보존에 중요.
- [ ] **검색엔진**: 네이버 서치어드바이저·구글 서치콘솔에 새 사이트 등록, 사이트맵 제출, 기존 색인 URL 변경 요청.
- [ ] `robots.txt`, `sitemap.xml` 추가. (시연 저장소에는 넣지 않았음 — 색인 방지)
- [ ] 네이버 플레이스 "홈페이지" 링크, 카카오 채널 프로필 링크 교체.
- [ ] 의료광고 심의: 전후사진·체험담·최저가·보장 표현 금지. 현재 시연본은 해당 표현 없음(유튜브 썸네일은 원장님 채널 공개 콘텐츠).
- [ ] 개인정보처리방침 · 이용약관 페이지 신설(상담 폼 수집 항목 반영).
- [ ] 사업자 정보 푸터 표기 유지: 쥬벤스성형외과의원 / 대표 김유정 / 706-23-00830 / 도산대로 421 청담 JS빌딩 4층 / 02.6204.5579 / 팩스 02.6204.7004.
- [ ] 이전 공지: 기존 사이트 상단에 "홈페이지가 새로워졌습니다" 안내(1~2주).
- [ ] 이전 후 2주간 404 모니터링(서치콘솔 + 서버 로그).

### 4-4. 롤백

- DNS TTL을 이전 24시간 전에 300초로 낮춰 두고, 문제 시 기존 A 레코드로 되돌립니다.
- 기존 사이트 파일은 이전 전에 통째로 백업(정적이면 `wget -r`, 아니면 호스팅 백업).

---

## 5. 사실 근거와 확인 필요 항목

### 확인된 공개 사실 (그대로 사용)

| 항목 | 값 | 출처 |
|---|---|---|
| 상호 | 쥬벤스성형외과의원 | 홈페이지 푸터 |
| 대표 | 김유정 | 홈페이지 푸터 |
| 사업자등록번호 | 706-23-00830 | 홈페이지 푸터 |
| 주소 | 서울시 강남구 도산대로 421 청담 JS빌딩 4층 | 홈페이지 푸터 |
| 전화 / 팩스 | 02.6204.5579 / 02.6204.7004 | 홈페이지 푸터 |
| 진료시간 | 월·화·금 10:00–18:30 / 수 10:00–20:00(야간) / 목 정기휴진 / 토 10:00–15:00 / 일·공휴일 휴진 | 홈페이지 `images/main/main_time.gif` (2019 개편본) |
| 지하철 | 수인분당선 압구정로데오역 4번 출구, 7호선·수인분당선 강남구청역 4번 출구 | 오시는 길 페이지 이미지 |
| 약력 | 성형외과 전문의 / 중앙대 의대 / 한림대 성심병원 성형외과 임상자문의 / 대한성형외과학회·미용성형외과학회·성형외과의사회·두개안면성형외과학회 정회원 / 눈·코·지방·가슴성형연구회·항노화연구회 회원 / IPRAS 회원 / 前 압구정서울성형외과 원장 / 現 대표원장 | 의료진 소개 이미지 |
| 유튜브 | `@jvcps` 청담의사누나 김유정 — 구독자 6.22천명, 동영상 98개 (2026-12-05 확인) | YouTube 채널 |
| 시그니처 | 실루엣소프트·캐번·민트 실리프팅 / 3D 울쎄라·튠페이스 / 아이롱주사·셀럽주사·하트핏 / 쁘띠·필러·스킨부스터 | 홈페이지 메뉴 |

### 원장님 확인이 필요한 것 (임의로 채우지 말 것)

- [ ] 진료시간이 현재도 동일한지 (2019년 게시본 기준)
- [ ] 주차 안내 (건물 주차 가능 여부·정산 방식)
- [ ] 대표 시술별 소요 시간·권장 주기·회복 기간의 **병원 공식 기준**
- [ ] 상담 예약 방식(전화/카톡/네이버 예약)과 실제 예약 가능 시간대
- [ ] 가격·이벤트 노출 여부 (의료광고 규정상 신중)
- [ ] 사진 사용 동의 범위 (제공 사진 2장 외 추가 원장님 사진·병원 내부 사진)
- [ ] 유튜브 채널 2개 운영 여부 (`@jvcps` 6.22천 / `청담의사누나 김유정 [피부과 & 성형외과]` 3.35천)

---

## 6. 작업 순서 (권장)

1. (1일) 원장님 확인 항목 회신 → 사이트 문구·진료시간 확정
2. (2~3일) §2 인테이크 API + 닥터 세린 `AI 챗 유입` 배지 (집 PC)
3. (3~5일) §3 KB 구축 + 시스템 프롬프트 검수 + `/api/chat` 프록시
4. (1일) 위젯 실연결 및 실패 폴백 테스트 (모바일 390 / 폴드 800 / 데스크톱 1280)
5. (1일) §4 도메인 이전 리허설 (TTL 낮추고, 스테이징 도메인으로 먼저)
6. (반나절) 상용 배포 · 배지 제거 · 검색엔진 등록

**Definition of Done**

- 상담 접수가 닥터 세린 리스트에 `AI 챗 유입` 배지로 5초 내 표시된다.
- 위젯 응답이 의료광고 금지 표현 0건 (골든셋 50문항 통과).
- 390px 모바일에서 가로 스크롤 없음, 채팅 창이 화면을 넘지 않음.
- `https://jvcps.co.kr` 200 + HTTPS + `www` 리다이렉트 정상.
- 개인정보처리방침에 수집 항목·목적·보관 기간이 실제와 일치.

---

## 7. 인수인계 메모

- 이 저장소의 커밋은 `FutureBoy-Tim` 계정으로 올라갑니다. 브랜치를 나눠 작업하고 PR로 합치는 방식을 권장합니다.
- `widget.js`는 IIFE + `window.__JV_AMB__` 가드로 **한 페이지에 두 번 로드해도 한 번만 초기화**됩니다. 기존 홈페이지에 붙일 때 그대로 사용 가능.
- 디자인 수정 시 `styles.css` 상단 토큰만 바꾸면 톤이 전체 반영됩니다. 위젯은 `widget.css`의 `.jv-amb` 변수로 별도 제어.
- 문의: 이형진 (미래소년 AI 마케팅 연구소)
