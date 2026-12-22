---
title: "모호했던 노쇼 횟수 기준을 고객 단위·최근 12개월로 정하고 서버와 화면에 같은 규칙으로 넣기"
excerpt: "노쇼 횟수를 고객으로 셀지 차량으로 셀지, 몇 개월을 볼지 정해지지 않은 채 기능 동결이 다가왔습니다. 계약안을 먼저 올려 확정받고, 기준 기간은 서버 코드 한 곳에 두고, 백엔드와 화면을 같은 날 함께 머지했습니다."
project: "차곡"
period: "2026.11.22 ~ 2026.12.10"
roles:
  - name: 백엔드 역량
    main: 정확성이 중요한 도메인 로직
    items: [정확성이 중요한 도메인 로직, 요구사항 구체화]
  - name: 프로덕트 엔지니어 역량
    main: 풀스택 제품 개발
    items: [풀스택 제품 개발, 요구사항 구체화와 범위 결정]
  - name: 프론트엔드 역량
    main: 웹 화면과 기능 개발
    items: [웹 화면과 기능 개발, 테스트와 검증]
project_type: [신규 기능 개발]
portfolio_items: [문제 분석, 의사 결정, 해결 방법, 검증 결과]
tags: [요구사항 구체화, 의사결정 합의, 스펙 기반 구현, 제약 기반 설계, 적정 설계]
sources:
  - { label: "chagok-backend 이슈 #208", url: "https://github.com/OneMonthproJect/chagok-backend/issues/208" }
  - { label: "chagok-backend PR #214 (노쇼 횟수 집계)", url: "https://github.com/OneMonthproJect/chagok-backend/pull/214" }
  - { label: "chagok-frontend 이슈 #197", url: "https://github.com/OneMonthproJect/chagok-frontend/issues/197" }
  - { label: "chagok-frontend PR #205 (노쇼 횟수 표시)", url: "https://github.com/OneMonthproJect/chagok-frontend/pull/205" }
  - { label: "chagok-docs #323 계약안", url: "https://github.com/OneMonthproJect/chagok-docs/issues/323#issuecomment-7364253399" }
  - { label: "chagok-docs #323 계약 확정", url: "https://github.com/OneMonthproJect/chagok-docs/issues/323#issuecomment-7364413518" }
---

## 요약

- 단위·기간이 정해지지 않았던 "노쇼 횟수"를 고객 단위, 최근 12개월(당일 포함·전날 제외), `NO_SHOW` 상태만 세는 규칙으로 정하고, 서버 집계와 화면 표시를 같은 계약으로 구현했습니다.
  - 코드보다 계약을 먼저 올렸고, PM인 제가 쓴 계약이라 확정은 형상관리 담당 팀원에게 받았습니다.
  - 기준 개월 수는 서버의 상수 하나(`NO_SHOW_WINDOW_MONTHS`)에만 두고, 화면은 서버 값을 그대로 보여 줍니다.
- 노쇼는 예약을 막거나 벌칙을 주지 않고, 1회 이상일 때만 사실만 보이게 했습니다.
- 결과: 백엔드 PR #214와 프론트 PR #205가 같은 날(12-03) 머지됐고, 경계·격리 DB 테스트 5개가 CI에서 통과(건너뜀 0), 프론트 테스트 1,360개와 빌드가 통과했습니다.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 정확성이 중요한 도메인 로직입니다. 기준일을 서버 `Clock`(서울) 오늘에서 달력으로 12개월 뺀 날의 00:00으로 정하고, 말일이 없는 달(2028-02-29 → 2027-02-28)과 "당일 포함·전날 제외" 경계를 테스트로 고정했으며, 정비소 조건을 빼면 실패하는 격리 테스트로 다른 정비소 노쇼가 섞이지 않음을 확인한 부분입니다.
  - 요구사항 구체화는 "노쇼가 잦은 고객을 알아보게 한다"는 요구를 필드 이름, 위치(07·17 응답만), 단위, 기간, 센 대상, 로그에 남기지 않음까지 한 표의 계약으로 바꾼 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 풀스택 제품 개발입니다. 한 계약을 기준으로 서버 집계(`reservation.api` 메서드 하나와 두 화면 응답 조립)와 두 화면(예약 상세 패널, 고객 정보 카드)의 표시를 한 사람이 만들고, 두 PR을 짝으로 묶어 함께 띄워 확인한 부분입니다.
  - 요구사항 구체화와 범위 결정은 예약 차단·경고·위약금·목록(05) 표시를 범위에서 빼고, 기능 동결까지 못 끝내면 이 기능부터 통째로 빼며 화면·API·문서를 남기지 않는다는 제외 기준을 함께 정한 부분입니다.
