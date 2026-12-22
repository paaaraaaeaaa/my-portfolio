---
title: "지도에 경로선이 안 그려지는 증상 하나를 서로 다른 원인 다섯 개로 나눠 고치기"
excerpt: "카카오맵 경로선이 안 보인다는 같은 신고가 이틀 동안 반복됐고, 원인은 매번 달랐습니다. 실제 API 오류를 화면에 드러내는 것부터 시작해 렌더링, API 파라미터, 실패 캐시, stale 클로저를 하나씩 고쳤습니다."
project: "p:nder"
period: "2026.09"
roles:
  - name: 프론트엔드 역량
    main: 웹 화면과 기능 개발
    items: [웹 화면과 기능 개발, API 연동과 상태 관리, 문제 정의와 해결 주도, 사용자 경험 개선]
  - name: 프로덕트 엔지니어 역량
    main: 풀스택 제품 개발
    items: [풀스택 제품 개발, 요구사항 구체화와 범위 결정]
project_type: [안정성 개선, 사용성 개선]
portfolio_items: [문제 분석, 해결 과정, 해결 방법]
tags: [문제 정의, 트레이드오프, 유지보수성 확보]
sources:
  - { label: "블로그 연동기: 지도에 선이 안 그려진다", url: "https://paaaraaaeaaa.github.io/my-blog/projects/pinder-kakao-map/" }
  - { label: "p:nder 커밋 df15506 (실제 오류 표시)", url: "https://github.com/team-hello-pj/pinder/commit/df15506793be12dafb85ca4d4a4cd261629bd71a" }
  - { label: "p:nder 커밋 32ab750 (구간별 경로선)", url: "https://github.com/team-hello-pj/pinder/commit/32ab750ca32b02616b8c33383d43ab7afea4939c" }
  - { label: "p:nder 커밋 cb50874 (priority 값)", url: "https://github.com/team-hello-pj/pinder/commit/cb508746c0fe576e22f3be916f4ff2f64b6ba02c" }
  - { label: "p:nder 커밋 95e619a (실패 캐시 재시도)", url: "https://github.com/team-hello-pj/pinder/commit/95e619a977cc1ee49beecf6d7b55f04e4b9d0622" }
  - { label: "p:nder 커밋 16cd877 (stale 클로저)", url: "https://github.com/team-hello-pj/pinder/commit/16cd87750ff07052fbd8bb4b891e956561d45e47" }
  - { label: "카카오모빌리티 길찾기 API 문서", url: "https://developers.kakaomobility.com/docs/navi-api/directions/" }
---

## 요약

- 플래너 지도에 "경로가 계산됐는데 선이 안 보인다"는 같은 증상이 2026-09-16~17 이틀 동안 반복됐고, 원인 다섯 개를 하나씩 찾아 고쳤습니다.
  - 먼저 경로 조회 실패 시 뭉뚱그린 문구 대신 카카오 API가 돌려준 실제 오류 메시지를 구간에 보여 주게 했습니다. 이 결정으로 뒤의 원인을 빠르게 찾았습니다.
  - 원인은 버튼 위치, 한 구간만 실패해도 전체를 포기하는 렌더링, API에 없는 `priority` 값, 실패까지 기억하는 캐시, 다일차 최적화의 stale 클로저였습니다.
- 다섯 가지 모두 플래너 화면 파일(`PlannerClient.tsx`) 중심의 작은 수정 커밋으로 고쳤습니다.

## 역량 연결 근거

