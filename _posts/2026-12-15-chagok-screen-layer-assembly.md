---
title: "여러 도메인에 걸친 판정과 쓰기를 screen 층에서 조립해 순환 의존 막기"
excerpt: "고객 비활성화, 정비소 개설, 정비사 비활성화가 도메인 의존 방향 규칙에 없는 방향을 요구했습니다. 새 쓰기 전용 층을 만들지 않고 기존 screen 층이 판정과 쓰기를 조립하도록 정해(D-74), 이후 네 기능이 새 의존 방향 없이 들어갔습니다."
project: "차곡"
period: "2026.11.22 ~ 2026.12.10"
roles:
  - name: 백엔드 역량
    main: 아키텍처 설계
    items: [아키텍처 설계, 트레이드오프와 기술 선택]
  - name: 프로덕트 엔지니어 역량
    main: 설계
    items: [설계, 기술 판단]
  - name: 프로덕트 매니저 역량
    main: 근거로 판단하고 설명하기
    items: [근거로 판단하고 설명하기, 문서화와 공유]
project_type: [구조 개선]
portfolio_items: [문제 분석, 의사 결정, 해결 방법, 회고]
tags: [제약 기반 설계, 트레이드오프, 적정 설계, 의사결정 합의]
sources:
  - { label: "chagok-docs 이슈 #221 (D-74 결정)", url: "https://github.com/OneMonthproJect/chagok-docs/issues/221" }
  - { label: "chagok-docs PR #223 (D-74 문서 반영)", url: "https://github.com/OneMonthproJect/chagok-docs/pull/223" }
  - { label: "chagok-docs 이슈 #217 (API 05 조립 위치, D-80)", url: "https://github.com/OneMonthproJect/chagok-docs/issues/217" }
  - { label: "chagok-backend PR #160 (고객 지표, screen/visit)", url: "https://github.com/OneMonthproJect/chagok-backend/pull/160" }
  - { label: "chagok-backend PR #161 (신규·재방문 집계, screen/stats)", url: "https://github.com/OneMonthproJect/chagok-backend/pull/161" }
  - { label: "chagok-backend PR #170 (정비사 비활성화, screen/lifecycle)", url: "https://github.com/OneMonthproJect/chagok-backend/pull/170" }
  - { label: "chagok-backend PR #83 (재점검 대상 목록, 조립 중복 단순화 기록)", url: "https://github.com/OneMonthproJect/chagok-backend/pull/83" }
  - { label: "블로그: 차곡 프로젝트 회고", url: "https://paaaraaaeaaa.github.io/my-blog/projects/chagok/" }
---

## 요약

- 여러 도메인 값이 필요한 판정과 쓰기를 기존 `screen` 층이 조립하도록 정해, 도메인 사이에 새 의존 방향과 순환을 만들지 않고 P1 쓰기 기능을 넣었습니다.
  - 도메인 의존 방향 규칙에 예외를 더하는 안과 화면에 판정을 맡기는 안을 버렸습니다.
  - 쓰기 전용 층(`application/` 등)은 만들지 않았습니다. 층과 아키텍처 테스트 규칙이 늘어나기 때문입니다.
- 같은 판정이 여러 `screen` 패키지에 복사되기 시작하면 다시 정한다는 재검토 조건을 결정 기록에 남겼습니다.
- 결과: 정비소 개설, 고객·차량 비활성화·삭제, 익명화, 정비사 비활성화가 이 결정대로 `screen/admin`·`screen/lifecycle`에 들어갔고, 08 API 계약과 ArchUnit 아키텍처 테스트는 바꾸지 않았습니다.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 아키텍처 설계입니다. 도메인끼리는 `api` 패키지로만 부르고 화면 조립은 `screen`이 맡는 경계 위에서, "`screen`은 저장·상태 변경을 하지 않는다"던 정의를 "표·Repository·Entity를 갖지 않는다"로 바꿔 쓰기 유스케이스가 들어갈 자리를 만든 부분입니다. 이 자리는 이후 네 기능이 새 의존 방향 없이 그대로 다시 썼습니다.
  - 트레이드오프와 기술 선택은 세 대안(`screen` 조립, 의존 규칙 예외, 화면 판정)과 쓰기 전용 층 신설을 같은 기준(순환 여부, 규칙 수, 서버가 업무 규칙을 지키는지)으로 비교하고, 버린 이유와 다시 볼 조건을 결정 기록에 함께 남긴 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 설계입니다. 세 기능에 흩어진 "다른 도메인 값으로 거절을 판정한다"는 같은 모양의 문제를 한 규칙(판정·조립은 `screen`, 도메인은 자기 표만)으로 모으고, 바꿀 것(`screen` 정의 한 줄)과 그대로 둘 것(의존 방향 표, API 계약, 아키텍처 테스트)을 가른 부분입니다. 이 구조는 이후 정비소 개설과 고객·정비사 비활성화가 그대로 가져다 썼습니다.
  - 기술 판단은 더 강한 구조(쓰기 전용 층 신설)를 검토하고, 지금은 복사되는 판정이 없어 층과 규칙만 늘어난다는 이유로 빼되 "같은 판정이 복사되기 시작하면" 되돌릴 조건을 함께 정한 부분입니다.
