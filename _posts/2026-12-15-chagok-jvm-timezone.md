---
title: "10시 예약이 UTC 환경에서 01시로 보이는 문제를 JVM 기본 시간대 고정과 실패하는 재발 방지 테스트로 막기"
excerpt: "시드에 10:00으로 넣은 예약이 UTC인 CI에서만 01:00으로 읽혔습니다. 임시 MySQL로 조건을 하나씩 바꿔 원인을 JVM 기본 시간대로 좁히고, 운영 코드 한 곳을 고친 뒤 UTC JVM에서만 도는 재발 방지 테스트로 고정했습니다."
project: "차곡"
period: "2026.11.22 ~ 2026.12.10"
roles:
  - name: 백엔드 역량
    main: 테스트와 품질
    items: [테스트와 품질, 배포와 인프라 운영, 문제 정의와 해결 주도, 트레이드오프와 기술 선택]
  - name: 프로덕트 엔지니어 역량
    main: 배포와 운영
    items: [배포와 운영, 테스트와 품질 평가]
project_type: [안정성 개선, 개발 시스템 개선]
portfolio_items: [문제 분석, 의사 결정, 해결 과정, 해결 방법, 검증 결과]
tags: [문제 정의, 트레이드오프, 지속 가능성, 유지보수성 확보]
sources:
  - { label: "chagok-backend 이슈 #65", url: "https://github.com/OneMonthproJect/chagok-backend/issues/65" }
  - { label: "chagok-backend PR #67", url: "https://github.com/OneMonthproJect/chagok-backend/pull/67" }
  - { label: "chagok-backend PR #122", url: "https://github.com/OneMonthproJect/chagok-backend/pull/122" }
  - { label: "블로그 연동기: JVM 기본 시간대 하나가 빠져 있었다", url: "https://paaaraaaeaaa.github.io/my-blog/projects/chagok-jvm-timezone/" }
---

## 요약

- 시연 시드에 10:00으로 넣은 예약이 UTC 환경에서 01:00으로 읽히던 문제를, 임시 MySQL에서 조건을 하나씩 바꿔 원인을 JVM 기본 시간대로 좁히고 앱 시작 시 `Asia/Seoul`로 고정해 고쳤습니다.
  - 운영 코드는 `ChagokApplication`의 `static` 블록 한 곳만 바꿨습니다.
  - 재발 방지 테스트는 "한국 시간 PC에서는 수정이 없어도 통과한다"는 점을 알고, UTC JVM에서 수정 전 실패·수정 후 통과를 확인했습니다.
