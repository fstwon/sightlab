# Sightlab

Notion에 쓴 개발 노트와 프로젝트를 보여 주는 개인 블로그, 그리고 그 화면을 이루는 디자인 시스템을 한 저장소에서 관리하는 모노레포.

- 블로그: https://sightlab-red.vercel.app
- 구조와 의존 방향: [docs/architecture.md](docs/architecture.md)
- 코드 규칙: [docs/conventions/](docs/conventions/)

## 구성

| 위치                            | 패키지                | 내용                                                           |
| ------------------------------- | --------------------- | -------------------------------------------------------------- |
| `apps/web`                      | `@sightlab/web`       | 블로그 (Next.js App Router + FSD). Notion에서 글을 가져온다    |
| `apps/storybook`                | `@sightlab/storybook` | 디자인 시스템 문서와 스토리 (Storybook html-vite)              |
| `packages/design-system/tokens` | `@sightlab/tokens`    | 디자인 토큰 CSS 변수 (`--sl-*`, Figma 변수와 같은 이름)        |
| `packages/design-system/ui`     | `@sightlab/ui`        | 공용 UI CSS 클래스 (`sl-*`, BEM). 마크업 규칙은 Storybook 문서 |
| `packages/design-system/icons`  | `@sightlab/icons`     | SVG 아이콘                                                     |
| `tooling/*`                     | `@sightlab/*-config`  | ESLint·Stylelint·TypeScript·Vitest·lint-staged 공용 설정       |

각 앱·패키지의 실행 방법과 규칙은 그 폴더의 `README.md`에 있다.

## 시작하기

필요한 것: Node.js 26 (`.nvmrc`), pnpm 12 (루트 `package.json`의 `packageManager`).

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # Notion 토큰·데이터 소스 id를 채운다
pnpm build                                     # tokens → ui → 앱 순서로 빌드
pnpm --filter @sightlab/web dev                # http://localhost:3000
pnpm --filter @sightlab/storybook dev          # http://localhost:6006
```

앱은 공용 패키지의 빌드 결과(`dist`)를 읽으므로 처음 한 번은 `pnpm build`가 필요하다.

## 자주 쓰는 명령

루트 명령은 Turborepo로 모든 앱·패키지에서 같은 이름의 작업을 실행한다.

| 명령                   | 내용                                              |
| ---------------------- | ------------------------------------------------- |
| `pnpm lint`            | ESLint                                            |
| `pnpm lint:css`        | Stylelint (토큰 변수만 쓰는지 포함)               |
| `pnpm lint:fsd`        | `apps/web` 안의 FSD 구조 검사 (Steiger)           |
| `pnpm lint:boundaries` | 패키지 사이 의존 방향 검사 (Turborepo Boundaries) |
| `pnpm typecheck`       | TypeScript 타입 검사                              |
| `pnpm test`            | 단위 테스트(Vitest), 스토리 렌더·접근성 테스트    |
| `pnpm format`          | Prettier (루트 설정 하나)                         |

E2E는 `pnpm --filter @sightlab/web test:e2e`로 실행한다 (먼저 web을 빌드한다).

## 작업 흐름

- `main`은 보호 브랜치다. `feat/`·`fix/`·`chore/`·`docs/`·`refactor/`·`test/` 브랜치에서 PR을 연다.
- 커밋은 Conventional Commits 타입 + 한국어 제목 (commitlint 검사). 커밋 전에 lint-staged가 바뀐 파일을 고친다.
- PR CI(`.github/workflows/ci.yml`): 형식 → 패키지 경계 → 바뀐 패키지의 lint·FSD·타입·테스트·빌드 → (web이 바뀌면) E2E·접근성 → 커밋 메시지.
- 배포는 Vercel. 앱마다 Vercel 프로젝트가 따로 있고, PR마다 미리보기가 생긴다.
