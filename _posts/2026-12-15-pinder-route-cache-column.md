---
title: "저장한 일정을 다시 열 때마다 하던 경로 재검색을 jsonb 컬럼 하나로 없애기"
excerpt: "계산해 둔 구간 경로 결과가 브라우저 메모리에만 있어, 저장한 일정을 다시 열면 경로를 처음부터 다시 검색해야 했습니다. schedules 테이블에 route_cache(jsonb) 컬럼을 더하고 저장·조회 API 전체에 실어 나르게 했고, drizzle-kit push가 비대화형 환경에서 멈춰 ALTER 문을 직접 적용했습니다."
project: "p:nder"
period: "2026.09"
roles:
  - name: 백엔드 역량
    main: 데이터 모델링과 DB
    items: [데이터 모델링과 DB, API와 서버 기능 개발]
  - name: 프로덕트 엔지니어 역량
    main: 풀스택 제품 개발
    items: [풀스택 제품 개발]
  - name: 프론트엔드 역량
    main: API 연동과 상태 관리
    items: [API 연동과 상태 관리]
project_type: [사용성 개선]
portfolio_items: [문제 분석, 해결 방법, 회고]
tags: [문제 정의, 적정 설계, 유지보수성 확보]
sources:
  - { label: "커밋 a3183ec (저장할 때 계산한 경로 결과도 함께 저장)", url: "https://github.com/team-hello-pj/pinder/commit/a3183ec" }
  - { label: "블로그 학습노트 17일차 (routeCache 무효화 언급)", url: "https://paaaraaaeaaa.github.io/my-blog/cloud/day17/" }
---

## 요약

- 저장한 일정을 다시 열면 "경로 계산"/"경로 검색"을 새로 해야 하던 문제를, 구간 조회 결과(`routeCache`)를 `schedules.route_cache`(jsonb)에 같이 저장해 풀었습니다 (커밋 `a3183ec`, 7개 파일, 27줄 추가·2줄 삭제).
  - 기존 `places`·`segments`와 같은 방식으로, 화면의 캐시 객체 모양을 그대로 jsonb에 담았습니다.
  - 생성·수정·조회·초대 보기 링크 API 모두에 `routeCache`를 실어 나르게 했습니다.
- `drizzle-kit push`가 비대화형 환경에서 컬럼 추가 확인 프롬프트에 막혀, `alter table schedules add column if not exists route_cache jsonb`를 직접 적용했습니다.
- 줄어든 외부 API 호출 수나 여는 시간을 잰 기록은 없습니다. 확인한 결과는 "다시 열면 재검색 없이 바로 표시"입니다.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 데이터 모델링과 DB입니다. "구간 거리·시간은 그때그때 다시 계산한다"던 스키마 주석의 설계를 바꿔 계산 결과를 저장 대상으로 올리고, 키 규칙(`이동수단_출발id_도착id_기준`)과 실패 항목까지 담는 캐시 모양을 jsonb 컬럼 하나로 정한 부분입니다. 마이그레이션 도구가 막혔을 때 `if not exists`를 붙인 DDL로 직접 반영한 것도 여기에 듭니다.
  - API와 서버 기능 개발은 `POST /api/schedules`, `PATCH`·`GET /api/schedules/[id]`, 초대 보기 링크 API의 입력·응답에 `routeCache`를 더해, 어느 경로로 열어도 같은 결과가 오게 한 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 풀스택 제품 개발입니다. "다시 열면 또 검색해야 한다"는 사용 불편 하나를 타입, DB 컬럼, API, 플래너 화면 복원까지 한 커밋으로 끝낸 부분입니다.
- 프론트엔드 역량
  - 주 역량은 API 연동과 상태 관리입니다. 저장할 때 화면 상태의 `routeCache`를 같이 보내고, 일정을 불러오는 두 경로(내 일정, 초대 링크)에서 `setRouteCache(schedule.routeCache ?? {})`로 복원해 메모리 상태와 저장 상태를 맞춘 부분입니다.

## 풀어야 했던 문제

- 맥락
  - 플래너는 방문지 사이 구간마다 이동수단·기준별로 카카오 경로를 조회해 화면 상태(`routeCache`)에 모아 둡니다. 이 캐시 구조와 경로 화면 이식은 제가 만든 것입니다.
- 현상
  - 저장에는 `places`·`segments`·`criteria`만 들어가고 `routeCache`는 브라우저 메모리에만 있었습니다. 저장한 일정을 나중에 다시 열면 경로 계산·검색을 처음부터 다시 해야 했습니다.
