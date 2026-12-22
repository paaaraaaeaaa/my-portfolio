# 글감 목록 (직군 → 세부 역량)

`/portfolio-post`가 글감을 고를 때 먼저 보는 목록이다. 2026-12-15에 세 프로젝트 저장소(내 커밋·PR·이슈), 학습 블로그 글, 발표자료를 보고 정리했다.

- 직군·세부 역량 이름은 `_data/competencies.yml` 그대로다. 주제마다 **주 직군 · 주 역량** 칸에 두고, 함께 달 만한 역량은 `+`로 적었다.
- **강도**: 상=글 한 편 분량의 자료가 있음, 중=쓸 만함, 하=짧은 글이나 다른 글의 보조로.
- **블로그**: 학습 블로그에 이미 쓴 주제(1차 자료). 주소는 `https://paaaraaaeaaa.github.io/my-blog/projects/<슬러그>/`.
- 근거의 번호는 저장소 PR·이슈(#), 커밋(7자리). 수치는 PR 본문·커밋·발표자료에 적힌 값만 옮겼다.
- 포트폴리오 글로 쓰면 `쓴 글` 칸에 파일 이름을 적는다.
- 글감이 없는 세부 역량은 각 직군 끝에 적어 두었다. 억지로 채우지 않는다.

## 내 몫 확인 결과 (2026-12-15)

| 질문 | 답 | 목록에 반영한 것 |
|------|----|------------------|
| 차곡 기획안 v3 → v6 작성자 | 내가 아님 | 주제에서 뺌 |
| p:nder "급한 방문" 기능을 뺀 이유 | 불필요한 기능이라고 판단 | 범위 결정 글감으로 둠 |
| p:nder Neon → Supabase 이전, 디자인 토큰 작업 | 팀이 섞여서 해서 누가 했다고 단정할 수 없음 | 내 성과 글감에서 뺌 |
| p:nder AI 기능 | AI 도우미 삽입은 내 담당, 일정 생성 로직은 팀원 담당 | 삽입·배포 문제만 내 글감으로 |
| 교통사고 예측 플랫폼 | 다른 팀원 담당 | 주제에서 뺌 |

## 백엔드 역량

| 세부 역량 | 주제 (문제 → 한 일) | 프로젝트 | 강도 | 근거 | 블로그 | 쓴 글 |
|---|---|---|---|---|---|---|
| 트레이드오프와 기술 선택 | Resend는 도메인 인증 전 학교 메일로 못 보냄 → Gmail SMTP로 전환, 깨진 API 라우트도 수정 | p:nder | 중 | 블로그 1차 | `pinder-gmail-smtp` | |
| AI 도구 활용 개발 | Claude Code가 위험한 명령을 실행할 수 있음 → 금지 16 → 34개, 확인 45 → 79개, 제거 0, 명령 44개로 패턴 시험 + 프로덕트 엔지니어: AI 에이전트 기반 개발 | 차곡 | 상 | docs #145, #178, #187 | | |
| AI 도구 활용 개발 | 4인 팀에 AI 리뷰(CodeRabbit)와 협업 규칙(팀 CLAUDE.md, AI 코멘트 처리, PR 템플릿) 도입 + Git 협업과 코드 리뷰 | MoneyBeetle | 중 | #88, #89, #108, #112, #127, #383 · 다른 사람 PR 15개에 리뷰 7건·코멘트 8건 (CodeRabbit 도입은 팀원, 처리 규칙이 내 몫) | | |
| 테스트와 품질 | 10시 예약이 UTC 환경에서 01시로 보임 → 임시 MySQL로 원인을 좁히고 JVM 기본 시간대 고정, 수정 전엔 실패하는 재발 방지 테스트 | 차곡 | 상 | #65, #67 | `chagok-jvm-timezone` | |
| 테스트와 품질 | 코드 검증 리포트 62건을 영역별로 읽고 강사님 피드백 12개를 겹쳐 개선 설계 | MoneyBeetle | 중 | 블로그 1차 | `moneybeetle-code-review-feedback` | |
| 테스트와 품질 | 레벨 정책표와 시드 SQL을 테스트로 묶음 (구간 150/200/300/400/600, Lv.20 누적 6,250) + 정확성이 중요한 도메인 로직 | MoneyBeetle | 중 | #126, `ab7f7b1f`, `7931a841` | | |
| 모니터링과 장애 대응 | 보안 사건을 추적할 수 없음 → 구조화 보안 감사 로그 16종, 로그 속 내부 id도 개인정보로 취급 | 차곡 | 중 | backend #212, #225(테스트 1416건) · docs #323 | | |
| 아키텍처 설계 | 여러 도메인 값을 합치는 계산을 어디에 둘지 → `screen` 층에서 조립(D-74), 쓰기 전용 층을 만들지 않은 이유 | 차곡 | 중 | docs #221, #223 · backend #160, #161 | | |
| 데이터 모델링과 DB | 여러 번 실행해도 안전한 SQL 마이그레이션 (21개 중 내가 쓴 12개) → 인덱스가 없을 때만 생성, 정의가 다르면 다시 생성, 시드는 이름으로 연결 + 배포와 인프라 운영 | MoneyBeetle | 중 | `sql/migration/`, `1d5496fb`, `0eff84b5` | | |
| 데이터 모델링과 DB | 다시 열 때마다 경로를 재검색함 → 계산 결과를 `schedules.route_cache`(jsonb)에 저장 | p:nder | 중 | `a3183ec` | | |
| 데이터 모델링과 DB | 지난 예약 정정과 이력(`reservation_revision`), 칼럼 분리(D-56) | 차곡 | 미확인 | backend #105, #109, #134 (아직 안 읽음) | | |
| API와 서버 기능 개발 | `/error`로 넘어간 오류의 상태 코드가 바뀜(400→401, XML→403, AccessDenied→500) → 예외 처리기와 보안 설정을 "ERROR 디스패치 + `/error`"로만 허용 + 테스트와 품질 | 차곡 | 상 | backend #17, #124, #130, #162 · docs #186, #191 · 실서버 테스트 5건, 전체 838 → 861건 실패 0 | | |
| API와 서버 기능 개발 | 구글 로그인이 버튼 껍데기뿐, 서명 검증 없이 페이로드를 믿음 → 클라이언트 ID를 서버로, google-auth-library로 검증 | p:nder | 상 | 블로그 1차 | `pinder-google-oauth` | |
| API와 서버 기능 개발 | 구글 재인증에 비밀번호를 안 물음(prompt=login 없음), 만료된 재인증이 일반 로그인으로 처리됨 → 제공자 재로그인 확인 보강 | MoneyBeetle | 상 | 이슈 #9 · 블로그 1차 | `moneybeetle-google-reauth` | |
| API와 서버 기능 개발 | 로그인 무차별 대입 방어 없음 → 계정당 15분 10회·IP당 30회 제한, 없는 계정에도 더미 bcrypt 비교, 실패 메시지 통일, 초대 토큰 192비트·14일 만료 | p:nder | 중상 | PR #14, `3f0a081` (PR 줄 수는 legacy 삭제 포함) · 셀프 보안 진단에서 이어짐 | | |
| API와 서버 기능 개발 | 관리자 운영 API → 캐시 수동 지급 상한 10억(SP-17 합의), 값이 바뀔 때만 admin_log, 대시보드를 읽기 전용 트랜잭션 하나로 | MoneyBeetle | 중 | #166, #182, `6126c021`, `d8b15326` | | |
| API와 서버 기능 개발 | 경제 용어 검색에 `%` 하나로 전체가 나옴 → `%`·`_`·`!` 이스케이프, 비활성 제외, 최대 50개 | MoneyBeetle | 하~중 | #342 (테스트 1242개 통과) | | |
| 성능과 확장성 | k6로 느린 조회 API 3개(715/485/453ms)를 찾아 정비소별 60초 캐시 → 평균 440ms → 5.1ms, p95 526 → 6.0ms, 초당 22 → 1,874건 + 빠른 실험과 검증 | 차곡 | 상 | backend #290, #291 · docs #375 · 개인성과발표 3~9쪽 · 한계: 조건별 1회 측정, 캐시 코드는 팀원 것 재사용 | | |
| 성능과 확장성 | EXPLAIN으로 인덱스를 넣고 효과 없는 2개는 뺌 → 알림 목록 15.4ms → 0.08ms, 시즌 랭킹(2만 명) 69ms → 1.2ms + 데이터 모델링과 DB | MoneyBeetle | 상 | #87, #216, #282, #283 | | |
| 성능과 확장성 | 부하 테스트: 차곡 동시 100명 p50 33ms·p95 75ms·실패 0, p:nder 20명 실패 0 | 차곡, p:nder | 하 | 블로그 1차 (위 두 주제의 보조로) | `chagok`, `pinder` | |
| 배포와 인프라 운영 | format:check 실패 79개 중 실제 변경은 6개, 나머지는 CRLF 노이즈(UTF-16 파일) | p:nder | 하 | PR #8, #9 | | |
| 빠른 실험과 검증 | 동시 예약 부하 검증: k6가 의도된 409를 실패로 셈 → 6건 동시 40회 반복, 40회 모두 1건만 성공 | 차곡 | 중 | 개인성과발표 10쪽 (k6 캐시 글에 붙여도 됨) | | |
| 요구사항 구체화 | "오늘의 경제 용어 5개" 자동 선정 규칙 → 처음 조회할 때 골라 저장, 관리자는 미리보기만, 정책 SP-45·46 해석 확인 | MoneyBeetle | 중 | #175, #272 | | |
| 문제 정의와 해결 주도 | 탈퇴·DB 이전 뒤 남은 JWT 세션으로 500 → 요청마다 사용자 확인, 없으면 쿠키 지우고 401 | p:nder | 중 | `b52a45d` (FK 위반이 원인) | | |
| 정확성이 중요한 도메인 로직 | 동시 예약이 둘 다 저장됨 → 행 잠금 순서·READ COMMITTED·id 순 잠금, FK 공유 잠금 교착까지 테스트로 + 트레이드오프와 기술 선택 | 차곡 | 상 | #159 | `chagok-reservation-lock` | |
| 정확성이 중요한 도메인 로직 | 탈퇴 창을 닫아도 출발한 요청이 인증을 되살림 → 취소 세대값 + 재현 테스트(1건 실패 → 0건) + 테스트와 품질 | MoneyBeetle | 상 | #232, #279, #284 | `moneybeetle-withdraw-cancel-race`, `moneybeetle` | |
| 정확성이 중요한 도메인 로직 | 가입 본인인증의 틀린 횟수·요청 제한이 동시 요청에 뚫림 → 세션 단위로 묶어 막음 | MoneyBeetle | 상 | 이슈 #9 · 블로그 1차 | `moneybeetle-signup-verification` | |
| 정확성이 중요한 도메인 로직 | 보상 규칙 값이 바뀌면 이중 지급 → 지급 여부를 "이력 존재"로, 중복 확인을 잠금 조회로, UNIQUE 키를 마지막 방어선으로 + 데이터 모델링과 DB | MoneyBeetle | 상 | #99, #116, `087bdfe6`, `a9067220` | | |
| 정확성이 중요한 도메인 로직 | 종료된 여행 일정 편집을 한국 시간 기준으로 막음, 알림 날짜의 UTC 버그도 수정 | p:nder | 상 | `a487d9a` (10개 파일) | | |
| 정확성이 중요한 도메인 로직 | 재점검 대상 목록 API 14·홈 숫자 → 동의·상태·유효 예약 판단을 한 곳에 (주기표 D-01은 팀원 몫) | 차곡 | 중 | 블로그 1차 | `chagok` | |
| 정확성이 중요한 도메인 로직 | 노쇼 횟수 기준이 모호함 → 고객 단위·최근 12개월·당일 포함, 기준값은 코드 한 곳, BE·FE 모두 구현 | 차곡 | 중 | backend #208, #214 · frontend #197, #205 | | |
| 정확성이 중요한 도메인 로직 | 보상 규칙이 꺼지면 출석 기록까지 되돌려짐 → 기록과 보상 분리, 서울 자정 경계 테스트 | MoneyBeetle | 중 | #141, #220 | | |
| 정확성이 중요한 도메인 로직 | 정비사 비활성화 엣지 케이스 → 이미 비활성이면 409, 담당 활성 확인은 재배정할 때만 | 차곡 | 중 | PR #170(이슈 #152) | | |
| Git 협업과 코드 리뷰 | 문자열 상수를 enum으로 바꾸며 팀원 코드를 깨지 않는 단계적 전환 → @Deprecated 19 → 0, 문자열 상수 62 → 52 + 아키텍처 설계 | MoneyBeetle | 상 | #287~#289, #301, #305, #307, #308, #335 | | |
| Git 협업과 코드 리뷰 | 브랜치 전략 실패와 되돌림 사고 → README 작업에서 처음으로 브랜치 → PR → 병합 정착 | p:nder | 중 | 블로그 1차 (PR 13건 중 7건 병합, revert `067f9fc`) | `pinder` | |

글감 없음: LLM 기능 개발, 데이터 파이프라인과 업무 자동화, 문서화와 지식 공유, 직군 간 협업

## 프론트엔드 역량

| 세부 역량 | 주제 (문제 → 한 일) | 프로젝트 | 강도 | 근거 | 블로그 | 쓴 글 |
|---|---|---|---|---|---|---|
| 컴포넌트 설계와 구조 개선 | 6곳에 흩어진 확인 대화상자가 조금씩 다르게 동작 → 공용 ConfirmDialog (−169줄, 단위 시험 10개) | 차곡 | 중 | frontend #133, #172, #173 | | |
| 문제 정의와 해결 주도 | React key 충돌로 이동수단 박스가 계속 늘어남 → 콘솔 경고로 원인 특정, key 접두어와 nextId 동기화 | p:nder | 상 | `5f0c3a2`, `43ea9cd` | | |
| 웹 화면과 기능 개발 | 카카오맵 경로선이 안 그려짐 → 원인이 다른 버그 다섯 개(캐시 실패, 없는 우선순위 값, stale 클로저 등) | p:nder | 상 | 블로그 1차 | `pinder-kakao-map` | |
| API 연동과 상태 관리 | 닫은 창에 늦은 응답이 도착함 → "창 번호"로 낡은 응답 무시 | MoneyBeetle | 상 | #69 (하루 커밋 20개 중 16개 fix(fe)) | `moneybeetle-mypage-stale-response` | |
| API 연동과 상태 관리 | 최적 경로 상태가 하나뿐이라 연달아 적용하면 앞 결과를 덮어씀 → 일차별 맵으로 재설계 | p:nder | 상 | `174102f`, `2ceae30` (카카오맵 글 증상 5와 겹치는지 확인) | | |
| 사용자 경험 개선 | 임의 텍스트를 장소로 넣을 수 있음 → 지도 클릭으로 실제 주변 장소만 고르게, 반경 300m → 800m | p:nder | 중 | `72a5e7d`, `c5009df`, `794bf91`, `803a818` | | |
| 웹 표준과 브라우저 대응 | 모바일 "웹 버전으로 보기"를 viewport 조작 없이 → `?view=pc` + 1280px 기준 scale | p:nder | 중 | `ba74472`, `bb37df9` | | |
| AI 기능 개발 | AI 도우미를 화면에 넣었는데 로컬에선 되고 배포에선 안 열림 → CSS 클래스 하나까지 추적 + 배포와 운영 대응 | p:nder | 중 | 블로그 1차의 AI 도우미 부분만 (일정 생성 로직·temperature·이동시간 재계산은 팀원 담당이라 제외) | `pinder-gemini-ai` | |

글감 없음: AI 도구 활용 개발, 테스트와 검증, 직군 간 협업, 문서화와 지식 공유, 요구사항 구체화, Git 협업과 코드 리뷰, 배포와 운영 대응(AI 도우미 글에 함께), 모니터링과 장애 대응, 성능 최적화

## 프로덕트 엔지니어 역량

| 세부 역량 | 주제 (문제 → 한 일) | 프로젝트 | 강도 | 근거 | 블로그 | 쓴 글 |
|---|---|---|---|---|---|---|
| AI 에이전트 기반 개발 | 스킬 8종·에이전트 4개·CI 구성과 "완료 판정은 사람이 빌드·테스트로" 규칙 (PR 리뷰 에이전트가 major 3건 지적) | 차곡 | 중 | #159 리뷰 · 블로그 1차 | `chagok` | |
| AI 에이전트 기반 개발 | 화면 대신 문서를 나눠 맡는 Agent 5개로 기획, 그 규칙으로 AI가 가짜 이동시간을 지어내는 결함을 잡음 | p:nder | 중 | 블로그 1차 (팀 작업) | `pinder` | |
| 테스트와 품질 평가 | 배포 뒤 셀프 보안 진단 → 종합 Medium, 유료 API 무인증·로그인 방어 부재 확인 → 백엔드 로그인 방어 글로 이어짐 | p:nder | 중 | 블로그 1차 | `pinder` | |
| 풀스택 제품 개발 | 목업(localStorage) 화면을 실제 백엔드로 교체 | p:nder | 중 | `ed6c9cc`, `33f10e5`(41개 파일), `8a4c671`(커뮤니티 7개 테이블) | | |
| 요구사항 구체화와 범위 결정 | "급한 방문" 우선순위 기능이 불필요하다고 판단 → 통째로 제거(9개 파일, 미사용 함수 삭제) | p:nder | 중 | `ede59bc` · 기획 이슈 hello-planning #9 항목 (23) | | |

글감 없음: 기술 판단, 설계, 배포와 운영, AI 기능과 에이전트 제품 개발, 성능과 대용량 처리, UI 완성도와 디자인 시스템, 직군 간 협업과 소통, 빠른 프로토타입과 실험

## 프로덕트 매니저 역량

| 세부 역량 | 주제 (문제 → 한 일) | 프로젝트 | 강도 | 근거 | 블로그 | 쓴 글 |
|---|---|---|---|---|---|---|
| 기획과 스펙 작성 | 업무 분석의 행위자 3명 → 7명, 단계 14 → 17개를 화면 기준으로 보정 | p:nder | 중 | 블로그 1차 (팀 작업) | `pinder` | |
| 데이터 분석 | 오프라인 강화학습이 평균 뒤에서 취약집단을 희생시키는지 검증 (단독 연구) + 가설과 실험 | 강화학습 연구 | 상 | 연구 발표자료 4~11장 · 취약집단 기준선 미달 IQL 12/12, CQL 7/12 · 한계: 31명 기반 시뮬레이션 | | |
| 개발 협업과 출시 관리 | 예약 도메인을 한 사람에게 모으고 "병렬 개발·순차 머지"로 착수 계획 수정 | 차곡 | 하~중 | docs #95, #328 | | |
| 우선순위와 목표 설정 | PM으로 "이것도 넣자"를 막고 결정 번호(D-번호)로 범위 관리, P0-핵심 → P0-나머지 → P1 → P2 | 차곡 | 상 | `13_changelog` · 블로그 1차 | `chagok` | |
| 우선순위와 목표 설정 | 강사님 리포트 12건·발표 피드백을 현장 장면으로 다시 묶음 → "이 기능이 막는 사고는 얼마나 자주 일어나는가"를 다음 우선순위 첫 질문으로 | 차곡 | 중 | 블로그 1차 | `chagok-feedback` | |
| 근거로 판단하고 설명하기 | 법률 자문 없이 약관·처리방침을 써야 함 → 법령 원문과 대조해 쟁점 6개 검토, D-81·D-82(익명화 때 차량 번호 가림) | 차곡 | 상 | docs #242~#247 | | |

글감 없음: AI 도구로 기획 업무 개선, MVP와 출시 주도, 직군 간 협업과 조율, 가설과 실험(데이터 분석 글에 함께), 문서화와 공유, AI 제품 기획

## 쓴 글과 뺀 글 (2026-12-23)

`SKILL.md`의 "고르는 기준" 네 가지로 추렸다. 뺀 글은 근거가 새로 생기지 않으면 다시 제안하지 않는다. 원고는 이 컴퓨터의 `_drafts/`(git 제외)에 있다.

- 쓴 글 41편: chagok-account-status-gate, chagok-agent-skills-ci, chagok-claude-code-guardrails, chagok-confirm-dialog, chagok-error-dispatch-status, chagok-integration-gate, chagok-jvm-timezone, chagok-noshow-count-rule, chagok-pr-check-comment-bypass, chagok-recheck-rule, chagok-reservation-contract-first-pr, chagok-reservation-row-lock, chagok-reservation-version-check, chagok-scope-decision-ids, chagok-security-audit-log, chagok-stats-cache-k6, chagok-terms-privacy-law, chagok-visit-status-transitions, moneybeetle-ai-review-rules, moneybeetle-attendance-streak, moneybeetle-daily-terms-rule, moneybeetle-enum-stepwise-migration, moneybeetle-explain-index, moneybeetle-google-reauth, moneybeetle-home-api, moneybeetle-idempotent-migration, moneybeetle-login-session, moneybeetle-mail-failure-log, moneybeetle-reward-double-payment, moneybeetle-signup-api, moneybeetle-signup-verification-limit, moneybeetle-stale-response-window, moneybeetle-withdraw-cancel-generation, offline-rl-vulnerable-groups, pinder-ci-build-env, pinder-gmail-smtp, pinder-google-id-token, pinder-kakao-route-line, pinder-login-rate-limit, pinder-react-key-collision, pinder-stale-jwt-session
- 뺀 글: chagok-api-contract-gaps, chagok-calendar-week-timeline, chagok-contact-draft-record, chagok-feedback-priorities, chagok-file-ownership-plan, chagok-late-result-guard, chagok-login-split-screen, chagok-mechanic-deactivation, chagok-mock-contract-sync, chagok-new-returning-customers, chagok-past-reservation-revision, chagok-reservation-policy-decisions, chagok-screen-layer-assembly, chagok-visit-mileage-rule, moneybeetle-account-recovery-withdraw, moneybeetle-admin-ops-api, moneybeetle-admin-screen, moneybeetle-auth-screens, moneybeetle-banned-words, moneybeetle-code-review-report, moneybeetle-common-layout-csrf, moneybeetle-docs-consistency, moneybeetle-home-screen, moneybeetle-instructor-center, moneybeetle-kakao-removal, moneybeetle-level-seed-test, moneybeetle-mypage-settings, moneybeetle-notification, moneybeetle-profile-settings, moneybeetle-schema-split, moneybeetle-term-search, pinder-account-lifecycle, pinder-actor-recalibration, pinder-ai-assistant-deploy, pinder-branch-pr-workflow, pinder-community-photos, pinder-current-location, pinder-dark-mode-status, pinder-desktop-view-on-mobile, pinder-doc-agents, pinder-drop-urgent-visit, pinder-guest-prompt, pinder-kst-trip-lock, pinder-map-place-pick, pinder-mock-to-backend, pinder-notifications, pinder-route-cache-column, pinder-route-request-burst, pinder-route-state-by-day, pinder-self-security-audit
