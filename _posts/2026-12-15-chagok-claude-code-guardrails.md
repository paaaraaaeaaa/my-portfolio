---
title: "Claude Code가 위험한 명령을 확인 없이 실행하던 틈을 settings.json 패턴 보강과 비파괴 검증으로 줄이기"
excerpt: "팀원 검토에서 git -C처럼 옵션을 앞세운 쓰기 명령이 확인 없이 실행되고 있다는 것이 드러났습니다. 승인된 안을 원본 설정에 옮겨 금지 16개 → 34개, 확인 45개 → 79개로 늘리고, 기존 규칙은 하나도 약해지지 않았음을 계산으로, 패턴은 명령 44개 시험으로 확인했습니다."
project: "차곡"
period: "2026.11.22 ~ 2026.12.10"
roles:
  - name: 프로덕트 엔지니어 역량
    main: AI 에이전트 기반 개발
    items: [AI 에이전트 기반 개발, 테스트와 품질 평가]
project_type: [개발 시스템 개선]
portfolio_items: [문제 분석, 의사 결정, 해결 방법, 검증 결과, 회고]
tags: [제약 기반 설계, 트레이드오프, 지속 가능성, 의사결정 합의, 스펙 기반 구현]
sources:
  - { label: "chagok-docs 이슈 #145 (패턴 한계 검토)", url: "https://github.com/OneMonthproJect/chagok-docs/issues/145" }
  - { label: "chagok-docs 이슈 #178 (안 A 구현)", url: "https://github.com/OneMonthproJect/chagok-docs/issues/178" }
  - { label: "chagok-docs PR #187 (settings.json 원본 보강)", url: "https://github.com/OneMonthproJect/chagok-docs/pull/187" }
  - { label: "chagok-docs PR #190 (리뷰 반영)", url: "https://github.com/OneMonthproJect/chagok-docs/pull/190" }
  - { label: "chagok-backend PR #125", url: "https://github.com/OneMonthproJect/chagok-backend/pull/125" }
  - { label: "chagok-frontend PR #96", url: "https://github.com/OneMonthproJect/chagok-frontend/pull/96" }
---

## 요약

- 팀이 함께 쓰는 Claude Code 권한 설정(`.claude/settings.json`)을 보강해, 옵션을 앞세운 `git` 쓰기와 목록 밖 `gh` 쓰기, 작업을 지우는 `git` 명령에 금지(deny)나 확인(ask)이 걸리게 했습니다.
  - 기존 금지는 확인으로 완화하지 않고, 추가하거나 확인을 금지로 올리는 방향만 허용했습니다.
  - 실제 GitHub와 `develop`·`main`에 닿지 않도록 존재하지 않는 대상으로만 금지 명령을 시험했습니다.
- 설정은 문서 저장소를 원본으로 고치고 백엔드·프론트 저장소에 같은 목록을 반영했습니다.
- 결과: 금지 16 → 34, 확인 45 → 79, 기존 항목 제거 0·중복 0. 명령 44개 패턴 시험에서 기대와 불일치 0, 존재하지 않는 대상으로 실행한 금지 명령 4건 모두 실행 전에 거부. 리뷰 반영 뒤 금지 38, 확인 94가 되었습니다.

## 역량 연결 근거

- 프로덕트 엔지니어 역량
  - 주 역량은 AI 에이전트 기반 개발입니다. 에이전트가 넘지 못하게 할 선(금지), 사람이 승인할 선(확인), 지시문에 맡길 선을 나눈 승인안을 세 저장소의 실제 설정으로 옮기고, 설정 원본을 한 저장소에 두어 팀 전체가 같은 규칙으로 AI를 쓰게 한 부분입니다. 설정이 "AI의 실수 방지"이지 보안 경계가 아니라는 한계와 패턴으로 못 막는 것(간접 실행, 옵션을 앞세운 `develop` push)을 GUIDE에 적고, 실제 동작과 다르던 스킬 설명("`git tag`·`git push`는 확인을 묻는다")을 고쳐 팀원이 설정을 과신하지 않게 했습니다.
  - 테스트와 품질 평가는 바꾼 설정을 검증한 방식과 그 검증의 한계를 함께 남긴 부분입니다. 기존 규칙이 약해지지 않았는지는 변경 전 목록이 변경 후 목록의 부분집합인지 JSON 파싱으로 계산하고 세 저장소 목록 차이를 비교했습니다. 44개 명령 시험은 하네스의 실제 매칭이 아니라 문서 규칙을 흉내 낸 시뮬레이션이고, 확인(ask)의 실제 동작과 서브에이전트 적용은 자동 모드라 확인하지 못했다고 PR에 밝혔습니다.