- 프로덕트 매니저 역량
  - 주 역량은 근거로 판단하고 설명하기입니다. PM으로서 막힌 세 기능을 결정 이슈 하나로 묶고, 대안 세 개를 같은 기준(순환 여부, 규칙 수, 서버가 업무 규칙을 지키는지)으로 비교한 표와 앞선 두 결정(API 07·05)을 근거로 D-74를 정한 부분입니다.
  - 문서화와 공유는 결정을 `CONVENTIONS.md`, 백로그(12), 결정 표(00), 변경 이력(13)에 한 PR로 반영하고, 결정 전에는 관련 기능 이슈를 올리지 않는다는 진행 기준을 남겨 같은 논의가 기능마다 반복되지 않게 한 부분입니다.

## 풀어야 했던 문제

- 차곡 백엔드는 도메인(`account`, `customer`, `reservation`, `maintenance` 등)끼리 직접 부르지 않고 각 도메인의 `api` 패키지로만 연결했습니다. 허용하는 방향은 `CONVENTIONS.md` 3장 표에 있고, 표에 없는 방향은 ArchUnit 테스트(`ArchitectureTest`)가 막습니다.
- P1 이슈 초안을 미리 쓰다가 세 기능이 표에 없는 방향을 요구한다는 것을 발견했습니다.
  - 고객·차량 비활성화·삭제·익명화: `customer`가 "정비 이력 있음"(`maintenance`)과 "유효 예약 있음"(`reservation`)을 알아야 합니다.
  - 정비소 개설: `shop`, 사장 계정(`account`), 기본 정비 항목 기준표(`item`)를 한 트랜잭션으로 만들어야 합니다.
  - 정비사 비활성화: "그 정비사가 담당인 유효 예약이 있으면 거부"하려면 `account`가 `reservation`을 읽어야 합니다.
- 이미 `maintenance → customer.api`, `reservation → customer.api·account.api` 방향이 있어서, 필요한 방향을 그대로 더하면 순환이 됩니다. 규칙상 이런 기능은 이슈로 올리기 전에 결정부터 받아야 했습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 화면 하나가 여러 도메인의 값을 필요로 할 때마다 "누가 누구를 부를지"가 다시 나옵니다. 차곡에서는 읽기에서 이미 두 번(API 07, API 05) 같은 질문이 나왔고, 이번에는 쓰기에서 나왔습니다.
- 푸는 순서
  - 구현 전에 막힌 기능을 모아 한 결정 이슈로 올렸습니다. 세 건을 따로 정하지 않고 "같은 종류의 질문"으로 묶었습니다.
  - 앞선 두 결정(API 07·05를 `screen`에서 조립)과 같은 방식으로 풀 수 있는지 먼저 대조했습니다.
  - 대안마다 깨지는 것(의존 규칙, 계약, 서버의 업무 규칙)을 표로 적었습니다.
- 고정한 것과 바꾼 것
  - 고정: 도메인 사이 의존 방향 표, `ArchitectureTest`, 08 API 계약. 도메인은 자기 표만 바꾸고, 자기 상태로 판단하는 규칙은 Entity에 둡니다.
  - 바꾼 것: `screen`의 정의 한 줄. 각 도메인 `api`의 쓰기 메서드를 부르고 트랜잭션을 열 수 있게 했습니다.