- 프론트엔드 역량
  - 주 역량은 웹 화면과 기능 개발입니다. 두 화면이 공유하는 표시 규칙(1 이상일 때만, 필드가 없는 이전 서버 응답은 0으로 보고 숨김, 평가·경고 문구 없음)을 `shared/lib/noShow.ts` 한 곳에 두어 feature끼리 서로 import하지 않게 한 부분입니다.
  - 테스트와 검증은 0회·1회·여러 회·필드 없음 네 경우를 문구 함수와 두 화면 컴포넌트 테스트로 나눠 확인하고, 브라우저 확인을 하지 않았다는 점을 PR에 미검증으로 밝힌 부분입니다.

## 풀어야 했던 문제

- 차곡은 1~5인 정비소용 예약 CRM입니다. 노쇼가 잦은 고객을 예약 받을 때나 예약 패널에서 알아보게 해 전날 확인 연락 같은 판단을 돕는 기능(P2-B2a)이 기능 동결 직전에 들어왔습니다.
- 이슈에는 기준이 비어 있었습니다. 단위는 "고객(또는 차량 — 계약에서 단위 확정)", 기간은 "최근 N개월(후보 12)"이었습니다.
- 데이터 모양도 걸렸습니다. 예약 표에는 `customer_id`가 없고 `vehicle_id`만 있어서, 고객 단위로 세려면 그 고객의 차량을 모아 세야 했습니다.
- 일정 제약이 컸습니다. 동결(당시 예정은 12-04 18:00)까지 약 28시간인데 원래 담당 팀원에게 약 33시간 분량이 몰려 있어, PM으로서 이 기능(BE·FE)을 제가 맡도록 담당을 조정했습니다. 못 끝내면 이 기능이 가장 먼저 제외되는 상태였습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - "횟수를 보여 준다" 같은 요구는 단위·기간·경계가 비어 있어도 구현은 시작될 수 있고, 서버와 화면이 다른 기준으로 세기 쉽습니다.
- 푸는 순서
  - 계약 표를 먼저 씁니다(필드, 위치, 단위, 기간, 센 대상, 격리, DB, 오류·권한, 로그).
  - 계약을 쓴 사람이 아닌 사람에게 확정받습니다. 이번에는 형상관리 담당 팀원이 코드와 대조해 보완 네 가지를 달아 확정했습니다.
  - 백엔드 → 프론트 순서로 만들고, 두 PR을 짝 이슈로 묶어 함께 머지하고 함께 띄워 확인합니다.
- 고정한 것과 바꾼 것
  - 고정: 기존 07·17 응답의 다른 필드, 오류 코드, DB 스키마. 새 API·새 오류 코드·마이그레이션 없이 필드 하나만 더했습니다.
  - 바꾼 것: `ReservationReader`에 메서드 하나(`countRecentNoShows`), 두 응답의 필드 하나.
- 실패를 다루는 기준
  - 화면은 필드가 없으면 0으로 보고 줄을 그리지 않습니다. 서버가 먼저 배포되지 않은 경우에도 화면이 깨지지 않습니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

