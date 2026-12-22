---
title: "/error로 넘어간 오류의 상태 코드가 바뀌는 문제를 ERROR 디스패치만 여는 규칙으로 막기"
excerpt: "400이 401로, XML 요청의 오류가 403으로, 권한 거부가 500으로 바뀌어 나가던 공통 오류 처리를 고쳤습니다. 보안 설정은 'ERROR 디스패치이면서 경로가 /error'인 요청만 열고, 실제 서블릿 컨테이너 테스트로 되돌리면 실패하는지까지 확인했습니다."
project: "차곡"
period: "2026.11.22 ~ 2026.12.10"
roles:
  - name: 백엔드 역량
    main: API와 서버 기능 개발
    items: [API와 서버 기능 개발, 테스트와 품질]
  - name: 프로덕트 엔지니어 역량
    main: 설계
    items: [설계]
  - name: 프로덕트 매니저 역량
    main: 개발 협업과 출시 관리
    items: [개발 협업과 출시 관리]
project_type: [안정성 개선]
portfolio_items: [문제 분석, 의사 결정, 해결 과정, 해결 방법, 검증 결과]
tags: [문제 정의, 요구사항 구체화, 제약 기반 설계, 유지보수성 확보, 스펙 기반 구현]
sources:
  - { label: "chagok-backend 이슈 #17", url: "https://github.com/OneMonthproJect/chagok-backend/issues/17" }
  - { label: "chagok-backend PR #124", url: "https://github.com/OneMonthproJect/chagok-backend/pull/124" }
  - { label: "chagok-backend PR #130", url: "https://github.com/OneMonthproJect/chagok-backend/pull/130" }
  - { label: "chagok-backend PR #162", url: "https://github.com/OneMonthproJect/chagok-backend/pull/162" }
  - { label: "chagok-docs PR #186", url: "https://github.com/OneMonthproJect/chagok-docs/pull/186" }
  - { label: "chagok-docs PR #191", url: "https://github.com/OneMonthproJect/chagok-docs/pull/191" }
---

## 요약

- 오류가 서블릿 컨테이너의 `/error`로 넘어가면 원래 상태 코드를 잃던 공통 오류 처리를 세 번의 PR로 나눠 고쳤고, 모든 오류가 API 명세의 공통 응답과 원래 의미의 상태 코드로 나가게 했습니다.
  - 예외 처리기 쪽(406, `AccessDeniedException`, `ResponseStatusException`, 응답 JSON 고정)과 보안 설정 쪽(`/error` 허용)을 다른 PR로 나눴습니다. 보안 설정은 실제 컨테이너에서 재현한 근거가 생긴 뒤에 열었습니다.
  - `/error`는 "ERROR 디스패치이면서 경로가 `/error`"인 요청만 허용했습니다. `/error`를 직접 부르는 요청은 기존의 기본 거부(`denyAll`)가 그대로 막습니다.
- 실제 서블릿 컨테이너(`RANDOM_PORT`) 테스트 5건을 만들고, 허용 줄이나 경로 조건을 빼면 테스트가 실패하는지 확인했습니다.
- 결과: 보안 방화벽이 거부한 요청의 400이 401로 바뀌던 것이 400으로 나갑니다. 전체 테스트 838건(develop 병합 뒤 861건)이 실패 0으로 통과했습니다.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 API와 서버 기능 개발입니다. 400·401·403·404·406·5xx가 어떤 경로로 들어와도 API 명세 08의 공통 응답 모양과 같은 상태→코드 규칙(`forHttpStatus` 하나)으로 나가게 만든 부분입니다. 명세에 빠져 있던 406과 컨테이너 오류 규칙은 문서 PR로 먼저 채우고 코드를 맞췄습니다.
  - 테스트와 품질은 MockMvc로는 볼 수 없는 "컨테이너가 `/error`로 넘기는 경로"를 `RANDOM_PORT` 테스트로 재현하고, 고친 줄을 일부러 지워 테스트가 실패하는지 확인한 부분입니다. 리뷰에서 "경로 조건을 빼도 실패하는 테스트가 없다"는 빈틈을 받아 후속 PR로 채웠습니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 설계입니다. 예외 처리기와 `/error` 컨트롤러에 따로 있을 수 있던 상태→코드 판단을 `forHttpStatus` 하나로 모으고, 보안 설정의 예외는 "ERROR 디스패치 + `/error` 경로" 두 조건으로 경계를 그어 오류 페이지가 늘어도 자동으로 열리지 않게 한 부분입니다. 되돌리기 범위(설정 한 줄과 클래스 1개)도 이 경계 안에 들어옵니다.