- 프론트엔드 역량
  - 주 역량은 웹 화면과 기능 개발입니다. 플래너 지도의 경로선 표시 기능을 직접 맡아, 구간마다 따로 Polyline을 그리고 `routeCache`·`segments`가 바뀔 때마다 다시 그리도록 고친 부분입니다.
  - API 연동과 상태 관리는 카카오 API 오류 메시지를 화면까지 그대로 전달한 것, 실패 캐시를 재시도 대상으로 돌린 것, 일차마다 순서대로 도는 비동기 호출이 최신 콜백을 쓰게 `ref`로 감싼 부분입니다.
  - 문제 정의와 해결 주도는 "선이 안 보인다"는 같은 신고를 하나의 버그로 단정하지 않고, 매번 다시 확인해 서로 다른 원인 다섯 개로 나눠 고친 부분입니다.
  - 사용자 경험 개선은 실패한 구간에 실제 오류 이유를 보여 주고, 일부 구간이 실패해도 나머지 선은 보이게 하고, 이동수단을 바꾸면 버튼을 다시 누르지 않아도 지도가 바뀌게 한 부분입니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 풀스택 제품 개발입니다. 같은 증상의 원인을 화면(`PlannerClient.tsx`)과 카카오를 부르는 서버 API 라우트(`src/app/api/kakao/route.ts`) 양쪽에서 찾아, 서버가 보내는 `priority` 값까지 고친 부분입니다.
  - 요구사항 구체화와 범위 결정은 도로명 세부 경로 텍스트를 붙였다가, 원래 요청이 "지도 위 실제 경로선"이었다는 피드백을 받고 화면과 서버 파싱 코드(`src/lib/kakao/server.ts`의 도로명 묶기)까지 되돌린 부분입니다.

## 풀어야 했던 문제

- 맥락
  - 플래너는 카카오 API 세 종류(Map SDK, 로컬 라우팅, 모빌리티 길찾기)를 함께 씁니다. 방문지 사이 구간마다 이동수단별 경로를 받아 지도에 선으로 그립니다.
- 현상
  - 이틀 동안 들어온 신고가 거의 같은 문장이었습니다. "경로가 계산됐다는데 지도에 선이 안 보여요."
- 왜 쉽게 안 풀렸는지
  - 증상은 하나인데 원인은 UI 위치, 렌더링 로직, API 파라미터, 캐시 정책, 클로저로 전부 달랐습니다.
  - 처음에는 경로 조회가 실패해도 화면에 "경로 정보를 불러오지 못했어요"만 보여서, 어떤 이유로 실패했는지 알 수 없었습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 외부 API를 여러 개 엮은 화면에서 "안 보인다"는 증상은 원인을 감춥니다. 같은 증상이 다시 오면 이전에 고친 원인이라고 단정하지 않고 매번 새로 재현합니다.
- 푸는 순서
  1. 실패 원인을 화면에 드러냅니다. 외부 API가 돌려준 오류 메시지를 구간에 그대로 보여 주게 했습니다(`df15506`).
  2. 렌더링이 부분 실패를 견디는지 봅니다. `syncKakaoPolyline`이 한 구간이라도 캐시가 없거나 실패하면 전체를 `return`하고 있어, 구간별로 따로 그리게 했습니다(`32ab750`).
  3. 보내는 값이 공식 스펙에 있는지 확인합니다. `priority='SHORTEST'`는 카카오모빌리티 길찾기에 없는 값이라 매번 400으로 실패했고, 유효값(`RECOMMEND`/`TIME`/`DISTANCE`)에 맞춰 `DISTANCE`로 고쳤습니다(`cb50874`).
  4. 캐시가 실패를 성공처럼 기억하는지 봅니다(`95e619a`).
  5. 비동기 흐름이 어느 시점의 상태를 읽는지 봅니다(`16cd877`).
- 실패를 다루는 기준
  - 성공 캐시는 재사용하고, 실패 캐시는 "아직 확인하지 않은 것"으로 취급합니다. 팀원이 만든 최적 경로 계산 쪽(`fetchLeg`)은 이미 이 기준이었고, 제가 맡은 경로 검색 쪽만 빠져 있어 같은 기준으로 맞췄습니다.

