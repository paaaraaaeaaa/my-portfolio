# CLAUDE.md — 포트폴리오 사이트

김예린의 포트폴리오 사이트 (paaaraaaeaaa.github.io/my-portfolio). 학습 블로그(`C:\my-blog`)와 디자인 토큰을 공유한다.

- 기술 글은 `/portfolio-post` 스킬로 쓴다. 형식·자료·역량 가이드는 `.claude/skills/portfolio-post/`.
- 글 분류는 `_data/competencies.yml`의 직군 4개 → 세부 역량. 이름을 바꾸면 기존 글의 `roles`도 같이 바꾼다.
- 글감 목록은 `.claude/skills/portfolio-post/topics.md`.
- 홈 순서: 첫 화면(소개 | 차곡 예약 흐름도) → 대표 프로젝트(`_data/projects.yml`, 첫 항목이 넓은 칸, `other: true`는 그 밖의 프로젝트) → 기술 스택(`_data/stack.yml` 다섯 묶음, 누르면 기술 글을 그 기술로 거름) → GitHub 활동 → 기술 글 → 장표 → 연락. 프로젝트 사실도 `sources.md` 자료에 있는 것만, 팀 몫과 내 몫을 나눠 쓴다.
- 글은 내 자료(`sources.md`)에 있는 사실만 쓴다. 참고 기술블로그 예시는 틀만 빌리고 문장·사례는 가져오지 않는다.
- 색·글꼴·간격은 `assets/css/tokens.css`(블로그에서 복사)의 변수만 쓴다. 스타일은 `assets/css/site.css`에만.
- 커밋·push는 사용자가 확인한 뒤에만. push 뒤 배포 확인은 사용자가 시킬 때만.
- 로컬 빌드: `BUNDLE_GEMFILE=C:/my-blog/Gemfile bundle exec jekyll build -s C:/my-portfolio -d <스크래치 폴더>`
