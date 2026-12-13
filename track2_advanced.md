# Track 2. Advanced

**Gemini Notebook for business**(구 Gemini Notebook Enterprise)로 문서와 이미지를 슬라이드·인포그래픽·오디오·동영상으로 변환하고, Deep Research, **Workflow Builder(구 Agent Designer)**, HITL 승인 및 조건 분기 자동화를 직접 구성하는 **90분(핵심 실습 기준)** 심화 과정입니다. Google Drive·GCS·Custom MCP 커넥터와 ADK 커스텀 에이전트는 Track 2+에서 다룹니다.

<p>
  <a class="download-btn" href="./samples/data_agent.zip" download>data_agent.zip</a>
  <a class="download-btn" href="./samples/homestyle.zip" download>homestyle.zip</a>
  <a class="download-btn" href="./samples/canvas.pdf" download>canvas.pdf</a>
  <a class="download-btn" href="./samples/canvas.zip" download>canvas.zip</a>
  <a class="download-btn" href="./samples/builder/01_ge_workflow_weekly_report_template.md" download>주간 보고서 양식 (.md)</a>
</p>

> [!TIP]
> **90분 시간 운영 요령 (파이프라이닝)**: Audio Overview(5∼8분)와 Deep Research(3∼8분)는 생성 대기 시간이 있습니다. 생성 버튼을 먼저 눌러 둔 뒤 다른 탭에서 다음 단계를 진행하면 90분 안에 핵심 실습을 모두 마칠 수 있습니다.

## 2.1. Gemini Notebook for business (30분 핵심 + 선택 심화)

업로드한 문서, 텍스트, 이미지 범위 안에서 질의응답을 수행하고 인포그래픽, 오디오 개요, 시네마틱 슬라이드, 가이드 보고서, 튜토리얼 동영상을 만듭니다. 좌측 메뉴 **Agents > Gemini Notebook**으로 진입합니다.

> [!NOTE]
> **2026년 하반기 업데이트 반영**: 구 `Gemini Notebook Enterprise`는 **Gemini Notebook for business**로 명칭이 변경되었습니다. Studio 패널에서는 Audio 형식(`Deep Dive`·`Brief`·`Critique`·`Debate`), Video 스타일(`Cinematic`·`Short`·`Explainer`), Slide Deck 모드(`Detailed Deck`·`Presenter Slides`), Interactive Reports, Flashcards·Quizzes, Mind Maps, `Settings > Output language` 설정을 지원합니다.

![Gemini Enterprise 좌측 메뉴의 Gemini Notebook 진입 위치](./img/notebooklm_000.webp)

| 실습 | 구분 | 기능 | 주요 결과물 |
| :--- | :--- | :--- | :--- |
| 실습 1 | 핵심 필수 | Infographic | 3가지 스타일의 AI 인포그래픽 |
| 실습 2 | 핵심 필수 | Audio Overview | 2인 진행자 요약 팟캐스트 오디오 (백그라운드 생성) |
| 실습 3 | 선택·심화 | Slide Deck | 제품 이미지·스토리 기반 시네마틱 슬라이드 (`homestyle.zip` 예시 키트) |
| 실습 4 | 선택·심화 | Slide Deck + Reports | 기술 매뉴얼 가이드 슬라이드, Study guide, FAQ, Briefing doc (`data_agent.zip`) |
| 실습 5 | 선택·심화 | Video Overview | 기능 소개 튜토리얼 동영상 (`canvas.pdf`·`canvas.zip`) |

### 실습 1: Infographic 스타일 생성 (핵심)

1. **Agents > Gemini Notebook**에서 **새로 만들기**를 클릭합니다.
2. 소스 추가 패널에서 **텍스트 붙여넣기**를 선택합니다.

   ![텍스트 붙여넣기 소스 추가 메뉴](./img/41.webp)

3. 아래 세 개의 문서를 각각 개별 소스로 붙여 넣습니다. (공용 데모 소스로 동작을 먼저 익힌 뒤, 실무에서는 사내 제품 소개서나 프로젝트 문서를 그대로 올려 활용합니다.)

   ![텍스트 소스 붙여넣기 완료 화면](./img/42.webp)

<details>
<summary>붙여 넣을 텍스트 소스 A, B, C 펼치기</summary>

#### [소스 A] Google Gemini Enterprise

