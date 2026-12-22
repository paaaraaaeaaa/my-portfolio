---
title: "도메인 없이 실사용자에게 인증 메일을 보내려고 Resend에서 Gmail SMTP로 바꾸기"
excerpt: "Resend는 도메인 인증 전에는 계정 소유 이메일로만 보낼 수 있어, 팀원이 아닌 사람은 인증번호를 받지 못했습니다. 먼저 가입이 막히지 않게 로그 대체 경로를 열고, 같은 날 Gmail SMTP로 발송 수단을 바꿔 학교 이메일 수신까지 확인했습니다."
project: "p:nder"
period: "2026.09"
roles:
  - name: 백엔드 역량
    main: 트레이드오프와 기술 선택
    items: [트레이드오프와 기술 선택, API와 서버 기능 개발]
  - name: 프로덕트 엔지니어 역량
    main: 기술 판단
    items: [기술 판단]
project_type: [기술 전환, 장애 대응]
portfolio_items: [문제 분석, 의사 결정, 해결 과정, 해결 방법, 검증 결과]
tags: [문제 정의, 제약 기반 설계, 트레이드오프, 적정 설계]
sources:
  - { label: "블로그 연동기: Resend로는 학교 이메일에 인증번호를 못 보냈다", url: "https://paaaraaaeaaa.github.io/my-blog/projects/pinder-gmail-smtp/" }
  - { label: "커밋 59031dc (Resend 실패 시 로그 대체, chat 라우트 문법 수정)", url: "https://github.com/team-hello-pj/pinder/commit/59031dc" }
  - { label: "커밋 f60e6c8 (Gmail SMTP 실발송)", url: "https://github.com/team-hello-pj/pinder/commit/f60e6c8" }
---

## 요약

- 실사용자가 인증 메일을 받지 못하던 문제를, 발송 실패가 가입을 막지 않게 한 뒤 발송 수단을 Resend에서 Gmail SMTP(nodemailer + 앱 비밀번호)로 바꿔 풀었습니다.
  - 1차(09-16 11:03): Resend가 거부해도 에러를 던지지 않고 인증번호를 서버 로그로 남겨 가입은 계속되게 했습니다.
  - 2차(같은 날 11:17): 도메인을 살 계획이 없다는 제약에서, 발신 계정만 Gmail이면 수신자 제한이 없는 Gmail SMTP를 골랐습니다.
- 같은 작업 중 `/api/chat`이 문법 오류로 통째로 깨져 있는 것을 실제 호출로 재현하고 함께 고쳤습니다.
- 수치는 없습니다. 제 학교 이메일로 실제 수신을 확인한 것이 검증 결과입니다.

## 역량 연결 근거

- 백엔드 역량
  - 주 역량은 트레이드오프와 기술 선택입니다. "도메인 인증 없이 임의의 수신자에게 보낼 수 있는가"라는 기준 하나로 Resend와 Gmail SMTP를 비교하고, 발신 주소가 개인 Gmail이 되는 대가를 받아들인 부분입니다.
  - API와 서버 기능 개발은 `sendVerificationEmail`의 실패 처리를 "에러로 가입 중단"에서 "로그로 대체하고 진행"으로 바꾸고, 키가 없을 때와 같은 대체 경로를 다시 쓴 부분입니다. 깨진 `/api/chat` 라우트를 재현해 고친 것도 여기에 듭니다.
- 프로덕트 엔지니어 역량
  - 주 역량은 기술 판단입니다. 도메인을 사서 Resend를 계속 쓰는 길 대신 Resend 의존성을 지우고 nodemailer로 옮겨, 같은 날 안에 실사용자가 인증번호를 받고 가입할 수 있게 만든 부분입니다.

## 풀어야 했던 문제

- 맥락
  - 회원가입과 비밀번호 재설정에는 이메일 인증번호가 꼭 필요했습니다. 실제 백엔드로 옮길 때 인증번호 발송을 Resend로 붙였습니다.
- 현상
  - 팀원이 아닌 주소(학교 이메일 등)로 가입하면 인증 메일이 오지 않았습니다. 당시 코드는 발송 실패 시 에러를 던져, 가입 시도 자체가 막혔습니다.
- 원인
  - Resend는 도메인 인증 전까지 계정 소유 이메일로만 발송을 허용합니다. 내 계정으로 보내는 시험은 늘 성공해서 늦게 발견했습니다.
- 제약
  - 커스텀 도메인을 사서 인증할 계획이 없었습니다. 그래서 이 제약은 우회할 문제가 아니라 Resend를 쓸 수 없게 만드는 벽이었습니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - 외부 발송 서비스는 "내 계정으로 보내기"로 시험하면 제약이 드러나지 않습니다.
- 푸는 순서
  - 먼저 외부 서비스 실패가 핵심 흐름(가입)을 막지 않게 끊습니다.
  - 그다음 제약을 기준으로 대체 수단을 고르고, 같은 대체 경로(설정 값이 없으면 로그)를 유지합니다.
  - 마지막으로 로그의 "발송됨"이 아니라 실제 받은 편지함으로 확인합니다.
- 고정한 것과 바꾼 것
  - 함수 이름과 호출부(`sendVerificationEmail(email, code)`)는 그대로 두고 안쪽 발송 수단만 바꿨습니다. 바뀐 파일은 `email.ts`와 의존성, `.env.example`뿐이었습니다.
