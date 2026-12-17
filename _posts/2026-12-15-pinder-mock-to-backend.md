---
title: "localStorage 목업으로 동작하던 프로토타입을 Next.js 화면과 실제 서버 API로 바꾸기"
excerpt: "디자인 도구가 만든 .dc.html 프로토타입은 로그인·일정 저장·커뮤니티를 모두 localStorage로 흉내 내고 있었습니다. 이틀 동안 화면을 Next.js로 옮기고, 인증·일정 4개 테이블과 커뮤니티 7개 테이블을 둔 서버 API로 교체했으며, 여행지 데이터는 시딩 스크립트로 옮겼습니다."
project: "p:nder"
period: "2026.09"
roles:
  - name: 프로덕트 엔지니어 역량
    main: 풀스택 제품 개발
    items: [풀스택 제품 개발, 설계]
  - name: 백엔드 역량
    main: API와 서버 기능 개발
    items: [API와 서버 기능 개발, 데이터 모델링과 DB]
  - name: 프론트엔드 역량
    main: API 연동과 상태 관리
    items: [API 연동과 상태 관리, 웹 화면과 기능 개발]
project_type: [신규 기능 개발, 기술 전환]
portfolio_items: [시스템 구성, 해결 과정, 해결 방법, 검증 결과]
tags: [유지보수성 확보, 적정 설계, 스펙 기반 구현]
sources:
  - { label: "p:nder 커밋 ed6c9cc (Next.js 리뉴얼)", url: "https://github.com/team-hello-pj/pinder/commit/ed6c9cc70ae6ca9754b72012ee592cf11065fdc7" }
  - { label: "p:nder 커밋 33f10e5 (인증·경로 목업 → 백엔드)", url: "https://github.com/team-hello-pj/pinder/commit/33f10e54141efeed7ed5f0c673f152efb16ab3b3" }
  - { label: "p:nder 커밋 8a4c671 (커뮤니티·탐색 목업 → 백엔드)", url: "https://github.com/team-hello-pj/pinder/commit/8a4c671c54c4f74c6be25995e881ff7f9e51d756" }
  - { label: "블로그 결과물: p:nder", url: "https://paaaraaaeaaa.github.io/my-blog/projects/pinder/" }
---

## 요약

- 디자인 도구가 만든 `.dc.html` 프로토타입을 Next.js 화면으로 옮기고, localStorage로 흉내 내던 데이터를 실제 서버 API와 Postgres로 바꿨습니다. 2026-09-15 ~ 09-16 이틀 동안 커밋 세 개가 뼈대였습니다.
  - `ed6c9cc`(09-15): `.dc.html` + `support.js` 런타임을 Next.js App Router + TypeScript + CSS Modules로 옮기고, localStorage 접근을 `src/lib/storage.ts` 한 곳에 모았습니다.
  - `33f10e5`(09-16, 41개 파일): 회원가입·로그인·이메일 인증·구글 로그인·회원탈퇴·경로 저장을 `/api/auth/*`, `/api/schedules/*`로 교체했습니다.
  - `8a4c671`(09-16, 23개 파일): 커뮤니티 7개 테이블과 여행지 테이블을 추가하고, 탐색 화면 데이터를 시딩 스크립트로 옮겼습니다.
- 핵심 결정은 저장 경로를 처음부터 한 모듈로 모아 둔 것입니다. 그래서 백엔드로 바꿀 때 화면 코드가 아니라 저장 모듈과 API 래퍼를 바꾸는 일이 되었습니다.
- 결과: 테스트 계정 2개로 게시글 CRUD, 좋아요·북마크, 댓글·답글, 남의 글 수정 403, 인기 여행지 집계를 curl로 확인했고, typecheck·lint·format·build를 통과했습니다.

## 역량 연결 근거

- 프로덕트 엔지니어 역량
  - 주 역량은 풀스택 제품 개발입니다. 프로토타입 이식, 화면 5개 이식, 인증·일정·커뮤니티 API, DB 스키마, 시딩 스크립트, 실제 계정으로 한 동작 확인까지 한 흐름을 제가 이어서 만든 부분입니다.
  - 설계는 localStorage 접근을 `storage.ts` 한 곳에 모으고 "서버 저장으로 바꿀 때는 이 모듈만 바꾸면 된다"는 경계를 미리 둔 뒤, 실제 교체에서 `storage.ts`에는 UI 로컬 상태만 남기고 일정은 `lib/schedules.ts`(클라이언트 래퍼)와 `lib/server/*`(서버 전용)로 나눈 부분입니다.