```text
# Google Gemini Enterprise: 기업용 AI 어시스턴트 소개

Google Gemini는 멀티모달 대형 언어 모델을 기반으로 한 엔터프라이즈 AI 어시스턴트입니다. 텍스트, 이미지, 문서, 코드를 이해하고 업무 맥락에 맞는 결과물을 생성합니다.

Gemini Enterprise는 Google Workspace와 통합되어 사용자의 캘린더, 이메일, 드라이브 데이터를 분석합니다. 설정의 개인화 및 메모리(Personalization / Memory) 기능은 연결된 데이터와 대화 기록을 바탕으로 업무 맥락을 유지하며, 처음 사용 시 OAuth 인증으로 연동을 설정합니다.

주요 기능으로 Deep Research, Workflow Builder(구 Agent Designer), Gemini Notebook for business, 실시간 웹 그라운딩, Canvas가 있습니다. Deep Research는 웹과 내부 문서를 탐색해 구조화된 보고서를 만듭니다.

보안 측면에서 Gemini Enterprise는 사용자의 입력 데이터를 모델 학습에 사용하지 않습니다. 관리자 콘솔에서 커넥터 활성화, 에이전트 등록, 사용자별 기능 접근 권한을 관리합니다.
```

#### [소스 B] Google Workspace

```text
# Google Workspace: 기업 협업 플랫폼 소개

Google Workspace는 Gmail, Google Drive, Docs, Sheets, Slides, Meet, Calendar, Chat을 단일 플랫폼으로 통합한 클라우드 기반 업무 환경입니다. 모든 파일이 클라우드에 저장되어 여러 팀원이 동시에 같은 문서를 편집할 수 있습니다.

Gmail에서는 긴 이메일 스레드를 요약하고 회신 초안을 작성합니다. Docs에서는 주제를 입력해 초안을 만들고 문서를 다듬습니다. Sheets에서는 자연어로 분석을 요청하면 수식과 차트를 자동으로 구성합니다.

Meet은 화상회의 중 실시간 자막과 다국어 번역을 지원하며 회의 종료 후 핵심 결정 사항과 할 일 목록을 정리합니다. 관리자는 관리자 콘솔에서 접근 권한, 외부 공유 정책, 데이터 보존 규칙을 설정합니다.
```

#### [소스 C] Google Cloud & Agent Platform

```text
# Google Cloud: 클라우드 인프라 및 AI 플랫폼 소개

Google Cloud는 전 세계 40개 이상의 리전에서 컴퓨팅, 스토리지, 네트워킹, 데이터베이스, AI 서비스를 제공합니다. Compute Engine, GKE, Cloud Run을 통해 가상 머신, 컨테이너, 서버리스 워크로드를 배포합니다.

Gemini Enterprise Agent Platform(Vertex AI)은 생성형 AI 모델 API와 RAG 파이프라인, Agent Builder를 제공합니다. BigQuery는 서버리스 데이터 웨어하우스로 페타바이트 규모 데이터를 SQL과 자연어로 분석합니다.

보안 체계는 Cloud Armor, Model Armor, Security Command Center, SIEM 로그 분석으로 구성되며 저장 데이터와 전송 데이터를 기본 암호화합니다.
```

</details>

![세 개의 텍스트 소스가 등록된 노트북 화면](./img/notebooklm_003.webp)

![등록된 소스를 바탕으로 기본 질문 실행](./img/notebooklm_001.webp)

4. 우측 Studio 패널에서 **Infographic** 항목의 점 세 개 메뉴를 클릭해 아래 프롬프트 중 1∼2개를 실행합니다(나머지는 시간 여유 시 비교).

   ![Studio 패널의 Infographic 메뉴](./img/notebooklm_004.webp)

```prompt
Google Workspace의 주요 앱과 각 앱에 통합된 Gemini AI 기능을 한눈에 정리한 인포그래픽을 만들어줘.
```

![기본 인포그래픽 프롬프트 입력](./img/notebooklm_005.webp)

![기본 인포그래픽 생성 결과](./img/46.webp)

> [!TIP]
> 미리보기 화면에서는 세로로 길게 보일 수 있습니다. 다운로드 버튼으로 저장하면 16:9 가로 비율로 저장됩니다.

```prompt
Google Gemini Enterprise의 핵심 기능과 실무 활용 시나리오를 스케치노트 스타일로 그려줘.
```