| 비어 있던 것 | 계약에서 정한 값 |
|-------------|-----------------|
| 단위 | 고객. 그 고객의 모든 차량(비활성 차량 포함)의 예약을 합침. 익명화 고객도 같은 계산 |
| 기간 | 서버 `Clock` 서울 오늘 − 12개월 날짜의 00:00 이후. 당일 포함, 전날 제외 |
| 센 대상 | `NO_SHOW` 상태만. 취소·완료·예약·진행중은 세지 않음. 정정으로 상태가 바뀌면 자동 반영 |
| 위치 | API 07 응답 최상위, API 17 응답 `customer` 블록. 05 목록에는 넣지 않음 |
| 값의 모양 | 정수, 항상 값이 있음(0 포함, null 없음) |
| 로그 | 횟수를 로그와 감사 이벤트에 남기지 않음 |
| 화면 | 1 이상일 때만 "최근 12개월 노쇼 n회", 경고 문구·색 강조·확인창 없음 |

- 확정할 때 받은 보완은 그대로 반영했습니다.
  - 고객 단위 합산은 차량 id 묶음으로 센다.
  - "쿼리 1회"는 개수 쿼리가 1회라는 뜻으로 고친다. 17은 고객의 차량 id를 얻는 조회가 하나 더 필요하다(고정 횟수).
  - 기준일은 `minusMonths(12)`이고, 말일 보정과 당일·전날 경계를 테스트에 넣는다.
  - 정비소 격리가 걸린 쿼리라 작업 등급을 L3로 올리고, 정비소 조건을 빼면 실패하는 테스트를 둔다.

```java
// domain/reservation/service/ReservationService.java (PR #214)
/** P2-B2a: 노쇼 횟수를 세는 기간(개월). 이 값은 여기 한 곳에만 둔다. */
static final int NO_SHOW_WINDOW_MONTHS = 12;

@Override
@Transactional(readOnly = true)
public int countRecentNoShows(long shopId, Collection<Long> vehicleIds) {
    if (vehicleIds.isEmpty()) {
        return 0;
    }
    LocalDateTime from = LocalDate.now(clock).minusMonths(NO_SHOW_WINDOW_MONTHS).atStartOfDay();
    return Math.toIntExact(reservationRepository.countByShopIdAndVehicleIdInAndStatusAndReservedAtGreaterThanEqual(
        shopId, vehicleIds, ReservationStatus.NO_SHOW, from));
}
```

```ts
// shared/lib/noShow.ts (PR #205) — 두 화면이 함께 쓰는 표시 규칙
export function noShowText(count: number | null | undefined): string | null {
  return typeof count === 'number' && count > 0 ? `최근 12개월 노쇼 ${count}회` : null
}
```

### 선택 이유를 설명할 수 있는가

- 저장하지 않고 조회할 때 세는 방식을 골랐습니다. 기존 인덱스 `(shop_id, vehicle_id, status, reserved_at)`가 이 조건에 그대로 맞아 마이그레이션 없이 개수 쿼리 하나로 끝났습니다.
- 횟수를 서버가 세고 화면은 세지 않게 했습니다. 화면이 예약 목록으로 따로 세면 기간 경계나 상태 정의가 서버와 어긋날 수 있기 때문입니다.
- 두 화면 응답을 조립하는 `screen` 쪽은 `ReservationReader`와 `CustomerReader`만 부르고 Repository·Entity를 직접 쓰지 않게 해, 도메인 경계 규칙을 지켰습니다.
- 담당 조정은 남은 시간과 담당자별 예상 시간(약 28시간 대 약 33시간)을 근거로 했고, PM이 쓴 PR은 자기 승인 없이 다른 사람이 머지 전 리뷰를 하도록 같은 댓글에 적었습니다.

### 트레이드오프를 이해하는가

- 얻은 것: 새 테이블·API·오류 코드 없이 응답 필드 하나로 끝나 동결 전에 BE·FE를 모두 넣었습니다.
- 포기한 것: API 17은 고객의 차량 id를 얻으려고 고객 조회를 한 번 더 합니다(고정 1회). 패널 호출이 많아져 느리면 차량 id만 주는 메서드를 따로 둘 수 있다고 단순화 기록에 남겼습니다.
- 프론트의 두 Mock(customer·reservation)이 노쇼 횟수를 각자 정합니다. feature끼리 import를 금지하는 규칙 때문이고, 시연 일관성이 필요해지면 맞추기로 했습니다.

### 아직 증명하지 못한 것