- 원인
  - 스키마 주석에 "구간(leg) 거리·시간은 Kakao API에서 그때그때 다시 계산하는 현재 구조를 유지한다"고 적혀 있었습니다. 처음부터 저장 대상이 아니었습니다.
- 제약
  - 스키마를 바꾸는 `drizzle-kit push`가 비대화형 실행 환경에서 컬럼 추가 확인 프롬프트를 띄우고 멈췄습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 화면에서 비싸게 계산한 값이 메모리에만 있으면, 다시 열 때마다 같은 외부 호출이 반복됩니다.
- 푸는 순서
  - 계산 결과의 모양을 타입으로 먼저 고정합니다 (`RouteLegCacheEntry`, `RouteLegCache`).
  - 같은 레코드의 다른 jsonb 필드와 같은 방식으로 컬럼을 더합니다.
  - 입력·응답이 오가는 모든 API 경로에 같은 필드를 싣고, 화면의 모든 불러오기 경로에서 복원합니다.
- 실패를 다루는 기준
  - 조회 실패도 `{ failed: true, errorMsg }`로 캐시에 들어갑니다. 실패한 구간도 저장된 그대로 다시 보입니다.
  - 저장된 값이 없으면 빈 객체(`?? {}`)로 시작합니다. 컬럼 추가 전의 일정도 그대로 열립니다.
- 남긴 것
  - 마이그레이션 도구를 우회한 사실과 적용한 DDL을 커밋 메시지에 남겼습니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 본 문제는 "다시 열면 경로가 비어 있다"였습니다. 실제 문제는 계산 결과가 저장 대상이 아니라는 스키마 설계였습니다.

### 선택 이유를 설명할 수 있는가

- 같은 테이블의 `places`·`segments`가 이미 `SavedRoute`와 같은 모양의 jsonb였습니다. 구간 캐시도 같은 방식으로 레코드 안에 두었습니다.

```ts
// src/types/route.ts (커밋 a3183ec)
/** 구간 하나(이동수단+방문지쌍+기준)를 키로 캐시해 둔 조회 결과 한 건. */
export type RouteLegCacheEntry = RouteLeg | { failed: true; errorMsg: string };

/** `"${mode}_${fromPlaceId}_${toPlaceId}_${criteria}"` 를 키로 하는 구간 조회 결과 캐시. */
export type RouteLegCache = Record<string, RouteLegCacheEntry>;
```

```ts
// src/db/schema.ts (커밋 a3183ec)
export const schedules = pgTable('schedules', {
  // ...
  tripEnd: text('trip_end').notNull(),
  routeCache: jsonb('route_cache'),
  // ...
});
```

- DB 반영은 `drizzle-kit push` 대신 `if not exists`를 붙인 `ALTER TABLE`로 했습니다. 이미 컬럼이 있어도 다시 실행할 수 있는 문장입니다.

### 트레이드오프를 이해하는가

- 얻은 것: 다시 열 때 외부 경로 API를 다시 부르지 않습니다.
- 포기한 것: 저장된 결과는 저장 시점의 값입니다. 교통 상황이 바뀌어도 다시 계산하지 않는 한 그대로 보입니다. 실패 항목도 함께 저장됩니다.
- 별도 테이블로 구간을 정규화하지 않았습니다. 구간 단위로 조회하거나 다른 일정과 나눠 쓸 수는 없습니다. 대안을 비교한 기록은 자료에 없습니다.

### 아직 증명하지 못한 것

- 다시 열 때 줄어든 카카오 API 호출 수와 표시 시간을 잰 기록이 없습니다.
- 저장된 캐시를 언제 버리고 다시 계산할지(만료, 방문지 변경 시 무효화)를 저장 관점에서 정한 기록이 없습니다. 17일차 학습노트에 무효화를 더 공부할 것으로 적어 두었습니다.
- jsonb 크기가 방문지 수에 따라 얼마나 커지는지 확인하지 않았습니다.
- `drizzle-kit push`를 우회해 직접 적용한 변경이 이후 다른 환경에서도 같은 스키마로 맞춰졌는지는 기록이 없습니다.

## 결과

- 저장한 일정을 다시 열면 계산해 둔 구간 결과가 재검색 없이 바로 표시됩니다.
- 생성·수정·조회·초대 보기 링크 네 경로가 모두 `routeCache`를 주고받습니다.
- 변경 규모: 7개 파일, 27줄 추가·2줄 삭제. 수치 지표는 없습니다.

## 출처

- p:nder 커밋 a3183ec (`schedules.route_cache` jsonb, 저장·조회 API, 플래너 복원, 직접 적용한 DDL)
- 블로그 학습노트 17일차 (`routeCache` 무효화를 더 공부할 개념으로 적음)