![스케치노트 스타일 인포그래픽 프롬프트 입력](./img/notebooklm_006.webp)

![스케치노트 스타일 인포그래픽 결과](./img/47.webp)

```prompt
Google Cloud Agent Platform(Vertex AI)과 BigQuery 기반 기업 AI 활용 흐름을 신문 1면 기사 스타일 인포그래픽으로 만들어줘.
```

![신문 1면 스타일 인포그래픽 프롬프트 입력](./img/notebooklm_007.webp)

![신문 1면 스타일 인포그래픽 결과](./img/48.webp)

### 실습 2: Audio Overview 오디오 개요 생성 (핵심)

같은 노트북의 우측 **오디오 개요(Audio Overview)** 패널에서 생성 버튼을 누릅니다(필요 시 Customize에서 `Brief` 또는 `Deep Dive` 형식과 출력 언어를 고릅니다). AI 진행자 2명이 소스 문서를 대화형으로 요약하는 오디오가 보통 5분에서 8분 안에 생성됩니다. 생성을 시작해 둔 채 바로 2.2 Deep Research로 이동해도 됩니다.

![Audio Overview 생성 시작 화면](./img/notebooklm_008.webp)

![생성 완료된 Audio Overview 재생 화면](./img/notebooklm_009.webp)

### 실습 3: Slide Deck 시네마틱 슬라이드 생성 (선택·심화)

제품 이미지 4장과 짧은 스토리만으로 시네마틱 슬라이드를 만드는 멀티모달 패턴입니다(시각 자료 데모용 `homestyle.zip` 키트 사용).

1. 상단에서 받은 `homestyle.zip`의 압축을 풀어 `sofa.png`, `cushion.png`, `lighting.png`, `diffuser.png` 4장을 확인합니다.

   ![homestyle.zip 압축 해제 파일 목록](./img/notebooklm_010.webp)

2. 새 노트북을 만들고 **소스 추가 > 파일 업로드**로 이미지 4장을 한 번에 올립니다.

   ![제품 이미지 4장 소스 업로드 완료](./img/notebooklm_011.webp)

3. **소스 추가 > 텍스트 붙여넣기**에서 아래 스토리를 붙여 넣고 이름을 `story`로 저장합니다.

   ![브랜드 스토리 텍스트 소스 추가 화면](./img/notebooklm_012.webp)

<details>
<summary>복사할 브랜드 스토리 원문 펼치기</summary>

```text
Scene 1. 햇살이 가득한 주말 오후
따뜻한 햇살이 큰 창을 통해 들어오는 밝은 모던 거실. 중심에 브라운 가죽 소파(sofa.png)가 있고 그 위에 오렌지색 기하학 패턴 쿠션(cushion.png)이 놓여 있습니다. 소파 옆에는 반투명 전등갓의 플로어 램프(lighting.png), 앞 테이블 위에는 핑크색 디퓨저(diffuser.png)가 자리합니다.

Scene 2. 포근한 소파에서의 시작 (sofa.png)
주인공이 햇살을 머금은 브라운 가죽 소파(sofa.png)에 기대어 숨을 고릅니다.

Scene 3. 온기를 더하는 포인트 (cushion.png)
주인공이 소파 옆 오렌지색 쿠션(cushion.png)을 품에 안으며 거실 분위기가 생기를 띱니다.

Scene 4. 공간을 채우는 부드러운 빛 (lighting.png)
주인공이 손을 뻗어 플로어 램프(lighting.png)를 켜자 자연광과 어우러진 따뜻한 빛이 공간을 채웁니다.

Scene 5. 감각을 깨우는 향기 (diffuser.png)
카메라가 앞 테이블의 디퓨저(diffuser.png)를 비추며 주인공이 편안하게 휴식을 취합니다.

Scene 6. 완성된 휴식의 공간 (엔딩)
카메라가 뒤로 물러나며 소파, 쿠션, 램프, 디퓨저가 조화롭게 어우러진 전체 거실을 보여줍니다.
```

</details>

![이미지 4장과 스토리 1개 총 5개 소스 등록 완료](./img/notebooklm_013.webp)

4. 우측 **슬라이드 자료** 패널에서 Customize 옵션을 열고 아래 프롬프트를 실행합니다.

   ![슬라이드 자료 Customize 메뉴](./img/notebooklm_014.webp)