```tsx
const syncKakaoPolyline = useCallback(() => {
  kakaoPolylinesRef.current.forEach((line) => line.setMap(null));
  kakaoPolylinesRef.current = [];
  // ...
  // 구간 하나가 실패해도 나머지 구간은 그대로 그린다
  for (let idx = 0; idx < segments.length; idx++) {
    const cache = routeCache[segmentCacheKey(idx)];
    if (!cache || 'failed' in cache || !cache.pathPoints?.length) continue; // 전에는 return
    const path = cache.pathPoints.map((pt) => new kakao.maps.LatLng(pt.y, pt.x));
    if (path.length < 2) continue;
    // ... new kakao.maps.Polyline({ map, path, ... })
  }
}, [segments, routeCache, segmentCacheKey]);

useEffect(() => {
  if (kakaoReady) syncKakaoPolyline();
}, [kakaoReady, syncKakaoPolyline]);
```

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- "선이 안 보인다"를 하나의 버그로 다루지 않고, 신고마다 원인을 따로 확인해 다섯 개로 나눴습니다.
- 처음 받은 요청을 다시 확인한 경우도 있었습니다. 자동차·도보·자전거에 도로명 세부 경로 텍스트를 붙였다가, 원래 요청이 "지도 위에 실제 경로선"이었다는 피드백을 받고 되돌린 뒤 경로선 렌더링 자체를 고쳤습니다(`32ab750`). 되돌릴 때 화면의 펼치기만 지우지 않고, 서버에서 도로명을 묶던 함수(`pushRoadStep`)와 타입(`RoadStep`)까지 함께 지웠습니다. 이 커밋은 다섯 파일에서 34줄 추가·74줄 삭제였습니다.
- 화면과 서버의 경계도 확인 대상이었습니다. 화면은 "최단 거리" 기준을 `'distance'`로 넘기고, 서버 API 라우트가 이것을 카카오 값으로 바꿉니다. 화면에서는 선이 안 그려지는 것으로만 보였지만, 틀린 값은 서버 라우트의 변환 한 줄에 있었습니다.

```ts
// src/app/api/kakao/route.ts
// 카카오모빌리티 길찾기 priority 유효값은 RECOMMEND/TIME/DISTANCE 뿐이다 —
// 'SHORTEST'는 존재하지 않는 값이라 항상 400(invalid priority)으로 실패해서,
// "최단 거리" 기준으로 계산할 때 자동차 경로(따라서 지도 경로선)가 아예 안 나왔다.
priority: params.priority === 'distance' ? 'DISTANCE' : 'RECOMMEND',
```

### 선택 이유를 설명할 수 있는가

- 경로선을 한 줄로 합치던 방식을 구간별 Polyline으로 바꿨습니다. 기준은 "일부 구간이 실패해도 나머지는 지도에 보여야 한다"였습니다.
- 경로선 갱신을 "경로 계산" 버튼 한 번에 묶지 않고 `useEffect`에 연결했습니다. 구간별 이동수단을 바꿀 때마다 버튼을 다시 누르지 않아도 지도가 바뀌게 하려는 것이었습니다.
- `priority` 값은 실제 카카오 API로 직접 확인해 유효값을 정했습니다.
- 다일차 최적화에서는 `runMultiDayOptimalRoute`가 일차마다 `await runOptimalRoute(...)`를 부르는 동안, 이미 잡은 클로저가 앞 일차의 재정렬 전 `places`를 읽었습니다. 항상 최신 콜백을 가리키는 `runOptimalRouteRef`로 호출하게 했습니다. `runOptimalRoute` 자체는 팀원이 만든 최적 경로 계산 흐름이고, 다일차 반복 호출과 이 수정은 제가 했습니다.

### 트레이드오프를 이해하는가

- 실패 캐시를 재시도 대상으로 바꾸면, 실패한 구간은 "경로 검색"을 누를 때마다 API 요청이 다시 나갑니다. 일시적 실패가 영구 실패로 남는 쪽이 더 큰 문제였습니다. 요청이 몰리는 문제 자체는 같은 날 동시 요청 수 제한으로 따로 다뤘습니다(`933305c`). 재요청 비용을 따로 잰 기록은 없습니다.
- 지금 캐시는 성공·실패만 나누고 만료는 다루지 않습니다. 블로그에서도 일반적인 캐시 규칙으로 다듬을 부분으로 남겼습니다.

### 아직 증명하지 못한 것