- 프로덕트 매니저 역량
  - 주 역량은 개발 협업과 출시 관리입니다. 보안 공용 파일을 건드리는 변경을 처리기·보안 설정·사후 테스트 세 PR로 쪼개고, 문서 PR(docs #191)과 코드 PR이 함께 머지돼야 이슈를 닫는다는 조건을 걸고, 형상관리 담당에게 L3 머지 전 리뷰를 요청해 리뷰 지적을 반영한 뒤 머지한 부분입니다.

## 풀어야 했던 문제

- 팀원이 통합 검증과 정적 분석에서 이슈 #17을 열었습니다. 재현은 세 가지였습니다.
  - 인증된 요청에 `Accept: application/xml`을 보내면 403 `FORBIDDEN`이 나갔습니다(서버 로그에는 404).
  - 컨테이너가 `/error`로 보내는 오류는 모두 같은 이유로 원래 상태 코드를 잃을 수 있었습니다.
  - 컨트롤러나 서비스에서 `AccessDeniedException`·`ResponseStatusException`이 나면 `@ExceptionHandler(Exception.class)`가 받아 500이 됐습니다.
- 원인은 두 갈래였습니다.
  - 응답 본문을 `Accept`에 맞춰 쓰지 못하면 요청이 `/error`로 넘어갔고, 보안 설정의 마지막 규칙 `anyRequest().denyAll()`이 그 요청을 403으로 바꿨습니다.
  - ERROR 디스패치에서는 토큰 필터가 건너뛰어져 요청이 익명이 되고, 다시 `denyAll`에 걸렸습니다. 그래서 보안 방화벽이 거부한 `GET /api//vehicles`의 400이 401로 바뀌었습니다(이 설명은 PR #130의 팀원 리뷰에 적힌 분석입니다).
- 쉽게 풀 수 없던 이유는 고칠 곳이 `SecurityConfig`였기 때문입니다. 팀 규칙상 L3(보안 공용 파일)라 형상관리 리뷰가 필요했고, 이슈에도 "`/error`를 열 때 기본 거부 원칙을 약하게 만들지 않는다"는 조건이 있었습니다.
- 저는 이 작업에서 PM이기도 했습니다. 같은 시기 로그인 기능(F-AUTH-01)도 `SecurityConfig`를 바꿀 예정이라 머지 순서를 맞춰야 했고, 코드와 API 명세(08)가 같은 말을 해야 이슈를 닫을 수 있었습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 보안 필터 체인과 오류 처리가 만나는 곳에서는, 오류가 "다른 경로로 다시 들어오는" 순간 원래 의미를 잃기 쉽습니다. 상태 코드가 바뀌는 증상은 화면에서 엉뚱한 안내로 드러납니다.
- 푸는 순서
  - 재현을 원인별로 나눴습니다. 처리기에서 고칠 수 있는 것(재현 1·3)과 보안 설정을 건드려야 하는 것(재현 2)을 다른 PR로 냈습니다.
  - 보안 설정은 근거가 생긴 뒤에만 바꿨습니다. PR #124에서는 "`RANDOM_PORT`에서 재현되는 근거 없이 보안 설정을 풀지 않는다"고 적고 이슈를 열어 두었습니다.
  - 근거가 생긴 뒤(PR #130) 허용 범위를 디스패치 종류와 경로 두 조건으로 좁혔습니다.
- 고정한 것과 바꾼 것
  - 응답 모양, `ErrorCode`, 기본 거부 원칙은 그대로 두었습니다.
  - 상태→코드 규칙은 `GlobalExceptionHandler.forHttpStatus` 한 곳으로 모으고, 새 `ErrorDispatchController`도 그 규칙을 그대로 쓰게 했습니다.
- 실패를 다루는 기준
  - 응답에는 예외 메시지·클래스명·경로·스택을 넣지 않았습니다. 컨테이너가 던진 5xx의 원인은 서버 로그에만 남겼습니다.
- 남긴 것
  - 문서: 08 0.3에 406·`ResponseStatusException`·컨테이너 오류 규칙(docs #186, #191), 06 5장과 CONVENTIONS 8장에 "ERROR 디스패치 `/error`만 예외" 한 줄(docs #191).
  - 테스트: `ErrorDispatchDbTest`(실제 컨테이너 5건), `ErrorDispatchSecurityTest`(ERROR 디스패치 경로 조건 5건), `forHttpStatus` 표 테스트.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 보인 증상은 "XML 요청에 403"이었지만, 실제 문제는 "`/error`로 넘어가는 모든 오류가 원래 상태를 잃는다"였습니다. 그래서 재현 1·3(처리기)과 재현 2(보안 설정)를 나눠 범위를 정했습니다.
- "기본 거부 원칙을 약하게 만들지 않는다"는 모호한 조건을 "컨테이너가 넘긴 ERROR 디스패치만 열고, 사용자가 `/error`를 직접 부르는 REQUEST 디스패치는 막는다"는 판단 기준으로 바꿨습니다.
- 3xx·431처럼 명세에 없던 상태는 08 0.3의 기존 규칙(그 밖의 4xx는 `INVALID_INPUT`)과 같게 400 `INVALID_INPUT`으로 감쌌습니다.

### 선택 이유를 설명할 수 있는가

- 응답 `Content-Type`을 JSON으로 고정한 이유: `Accept`가 JSON이 아니면 본문을 쓰지 못해 `/error`로 넘어가는 것이 재현 1의 시작점이었기 때문입니다.
- 허용 범위를 경로까지 좁힌 이유: 리뷰에서 "오류 페이지가 늘어도 자동으로 열리지 않게 하자"는 제안을 받아 `AndRequestMatcher`로 디스패치 종류와 경로를 함께 걸었습니다. 리뷰 분석에서도 디스패치 종류는 클라이언트가 위조할 수 없다고 확인했습니다.

```java
// SecurityConfig
private static RequestMatcher errorDispatchOfErrorPath() {
    return new AndRequestMatcher(
        new DispatcherTypeRequestMatcher(DispatcherType.ERROR),
        PathPatternRequestMatcher.withDefaults().matcher("/error"));
}
// ...
    // /error를 직접 부르는 요청(REQUEST 디스패치)은 아래 anyRequest().denyAll()이 그대로 막는다.
    .requestMatchers(errorDispatchOfErrorPath()).permitAll()
// ...
    .anyRequest().denyAll())
```

- `/error` 응답은 Spring 기본 `BasicErrorController` 대신 새 컨트롤러로 냈습니다. 기본 응답 모양은 명세 08 0.2 공통 응답과 달랐고, 상태→코드 규칙을 처리기와 공유해야 했기 때문입니다.
- 되돌리기도 정해 두었습니다. `SecurityConfig` 한 줄과 새 클래스 1개를 되돌리면 되고, 마이그레이션은 없습니다.

- 출시 절차도 정했습니다. PR #130 댓글에 "이 PR과 docs #191이 머지되어야 이슈를 닫는다"고 남기고, 형상관리 담당에게 L3 리뷰를 요청하면서 CI 전체 통과, 충돌 없음, develop 이후 변경 범위를 함께 적었습니다. 리뷰에서 나온 제안 8건(경로 조건 추가, 익명 401 단언 고정, 중복 규칙 정리, 문서 PR 등)의 반영 여부는 리뷰어가 표로 다시 확인했습니다.
- 이슈를 바로 닫지 않은 이유도 남겼습니다. 완료 조건은 #124와 #130으로 채워졌지만, 실서버 확인과 메서드 보안 도입 시 익명 403 후속을 정리한 뒤 닫는 편이 안전하다는 리뷰 의견을 받아 `Closes` 대신 `Refs`로 연결했습니다.

### 트레이드오프를 이해하는가

- 보안 공용 파일의 예외를 하나 늘렸습니다. 대신 범위를 "ERROR 디스패치 + `/error`"로 좁히고, 그 범위가 넓어지면 실패하는 테스트를 두었습니다.
- PR을 셋으로 나눠 #17을 닫는 데 시간이 더 들었습니다(11/27 → 11/30). 대신 근거 없이 보안 설정을 먼저 푸는 일은 없었습니다.

### 아직 증명하지 못한 것

- 실서버(백엔드와 프론트 화면을 함께 띄운 환경)에서 `curl`이나 화면으로 확인하지 않았습니다. 확인은 테스트와 CI 결과에 근거합니다.
- 같은 시기에 `SecurityConfig`를 바꾸는 로그인 기능(F-AUTH-01)과의 머지 순서 조율은 확인하지 못했습니다.
- 메서드 보안(`@PreAuthorize`)을 도입하면 익명 사용자의 거부도 처리기에서 403이 될 수 있습니다. 그때는 익명이면 다시 던져 401로 처리해야 한다고 코드 주석에만 남겼고, 도입 여부는 확인하지 않았습니다.
- 구현은 AI 도구와 함께 했습니다. 저는 고칠 범위와 테스트 기준을 정하고, 결과를 확인해 리뷰를 반영하고 머지를 판단했습니다(PR 본문 "AI 사용" 칸).

## 결과

- 상태 코드
  - 보안 방화벽이 거부한 `GET /api//vehicles`: 401 → 400 `INVALID_INPUT` JSON
  - 인증 + `Accept: application/xml`: 403 → 없는 경로는 404 `NOT_FOUND`, 있는 API는 400 `INVALID_INPUT`(둘 다 JSON, 실제 컨테이너 테스트로 확인)
  - `AccessDeniedException`: 500 → 403 `FORBIDDEN`, `ResponseStatusException`: 500 → 원래 상태(401·403·404는 각 코드, 그 밖 4xx는 `INVALID_INPUT`, 5xx는 `INTERNAL_ERROR`)
  - `/error` 직접 호출: 익명 401, 인증 403으로 계속 막힘
- 테스트
  - `GlobalExceptionHandlerTest` 8건 → 12건. `Content-Type` 고정 줄을 지우면 12건 중 2건이 실패하는 것을 확인했습니다(PR #124).
  - `ErrorDispatchDbTest` 5/5. `permitAll` 줄을 지우면 `containerLevelErrorKeepsStatus`만 실패하는 것을 확인했습니다(PR #130).
  - `ErrorDispatchSecurityTest` 5건. 허용 매처에서 경로 조건을 빼면 `errorDispatchToOtherPathIsNotPermitted`가 실패하는 것을 확인했습니다(PR #162).
  - 측정 조건: 로컬 테스트 DB(`chagok_test`)에서 `./gradlew build dbTest`. PR #130 기준 838건, develop 10커밋 병합 뒤 861건, 실패·건너뜀 0. CI는 build·db-test 통과.

## 포트폴리오 이미지

### 문제 분석

```mermaid
sequenceDiagram
    participant C as 클라이언트
    participant W as 보안 방화벽
    participant T as 서블릿 컨테이너
    participant S as 보안 설정
    C->>W: GET /api//vehicles
    W->>T: 400으로 거부
    T->>S: /error로 ERROR 디스패치
    Note over S: 토큰 필터를 건너뛰어 익명이 됨
    S-->>C: denyAll에 걸려 401
```

- 방화벽이 낸 400이 `/error`를 거치면서 401로 바뀌던 순서를 보여 줍니다.

### 해결 과정

```mermaid
flowchart LR
    A["PR 124<br/>예외 처리기 수정<br/>보안 설정은 미룸"] --> B["PR 130<br/>실제 컨테이너에서 재현<br/>ERROR 디스패치 허용"]
    B --> C["리뷰<br/>경로 조건을 지키는<br/>테스트가 없음"]
    C --> D["PR 162<br/>경로 조건을 빼면<br/>실패하는 테스트 추가"]
```

- 보안 설정을 재현 근거가 생긴 뒤에 열고, 리뷰에서 나온 테스트 빈틈을 후속 PR로 채운 순서를 보여 줍니다.

### 해결 방법

```mermaid
flowchart TB
    Q1{"ERROR 디스패치인가"} -->|"예"| Q2{"경로가 /error인가"}
    Q1 -->|"아니요, /error 직접 호출"| D["기본 거부 denyAll<br/>익명 401, 인증 403"]
    Q2 -->|"아니요"| N["허용하지 않음"]
    Q2 -->|"예"| E["ErrorDispatchController"]
    E --> H["forHttpStatus 규칙으로<br/>공통 응답 JSON"]
```

- 두 조건을 모두 만족한 요청만 열고, `/error` 직접 호출은 계속 막는 판단 순서를 보여 줍니다.

## 출처

- 차곡 backend 이슈 #17 (재현 3건, 기대 결과, 팀원 작성)
- 차곡 backend PR #124 (예외 처리기 쪽 수정, 보안 설정을 미룬 이유)
- 차곡 backend PR #130 (ERROR 디스패치 허용, `ErrorDispatchDbTest`, 838 → 861건, 리뷰 댓글)
- 차곡 backend PR #162 (리뷰 후속, 경로 조건 테스트)
- 차곡 docs PR #186 (08 0.3 406·`ResponseStatusException` 규칙), PR #191 (06 5장·CONVENTIONS 8장·08 0.3 한 줄)