```prompt
스토리에 맞는 시네마틱 슬라이드를 만들어줘. 타이틀, 텍스트, 자막, 설명 문구는 넣지 마.
```

![시네마틱 슬라이드 프롬프트 입력](./img/notebooklm_015.webp)

![슬라이드 생성 진행 중 화면](./img/notebooklm_016.webp)

![시네마틱 슬라이드 생성 완료 화면](./img/notebooklm_017.webp)

5. 완성된 슬라이드는 PDF나 PPTX로 내려받아 바로 활용할 수 있습니다.

   ![슬라이드 내보내기 메뉴 확인](./img/notebooklm_018.webp)

   ![PPTX 다운로드 완료 화면](./img/notebooklm_019.webp)

샘플 결과물: <a href="./samples/Cinematic%20Sanctuary.pptx" download>Cinematic Sanctuary.pptx</a> / <a href="./samples/Cinematic%20Sanctuary.pdf" download>Cinematic Sanctuary.pdf</a>

### 실습 4: Slide Deck + Reports 설명서 제작 (선택·심화)

화면 캡처 10장으로 사내 온보딩 매뉴얼과 FAQ·브리핑 문서를 자동 생성하는 패턴입니다(`data_agent.zip` 예시 캡처 사용).

1. 새 노트북을 만들고 `data_agent.zip`의 압축을 푼 스크린샷 10장을 소스로 업로드합니다.

   ![스크린샷 10장 업로드 완료](./img/notebooklm_020.webp)

2. Studio 패널에서 슬라이드 Customize를 열고 아래 프롬프트를 입력합니다.

```prompt
BigQuery Data Agent를 생성하는 과정을 초보자도 따라 할 수 있도록 단계별 가이드 문서로 작성해줘.
```

![가이드 슬라이드 프롬프트 입력](./img/notebooklm_021.webp)

![생성된 가이드 슬라이드 결과 1](./img/notebooklm_022-a.webp)

![생성된 가이드 슬라이드 결과 2](./img/notebooklm_022-b.webp)

3. 이어서 Studio의 **Reports** 영역에서 **Study guide**, **FAQ**, **Briefing doc** 세 가지 문서를 차례로 생성해 비교합니다.

   ![Studio Reports 문서 유형 선택 화면](./img/notebooklm_029.webp)

   ![Study guide 생성 결과](./img/notebooklm_030.webp)

   ![FAQ 생성 결과](./img/notebooklm_031.webp)

   ![Briefing doc 생성 결과](./img/notebooklm_032.webp)

### 실습 5: Video Overview 튜토리얼 동영상 제작 (선택·심화)

1. 새 노트북에 `canvas.pdf`와 `canvas.zip`의 압축을 푼 스크린샷 5장을 함께 올립니다.

   ![canvas.pdf와 스크린샷 소스 추가 완료](./img/notebooklm_023.webp)

2. **Video Overview**의 Customize 버튼을 누르고 스타일과 아래 프롬프트를 입력합니다. (생성 대기 약 5∼10분)

   ![Video Overview Customize 선택 화면](./img/notebooklm_024.webp)

```prompt
Gemini Enterprise에서 Canvas를 사용하는 방법을 초보자도 따라가기 쉽게 차근차근 설명하는 동영상을 만들어줘.
```

![동영상 생성 프롬프트 입력](./img/notebooklm_025.webp)

![생성된 Canvas 튜토리얼 동영상 결과 1](./img/notebooklm_026.webp)

![생성된 Canvas 튜토리얼 동영상 결과 2](./img/notebooklm_027.webp)

![생성된 Canvas 튜토리얼 동영상 결과 3](./img/notebooklm_028.webp)