- 신고가 몇 건이었는지, 누가 신고했는지는 자료에 없습니다. 블로그에는 "신고된 버그 다섯 개"로만 적었습니다.
- 수정 뒤 경로선이 그려지는 비율이나 실패율을 잰 수치가 없습니다.
- 다섯 원인 중 어느 것도 자동 테스트로 막지 않았습니다.

## 결과

- 다섯 원인을 각각 고친 커밋이 남아 있습니다.

| 원인 | 고친 것 | 커밋 |
|------|---------|------|
| 길찾기 버튼 위치, 뭉뚱그린 실패 문구 | 버튼을 이동수단 칩 옆으로, 카카오 API 실제 오류 메시지 표시 | `32ab750`, `df15506` |
| 한 구간만 실패해도 전체 미표시, 버튼 누를 때 한 번만 그림 | 구간별 Polyline, `useEffect`로 자동 다시 그림 | `32ab750` |
| 없는 `priority` 값(`SHORTEST`) | `DISTANCE`로 수정 | `cb50874` |
| 실패도 "이미 조회함"으로 기억 | 실패 캐시는 재조회 | `95e619a` |
| 다일차 최적화의 stale 클로저 | `runOptimalRouteRef`로 최신 콜백 호출 | `16cd877` |

- 확인한 동작: 오류 메시지를 드러낸 뒤 세 번째 원인(`SHORTEST`)을 바로 찾았다고 블로그에 기록했습니다. 2일차 이후 경로선이 그려지지 않던 문제는 `16cd877`로 고쳤습니다. 수치 측정은 하지 않았습니다.

## 포트폴리오 이미지

### 문제 분석

```mermaid
flowchart TB
    A["다일차 최적화<br/>원인: stale 클로저"] --> B["구간별 경로 요청"]
    B --> C["서버 API 라우트<br/>원인: 없는 priority 값"]
    C --> D["카카오모빌리티<br/>길찾기 API"]
    C --> E["routeCache<br/>원인: 실패도 조회함으로 기억"]
    E --> F["경로선 그리기<br/>원인: 한 구간 실패로 전체 중단"]
    E --> G["구간 안내 칸<br/>원인: 버튼 위치, 뭉뚱그린 문구"]
    F --> H["지도"]
```

"선이 안 보인다"는 증상 하나의 원인 다섯 개가 경로 데이터의 흐름 중 어디에 있었는지 보여 줍니다.

### 해결 과정

```mermaid
sequenceDiagram
    participant M as 다일차 반복 호출
    participant O as 최적 경로 계산
    participant P as places 상태
    M->>O: 1일차 계산
    O->>P: 방문 순서 재정렬
    alt 수정 전
        M->>O: 미리 잡아 둔 콜백으로 2일차 계산
        O->>P: 재정렬 전 places를 읽음
        Note over M,P: 경로 캐시와 실제 구간이 어긋나 선이 없음
    else 수정 후
        M->>O: runOptimalRouteRef로 최신 콜백 호출
        O->>P: 재정렬된 places를 읽음
        Note over M,P: 실제 구간과 같은 경로를 조회
    end
```

2일차부터 선이 사라지던 stale 클로저 문제를 `ref`로 고친 전후 순서를 보여 줍니다.

### 해결 방법

```mermaid
stateDiagram-v2
    state "아직 조회하지 않음" as Unsearched
    state "조회 중" as Loading
    state "성공 캐시" as Ok
    state "실패 캐시" as Failed
    [*] --> Unsearched
    Unsearched --> Loading: 경로 검색
    Loading --> Ok: 경로 받음
    Loading --> Failed: 오류 메시지 저장
    Failed --> Loading: 경로 검색을 다시 누름
    Ok --> Ok: 다시 요청하지 않고 재사용
```

실패한 구간만 다시 조회하고 성공한 구간은 재사용하도록 바꾼 캐시 규칙을 보여 줍니다.

## 출처

- 블로그 연동기: 지도에 선이 안 그려진다 — 버그 다섯 개가 전부 다른 원인이었다 (2026-09-17)
- p:nder 커밋 `df15506`, `32ab750` (2026-09-16), `cb50874`, `95e619a`, `16cd877` (2026-09-17)
- 카카오모빌리티 길찾기 API 문서