- 백엔드 역량
  - 주 역량은 API와 서버 기능 개발입니다. 세션을 httpOnly JWT 쿠키로, 비밀번호를 bcrypt 해시로 두고, 일정의 초대·편집 권한 요청·승인을 협업자 테이블과 연결한 API를 만든 부분입니다.
  - 데이터 모델링과 DB는 게시글의 좋아요·북마크 수를 저장하지 않고 관련 테이블에서 집계하게 하고, `(post_id, user_id)` 유니크 제약으로 같은 사람의 중복 좋아요를 DB에서 막은 부분입니다.
- 프론트엔드 역량
  - 주 역량은 API 연동과 상태 관리입니다. 화면이 `fetch`를 직접 부르지 않도록 `/api/schedules/*`를 감싼 래퍼를 두고, `SessionProvider`가 localStorage 플래그 대신 `/api/auth/session`으로 서버 세션 쿠키를 읽어 로그인 상태를 정하게 하고, 응답이 오기 전 컴포넌트가 사라지면 결과를 버리게 한 부분입니다.
  - 웹 화면과 기능 개발은 09-15에 탐색·마이페이지·내 일정·커뮤니티·경로 만들기 화면을 프로토타입에서 이식하고, 비로그인 사용자는 글을 보되 글쓰기·좋아요·댓글은 로그인 모달로 막은 부분입니다.

## 풀어야 했던 문제

- 맥락
  - 4인 팀은 디자인 도구로 화면 7장을 먼저 만들었습니다. 이 프로토타입은 `.dc.html` 파일 하나가 화면 하나였고, `support.js` 런타임이 이를 React 컴포넌트로 바꿔 보여 줬습니다.
- 현상
  - 로그인은 localStorage의 `pd-session` 값 `'1'` 하나로 흉내 냈고, 회원 목록(`pnder-users`)과 저장한 경로(`rp-saved-routes`)도 브라우저에만 있었습니다. 일행이 함께 보는 서비스인데 다른 사람의 브라우저에서는 아무것도 보이지 않았습니다.
  - 커뮤니티 게시글과 "이번 주 인기 여행지" 수치, 탐색 화면의 여행지 데이터는 하드코딩이었습니다.
- 제약
  - 화면은 팀원들이 계속 고치는 중이었습니다. 저장 방식을 바꾸면서 화면 코드를 크게 흔들면 충돌이 커집니다.
  - 관리자 화면이 없어 여행지 데이터를 편집할 경로가 없었습니다.

## 재사용할 수 있는 문제해결 방식

- 먼저 데이터 접근을 한 창구로 모읍니다
  - 이식 단계에서 localStorage 키를 레거시와 똑같이 유지하고, 화면 코드는 키 문자열 대신 `STORAGE_KEYS`만 쓰게 했습니다. 팀 문서에는 "localStorage → 서버 저장 전환은 `src/lib/storage.ts`만 바꾸면 됨"이라고 남겼습니다.
- 그다음 창구 뒤만 바꿉니다

```mermaid
flowchart LR
    subgraph before[교체 전]
      A1[화면] --> S1[storage.ts] --> L1[(localStorage<br/>세션·회원·경로)]
    end
    subgraph after[교체 후]
      A2[화면] --> W[lib/schedules.ts<br/>API 래퍼] --> R[/api/schedules/*<br/>/api/auth/*/] --> SV[lib/server/*] --> DB[(Postgres)]
      A2 --> S2[storage.ts] --> L2[(localStorage<br/>테마·핸드오프만)]
    end
```

- 서버 전용 코드는 경계를 둡니다
  - 세션 처리는 `server-only`로 묶어 클라이언트 번들에 들어가지 않게 했습니다.

