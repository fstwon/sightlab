# 결정 기록 (ADR)

구조와 도구를 **왜** 이렇게 정했는지 남기는 문서. 결정 하나에 파일 하나를 둔다.
지금 구조는 [architecture.md](../architecture.md), 코드 규칙은 [conventions/](../conventions/)에 있다.

처음 결정은 재시작 브리프(2026-11-17, 저장소 밖 기획 문서)의 D 항목에서 옮겨 왔다. 옮긴 뒤로는 이 폴더가 기준이다.

## 규칙

- 파일 이름: `<4자리 번호>-<주제 kebab-case>.md`. 번호는 만든 순서대로 붙이고 다시 쓰지 않는다.
- ADR은 지우지 않는다. 결정이 바뀌면 새 ADR을 만들고, 이전 ADR의 상태를 `대체됨 (→ 00NN)`으로 바꾼다.
  일부만 바뀌었으면 상태에 `일부 변경`과 날짜를 적고 `결과`에 바뀐 내용을 덧붙인다.
- 상태: `제안` → `채택` / `대체됨` / `폐기`.

## 형식

```markdown
# 00NN. 제목

- 상태: 채택 (YYYY-MM-DD)
- 관련: 브리프 D 번호, 다른 ADR

## 맥락

무엇이 문제였고 어떤 조건(비용, 경험, 제약)이 있었나.

## 결정

무엇을 하기로 했나.

## 검토한 대안

| 대안 | 고르지 않은 이유 |

## 결과

좋아진 점, 감수한 점, 다시 검토할 조건.
```

## 목록

| 번호                                             | 결정                                                                    | 상태             |
| ------------------------------------------------ | ----------------------------------------------------------------------- | ---------------- |
| [0001](0001-nextjs-and-monorepo.md)              | 메인 사이트는 Next.js, 저장소는 pnpm + Turborepo 모노레포               | 채택             |
| [0002](0002-vercel-hobby.md)                     | 배포는 Vercel Hobby, 앱마다 프로젝트 하나                               | 채택             |
| [0003](0003-notion-fetching-and-revalidation.md) | Notion 데이터는 빌드 때 조회(SSG)로 시작해 캐시 + 웹훅 재검증으로 전환  | 채택             |
| [0004](0004-image-storage-and-cleanup.md)        | Notion 이미지는 Vercel Blob에 복사하고 쓰지 않는 이미지는 하루 1회 정리 | 채택             |
| [0005](0005-notion-schema-and-publishing.md)     | Notion 구조 새로 만들기, 코드 필터로 공개 조건, 본문은 마크다운 API     | 채택             |
| [0006](0006-design-tokens.md)                    | 디자인 토큰은 Figma 변수 이름 그대로 CSS 변수로 배포                    | 채택 (일부 변경) |
| [0007](0007-shared-ui-css-classes.md)            | 공용 UI는 CSS 클래스 + HTML 구조 규칙(BEM)                              | 채택             |
| [0008](0008-storybook-html-vite.md)              | Storybook은 html-vite 하나, 독립 앱                                     | 채택             |
| [0009](0009-repository-layout.md)                | 최상위는 apps · packages · tooling, 루트는 FSD로 나누지 않음            | 채택             |
| [0010](0010-dependency-checks.md)                | 의존 규칙 검사: 앱 안은 Steiger, 패키지 사이는 Turborepo Boundaries     | 채택             |
| [0011](0011-data-access-layers.md)               | 콘텐츠 데이터 접근은 web 안의 세 층, 서버 컴포넌트가 직접 호출          | 채택             |
| [0012](0012-web-fsd-and-css-modules.md)          | web은 FSD 구조, 화면 스타일은 CSS Modules                               | 채택             |
| [0013](0013-lint-format-typescript.md)           | 린트·서식·타입 설정은 tooling 패키지로, 각 패키지가 확장                | 채택             |
| [0014](0014-test-strategy.md)                    | 테스트: Vitest(로직·컴포넌트), Playwright(흐름), 접근성 검사            | 채택             |
| [0015](0015-git-and-ci.md)                       | GitHub Flow, PR 검사는 워크플로 하나에서 바뀐 패키지만                  | 채택             |
| [0016](0016-partial-prefetching-off.md)          | Partial Prefetching 끄기 (404 상태 코드 유지)                           | 채택             |
