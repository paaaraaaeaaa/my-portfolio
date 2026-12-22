---
title: "보상 규칙 값이 바뀌면 생기던 이중 지급을 이력 기준 판단과 잠금 조회로 막기"
excerpt: "활동 보상의 이중 지급 확인이 '지금 규칙이 얼마를 주는가'에 기대고 있어서, 관리자가 규칙 값을 바꾸면 이미 보상을 받은 활동에 다시 지급될 수 있었습니다. 지급 여부를 이력 존재로 판단하고, 중복 확인을 잠금 조회로 바꾸고, UNIQUE 키를 마지막 방어선으로 두었습니다."
project: "MoneyBeetle"
period: "2026.11.06 ~ 2026.11.12"
roles:
  - name: 백엔드 역량
    main: 정확성이 중요한 도메인 로직
    items: [정확성이 중요한 도메인 로직, 데이터 모델링과 DB, 아키텍처 설계, 트레이드오프와 기술 선택, 테스트와 품질]
  - name: 프로덕트 엔지니어 역량
    main: 설계
    items: [설계, 기술 판단]
project_type: [신규 기능 개발, 안정성 개선]
portfolio_items: [문제 분석, 시스템 구성, 의사 결정, 해결 방법, 검증 결과]
tags: [문제 정의, 제약 기반 설계, 트레이드오프, 유지보수성 확보, 스펙 기반 구현]
sources:
  - { label: "PR #99 보상 창구 1차 (Entity·UNIQUE·내역 조회)", url: "https://github.com/bukkeu/my-home-finish/pull/99" }
  - { label: "PR #116 보상 창구 2차 (지급·사용·잔액)", url: "https://github.com/bukkeu/my-home-finish/pull/116" }
  - { label: "커밋 087bdfe6 이력 존재로 이중 지급 판단", url: "https://github.com/bukkeu/my-home-finish/commit/087bdfe6" }
  - { label: "커밋 a9067220 중복 확인을 잠금 조회로", url: "https://github.com/bukkeu/my-home-finish/commit/a9067220" }
---

## 요약

- 활동 보상(캐시·경험치)의 이중 지급 여부를 "지금 규칙의 지급량"이 아니라 "이 활동의 이력이 이미 있는가"로 판단하게 바꿔, 관리자가 규칙 값을 바꿔도 이미 받은 활동에 다시 지급되지 않게 했습니다.
  - 중복 확인 조회를 `PESSIMISTIC_WRITE` 잠금 조회로 바꿔, 바깥 트랜잭션의 낡은 스냅샷이 아니라 최신 커밋 이력을 보게 했습니다.
  - `(member_id, source_type, source_id)` UNIQUE 키는 애플리케이션 확인이 모두 빠져도 이중 기록을 막는 마지막 방어선으로 두었습니다.
- 지급 테스트(`RewardServiceGrantTest`)를 16개에서 18개로 늘리고, 전체 테스트는 75개 → 77개 → 80개로 늘어난 상태에서 모두 통과했습니다.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 정확성이 중요한 도메인 로직입니다. 돈처럼 쓰이는 가상 캐시를 주는 `RewardService.grant`에서, 규칙 값이 바뀌어도 "한 활동에 한 번"이 지켜지도록 판단 기준을 지급량에서 이력 존재로 옮긴 부분입니다.
  - 데이터 모델링과 DB는 이력 테이블을 INSERT만 하는 원장으로 두고 UNIQUE 키를 걸어 둔 설계, 그리고 MySQL 기본 격리 수준(REPEATABLE READ)의 스냅샷 때문에 중복 확인을 잠금 조회로 바꾼 부분입니다.
  - 아키텍처 설계는 캐시·경험치 변경을 `RewardService` 한 창구로 모으고 잔액 변경은 `MemberService`에만 두어, 이번 두 수정이 호출하는 도메인의 코드에 번지지 않게 한 부분입니다.
  - 트레이드오프와 기술 선택은 갭 잠금으로 삽입이 잠깐 기다릴 수 있는 비용을 받아들이고, UNIQUE 키만으로 막는 대신 "이미 받았다"는 정상 응답을 돌려주기로 한 부분입니다.
  - 테스트와 품질은 규칙 값이 바뀐 두 방향의 재지급과 잠금 조회 사용 여부를 테스트로 고정한 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 설계입니다. 퀴즈·모의투자·청약처럼 여러 팀원 도메인에 흩어질 수 있던 캐시·경험치 변경을 `RewardService` 한 창구(`grant`, `spendCash`, `getBalance`)로 모으고, 1차 PR에서 시그니처를 먼저 공개해 다른 담당자가 구현 전부터 호출 코드를 쓰게 한 부분입니다. 회원 잔액 변경은 `member` 도메인의 `MemberService`에만 두어 경계를 나눴습니다.
  - 기술 판단은 리뷰 도구의 사전 점검이 "회원 도메인에 잔액을 바꾸는 다른 경로가 있다"고 경고했을 때, 호출처가 `RewardService` 하나뿐임을 `grep`으로 확인하고 경계를 지키는 쪽을 택해 구조를 유지한 부분입니다.