> [!NOTE]
> 참고 데모 영상은 [YouTube Canvas 데모](https://www.youtube.com/watch?v=4-5qeh4IXVY)에서 볼 수 있습니다.

## 2.2. Deep Research Agent (15분)

Deep Research Agent는 복잡한 질문을 여러 하위 검색 과제로 쪼개 웹과 사내 문서를 탐색하고, 출처 링크가 달린 종합 보고서를 만듭니다. 보통 3분에서 8분 정도 걸립니다.

| 항목 | 내용 |
| :--- | :--- |
| 검색 범위 | 다단계 자동 검색 (API·테넌트 티어에 따라 확장 탐색 지원) |
| 연결 소스 | 웹, 연결된 Drive·Gmail 사내 데이터 |
| 출력물 | 목차·인용 링크 포함 보고서 및 1∼2분 오디오 요약 |

1. 좌측 메뉴에서 **Deep Research**를 클릭합니다.

   ![Deep Research 메뉴 진입 화면](./img/34.webp)

2. 아래 프롬프트를 입력해 실행하고, 리서치 계획이 제시되면 시작을 눌러 보고서가 완성되는 과정을 확인합니다.

```prompt
현재 글로벌 스마트 오피스 IoT 및 디지털트윈 솔루션 시장의 기술 트렌드와 주요 경쟁사 동향을 분석해줘. 넥스트 테크놀로지스가 속한 오피스 테크 산업의 경쟁 우위 요소와 향후 기회·위협 요인을 근거 출처와 함께 정리해줘.
```

![Deep Research 탐색 계획 수립 화면 (예시 화면)](./img/32.webp)

![Deep Research 완료 보고서 및 인용 출처 화면 (예시 화면)](./img/33.webp)

## 2.3. Workflow Builder (구 Agent Designer) 노코드 에이전트 제작 (15분)

코드 없이 자연어 대화만으로 팀 공용 에이전트를 만들고 **Agent Gallery**에 공유합니다. Cloud Console 및 최신 GE 화면에서는 `+ Create agent` 진입 시 **Workflow Builder** 명칭이 병행 표시됩니다.

![Workflow Builder (구 Agent Designer) 전체 화면 구조](./img/image9.webp)

### 실습 1: CRAFT 프롬프트 재작성 에이전트 (핵심)

1. 좌측 **Agents** 메뉴로 이동해 **New Agent**를 클릭합니다.

   ![Agents 메뉴 진입 화면](./img/agentdesigner-008.webp)

   ![New Agent 버튼 클릭](./img/agentdesigner-001.webp)

2. 왼쪽 Chat Pane에 아래 명세를 입력합니다.

```prompt
사용자가 대략적으로 적은 프롬프트를 Gemini에서 쓰기 좋도록 CRAFT 프레임워크(Context, Role, Action, Format, Tone/Target) 기준으로 재작성하는 에이전트를 만들어줘. 빠진 정보가 있으면 먼저 나에게 짧게 질문한 뒤 최종 프롬프트를 만들어줘.
```

![Chat Pane에 CRAFT 에이전트 명세 입력](./img/agentdesigner-002.webp)

3. 생성된 흐름을 오른쪽 편집기에서 확인하고 **Preview** 탭에서 직접 테스트합니다.

   ![Chat Pane과 Flow 편집 화면](./img/agentdesigner-003.webp)

   ![Preview 탭에서 에이전트 동작 테스트](./img/agentdesigner-004.webp)

4. 동작이 확인되면 **Create**를 눌러 배포하고 **Your Agents** 목록에서 확인합니다.

   ![Create 버튼으로 에이전트 배포](./img/agentdesigner-005.webp)

   ![배포 완료 후 채팅 시작 선택 화면](./img/agentdesigner-006.webp)

   ![배포된 CRAFT 에이전트 실행 화면](./img/agentdesigner-007.webp)

   ![Your Agents 목록 확인](./img/agentdesigner-009.webp)

### 실습 2: 공개 URL 기반 SNS 게시물 초안 에이전트 (선택)

1. **New Agent**를 클릭하고 아래 요구사항을 입력해 에이전트를 만듭니다. 생성된 Flow 우측 설정에서 **Google 검색(웹·URL 조회)** 도구가 켜져 있는지 반드시 확인합니다.

```prompt
뉴스나 블로그 링크를 입력받으면 기업 SNS(LinkedIn, 사내 채널)에 올릴 게시물 초안을 만드는 에이전트를 만들어줘. 한 줄 요약, 핵심 포인트 5개, 추천 해시태그 4개를 포함해줘.
```

![SNS 초안 에이전트 명세 입력](./img/image53.webp)

![생성된 Flow 및 세부 설정 확인](./img/image78.webp)

2. Preview 테스트 창에 실제 공개 URL을 넣어 결과를 확인합니다.

```prompt
이 링크 내용으로 기업 LinkedIn 게시물 초안을 만들어줘: https://blog.google/technology/ai/
```

![공개 URL 입력 테스트 화면 (예시 화면)](./img/image14.webp)

![SNS 게시물 초안 생성 결과 (예시 화면)](./img/image70.webp)

3. 우측 상단 **Share** 버튼을 눌러 팀이나 사내 갤러리에 에이전트를 공유합니다.

   ![에이전트 공유 설정 화면](./img/image23.webp)

## 2.4. Workflow Agent 및 HITL 승인 자동화 (30분)

여러 단계가 정해진 순서대로 실행되어야 하는 보고서 작성·승인·메일 초안 생성 업무를 **Workflow Builder**로 조립합니다. 중간에 사람이 검토하고 승인하는 **Approval(Human-in-the-Loop)** 단계를 넣어 오발송을 막습니다.

> [!NOTE]
> **2026년 12월 신규 기능**: Workflow Builder의 **Gemini Agent** 단계에는 Track 1.3에서 만든 **GE Skills**(`/exec-briefing` 등)를 직접 부착해 재사용할 수 있습니다. 또한 예약·장기 실행 에이전트의 결과와 승인 대기 알림은 좌측 **Inbox** 허브에서 모아 관리할 수 있습니다.

### 0단계: 사전 Gmail 커넥터 OAuth 권한 승인

좌측 하단 **설정 > 연결된 앱(Connected apps)**으로 이동해 Gmail 작업 권한을 먼저 허용합니다. 이렇게 미리 승인해 두면 워크플로우 실행 중 팝업 차단으로 멈추는 일을 줄일 수 있습니다.

![연결된 앱에서 Gmail 권한 사전 승인 화면](./img/wf_step_00_auth.webp)

### 1단계: 5노드 HITL 승인 및 Gmail 초안 파이프라인 구성

1. 좌측 메뉴 **Agents > Workflow Builder(또는 Create agent)**로 이동해 우측 하단 **Build manually**를 클릭하고 `Manual` 시작 트리거를 확인합니다.

   ![Workflow Build manually 선택 화면](./img/wf_step_01.webp)

   ![Manual 시작 트리거 노드 확인](./img/wf_step_02.webp)

2. `+` 버튼을 눌러 첫 번째 **Gemini Agent** 노드를 추가하고, **Google 검색**을 켠 상태에서 아래 지시문을 입력합니다.

```prompt
최근 1개월간 글로벌 스마트 스페이스 AIoT(NextView Display, NextBot AMR, NextAir HVAC) 시장 트렌드 뉴스를 조사해서 핵심 요약 3줄, 제품군별 동향, 인라인 출처([매체명, 날짜])를 정리해줘.
```

![첫 번째 Gemini Agent 지시문과 Google 검색 활성화](./img/wf_step_04.webp)

3. 우측 패널 하단의 **More > Output**에서 **Structured output**을 선택하고 `content` (`Text`) 단일 필드를 정의한 뒤 **Apply Schema**를 누릅니다.

   ![More 패널에서 Structured output 선택](./img/wf_step_05.webp)

   ![Output Format에서 content 텍스트 필드 정의](./img/wf_step_06.webp)

4. 두 번째 **Gemini Agent 1** 노드를 추가합니다. Instructions 하단 `+` 버튼 > **Variables**에서 이전 노드의 `content` 변수(예: `2 Gemini Agent: content`)를 삽입하고, 우측 **Files**에 `01_ge_workflow_weekly_report_template.md`를 첨부한 뒤 동일하게 `Structured output` (`content`)을 지정합니다. (노드를 삭제했다가 다시 추가하면 번호 접두사가 바뀔 수 있으므로 Variables 메뉴에서 실제 표시되는 노드 이름을 선택하세요.)

```prompt
{{var:2 Gemini Agent: content}} 위 조사 결과를 첨부한 사내 주간 시장 트렌드 보고서 양식에 맞춰 정리해줘.
```

![Gemini Agent 1에서 Variables 버튼 열기](./img/wf_step_07.webp)

![Variables 목록에서 2 Gemini Agent content 선택](./img/wf_step_08.webp)

![Files 패널에서 주간 보고서 템플릿 업로드](./img/wf_step_09.webp)

![파일 업로드 완료 및 Structured output 설정](./img/wf_step_10.webp)

5. `+ Add step`에서 **Human in the Loop > Approval** 노드를 추가하고, Message 칸에 두 번째 노드의 `content` 변수(`3 Gemini Agent 1: content`)와 검토 안내 문구를 입력합니다.

```prompt
{{var:3 Gemini Agent 1: content}} 위 주간 시장 트렌드 보고서 초안을 검토하고 Gmail 임시보관함 생성을 승인하시겠습니까?
```

![Human in the Loop Approval 노드 선택](./img/wf_step_11.webp)

![Approval 노드의 Message에서 변수 선택](./img/wf_step_12.webp)

![Approval Message 구성 완료](./img/wf_step_13.webp)

6. **Approved** 분기 아래에 세 번째 **Gemini Agent 2** 노드를 추가합니다. 연결된 앱에서 Gmail 쓰기 토글을 켠 뒤 아래 지시문을 입력합니다.

```prompt
{{var:3 Gemini Agent 1: content}} 위 승인된 보고서 내용으로 내 Gmail 임시보관함(Draft)에 '[사내 표준] 넥스트 테크놀로지스 주간 시장 트렌드 보고서' 제목의 이메일 초안을 저장해줘. 발송은 하지 마.
```

![Approved 분기 아래 Gemini Agent 2 변수 삽입](./img/wf_step_14.webp)

![Gmail 데이터 추가 및 업데이트 토글 활성화](./img/wf_step_15.webp)

![Gmail 초안 생성 지시문 입력 완료](./img/wf_step_16.webp)

7. 우측 상단 **Turn on**을 누르고 **Test** 탭에서 워크플로우를 실행합니다. 승인 카드가 뜨면 내용을 확인하고 **Approved**를 누릅니다.

   ![Turn on 및 Test 탭 실행](./img/wf_step_17.webp)

   ![HITL 승인 완료 및 5단계 실행 성공 결과 (예시 화면)](./img/slide_08_ui_1.webp)

8. Gmail 임시보관함(Drafts)을 열어 사내 표준 보고서 초안이 정상 저장되었는지 확인합니다.

   ![Gmail 임시보관함에 저장된 주간 보고서 초안 (예시 화면)](./img/slide_09_ui_1.webp)

### 2단계: 조건 분기(If/else) 및 반려(Rejected) 재작성 확장 (선택)

<details>
<summary>심화 확장: If/else 긴급 보고 분기 및 Rejected 재작성 루프 설정 펼치기</summary>

1. `Approved` 분기 직후 **Flow control > If / else** 노드를 넣습니다.
2. 조건을 `content`에 `"관세"` 또는 `"리스크"`가 포함된 경우로 설정합니다.
   - True 경로: 제목에 `[긴급/임원보고]`를 붙이고 3줄 핵심 리스크만 담은 Gmail 초안 생성
   - False 경로: 전체 상세 보고서 Gmail 초안 생성
3. `Rejected` 분기 아래에 **Gemini Agent** 노드를 추가해 아래 프롬프트로 보수적 재검토 초안을 만들게 연결합니다.

```prompt
{{var:3 Gemini Agent 1: content}} 반려된 보고서입니다. 추정 표현을 모두 빼고 확인된 수치와 출처만 남긴 '[재검토용]' 보수적 초안으로 다시 작성해줘.
```

</details>

### 참고 패턴: 가격·마진 자동 대응 워크플로우 (Price & Margin Optimizer)

실무에서는 아래와 같이 주기적 트리거, Gmail 감지, Drive 원가 조회, JSON Structured Output 판단, 조건 분기를 결합해 운영할 수 있습니다.

```mermaid
graph TD
    A["매시간 실행 트리거"] --> B{"Gmail 검색: Competitor Price Alert"}
    B -->|"이메일 없음"| C["워크플로우 종료"]
    B -->|"이메일 발견"| D["Drive 조회: 재고 및 원가 마진"]
    D --> E{"마진 10% 이상 및 재고 충분?"}
    E -->|"No"| F["대응 불가 요약 보고서 생성"]
    F --> G["담당자 승인 후 안내 초안 저장"]
    E -->|"Yes"| H["재고 보충 및 대응 마케팅 초안 작성"]
    H --> I["HITL Approval 담당자 최종 검토"]
    I --> J["최종 보고서 및 메일 발송"]

    classDef decision fill:#f0fdfa,stroke:#0f766e,color:#0f172a;
    class B,E,I decision;
```