```ts
// src/lib/server/session.ts (33f10e5, 일부)
import 'server-only';
// ...
const SESSION_COOKIE = 'pd_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30일

export async function createSessionCookie(user: SessionUser): Promise<void> {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SEC}s`)
    .sign(getSecret());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SEC,
  });
}
```

- 파생 값은 저장하지 않고 집계합니다
  - 좋아요·북마크 수, 인기 여행지 순위는 테이블에 숫자로 두지 않고 관련 행에서 셉니다. 하드코딩된 수치를 지우는 것과 같은 일이었습니다.

```ts
// src/db/schema.ts (8a4c671, 일부)
/** 커뮤니티 게시글. 좋아요/북마크 개수는 저장하지 않고 매번 관련 테이블에서 집계한다. */
export const postLikes = pgTable(
  'post_likes',
  {
    // ...
    postId: text('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  },
  (t) => [unique().on(t.postId, t.userId)],
);
```

- 편집 경로가 없는 데이터는 스크립트를 유일한 경로로 정합니다
  - 여행지 큐레이션은 `scripts/seed-destinations.mjs`로 시딩하고 `/api/explore/destinations`로 서빙했습니다. 다시 넣을 때는 `npm run db:seed-destinations` 하나입니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 할 일은 "화면을 옮기는 것"이었지만, 실제 문제는 "일행이 함께 보는 서비스인데 데이터가 한 사람의 브라우저에만 있는 것"이었습니다. 그래서 이식 다음 날 바로 인증과 일정 저장을 서버로 옮겼습니다.
- 교체 범위를 기능 단위로 나눴습니다. 첫 커밋은 인증·일정(테이블 4개: `users`, `schedules`, `schedule_collaborators`, `schedule_edit_requests`), 두 번째는 커뮤니티·탐색(테이블 7개 + `destinations`).

### 선택 이유를 설명할 수 있는가

- 저장 창구를 하나로 둔 이유는 커밋과 팀 문서에 있습니다. 키 문자열을 화면 코드에 직접 쓰지 않게 해야 레거시 데이터와 호환되고, 나중에 서버 저장으로 바꿀 때 한 곳만 바꾸면 됩니다.
- 커뮤니티 안에 따로 있던 목업 닉네임 수정 화면은 마이페이지 것과 중복이라 지웠습니다.
- 이메일 인증번호는 Resend로 보내되, 키가 없으면 서버 로그로 대신하게 해 로컬 개발이 막히지 않게 했습니다.
- 인증을 NextAuth 대신 직접 API로 만든 이유, Neon Postgres와 Drizzle ORM을 고른 이유는 자료에 없습니다.

### 트레이드오프를 이해하는가

- 얻은 것: 화면은 그대로 두고 저장 경로만 바꿔, 이틀 안에 실제 데이터로 동작하는 서비스가 되었습니다.
- 포기한 것: 좋아요 수를 매번 집계하므로 게시글이 많아지면 조회 비용이 늘어납니다. 이 규모에서 측정한 기록은 없습니다.
- 서두른 대가도 있었습니다. 같은 9월에 받은 강사님 보안 진단에서, 유료 API 프록시 4종이 세션 확인 없이 호출되는 것과 로그인 시도 제한이 없는 것이 드러났습니다(별도 글). 4종 중 `chat`·`kakao` 프록시는 제가 `ed6c9cc`에서 옮긴 것이고, `route-generate`·`route-adjust`는 팀원 커밋(`ba10a5a`, `e9eba97`)입니다. 로그인 API는 이 글의 `33f10e5`에서 제가 만들었습니다.

### 아직 증명하지 못한 것

- 두 커밋은 Claude Code와 함께 작성했습니다(공동 작성자 표기). 어느 부분을 AI가 쓰고 어느 부분을 제가 판단했는지는 커밋에서 가를 수 없습니다.
- 출시 뒤 사용 지표(가입자 수, 저장된 일정 수, 게시글 수)는 없습니다.
- 커뮤니티·탐색은 curl로 확인했지만, 인증·일정 교체(`33f10e5`)의 확인 방법은 커밋 메시지에 없습니다.
- 자동 테스트는 추가하지 않았습니다.

## 결과

| 커밋 | 날짜 | 파일 | 줄 | 한 일 |
|---|---|---|---|---|
| `ed6c9cc` | 09-15 | 256 | +9,392 / −311 | 프로토타입 → Next.js, 공용 UI·토큰·CI, 원본은 `legacy/`로 이동 |
| `33f10e5` | 09-16 | 41 | +7,272 / −4,101 | 인증·일정 API 16개 라우트, 테이블 4개 (`package-lock.json` 변경 9,252줄 포함) |
| `8a4c671` | 09-16 | 23 | +1,062 / −452 | 커뮤니티 API 9개 라우트, 테이블 7개 + 여행지, 시딩 스크립트 |

- 검증(`8a4c671`): 테스트 계정 2개로 게시글 CRUD, 좋아요·북마크, 댓글·답글과 각각의 좋아요, 남의 글 수정 403, 인기 여행지 집계를 curl로 확인. typecheck·lint·format·build 통과.

## 출처

- p:nder 커밋 ed6c9cc, 33f10e5, 8a4c671 (커밋 메시지, `docs/TEAM.md`, `docs/MIGRATION.md`, `src/lib/storage.ts`, `src/lib/server/session.ts`, `src/db/schema.ts`)
- p:nder 화면 이식 커밋 fea069b, ce79a92, 9d2eeef, 85da581 (09-15)
- 블로그 결과물: 다 같이 가는 여행, 동선은 왜 매번 각자 짜야 할까