## 풀어야 했던 문제

- 차곡 팀 다섯 명은 Claude Code를 같은 규칙·스킬·에이전트로 썼고, 권한은 각 저장소의 `.claude/settings.json`에 금지·확인 패턴으로 걸었습니다.
- 다른 팀원이 공식 문서와 지난 세션 기록을 대조해 한계를 정리했습니다(#145).
  - 패턴은 명령 전체 글자와 맞추기 때문에 `git -C <경로> push`처럼 옵션을 앞세우면 `Bash(git push *)`에 걸리지 않습니다.
  - 지난 AI Bash 호출 6,228회 가운데 `git -C …`로 실행된 commit·push·tag 생성이 21건이었습니다. 확인 없이 실행된 쓰기였습니다.
  - 목록 밖 `gh` 쓰기(`gh repo delete`, `gh secret set` 등), 작업을 지우는 `git restore`·`git reset` 등도 패턴 밖이었습니다.
- 그 검토가 안 A(패턴 보강과 설명 정정), 안 B(PreToolUse 훅), 안 C(GitHub 서버 보호)를 제안했고, 형상관리 담당 팀원이 안 A를 먼저 적용하도록 승인했습니다. 제가 맡은 것은 안 A를 원본 설정에 옮기고 검증해 세 저장소에 반영하는 일이었습니다.
- 제약이 있었습니다. 패턴을 넓히면 읽기 명령까지 확인을 물어 확인 피로가 생기고, 금지 명령을 그냥 실행해 보면 규칙이 빠져 있을 때 실제 저장소가 바뀝니다.

## 재사용할 수 있는 문제해결 방식

- 반복되는 문제입니다
  - AI 도구 권한 설정은 고칠 때마다 "이번 변경으로 기존 금지가 약해지지 않았는가"와 "새 패턴이 의도한 명령만 잡는가"를 다시 확인해야 합니다.
- 푸는 순서
  - 원본 한 곳(문서 저장소)을 먼저 고치고 머지한 뒤, 코드 저장소에 같은 목록을 반영합니다. 머지도 원본 → 사본 순서로 했습니다.
  - 약화 여부는 계산으로 봅니다. 변경 전 금지·확인 목록이 변경 후 목록에 모두 들어 있는지, 중복은 없는지 셉니다.
  - 패턴 의미는 명령 목록으로 시험합니다. 명령마다 기대(금지 / 확인 / 통과)를 적고 결과와 맞춥니다.
  - 금지 명령의 실제 동작은 존재하지 않는 대상으로만 시험합니다.
- 고정한 것과 바꾼 것
  - 고정: 기존 금지는 확인으로 완화하지 않음, 저장소별 차이(`additionalDirectories`, 코드 저장소의 `.claude` 편집 금지)는 그대로.
  - 바꾼 것: 금지·확인 패턴 추가, 스킬 한 줄과 GUIDE 19.1의 설명.
- 남긴 것
  - 알려진 오탐과 남는 한계를 GUIDE 19.1에 적었습니다. 패턴으로 못 막는 것은 안 B(훅) 후속 이슈로 넘겼습니다.

## 포트폴리오 질문별 근거

### 문제를 정의하고 구체화했는가

- 처음 질문은 "패턴을 더 넣을까"였지만, 검토와 승인을 거쳐 "어떤 명령을 금지 / 확인 / 지시문 / 받아들임 중 어디에 둘까"로 바뀌었습니다. 제가 구현한 추가 목록은 다음과 같습니다.

| 묶음 | 판정 | 예 |
|------|------|-----|
| 목록 밖 `gh` 쓰기 | 금지 | `gh repo delete·archive`, `gh release delete`, `gh secret·variable set·delete` |
| 목록 밖 `gh` 쓰기 | 확인 | `gh repo rename·edit`, `gh workflow run·disable·enable`, `gh run cancel·delete` |
| 작업을 지우는 `git` | 확인 | `git restore`, `git checkout -- `, `git switch -f·-C`, `git reset *`, `git reflog expire`, `git gc --prune` |
| 옵션을 앞세운 `git` | 확인 | `git * push *`, `git * commit *`, `git * tag *`, `git * reset *`, `git * rebase *` |
| push 대상과 force | 금지 | `git push *:main*`, `*:develop*`, `git push * --force*`, `* -f`, `* +*` |
| 비밀 파일 | 금지 | `Read(./**/.env.development)`, `Read(./**/.env.test)` |

```jsonc
// .claude/settings.json 추가분 일부 (chagok-docs PR #187)
"deny": [
  "Bash(gh repo delete *)",
  "Bash(gh secret set *)",
  "Bash(git push *:develop*)",
  "Bash(git push * --force*)",
  "Read(./**/.env.test)"
  // ...
],
"ask": [
  "Bash(git restore *)",
  "Bash(git reset *)",
  "Bash(git * push *)",
  "Bash(git * commit *)",
  "Bash(git * tag *)"
  // ...
]
```

### 선택 이유를 설명할 수 있는가

- 옵션을 앞세운 형태는 금지가 아니라 확인으로 걸었습니다. `git -C <경로> push origin develop`을 패턴으로 금지하면 오탐이 커서, 검토안대로 금지 쪽은 안 B(훅)로 넘겼습니다.
- 알려진 오탐은 제 판단으로 좁히지 않았습니다. `git -C <경로> branch --show-current`처럼 스킬이 쓰는 읽기 명령이 `git * branch -*`에 걸려 확인을 묻지만, 패턴을 좁히면 승인된 이슈 표와 달라지므로 형상관리 담당 팀원의 판단을 요청하고 표대로 두었습니다.
- `.env.*`처럼 한 번에 넓히지 않고 파일을 하나씩 더했습니다. 넓히면 `.env.example`까지 막힙니다.

### 트레이드오프를 이해하는가

- 얻은 것: 지난 기록에서 확인 없이 실행되던 형태(`git -C` 쓰기)에 확인이 걸리고, 되돌리기 어려운 `gh` 쓰기와 `develop`·`main` 대상 push, force push가 실행 전에 거부됩니다.
- 포기한 것: 읽기 명령 일부(`git -C … branch -vv`, `git stash push`, 인자에 `push`가 들어간 `git log --grep`)가 확인을 묻습니다.
- 남는 위험: `bash -c`·별칭·절대 경로 같은 간접 실행, `git -C … push origin develop`(확인만 받음), `-X` 없이 쓰기가 되는 `gh api`는 이 설정으로 막지 못합니다. 확인은 사람이 누르는 장치라 확인 피로로 무심코 승인하면 막지 못합니다.

### 아직 증명하지 못한 것

- 확인(ask)의 실제 동작과 서브에이전트에 대한 적용은 확인하지 못했습니다. 검증한 세션이 자동 모드라 확인창이 드러나지 않았습니다.
- 44개 명령 시험은 문서의 매칭 규칙을 흉내 낸 시뮬레이션입니다. 하네스 자체의 매칭으로 본 결과가 아닙니다.
- PowerShell 도구를 쓰는 팀원 환경에서는 `Bash(…)` 규칙이 적용되지 않을 수 있는데, 팀원별 환경 확인(A-0)은 이 PR 범위 밖이었습니다.
- 운영 실수가 실제로 줄었는지(보강 뒤 확인 없이 실행된 쓰기 건수)는 다시 세지 않았습니다.
- 첫 보강에도 빈틈이 있었습니다. 옵션을 서브명령 앞에 둔 `gh pr -R <저장소> merge` 같은 형태가 여전히 확인을 피한다는 리뷰 지적을 받아 후속 PR #190에 반영했습니다.

## 결과

- PR #187 (문서 저장소 원본, 2026-11-27 머지)
  - 금지 16 → 34, 확인 45 → 79. 변경 전 목록 ⊂ 변경 후 목록, 제거 0, 중복 0 (JSON 파싱으로 계산)
  - 세 저장소 비교: 확인 차이 0, 금지 차이는 코드 저장소의 `.claude` 편집 금지 3개뿐
  - 명령 44개 패턴 시험: 기대와 불일치 0
  - 존재하지 않는 대상으로 실행: `gh secret delete`, `git push … HEAD:develop`, `git push … --force`, `gh repo delete` 4건 모두 실행 전 거부
  - 정상 명령 통과: `git -C . log·status`, `gh api` GET, `git switch -c`
  - 백엔드 PR #125, 프론트 PR #96에 같은 목록 반영
- PR #190 (리뷰 반영, 2026-11-30 머지)
  - 금지 34 → 38, 확인 79 → 94, 제거·약화 0. 옵션을 앞세운 `gh pr·issue·release` 쓰기에 확인, `.env.staging·prod·dev` 금지, `gh api -X=DELETE` 금지
  - 명령 11개 시뮬레이션 불일치 0. 백엔드 PR #131, 프론트 PR #102에 같은 목록 반영

## 포트폴리오 이미지

### 문제 분석

```mermaid
flowchart LR
    A["git push 명령"] --> P{"명령 전체 글자를<br/>Bash(git push *)와 비교"}
    B["git -C 경로 push 명령"] --> P
    P -->|"맞음"| C["권한 규칙에 걸림"]
    P -->|"맞지 않음"| D["확인 없이 실행<br/>지난 기록에서 21건"]
```

- 같은 쓰기 명령이라도 옵션을 앞세우면 패턴에 걸리지 않고 실행되던 틈을 보여 줍니다. 21건은 `git -C`로 실행된 commit·push·tag 생성을 합친 수입니다.

### 의사 결정

```mermaid
flowchart TB
    Q{"어떤 명령인가"}
    Q -->|"저장소 삭제, 비밀값 변경,<br/>develop·main push, force push"| D["금지: 실행 전에 거부"]
    Q -->|"작업을 지우는 git,<br/>옵션을 앞세운 git 쓰기"| A["확인: 사람이 승인"]
    Q -->|"bash -c, 별칭 같은<br/>간접 실행"| L["패턴으로 못 막음:<br/>GUIDE에 한계로 기록"]
```

- 명령의 종류에 따라 금지, 확인, 남는 한계로 나눈 기준을 보여 줍니다.

### 해결 방법

```mermaid
sequenceDiagram
    participant D as 문서 저장소 (원본)
    participant B as 백엔드 저장소
    participant F as 프론트 저장소
    Note over D: PR 187, 금지 34개·확인 79개
    D->>B: 같은 목록 반영 (PR 125)
    D->>F: 같은 목록 반영 (PR 96)
    Note over D: 리뷰 반영 PR 190, 금지 38개·확인 94개
    D->>B: 같은 목록 반영 (PR 131)
    D->>F: 같은 목록 반영 (PR 102)
```

- 원본 한 곳을 먼저 고치고 두 코드 저장소에 같은 목록을 옮긴 순서를 보여 줍니다.

## 출처

- chagok-docs 이슈 #145 (settings.json 패턴 한계 검토, 팀원 검토 댓글과 형상관리 승인)
- chagok-docs 이슈 #178 (안 A 구현 범위와 비파괴 검증 기준, 팀원 작성)
- chagok-docs PR #187 (원본 보강, 검증 표), PR #187 리뷰 댓글
- chagok-docs PR #190 (리뷰 반영)
- chagok-backend PR #125·#131, chagok-frontend PR #96·#102 (같은 목록 반영)
