# 워크샵 운영자 가이드 (Instructor Guide)

강사와 세일즈 엔지니어(CE)가 새 고객사 워크샵을 5분 안에 세팅할 때 참고하는 운영 안내서입니다. 기본 설정(`showInstructorGuide: false`)에서는 참가자 사이드바, 검색 결과, 이전/다음 페이지네이션, 진도율 계산, 직접 URL 접근(`#/INSTRUCTOR_GUIDE`) 모두 차단됩니다.

## 1. 신규 고객사 5분 커스터마이징

고객사마다 레포를 새로 만들지 않고 루트의 `workshop.config.js` 파일 한 곳만 수정하면 포털 헤더·홈·트랙 카드·오프닝 키노트(`slide.html`)의 브랜딩과 활성 트랙이 함께 바뀝니다. (각 트랙 본문의 실습 시나리오 프롬프트는 공용 가상 기업 `넥스트 테크놀로지스` 기준으로 유지됩니다.)

1. `workshopId`: 고객사별 고유 식별자로 변경합니다. 예: `'ge-workshop-acme-2027'`. 같은 GitHub Pages 도메인 아래 여러 워크샵을 운영할 때 브라우저 `localStorage` 진도율과 테마, 검색 캐시가 섞이지 않도록 격리합니다.
2. `brand`: `orgName`, `orgNameEn`, `portalTitle`, `accent`, `accentDark`, `accentSoft`, `accentBorder`를 고객사 브랜드 컬러로 교체합니다. (기본값은 Next Signature Teal `#0f766e`입니다.)
3. `tracks`: 이번 워크샵에서 진행하지 않는 트랙의 `enabled`를 `false`로 바꿉니다. 사이드바, 홈 트랙 카드, 시간표 프리셋, 오프닝 슬라이드, 검색 인덱스, 페이지네이션, 정적 스테이징 결과(`_site/`)에서 일괄 제외됩니다.
4. `showInstructorGuide`: 참가자에게 운영자 가이드를 보여줄 필요가 없다면 `false`를 유지합니다.
5. `CNAME` 및 레거시 리다이렉트: 기본 저장소(`geap.dev`)에는 커스텀 도메인 `CNAME`과 기존 `track1~5.html`·`slide_*_v2.html` 리다이렉트 파일이 포함되어 있습니다. 별도 고객사 저장소로 복제해 배포할 때는 `CNAME`을 삭제하거나 해당 고객사 도메인으로 변경하세요.

## 2. 로컬 스테이징 및 배포

GitHub Pages 워크플로우(`.github/workflows/pages.yml`)는 먼저 `scripts/check_links.py`로 링크·보안·Office XML 기밀 마킹을 검증한 뒤 `scripts/stage_site.sh`로 런타임 포털 파일과 활성 트랙 문서만 `_site/`에 모아 배포합니다. 로컬 검증 명령은 아래와 같습니다.

```bash
python3 scripts/check_links.py
bash scripts/stage_site.sh _site
```

`workshop.config.js`에서 트랙의 체크포인트 섹션(`h2` 또는 `h3`)을 추가하거나 삭제했다면, 같은 파일의 `checkpoints` 숫자를 실제 헤딩 수와 맞춰 준 뒤 `python3 scripts/check_links.py`로 일치 여부를 확인하세요.

## 3. 워크샵 시간표 운영 가이드

시간표 프리셋의 단일 진실 공급원은 `workshop.config.js`의 `agendas` 배열입니다. 운영 시 아래 포인트를 함께 점검하세요.

| 과정 유형 | 권장 시간 | 포함 트랙 | 운영 포인트 |
| :--- | :--- | :--- | :--- |
| 반일 입문 과정 | 3시간 15분 (180분 + 휴식 15분) | Track 1 + Track 2 | 각 트랙 `(선택)` 항목 제외 시 90분씩 소화, Track 2 Audio·Deep Research 파이프라이닝 활용 |
| GE + 빌더 집중 과정 | 4시간 (210분 + 휴식 30분) | Track 1 + Track 4 | Track 4 시작 전 휴식 시간에 Antigravity 로그인과 `python3 -m http.server 8000` 사전 확인 |
| 전일 종합 과정 | 6시간 (300분 + 휴식 60분) | Track 1 + Track 2 + Track 2+ + Track 3 | 워크샵 하루 전 Drive·GCS 권한과 샘플 적재, 테스트 인스턴스 `Model Selector`·`Workflow Builder` ON 확인 필수 |