- 실패를 다루는 기준
  - 환경변수 `GMAIL_USER`/`GMAIL_APP_PASSWORD`가 없으면 로그로 대체하고, 발송 중 예외도 로그로 남깁니다. 로컬 개발은 메일 설정 없이 돌아갑니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 본 문제는 "메일이 안 온다"였습니다. 실제 문제는 두 겹이었습니다. 발송 서비스의 수신자 제약, 그리고 발송 실패가 가입까지 막는 에러 처리입니다.
- 두 문제를 나눠 풀었습니다. 에러 처리를 먼저 고쳐 가입이 막히지 않게 했고, 14분 뒤 발송 수단을 바꿨습니다.

### 선택 이유를 설명할 수 있는가

| 발송 방식 | 제약 | 우리 경우 |
|-----------|------|-----------|
| Resend (도메인 미인증) | 계정 소유 이메일로만 발송 | 실사용자에게 발송 불가 |
| Gmail SMTP (nodemailer + 앱 비밀번호) | 발신 계정만 Gmail이면 수신자 제한 없음 | 실사용자에게 발송 성공 |

- 기준은 "도메인 구매·인증 없이 임의의 주소로 보낼 수 있는가"였습니다. 이 기준을 통과한 것이 Gmail SMTP였습니다.
- 1차 수정 때 "도메인을 인증하면 코드 변경 없이 실발송으로 바뀐다"는 길을 남겨 두었지만, 도메인 계획이 없어 그 길을 기다리지 않았습니다.

```ts
// src/lib/server/email.ts (커밋 f60e6c8)
export async function sendVerificationEmail(email: string, code: string): Promise<void> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    console.log(`[email-verification] GMAIL_USER/GMAIL_APP_PASSWORD 없음 — ${email} 인증번호: ${code}`);
    return;
  }
  try {
    await getTransporter().sendMail({
      from: `p:nder <${user}>`,
      to: email,
      subject: '[p:nder] 이메일 인증번호',
      // ...
    });
  } catch (err) {
    console.error(`[email-verification] Gmail 발송 실패 — ${email} 인증번호: ${code}`, err);
  }
}
```

### 트레이드오프를 이해하는가

- 얻은 것: 도메인 없이 바로 실사용자에게 인증번호를 보낼 수 있게 됐습니다.
- 포기한 것: 발신자가 서비스 도메인이 아니라 Gmail 계정이 됐습니다. 블로그 회고에서 다음에 배울 것으로 SPF·DKIM·DMARC 같은 발신 신뢰도를 적어 두었습니다.
- 발송 실패를 에러 대신 로그로 넘긴 대가로, 실패하면 인증번호와 이메일이 서버 로그에 남고 사용자는 메일을 받지 못한 채 진행합니다. 가입이 막히지 않는 쪽을 골랐습니다.

### 아직 증명하지 못한 것

- Gmail 발송 한도나 스팸함 분류 여부를 확인한 기록이 없습니다.
- 운영에서 발송 실패가 몇 번 있었는지 센 기록이 없습니다. 실패가 로그에만 남아 사용자는 알 수 없습니다.
- 인증번호를 로그에 남기는 대체 경로를 운영 환경에서도 그대로 둘지 따로 판단한 기록이 없습니다.

## 결과

- 실사용자 주소로 인증 메일이 실제로 도착했습니다. 제 학교 이메일로 보내 받은 편지함에서 확인했습니다.
- Resend 의존성을 지우고 nodemailer를 넣었습니다 (`f60e6c8`, 4개 파일).
- 깨진 `/api/chat`(팀원 커밋의 `JSON.stringify` 괄호 불일치)을 실제 호출로 재현한 뒤 같은 커밋에서 고쳤습니다 (`59031dc`, 2개 파일).
- 수치 지표는 없습니다.

## 포트폴리오 이미지

### 해결 과정

```mermaid
flowchart LR
    A["처음<br/>Resend 거부 시 에러<br/>가입이 막힘"] -->|"11:03 커밋 59031dc"| B["1차 수정<br/>실패를 서버 로그로 대체<br/>가입은 계속, 메일은 안 감"]
    B -->|"11:17 커밋 f60e6c8"| C["2차 수정<br/>Gmail SMTP로 발송<br/>수신자 제한 없음"]
    C --> D["학교 이메일의<br/>받은 편지함에서 확인"]
```

- 가입이 막히지 않게 하는 수정과 발송 수단을 바꾸는 수정을 나눠 진행한 순서를 보여 줍니다.

### 해결 방법

```mermaid
sequenceDiagram
    participant A as 인증번호를 보내는 API
    participant E as sendVerificationEmail
    participant G as Gmail SMTP
    participant L as 서버 로그
    A->>E: 이메일과 인증번호
    alt Gmail 환경변수가 없음
        E->>L: 인증번호를 로그로 대체
    else 환경변수가 있음
        E->>G: nodemailer로 발송
        opt 발송 중 예외
            E->>L: 실패와 인증번호 기록
        end
    end
    E-->>A: 어느 경우에도 에러를 던지지 않음
```

- 설정이 없거나 발송이 실패해도 가입 흐름이 멈추지 않는 현재 발송 함수의 동작을 보여 줍니다.

## 출처

- 블로그 연동기: Resend로는 학교 이메일에 인증번호를 못 보냈다
- p:nder 커밋 59031dc (Resend 실패는 로그로 대체, 깨진 chat 라우트 문법 수정)
- p:nder 커밋 f60e6c8 (Resend 대신 Gmail SMTP로 인증번호 실발송)
