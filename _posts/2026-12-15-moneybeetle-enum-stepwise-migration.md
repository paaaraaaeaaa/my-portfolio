---
title: "문자열 상수를 enum으로 바꾸며 팀원 코드를 깨지 않게 세 단계로 전환하기"
excerpt: "캐시 출처·알림 종류·회원 상태가 문자열 상수라 다른 도메인이 엔티티를 import해 쓰고 있었습니다. enum과 새 메서드를 먼저 더하고 옛 것은 @Deprecated로 남겨, 팀원이 각자 옮긴 뒤 한 번에 지웠습니다. @Deprecated 19개 → 0개, 옛 상수 15개와 메서드 2개를 삭제했습니다."
project: "MoneyBeetle"
period: "2026.11.06 ~ 2026.11.12"
roles:
  - name: 백엔드 역량
    main: Git 협업과 코드 리뷰
    items: [Git 협업과 코드 리뷰, 아키텍처 설계]
  - name: 프로덕트 엔지니어 역량
    main: 설계
    items: [설계, 테스트와 품질 평가]
project_type: [구조 개선, 개발 조직 협업]
portfolio_items: [문제 분석, 의사 결정, 해결 과정, 검증 결과]
tags: [문제 정의, 제약 기반 설계, 유지보수성 확보, 트레이드오프, 적정 설계]
sources:
  - { label: "이슈 #287 캐시 출처 CashSource enum", url: "https://github.com/bukkeu/my-home-finish/issues/287" }
  - { label: "이슈 #288 회원 상태 MemberStatus enum", url: "https://github.com/bukkeu/my-home-finish/issues/288" }
  - { label: "이슈 #289 알림 종류 NotificationType enum", url: "https://github.com/bukkeu/my-home-finish/issues/289" }
  - { label: "이슈 #301 옛 문자열 상수와 String 버전 메서드 삭제", url: "https://github.com/bukkeu/my-home-finish/issues/301" }
  - { label: "PR #305 NotificationType enum 추가", url: "https://github.com/bukkeu/my-home-finish/pull/305" }
  - { label: "PR #307 MemberStatus enum과 changeStatus 추가", url: "https://github.com/bukkeu/my-home-finish/pull/307" }
  - { label: "PR #308 CashSource enum 전환", url: "https://github.com/bukkeu/my-home-finish/pull/308" }
  - { label: "PR #335 옛 상수와 메서드 삭제", url: "https://github.com/bukkeu/my-home-finish/pull/335" }
---

## 요약

- 문자열 상수로 흩어져 있던 캐시 출처·알림 종류·회원 상태를 enum으로 바꾸면서, 옛 상수와 옛 메서드를 바로 지우지 않고 `@Deprecated`로 남겨 팀원 코드가 한 줄도 깨지지 않게 했습니다. 팀원들이 각자 옮긴 뒤 다음 날 오전에 한 PR로 지웠습니다.
  - DB 칼럼과 화면·JSON에 나가는 값은 문자열 그대로 두었습니다. 이미 저장된 값과 화면이 바뀌지 않으니 마이그레이션 없이 코드 쪽만 바꿀 수 있었습니다.
  - 남의 코드를 고쳐야 할 때는 컴파일이 깨지는 테스트 줄만 최소로 고치고, PR 본문에 "다른 담당 파일을 건드린 곳"과 "다른 사람이 할 일"을 따로 적었습니다.