> [!WARNING]
> Track 3.5의 프로덕션 Day-1 권장 설정은 `Workflow Builder: OFF`, `Model Selector: OFF`이지만, 워크샵 실습용 샌드박스 테넌트에서는 Track 1.4와 Track 2.3 진행을 위해 두 옵션을 반드시 `ON`으로 열어 두어야 합니다.

## 4. 선택적 라이브 캡처 교체 대상 화면 목록

포털에 포함된 일부 화면은 어떤 고객사에서도 무리 없이 쓸 수 있도록 가상의 `넥스트 테크놀로지스` 예시 화면으로 재구성되어 있으며 캡션에 `(예시 화면)`을 병기해 두었습니다. 실제 고객 테넌트 환경의 최신 UI로 교체하고 싶다면 아래 기능 화면을 우선 캡처해 `img/`의 같은 파일명(`.webp`)으로 덮어쓰세요.

| 대상 파일 (`img/`) | 해당 트랙 및 기능 | 캡처 시 유의 사항 |
| :--- | :--- | :--- |
| `06.webp`, `07.webp`, `09.webp`, `10.webp`, `11.webp` | Track 1.4 웹 검색, 출처 확인, 후속 질문, `@` 멘션, 채팅 공유 | 개인 계정명과 사내 채팅 목록이 사이드바에 노출되지 않도록 새 창에서 촬영 |
| `slide_05_ui_1.webp` | Track 1.2 Project Knowledge 기반 5열 보고서 출력 | 좌측 프로젝트 목록에 테스트용 프로젝트명만 남기고 촬영 |
| `ge_skill_01.webp`, `ge_skill_02.webp`, `ge_skill_03.webp` | Track 1.3 Skills 파일 업로드, 상세 프리뷰, `/exec-briefing` 실행 | 업로드 파일명과 스킬 슬러그가 본문과 일치하는지 확인 |
| `ge_model_compare_selector.webp` | Track 1.4 모델 선택기(`Auto`) 드롭다운 | 고객 테넌트에 GA 공개된 모델명만 보이는 상태에서 촬영 |
| `20.webp`, `21.webp`, `ge_media_image_veo.webp`, `22.webp`, `24.webp`, `26.webp`, `28.webp`, `30.webp` | Track 1.5 이미지·아키텍처 변환·Veo 3.1 영상 생성 | `global` 멀티리전 테넌트에서 프롬프트와 일치하는 결과 화면 촬영 |
| `16.webp` | Track 1.6 `nexttech_2027_product_roadmap.pptx` GA·Preview 표 | 표 전체가 잘리지 않게 촬영 |
| `32.webp`, `33.webp` | Track 2.2 Deep Research 계획 수립 및 보고서 결과 | `넥스트 테크놀로지스` 스마트 오피스 IoT 프롬프트로 실행 |
| `image14.webp`, `image70.webp` | Track 2.3 Workflow Builder (구 Agent Designer) SNS 초안 입출력 | 공개 URL(`https://blog.google/technology/ai/`) 입력 기준으로 촬영 |
| `slide_08_ui_1.webp`, `slide_09_ui_1.webp` | Track 2.4 Workflow 5단계 승인 완료 및 Gmail 임시보관함 초안 | 발신자 이름과 이메일이 공용 실습 계정으로 표시되는지 확인 |
| `image1.webp`, `image21.webp` | Track 2+ GCS 사설 데이터스토어 RAG 검색 | 출처 패널에 Cloud Storage(GCS) 경로가 노출되도록 촬영 |
| `slide_12_ui_1.webp`, `slide_14_ui_1.webp`, `slide_18_ui_1.webp`, `slide_21_ui_1.webp`, `slide_22_ui_1.webp` | Track 4 Antigravity `/grill-me`, `/plan`, LIVE 환율·뉴스, CSV 진단 | `next-work-portal` 빈 워크스페이스와 `http://localhost:8000` 기준으로 촬영 |

## 5. 현장 트러블슈팅 요약

- Gmail 커넥터 OAuth 팝업이 뜨지 않으면 주소창 우측 팝업 차단 아이콘을 클릭해 항상 허용으로 바꿉니다.
- 공유 계정에서 고급 추론 모델 응답이 제한되면 모델 선택기를 `Auto` 또는 `Flash` 계열로 되돌리고 1분 뒤 재시도합니다.
- Track 4에서 로컬 JSON 로딩이 CORS로 막히면 `python3 -m http.server 8000`으로 로컬 서버를 띄워 `http://localhost:8000`으로 접속합니다.
- Track 4 Python 실시간 수집 스크립트가 사내 프록시 환경에서 외부 API에 닿지 못하면 `--offline` 옵션을 붙여 동일한 JSON 구조로 실습을 이어갑니다.