- 다시 볼 조건
  - 같은 판정이 여러 `screen` 패키지에 복사되기 시작하면 쓰기 조립 위치를 다시 정한다고 결정 기록에 적었습니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 보인 문제는 "고객 비활성화 이슈를 어떻게 쓸까"였지만, 실제 문제는 의존 방향 표가 여러 도메인에 걸친 쓰기를 다루지 못한다는 것이었습니다. 그래서 세 기능의 필요한 값, 막히는 방향, 순환 여부를 한 표로 정리했습니다.
- 이 결정의 범위 밖인 것(계정 상태 확인 위치, API 05 고객 지표)은 다른 이슈로 남겨 한 결정이 커지지 않게 했습니다.
- 결정 전에는 해당 기능 이슈(30, 34-1, 34-2, 34-3)를 올리지 않는다는 진행 기준을 두었습니다.

### 선택 이유를 설명할 수 있는가

| 안 | 내용 | 뺀 이유 / 고른 이유 |
|----|------|---------------------|
| (a) `screen`에서 판정·조립 | `screen`이 각 `api`를 읽어 판정한 뒤 각 `api`의 쓰기 메서드를 부름 | 새 의존 방향이 없고, API 07·05 결정과 같은 방향이라 규칙이 하나로 유지됨. 채택 |
| (b) 3장 표에 예외 방향 허용 | `customer`가 `maintenance`를 읽는 식 | 외래키 방향 규칙과 부딪히고 순환을 끊는 별도 장치가 필요함 |
| (c) 화면이 여러 API를 차례로 불러 판단 | 서버는 각자 쓰기만 | "유효 예약이 있으면 거부" 같은 서버가 지켜야 할 업무 규칙을 화면에 맡기게 됨 |
| 쓰기 전용 층 신설 | `application/` 같은 위치를 새로 둠 | 층과 `ArchitectureTest` 규칙이 늘어남. 지금은 복사가 없어 필요하지 않다고 판단 |