- 결과: `@Deprecated` 19개 → 0개, 문자열 상수 정의 62개 → 52개, 옛 상수 15개·옛 `String` 메서드 2개 삭제, 전체 테스트 1,234개 실패 0.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 Git 협업과 코드 리뷰입니다. 네 사람이 같은 상수를 쓰는 상황에서 "새 것 추가 → 각자 이관 → 마지막 정리 이슈에서 삭제"를 이슈 네 개와 PR 네 개로 나눠 진행하고, PR마다 남의 파일을 건드린 줄과 담당자별 할 일을 적어 리뷰에서 확인받은 부분입니다.
  - 아키텍처 설계는 다른 도메인이 `Notification`·`CashHistory` 엔티티를 import하지 않아도 되도록 enum과 `NotificationService.send(..., NotificationType, ...)`, `TITLE_MAX_LENGTH` 같은 공개 창구를 만든 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 설계입니다. 바꿀 것(코드 안의 타입)과 그대로 둘 것(DB 칼럼, `Notification.type` 필드, `Member.getStatus()`의 반환값)을 갈라, 이미 저장된 데이터와 화면을 건드리지 않고 구조만 옮긴 부분입니다.
  - 테스트와 품질 평가는 enum 버전 `send`가 옛 문자열 버전과 같은 알림을 만드는지 5종 모두 비교하고, 팀원 코드가 enum 칼럼에서도 도는지 H2 저장소 테스트로 직접 확인한 부분입니다.

## 풀어야 했던 문제

