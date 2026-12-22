# CLAUDE.md — 포트폴리오 사이트

김예린의 포트폴리오 사이트 (paaaraaaeaaa.github.io/my-portfolio). 디자인 토큰 이름은 학습 블로그(`C:\my-blog`)와 같고 값은 따로 간다.

- 기술 글은 `/portfolio-post` 스킬로 쓴다. 형식·자료·역량 가이드는 `.claude/skills/portfolio-post/`.
- `/posts/`의 큰 분류는 푼 문제다: 글의 `project_type`을 `_data/problem_types.yml`이 5개로 묶는다. 새 `project_type` 값을 쓰면 이 파일에도 넣는다. 직군은 `roles`에 있는 것을 모두 같은 크기로 보여 주고, 여러 개를 함께 골라 거른다.
- 직군·세부 역량 이름은 `_data/competencies.yml`이 기준이다. 이름을 바꾸면 기존 글의 `roles`도 같이 바꾼다. 세부 역량은 목록에 안 나오고 글 안에만 나온다.
- 글감 목록은 `.claude/skills/portfolio-post/topics.md`.
- 홈 컨셉은 **노트북**. 순서: 노트북(아래 도크 아이콘을 누르면 창이 뜬다. 처음에는 차곡 화면과 소개 창이 겹쳐 떠 있다. 포트폴리오 PDF는 도크에 넣지 않고 바로 아래 구역에서만 보여 준다. 끌기·닫기, 숫자 키 1~6) → **포트폴리오**(가장 중요. PDF 창 하나를 크게, 왼쪽 목차는 `_data/deck.yml`이라 PDF를 바꾸면 `python scripts/render_deck.py <PDF 경로>`로 쪽 그림을 다시 만들고 쪽 번호·수치도 맞춘다) → 프로젝트(`_data/projects.yml`의 작은 썸네일 `shot` 목록, 누르면 상세 창. 상세 창에는 프로젝트 색 `--p-*`과 구분선을 쓰고, 맨 아래에 개인·팀 발표 자료 `talks`를 넣는다. 발표 그림에는 팀원 이름·계정을 남기지 않는다. 큰 사진을 깔지 않는다) → 기술 글(프로젝트마다 최신 1편) → 연락. **색은 프로젝트 캡처에서만 나온다**: 원색 면, 그라데이션, 큰 숫자 타일, 광고 문구를 넣지 않는다. 제목은 작게, 글은 이름과 한 줄 설명만. 프로젝트 사실은 `sources.md` 자료에 있는 것만, 팀 몫과 내 몫을 나눠 쓴다.
- **PDF 원본은 저장소·사이트에 올리지 않는다**(내려받기 금지). 그림은 끌기·오른쪽 클릭·길게 누르기를 막아 둔다(`site.js`, `site.css`).
- 글 본문 모양은 `site.css`의 "글" 구역이 48편 공통으로 맡는다: `## 요약`은 옅은 면, 짧은 항목 + 하위 목록은 소제목(`li.label`), 오른쪽 목차와 mermaid는 `site.js`. 글 파일에는 스타일을 넣지 않는다.
- 노트북의 기술 글 창은 `/posts/` 페이지를 iframe으로 그대로 띄운다. 창 안에서는 `html.framed`가 붙어 상단바·푸터가 빠진다.
- 글은 내 자료(`sources.md`)에 있는 사실만 쓴다. 참고 기술블로그 예시는 틀만 빌리고 문장·사례는 가져오지 않는다.
- 색·글꼴·간격은 `assets/css/tokens.css`의 변수만 쓴다. 이름은 블로그와 같지만 색·모서리·UI 글꼴 값은 다르다(블로그 = 터미널, 포트폴리오 = 노트북). 공통 스타일은 `site.css`, 홈 전용은 `home.css`·`home.js`. 터미널 문구(`$`, `##`)는 쓰지 않는다.
- 커밋·push는 사용자가 확인한 뒤에만. push 뒤 배포 확인은 사용자가 시킬 때만.
- 로컬 빌드: `BUNDLE_GEMFILE=C:/my-blog/Gemfile bundle exec jekyll build -s C:/my-portfolio -d <스크래치 폴더>`