## 풀어야 했던 문제

- MoneyBeetle은 강의 수강, 퀴즈, 출석 같은 활동에 캐시와 경험치를 주고, 캐시로 모의투자와 모의 청약에 참여하게 하는 금융 학습 플랫폼입니다. 저는 보상을 주고 쓰는 창구인 `RewardService`를 맡았습니다(이슈 #10).
- 1차(PR #99)에서 이력 Entity와 UNIQUE 키를, 2차(PR #116)에서 지급·사용·잔액을 만들었습니다. 2차는 회원 행을 `PESSIMISTIC_WRITE`로 잠근 뒤 같은 트랜잭션 안에서 이중 지급과 잔액을 확인하는 구조였습니다.
- 이 구조에 두 가지 틈이 있었습니다. 둘 다 PR #116에서 AI 리뷰 도구(CodeRabbit)가 짚었고, 저는 현재 코드와 대조해 맞는 지적임을 확인한 뒤 고쳤습니다.
  - 판단 기준의 틈: 중복 확인이 `exp > 0`, `cash > 0`일 때만 이력을 조회했습니다. 경험치만 주던 규칙을 관리자가 캐시만 주도록 바꾸면(`exp = 0`), 이미 경험치를 받은 강의인데도 경험치 이력 조회를 건너뛰고 캐시를 다시 지급했습니다.
  - 읽기 시점의 틈: 퀴즈 제출처럼 바깥 트랜잭션이 이미 스냅샷을 만든 뒤 `grant`가 불리면, 회원 행 잠금을 기다리는 사이 다른 요청이 커밋한 이력을 일반 조회로는 못 봤습니다. 이중 기록은 UNIQUE 키가 막지만, 응답이 "이미 받았다"가 아니라 UNIQUE 위반 예외가 됩니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - "이미 처리했는가"를 바뀔 수 있는 설정 값으로 판단하면, 설정이 바뀌는 순간 과거 처리가 보이지 않게 됩니다.
- 푸는 순서
  - 판단 기준을 바뀌지 않는 사실(남아 있는 이력)로 옮깁니다.
  - 그 사실을 읽는 조회가 최신 커밋을 보는지 격리 수준까지 확인합니다.
  - 마지막에 DB 제약을 둬서, 위 두 단계가 빠져도 잘못된 데이터가 저장되지 않게 합니다.
- 창구를 하나로 모읍니다
  - 이중 지급 규칙은 한곳에서만 지켜져야 고칠 때도 한곳만 고칩니다. 1차(PR #99)에서 `grant(memberId, ruleCode, sourceId)`, `spendCash(memberId, sourceType, sourceId, amount)`, `getBalance(memberId)` 이름을 먼저 공개하고 본문은 `UnsupportedOperationException`으로 두었습니다. 다른 담당자는 이 이름으로 호출 코드를 먼저 쓸 수 있었습니다.
  - 그 덕분에 이번 두 수정(`087bdfe6`, `a9067220`)은 `RewardService`와 이력 저장소만 고쳤고, 호출하는 도메인의 코드는 바뀌지 않았습니다.

| 누가 | 무엇을 맡는가 |
|---|---|
| 다른 도메인(퀴즈·모의투자·청약 등) | `rewardService.grant(...)`, `spendCash(...)`만 호출 |
| `growth.RewardService` | 규칙 조회, 회원 행 잠금 요청, 이중 지급 확인, 이력 기록 (한 트랜잭션) |
| `member.MemberService` | 회원 행 잠금(`lockBalance`), 잔액 변경(`addReward`, `deductCash`) |
| DB | `(member_id, source_type, source_id)` UNIQUE 키 |

- 실패를 다루는 기준
  - 같은 (회원, 활동, 원인 ID)로 다시 부르면 예외 없이 `alreadyGranted` 결과를 돌려줍니다. 사용(`spendCash`)은 같은 원인이면 `ALREADY_USED`, 잔액이 모자라면 `NOT_ENOUGH_CASH`입니다.
- 남긴 것
  - 규칙 값이 바뀐 두 방향(경험치 → 캐시, 캐시 → 경험치) 테스트, 중복 확인이 잠금 조회만 쓰는지와 `PESSIMISTIC_WRITE`가 붙어 있는지 확인하는 테스트, 판단 기준을 적은 코드 주석입니다.

```java
// RewardService.grantInternal 발췌 (087bdfe6, a9067220 반영 후)
// 회원 행을 먼저 잠근다. 같은 회원의 다른 요청은 여기서 기다리므로 아래 이중 지급 확인이 안전하다
MemberBalanceDTO before = memberService.lockBalance(memberId);

// 이중 지급은 "지금 규칙이 얼마를 주는가"가 아니라 "이 활동의 이력이 이미 있는가"로 판단한다.
// 이력 조회는 잠금 조회(FOR UPDATE)로 한다.
boolean alreadyGranted =
        (expSource != null && expHistoryRepository
                .findWithLockByMemberIdAndSourceTypeAndSourceId(memberId, expSource, sourceId).isPresent())
                || (cashSource != null && cashHistoryRepository
                .findWithLockByMemberIdAndSourceTypeAndSourceId(memberId, cashSource, sourceId).isPresent());
if (alreadyGranted) {
    return RewardResultDTO.alreadyGranted(before.getCash(), before.getExp(), before.getLevel());
}
```

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 설계의 질문은 "같은 요청이 동시에 두 번 오면 두 번 주는가"였고, 회원 행 잠금으로 답했습니다.
- 리뷰를 거치며 질문이 둘 더 생겼습니다. "규칙이 바뀐 뒤에도 과거 지급을 알아보는가", "잠금을 얻은 뒤 읽는 값이 최신인가"입니다. 첫 질문은 동시성이 아니라 판단 기준의 문제였고, 두 번째는 잠금이 있어도 생기는 읽기 시점의 문제였습니다.
- 두 번째 경우의 결과를 정확히 나눠 적었습니다. 이중 지급 자체는 UNIQUE 키가 막으므로 데이터는 틀리지 않습니다. 틀리는 것은 응답(예외)입니다.

### 선택 이유를 설명할 수 있는가

- 지급 여부 기준을 `expSource`·`cashSource`가 정해진 활동이면 지급량과 상관없이 이력 존재로 바꿨습니다. 이력은 원장이라 INSERT만 하고 고치지 않으므로, 규칙과 달리 바뀌지 않는 기준입니다.
- 잠금 조회는 `CashHistoryRepository`·`ExpHistoryRepository`에 `@Lock(PESSIMISTIC_WRITE)` 메서드를 따로 추가하는 방식으로 했습니다. 기존 `existsBy...` 일반 조회는 남겨 두고 주석에 "잠금 없는 일반 조회"라고 적어, 어느 쪽을 써야 하는지 이름과 주석으로 구분했습니다.
- `spendCash`의 이중 차감 확인에도 같은 이유로 잠금 조회를 적용했습니다.
- 회원 잔액을 바꾸는 코드는 `RewardService`가 아니라 `MemberService`(`lockBalance`, `addReward`, `deductCash`)에 두었습니다. 다른 도메인의 Entity·Repository를 직접 쓰지 않는다는 팀 규칙 때문입니다. 리뷰 도구의 사전 점검이 이 경로를 경고했을 때도 같은 이유로 구조를 유지했습니다.

### 트레이드오프를 이해하는가

- 존재하지 않는 행을 잠금 조회하면 InnoDB가 갭 잠금을 잡아, 같은 구간의 삽입이 커밋까지 잠깐 기다릴 수 있습니다. 같은 회원의 요청은 이미 회원 행 잠금으로 순서대로 처리되므로 받아들일 수 있는 비용으로 봤고, 이 판단을 PR 답글에 남겼습니다.
- UNIQUE 키만으로도 이중 기록은 막을 수 있었습니다. 그래도 애플리케이션 확인을 둔 것은, 두 번째 요청에 예외가 아니라 "이미 받았다"는 정상 응답을 돌려주기 위해서입니다.

### 아직 증명하지 못한 것

- 확인은 Mockito와 쿼리 메서드 이름 해석 테스트까지입니다. MySQL에서 실제 `FOR UPDATE`가 동시 요청에 어떻게 동작하는지는 실행해 보지 않았다고 PR에 적었습니다.
- 갭 잠금으로 인한 대기 시간이 실제로 얼마인지 잰 기록이 없습니다.
- 다른 도메인이 실제로 어느 시점부터 `grant`를 호출했는지, 시그니처를 먼저 공개한 것이 팀 일정에 얼마나 도움이 됐는지는 자료로 확인하지 못했습니다.
- 규칙 값 변경으로 이중 지급이 실제로 일어난 운영 사례는 없습니다. 리뷰와 테스트로 찾은 잠재 결함입니다.

## 결과

- 규칙 값이 바뀐 두 방향(경험치 → 캐시, 캐시 → 경험치)에서 이미 받은 활동은 `addReward`와 이력 저장이 호출되지 않음을 테스트로 확인했습니다.
- 중복 확인이 일반 `exists` 조회가 아니라 잠금 조회만 쓰는지(지급·사용 모두), `PESSIMISTIC_WRITE`가 붙어 있는지 테스트로 고정했습니다.
- 테스트 수(PR #116 답글 기록)

| 시점 | 전체 테스트 | `RewardServiceGrantTest` |
|---|---|---|
| 2차 구현 후 | 75개 통과 | 16개 |
| 이력 기준 판단 (`087bdfe6`) | 77개 통과 | 18개 |
| 잠금 조회 (`a9067220`) | 80개 통과 | - |

## 포트폴리오 이미지

### 문제 분석

```mermaid
flowchart TB
    subgraph S1["수정 전: 지금 지급량으로 판단"]
        A1["경험치를 이미 받은 강의<br/>규칙이 캐시만 주도록 바뀜"] --> B1{"지금 경험치<br/>지급량이 0보다 큰가"}
        B1 -->|"아니요"| C1["경험치 이력 조회를 건너뜀"]
        C1 --> D1["캐시를 다시 지급"]
    end
    subgraph S2["수정 후: 이력 존재로 판단"]
        A2["같은 강의, 같은 규칙 변경"] --> B2{"이 활동의<br/>이력이 있는가"}
        B2 -->|"있음"| C2["alreadyGranted 반환<br/>다시 지급하지 않음"]
    end
```

관리자가 규칙 값을 바꿨을 때 같은 활동이 수정 전후에 어떻게 다르게 판단되는지 보여 줍니다.

### 시스템 구성

```mermaid
erDiagram
    member ||--o{ cash_history : "캐시 내역"
    member ||--o{ exp_history : "경험치 내역"
    reward_rule |o--o{ cash_history : "적용한 규칙"
    reward_rule |o--o{ exp_history : "적용한 규칙"
    cash_history {
        bigint cash_history_id PK
        bigint member_id FK "UNIQUE 묶음 1"
        varchar source_type "UNIQUE 묶음 2"
        bigint source_id "UNIQUE 묶음 3"
        bigint reward_rule_id FK
        bigint amount
        bigint balance_after
    }
    exp_history {
        bigint exp_history_id PK
        bigint member_id FK "UNIQUE 묶음 1"
        varchar source_type "UNIQUE 묶음 2"
        bigint source_id "UNIQUE 묶음 3"
        bigint reward_rule_id FK
        int amount
        int exp_after
    }
```

두 이력 테이블이 회원, 활동 종류, 원인 ID 세 칼럼을 묶은 UNIQUE 키로 이중 기록을 막는 구조를 보여 줍니다(주요 칼럼만 표시).

### 해결 방법

```mermaid
sequenceDiagram
    participant Q as 호출하는 도메인
    participant R as RewardService
    participant M as MemberService
    participant D as 이력 테이블
    Q->>R: grant(회원, 규칙, 원인 ID)
    R->>M: lockBalance로 회원 행 잠금
    M-->>R: 현재 잔액
    R->>D: 같은 활동의 이력을 잠금 조회
    alt 이력이 있음
        R-->>Q: alreadyGranted
    else 이력이 없음
        R->>M: addReward로 캐시와 경험치 변경
        R->>D: 이력 INSERT
        Note over D: UNIQUE 키가 마지막 방어선
        R-->>Q: 지급 결과
    end
```

회원 행 잠금, 이력 잠금 조회, UNIQUE 키가 한 번의 지급 안에서 어떤 순서로 쓰이는지 보여 줍니다.

## 출처

- MoneyBeetle PR #99 (이력 Entity, UNIQUE `uk_cash_history_1`·`uk_exp_history_1`, `existsBy` 조회)
- MoneyBeetle PR #116 (본문, CodeRabbit [필수] 리뷰, 반영 답글)
- 커밋 `087bdfe6` (이력 존재로 판단), `a9067220` (잠금 조회)
- `schema.sql`의 `cash_history`·`exp_history` UNIQUE 키 정의