- 기준 개월 수는 서버 한 곳에만 있지만, 화면 문구의 "12개월"은 `noShow.ts`에 글자로 들어가 있습니다. 서버 값을 바꾸면 화면 문구도 함께 고쳐야 합니다.
- 로컬에 MySQL이 없어 DB 테스트(`ReservationNoShowCountDbTest` 5개)는 로컬에서 돌리지 못했고, CI 리포트에서 통과·건너뜀 0을 확인한 것이 근거입니다.
- 프론트 PR 시점에는 브라우저 확인을 하지 않았습니다. 이후 백엔드와 함께 띄워 확인했다고 이슈 닫는 댓글에 남겼지만, 화면 캡처는 없습니다.
- 동결 뒤 08 문서에 이 계약을 일괄 반영했는지는 이번 자료에서 확인하지 못했습니다.
- 노쇼 표시가 실제로 확인 연락이나 노쇼 감소로 이어졌는지는 실사용자가 없어 측정하지 못했습니다.

## 결과

- 백엔드(PR #214)
  - 단위 테스트: 기준일·서울 날짜·말일 보정(2028-02-29 → 2027-02-28)·빈 차량, 두 화면 서비스가 차량 묶음으로 한 번만 조회하는지, 컨트롤러 응답 키
  - DB 테스트 `ReservationNoShowCountDbTest` 5개: 당일 포함·전날 제외, `NO_SHOW`만, 여러 차량 합산, 정비소 조건을 빼면 실패하는 격리 시험, 07·17 응답과 남의 정비소 404. CI에서 tests=5, skipped=0, failures=0
  - 계약 점검 에이전트 불일치 0건, 리뷰 에이전트 blocker·major 0, 형상관리 담당 팀원의 머지 전 리뷰
- 프론트(PR #205)
  - `npm run lint` 통과, `npm test` 126개 파일 1,360개 통과, `npm run build`(tsc + vite) 통과
  - 새 테스트: 문구 함수(1회 이상·0·필드 없음), 고객 정보 카드, 예약 패널
- 두 PR 모두 2026-12-03에 머지됐고, BE·FE를 함께 띄워 확인한 뒤 이슈를 닫았습니다.

## 포트폴리오 이미지

### 의사 결정

```mermaid
flowchart TB
    R["예약 한 건"] --> A{"같은 정비소에서<br/>그 고객의 차량인가"}
    A -->|"예, 비활성 차량 포함"| B{"상태가 NO_SHOW인가"}
    B -->|"예"| C{"예약 시각이 오늘 − 12개월<br/>날짜의 00:00 이후인가"}
    C -->|"예, 당일 포함"| Y["노쇼 1회로 셈"]
    A -->|"아니요"| N["세지 않음"]
    B -->|"아니요"| N
    C -->|"아니요, 전날까지"| N
```

- 비어 있던 단위, 센 대상, 기간을 계약에서 정한 뒤 예약 한 건을 세는 기준을 보여 줍니다.

### 해결 방법

```mermaid
sequenceDiagram
    participant P as 예약 상세 패널
    participant S as API 17 응답 조립
    participant C as CustomerReader
    participant R as ReservationReader
    participant DB as 예약 테이블
    P->>S: 예약 상세 요청
    S->>C: 고객의 차량 조회
    C-->>S: 차량 id 묶음
    S->>R: countRecentNoShows
    R->>DB: 조건에 맞는 예약 개수 쿼리 1회
    DB-->>R: 개수
    R-->>S: 노쇼 횟수
    S-->>P: customer 블록에 횟수 포함
    Note over P: 1 이상일 때만 문구 표시
```

- 횟수는 서버에서만 세고, 화면은 받은 값을 그대로 보여 주는 흐름입니다.

## 출처

- chagok-backend 이슈 #208 (P2-B2a 노쇼 관리 BE, 비어 있던 단위·기간), PR #214 (노쇼 횟수 집계)
- chagok-frontend 이슈 #197, PR #205 (S-02 패널·S-06 노쇼 횟수 표시)
- chagok-docs 이슈 #323 댓글: 담당 조정(PM 결정), B2a 계약안, 형상관리 확정(보완 ⓐ~ⓓ)