- MoneyBeetle은 4인 팀이 7일 동안 만든 금융 학습 플랫폼이고, 도메인을 사람별로 나눠 맡았습니다. 저는 회원·인증, 성장(캐시·경험치), 알림을 맡았습니다.
- 마감 전날(11/11) 코드 점검표의 항목 D-6(enum), I-1(다른 도메인 엔티티 사용), M-3(매직 문자열)에 따라 정리 이슈가 열렸고, 그중 세 개(#287~#289)와 마지막 정리 이슈(#301)가 제게 배정됐습니다.
  - 캐시 출처는 `CashHistory.SOURCE_ATTENDANCE = "ATTENDANCE"` 같은 문자열 상수 7개였고, 화면 문구는 `CashHistoryDTO`의 switch에 따로 있었습니다.
  - 알림 종류는 `Notification.TYPE_*` 5개였고, 주거·문의·강의 도메인이 알림을 보내려고 알림 엔티티를 import했습니다. 강의 관리 코드는 상수가 있는데도 `"COURSE_REJECTED"`를 직접 썼습니다.
  - 회원 상태는 `Member.STATUS_*` 3개였고, 관리자 회원 관리 코드 한 메서드가 `STATUS_SUSPENDED.equals(status)`를 4번 비교했습니다.
- 쉽게 바꿀 수 없던 이유는 이 상수들이 **제 도메인 밖에서 쓰이고 있었기 때문**입니다. 한 PR에서 타입을 바꾸면 다른 세 사람의 운영 코드와 테스트가 동시에 컴파일 오류가 납니다. 마감 하루 전이라 남의 PR을 막는 변경은 할 수 없었습니다.
  - DB에는 이미 문자열 값이 저장돼 있었습니다. enum 이름과 저장된 값이 하나라도 다르면 조회가 통째로 깨질 수 있었습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 여러 사람이 공유하는 이름(상수, 메서드 시그니처)을 바꾸는 일은 한 번에 하면 다른 사람의 작업을 깨고, 미루면 계속 퍼집니다.
- 푸는 순서
  1. 바꾸기 전에 저장된 값을 확인합니다. 로컬 DB에서 `notification.type` 5종, `member.status`(`ACTIVE` 8건), `cash_history.source_type`(`ADMIN`뿐)을 읽기 전용으로 조회해 enum 이름과 같은지 먼저 봤습니다.
  2. 새 타입과 새 메서드를 **더합니다**. 옛 상수의 값은 `NotificationType.X.name()`으로 바꿔 두 쪽이 항상 같은 값을 갖게 했습니다.
  3. 옛 것에 `@Deprecated`를 붙이고 제 도메인 코드만 새 것으로 옮깁니다. 남의 도메인 운영 코드는 건드리지 않습니다.
  4. 담당자에게 무엇을 어떻게 바꾸면 되는지 PR 본문에 파일·줄 단위로 적습니다.
  5. 모두 옮긴 것을 `dev`에서 검색으로 확인한 뒤 마지막 PR에서 한 번에 지우고, 수치를 다시 셉니다.

```mermaid
flowchart LR
    A["1. 저장값 확인<br/>(enum 이름과 같은가)"] --> B["2. enum·새 메서드 추가<br/>옛 것은 @Deprecated"]
    B --> C["3. 내 도메인만 이관<br/>PR #305 #307 #308"]
    C --> D["4. 팀원이 각자 이관<br/>(각자의 PR)"]
    D --> E["5. 사용처 0 확인 후 삭제<br/>PR #335"]
```

- 고정한 것과 바꾼 것
  - 고정: DB 칼럼(VARCHAR), API·템플릿에 나가는 문자열, `Member.getStatus()`의 반환 타입(String).
  - 바꾼 것: 엔티티 필드 타입(`@Enumerated(EnumType.STRING)`), 저장소 파라미터, 서비스 메서드 시그니처.
- 남긴 것
  - enum 버전과 옛 버전이 같은 결과를 내는지 보는 테스트(옛 버전이 지워질 때 함께 지움), H2로 enum 칼럼 조회를 확인하는 저장소 테스트.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 문제는 "문자열 상수가 많다"였지만, 실제로 풀어야 했던 것은 "다른 도메인이 상수 하나 때문에 내 엔티티를 import한다"는 결합이었습니다. 그래서 enum만 만드는 데서 멈추지 않고 엔티티 없이 쓸 수 있는 공개 창구를 함께 만들었습니다.
  - 알림 PR(#305)에서 다른 도메인 운영 코드가 알림 엔티티를 import한 파일은 3개 → 2개가 됐고, 정리 PR(#335) 뒤에는 `Notification`·`CashHistory`를 import하는 다른 도메인 운영 코드가 0개였습니다.
- 회원 역할(`MemberRole`) enum은 이슈에 "범위가 크면 빼도 된다"고 되어 있었고, 저는 이 PR에서 뺐습니다. 역할은 Spring Security 권한 이름, JPQL의 `'ADMIN'` 리터럴 등 쓰는 곳이 훨씬 많고 상태와 따로 검증해야 해서 리뷰를 나누는 편이 낫다고 PR에 적었습니다.

### 선택 이유를 설명할 수 있는가

- `Notification.type` 칼럼과 필드는 enum으로 바꾸지 않았습니다. DB에 enum에 없는 값이 하나라도 있으면 알림 목록 조회가 통째로 깨질 수 있어서, 이미 저장된 값에 안전한 쪽을 골랐다고 PR #305에 적었습니다.
- 회원 상태는 반대로 필드를 enum으로 바꿨습니다. 대신 `getStatus()`는 계속 문자열을 돌려주고 enum이 필요하면 새 접근자 `getMemberStatus()`를 쓰게 했습니다. 화면·JSON·관리자 DTO가 읽는 값이 바뀌지 않게 하려는 것이었습니다.
- 관리자 회원 검색 저장소에는 연결 메서드를 남겼습니다. 필드를 enum으로 바꾸자 Hibernate가 enum 칼럼에 String 파라미터를 거절했고(`QueryArgumentException`), 이를 H2 테스트로 확인했습니다. 호출하는 관리자 서비스 코드는 한 줄도 바꾸지 않았습니다.

```java
// AdminMemberRepository (PR #307 시점)
Page<Member> searchByStatus(@Param("role") String role, @Param("status") MemberStatus status,
                    @Param("keyword") String keyword, Pageable pageable);

/* 상태를 문자열("ACTIVE" 등)로 받는 기존 호출을 위한 연결 메서드 (#288) ... */
default Page<Member> search(String role, String status, String keyword, Pageable pageable) {
    return searchByStatus(role, status == null ? null : MemberStatus.from(status), keyword, pageable);
}
```

- 이 연결 메서드는 `@Deprecated`가 아닌 정식 메서드라, 마지막 정리 PR(#335)에서도 지우지 않았습니다.

### 트레이드오프를 이해하는가

- 얻은 것: 네 사람이 동시에 작업하는 마감 전날에 누구의 빌드도 깨지 않았습니다. 팀원들은 자기 PR(11/11 17:44, 18:56, 19:31)에서 각자 enum으로 옮겼고, 정리 PR은 다음 날 09:36에 병합됐습니다.
- 포기한 것: 하루 동안 같은 뜻의 이름이 두 벌 있었습니다. 새 `send` 오버로드 때문에 팀원 테스트 두 곳(`verify(..., any(), any(), ...)`)에서 컴파일 모호 오류가 났고, 저는 그 줄만 `any(String.class)`로 한정하거나 verify를 둘로 나누고 PR에 "확인 부탁"으로 적었습니다. 정리 PR에서 다시 한 줄로 되돌렸습니다.
- 남긴 부채: 문자열 상수 52개는 그대로입니다. 시즌·청약 단지·학습 진행 상태, 경험치 출처, 설정 키처럼 이 이슈 범위 밖의 상수입니다.

### 아직 증명하지 못한 것

- 단계적 전환 순서(추가 → `@Deprecated` → 정리 이슈에서 삭제)는 이슈 본문에 이미 적혀 있었습니다. 이슈는 팀원 계정으로 열렸고 제가 담당자였습니다. 이 순서를 누가 처음 제안했는지는 자료로 확인하지 못했습니다.
- enum 매핑은 H2로만 확인했고 MySQL에서 서버를 띄워 확인하지는 않았습니다(PR #307에 적음).
- 팀원 리뷰에서 어떤 지적이 오갔는지는 이 글에 넣지 않았습니다.

## 결과

| 항목 | 전 | 후 |
|---|---|---|
| `@Deprecated` (src 전체) | 19 | 0 |
| 문자열 상수 정의 수 (main, `public static final String X = "X"`) | 62 | 52 |
| 삭제한 옛 상수 | - | 15 (`SOURCE_*` 7, `TYPE_*` 5, `STATUS_*` 3) |
| 삭제한 옛 `String` 버전 메서드 | - | 2 (`spendCash`, `send`) |
| growth 운영 코드의 `CashHistory.SOURCE_` 사용 | 15 | 0 |
| `Member` 안의 문자열 상태 비교 | 7 | 0 |
| 다른 도메인 운영 코드가 `Notification`·`CashHistory`를 import한 파일 | 3 (알림 기준) | 0 |

- 측정 조건: 모두 `dev` 기준으로 PR 본문에 기록한 값입니다. 문자열 상수는 점검 당시 73개였고, 그사이 다른 PR들이 줄여 정리 직전 62개였습니다.
- 테스트: PR #308 시점 1,103개, PR #335 시점 1,234개 모두 통과(실패 0). 회원 상태 변경 규칙 테스트는 0개 → 6개가 됐습니다.

## 포트폴리오 이미지

### 문제 분석

```mermaid
flowchart LR
    subgraph BEFORE["문자열 상수일 때"]
        A1["주거·문의·강의 도메인"] -->|"상수를 쓰려고 import"| A2["Notification 엔티티"]
    end
    subgraph AFTER["enum으로 옮긴 뒤"]
        B1["주거·문의·강의 도메인"] -->|"NotificationType 전달"| B2["NotificationService.send"]
        B2 --> B3["Notification 엔티티"]
    end
    BEFORE --> AFTER
```

- 다른 도메인이 상수 때문에 알림 엔티티에 묶여 있던 관계가 공개 메서드를 거치도록 바뀐 것을 보여 줍니다.

### 의사 결정

```mermaid
sequenceDiagram
    participant S as 관리자 서비스 (팀원 코드)
    participant R as AdminMemberRepository
    participant E as MemberStatus
    S->>R: search 호출, 상태는 문자열 그대로
    R->>E: from으로 문자열을 enum으로 변환
    E-->>R: MemberStatus 값
    R->>R: searchByStatus로 enum 칼럼 조회
    R-->>S: 회원 목록
```

- 회원 상태 필드는 enum으로 바꾸되, 연결 메서드를 두어 팀원의 호출 코드는 그대로 두기로 한 결정을 보여 줍니다.

## 출처

- MoneyBeetle 이슈 #287, #288, #289, #301 (전환 대상과 할 일)
- MoneyBeetle PR #305 (알림 종류), PR #307 (회원 상태), PR #308 (캐시 출처), PR #335 (옛 상수·메서드 삭제와 전후 수치)
- 팀원 이관 커밋 시각은 저장소 `git log`로 확인했습니다.