- 결정은 PM으로서 제가 했고(D-74), `CONVENTIONS.md`를 바꾸는 문서 PR이라 형상관리 담당 팀원에게 리뷰를 요청했습니다.
- 결정 이슈는 "결정할 것 / 배경 / 세 건 표 / 다른 선택지 / 이 결정이 깨지는 상황 / 진행 기준 / 영향받는 곳" 순서로 썼고, "`screen`이 쓰기까지 맡아도 되는가"라는 판단 자체도 이 이슈에서 정해 달라고 적었습니다. 이슈 초안은 이슈 작성 에이전트 절차의 결과를 정리한 것이고, 채택과 재검토 조건은 제가 정해 결정 결과 칸과 댓글에 남겼습니다.
- 반영 PR(#223) 하나로 `CONVENTIONS.md` 1·2·3·5·9장, 백로그 12의 네 이슈 칸("판정 위치는 #221" → `screen/admin`·`screen/lifecycle`), 결정 표 D-74, 변경 이력 한 줄을 함께 고쳐, 이후 기능 이슈를 쓰는 사람이 결정 이슈를 다시 찾지 않아도 되게 했습니다.
- 이 결정에 앞서 읽기 쪽 같은 질문(API 05 고객 지표)은 제가 결정 이슈를 올리고, 도메인관리 담당 팀원의 조건 세 가지(방문 계산은 한 곳, 05와 07이 같은 값, 목록은 묶음 조회)를 받아 형상관리 담당 팀원이 확정했습니다(D-80). 그 구현을 제가 맡아 `screen/visit`의 `CustomerMetrics` 한 곳에서 지표를 묶고, 한 쪽의 차량을 모아 방문일 조회와 상태 집계를 각 1회로 불렀습니다(PR #160). 바로 뒤 신규·재방문 집계(PR #161)도 같은 방문 판정 메서드를 다시 써서 새 `screen/stats`에서 조립했습니다.
- 쓰기 쪽 첫 적용은 제가 구현한 정비사 비활성화입니다. 두 도메인에 걸친 판정을 `screen/lifecycle`이 한 트랜잭션에서 차례로 부릅니다.

```java
// screen/lifecycle/service/StaffLifecycleService.java (PR #170)
// 두 도메인(account·reservation)에 걸친 판정이라 화면 조립 층이 맡는다: account → reservation 방향을 만들지 않는다.
@Transactional(isolation = Isolation.READ_COMMITTED)
public StaffDeactivateResponse deactivate(long shopId, long staffId) {
    StaffTarget target = staffAccountManager.lockForDeactivation(shopId, staffId);   // account.api
    if (!target.active()) {
        throw new BusinessException(ErrorCode.INVALID_STATUS_TRANSITION);
    }
    reservationReader.findEarliestActiveByAssignee(shopId, staffId).ifPresent(reservation -> {   // reservation.api
        throw new BusinessException(ErrorCode.HAS_ACTIVE_RESERVATION, Map.of("reservationId", reservation.reservationId()));
    });
    staffAccountManager.deactivate(shopId, staffId);                                  // account.api 쓰기
    return new StaffDeactivateResponse(staffId, false);
}
```

### 트레이드오프를 이해하는가

- 얻은 것: 의존 방향 표와 아키텍처 테스트를 그대로 두고 네 기능을 넣었습니다. 도메인은 자기 표만 바꾸므로 소유 경계도 그대로입니다.
- 포기한 것: `screen`의 역할이 "읽어서 조립"에서 "판정하고 쓰기까지 조립"으로 넓어졌습니다. 쓰기 유스케이스가 화면 이름의 패키지에 있어 처음 보는 사람에게는 위치가 덜 자연스럽습니다.
- 조립 코드가 겹치는 비용도 있었습니다. `screen`끼리는 서로 부르지 않는 규칙이라, 재점검 대상(API 14)을 만들 때 정비 기록을 항목별로 묶어 주기 계산에 넘기는 약 15줄을 세 `screen` 서비스가 각자 갖게 되었고, 이를 PR 단순화 기록에 남겼습니다(PR #83).
- 최종 발표에서도 "수정할 때 불편한 계층이고 구조가 복잡해질 수 있다"는 피드백을 받았습니다. 영업시간 기능(P2)에서 `reservation.api`에 인터페이스를 두고 `screen/booking`이 구현하는 예외 규칙이 생긴 것이 그 예입니다. 순환을 막는 목적은 지켰지만, 화면마다 조립 클래스가 늘어나는 비용을 발표에서 설명하지 못했습니다.

### 아직 증명하지 못한 것

- 쓰기 전용 층을 두지 않은 판단이 맞았는지를 보여 줄 비교(파일 수, 변경 범위)는 측정하지 않았습니다.
- "같은 판정이 여러 `screen` 패키지에 복사되면 다시 정한다"는 조건이 프로젝트 끝까지 발동했는지 확인한 기록이 없습니다.
- `screen` 층의 비용(조립 코드 중복, 영업시간의 예외 규칙)을 줄이는 대안을 실제로 시도하지는 않았습니다.

## 결과

- D-74를 적용한 기능 네 묶음이 새 의존 방향 없이 들어갔습니다.
  - 정비소 개설(API 32) → `screen/admin` (팀원 구현)
  - 고객·차량 비활성화·삭제(API 43~47), 보관 기간 경과 목록·익명화(API 48·49) → `screen/lifecycle` (팀원 구현)
  - 정비사 비활성화(API 50) → `screen/lifecycle` (제 구현, PR #170)
- 08 API 계약과 `ArchitectureTest`는 바뀌지 않았고, 제 PR들은 `ArchitectureTest`를 포함한 전체 빌드를 통과했습니다.
  - PR #160: 로컬 `build dbTest` 845건 실패 0. 시연 시드의 A 정비소 고객 10명 전원에서 목록(05) 지표와 상세(07) 지표가 같음을 실제 HTTP 테스트로 확인
  - PR #161: 로컬 `build dbTest` 855건 실패 0, 새 `screen/stats` 패키지도 아키텍처 테스트 대상

## 출처

- chagok-docs 이슈 #221 (P1 쓰기 기능의 의존 방향 세 건, D-74 결정 결과)
- chagok-docs PR #223 (CONVENTIONS 1·2·3·5·9장, 12 6장, 00 결정 표, 13 changelog 반영)
- chagok-docs 이슈 #217 (API 05 고객 지표 조립 위치, D-80)
- chagok-backend PR #160 (고객 단위 지표, `screen/visit`), PR #161 (신규·재방문 집계, `screen/stats`)
- chagok-backend PR #170 (정비사 비활성화, `screen/lifecycle`), PR #83 (재점검 대상 목록의 단순화 기록)
- chagok-backend 커밋 이력: `screen/admin`·`screen/lifecycle` 패키지 (정비소 개설, 고객 비활성화·익명화)
- 블로그 회고: 정비 기록은 남는데 왜 다음 방문으로 이어지지 않을까 (screen 계층 피드백 부분)