- 이후 팀원의 테스트 설정 변경으로 이 테스트가 항상 통과하게 되자, 시간대 테스트만 UTC JVM에서 도는 `tzTest` 작업으로 분리했습니다.
- 결과: UTC JVM에서 시드 10:00 예약이 10:00으로 읽힘. 새 테스트 2개는 수정 전 실패 → 수정 후 통과, 전체 DB 테스트 68개는 UTC·서울 두 조건 모두 통과(PR 당시 로컬).

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 테스트와 품질입니다. 개발자 PC에서는 절대 실패하지 않는 버그를 잡으려고 테스트가 실패할 수 있는 조건(UTC JVM)을 일부러 만들고, 다른 수정이 그 조건을 지웠을 때 `tzTest`로 따로 떼어 CI에서 매번 UTC 조건이 확인되게 한 부분입니다.
  - 배포와 인프라 운영은 시간대를 실행 옵션(`-Duser.timezone`)이 아니라 코드로 고정해, CI·Docker·팀원 PC처럼 실행 환경이 달라도 같은 기준이 되게 한 부분입니다.
  - 문제 정의와 해결 주도는 "설정 세 곳이 모두 서울인데 왜 9시간이 밀리나"를 쓰던 DB를 건드리지 않는 임시 MySQL에서 JVM 시간대만 바꿔 가며 원인을 하나로 좁히고, 이슈(#65)를 직접 열어 증상·원인·할 일을 정리한 부분입니다.
  - 트레이드오프와 기술 선택은 `main`과 `static` 블록, 실행 옵션과 코드 고정을 비교해 고르고, JVM 전체에 영향이 가는 점은 단일 서비스이고 모든 시각이 서울 기준이라 받아들인 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 배포와 운영입니다. 처음 의심한 원인(Hibernate·드라이버 설정)이 이미 서울인 상태에서 재현돼 틀렸음을 확인하고 실제 원인(JVM 기본 시간대)으로 다시 정의한 뒤, 이미 UTC로 돌던 환경에 저장된 데이터는 반영 전에 확인하라는 주의를 남기고, 같은 사고를 막는 장치(`tzTest`)를 빌드에 넣은 부분입니다.
  - 테스트와 품질 평가는 "한국 시간 PC에서는 수정이 없어도 통과한다"는 판정의 빈틈을 알고, 수정을 빼면 실패하는 조건에서 돌려 테스트 자체가 결함을 잡는지 확인한 부분입니다.

## 풀어야 했던 문제

- 차곡은 시드 SQL로 정비소·고객·차량·예약을 넣고 빈 DB에서 시연하는 방식을 썼습니다. 팀원이 시드를 HTTP로 확인하는 테스트(PR #63)를 올렸는데, CI에서 7개 중 2개가 실패했습니다.
  - 시드 오늘 10:00 → 응답 `…T01:00:00`, 어제 15:00 → `…T06:00:00`. 정확히 −9시간이었습니다.
  - 개수·순서·상태는 맞고 시각만 틀렸습니다. 앱 API로 저장한 예약은 어긋나지 않았고, SQL로 직접 넣은 값만 틀렸습니다.
- 앱의 시간 설정은 이미 서울이었습니다. `Clock`, `hibernate.jdbc.time_zone`, JDBC URL의 `serverTimezone`이 모두 `Asia/Seoul`이었습니다.
- 팀원 PC는 한국 시간이라 재현되지 않았고, CI(GitHub Actions, UTC)에서만 드러났습니다. M2 통합 검증(11/26)을 하루 앞둔 시점이었습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 개발자 PC의 기본값(시간대, 로캘, 인코딩)에 우연히 맞아 숨어 있다가, CI나 배포 환경에서만 드러나는 버그입니다.
- 푸는 순서
  - 쓰던 DB와 분리된 재현 환경을 만듭니다(임시 MySQL 8, 서버 UTC, 다른 포트, 확인 뒤 삭제). 쓰던 DB에서 바꿔 보면 이미 저장된 값이 섞여 원인을 가릴 수 없기 때문입니다.
  - 한 번에 한 조건만 바꿉니다. DB 서버는 모두 UTC로 두고 JVM 시간대만 바꿨습니다.
  - 고친 뒤에는 버그가 숨는 조건(한국 시간)과 드러나는 조건(UTC) 양쪽에서 수정 전·후를 돌립니다.
- 고정한 것과 바꾼 것
  - 바꾼 것: JVM 기본 시간대 한 곳. `ClockConfig`, `application.yaml`, JDBC URL은 이미 서울이라 건드리지 않았습니다.
  - 고정한 것: 시간대 테스트가 실패할 수 있는 조건. 테스트 JVM 설정이 바뀌어도 이 테스트만은 UTC로 시작하게 했습니다.
- 남긴 것
  - PR에 "확인하지 못한 것"(팀원 PC·시연 환경의 실제 서버 확인, UTC JVM으로 이미 저장된 데이터)을 따로 적었습니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 조건을 하나씩 바꾼 결과입니다(임시 MySQL 8, 서버 UTC, 시드 HTTP 테스트 7개).

| 조건 | 결과 |
|---|---|
| JVM UTC (CI와 같음) | 2개 실패, CI와 같은 값 |
| JVM Asia/Seoul (팀원 PC와 같음) | 모두 통과 |
| JVM UTC + 앱 시작 때 `TimeZone.setDefault(Asia/Seoul)` | 모두 통과 (그 브랜치의 전체 DB 테스트 71개도 통과) |

- 처음 본 문제는 "시드 값이 틀렸다"였고, 실제 문제는 "앱의 시각 기준 중 JVM 기본 시간대만 실행 환경에 맡겨져 있다"였습니다.
- 처음 시도한 "Hibernate·드라이버 설정만으로 맞추기"는 실패였습니다. 두 설정이 이미 서울인 상태에서 재현됐기 때문입니다.
- 앱으로 저장한 값은 정상이고 SQL 값만 틀린 이유는, 앱 저장 값은 저장과 읽기에서 같은 변환을 거쳐 상쇄되고 SQL 값은 읽을 때만 변환을 거친다고 이해했습니다. 이 설명은 재현 결과에 맞춘 해석이고 드라이버 코드를 따라가 확인하지는 않았습니다.

### 선택 이유를 설명할 수 있는가

```java
@SpringBootApplication
public class ChagokApplication {

    static {
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Seoul"));
    }

    public static void main(String[] args) {
        SpringApplication.run(ChagokApplication.class, args);
    }
}
```

| 고민 | 선택 | 이유 |
|---|---|---|
| 어디서 고정하나 | `main`이 아니라 `static` 블록 | `@SpringBootTest`처럼 `main`을 거치지 않는 테스트에도 적용되게 |
| 실행 옵션으로 할까 | 코드로 고정 | 실행 환경마다 옵션을 챙기지 않아도 되게 |
| JVM 전체를 바꿔도 되나 | 된다 | 단일 서비스이고 모든 시각이 서울 기준이라 의도와 같음 |

- 재발 방지 테스트 `JvmTimeZoneDbTest`는 두 가지를 봅니다. JVM 기본 시간대가 `Asia/Seoul`인지, 그리고 시드처럼 SQL 문자열로 넣은 `DATETIME` 10:00을 Hibernate가 10:00으로 읽는지입니다. 시드에 의존하지 않고 정비소·차량·예약을 직접 넣고 롤백합니다.
- 공용 파일(`ChagokApplication`)을 고쳤으므로 형상관리 담당 팀원의 리뷰를 받았습니다.

### 트레이드오프를 이해하는가

- JVM 전체의 기본 시간대를 바꾸는 방식이라 같은 JVM의 다른 코드에도 영향이 있습니다. 단일 서비스이고 시각이 모두 서울 기준이라 받아들였습니다.
- 서울 하나로 고정했기 때문에, 해외 확장처럼 시간대가 여럿이 되면 UTC 저장과 표시 변환으로 바꾸는 비용이 생깁니다.
- 고친 뒤 두 번째 문제가 생겼습니다. 이틀 뒤 UTC인 CI에서 `LocalDate`가 하루 전으로 저장되고 테스트가 실행 순서에 따라 실패했습니다. 팀원이 정비 기록 수정 PR(backend #115)에서 원인을 찾아 테스트 JVM을 처음부터 `Asia/Seoul`로 시작하게 고쳤습니다. 이 수정은 맞았지만, JVM이 처음부터 서울이면 제 재발 방지 테스트는 `static` 블록이 없어도 항상 통과하게 됩니다.
- 그래서 같은 날 릴리스 리뷰 후속 PR(#122)에서 시간대 테스트만 UTC JVM에서 도는 작업으로 분리했습니다.

```groovy
tasks.register('dbTest', Test) {
    // ...
    filter { excludeTestsMatching '*JvmTimeZoneDbTest' }   // 서울 JVM에서는 빼고
    finalizedBy 'tzTest'                                    // 끝나면 tzTest 가 이어서 돈다
}

// JvmTimeZoneDbTest 전용: JVM을 UTC로 시작해 static 블록이 없으면 실패하게 한다
tasks.register('tzTest', Test) {
    systemProperty 'user.timezone', 'UTC'
    filter { includeTestsMatching '*JvmTimeZoneDbTest' }
}
```

### 아직 증명하지 못한 것

- 68개 통과는 PR 당시 제 PC의 임시 MySQL에서 돌린 결과입니다. PR을 올린 시점에는 CI 결과가 없었고, CI에서 UTC 조건을 매번 확인하게 된 것은 PR #122 이후입니다.
- 팀원 PC와 시연 환경에서 실제 서버를 띄워 화면으로 확인하지 않았습니다.
- UTC JVM으로 돌던 환경에 앱이 이미 저장한 시각이 있었다면 수정 뒤 다르게 보일 수 있습니다. 그런 데이터가 있었는지는 확인하지 못했습니다.
- 원인 분석, 수정, 재발 방지 테스트는 AI 도구(Claude Code)와 함께 했고, 계획 확인과 빌드·테스트 결과 확인은 제가 했습니다(PR 본문 "AI 사용" 칸).

## 결과

| 항목 | 수정 전 | 수정 후 |
|---|---|---|
| UTC JVM에서 시드 10:00 예약 | 01:00으로 읽힘 | 10:00 |
| 시드 HTTP 테스트 (UTC) | 7개 중 2개 실패 | 7개 통과 (수정을 임시로 넣은 실험 기준) |
| 새 테스트 2개 (UTC JVM) | 실패 (`expected 2026-11-25T10:00 but was 2026-11-25T01:00`, `expected "Asia/Seoul" but was "UTC"`) | 통과 |
| 전체 DB 테스트 | — | UTC JVM 68개 통과, 서울 JVM 68개 통과 (실패·건너뜀 0) |
| 운영 코드 변경 | — | 1곳 |

- 측정 조건: 로컬 임시 MySQL 8(서버 UTC), PR #67 브랜치 기준. CI에서는 PR #122 이후 `dbTest`가 끝나면 `tzTest`가 UTC JVM으로 이어서 돕니다.

## 포트폴리오 이미지

### 문제 분석

```mermaid
flowchart LR
    S["시드 SQL로 넣은 예약 10시"] --> J{"JVM 기본 시간대"}
    J -->|"Asia/Seoul (팀원 PC)"| K["10시로 읽힘"]
    J -->|"UTC (CI)"| U["01시로 읽힘"]
    C["Clock, Hibernate, JDBC URL은 이미 Asia/Seoul"] -.->|"두 경우 모두 같음"| J
```

- 다른 시간 설정이 모두 서울이어도 JVM 기본 시간대에 따라 같은 예약이 다르게 읽혔다는 것을 보여 줍니다.

### 해결 과정

```mermaid
stateDiagram-v2
    state "UTC에서만 9시간 어긋남" as A
    state "JVM 시간대를 서울로 고정하고 테스트로 감시" as B
    state "수정이 빠져도 시간대 테스트가 항상 통과" as C
    state "시간대 테스트만 UTC JVM에서 실행" as D
    [*] --> A
    A --> B: PR 67 static 블록과 재발 방지 테스트
    B --> C: 팀원 PR 115 테스트 JVM을 서울로 시작
    C --> D: PR 122 tzTest 분리
    D --> [*]
```

- 한 번 고친 뒤 재발 방지 테스트가 힘을 잃었다가 `tzTest`로 다시 살아난 과정을 보여 줍니다.

### 해결 방법

```mermaid
flowchart TB
    subgraph DB["dbTest (서울 JVM)"]
        T1["시간대 테스트를 뺀 DB 테스트"]
    end
    subgraph TZ["tzTest (UTC JVM)"]
        T2["JvmTimeZoneDbTest"] --> Q{"static 블록이 있는가"}
        Q -->|"있음"| OK["통과"]
        Q -->|"없음"| NG["실패"]
    end
    DB -->|"끝나면 이어서 실행"| TZ
```

- 시간대 테스트만 UTC JVM으로 떼어, 수정이 빠지면 실패하도록 한 빌드 구성을 보여 줍니다.

## 출처

- 차곡 backend 이슈 #65 (증상, 조건별 재현 표, 할 일)
- 차곡 backend PR #67 (`static` 블록 수정, `JvmTimeZoneDbTest`, 수정 전·후 결과, 확인하지 못한 것)
- 차곡 backend PR #122 (`tzTest` 분리)
- 블로그 연동기: 10시 예약이 새벽 1시로 보였다 — JVM 기본 시간대 하나가 빠져 있었다 (팀원 PR #115로 생긴 두 번째 문제와 `build.gradle` 발췌)
