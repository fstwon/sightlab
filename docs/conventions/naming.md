# 이름 규칙

저장소 전체에서 파일·코드·스타일·패키지 이름을 짓는 규칙. 구조 규칙은 [fsd.md](fsd.md), 스타일 규칙은 [styles.md](styles.md),
브랜치·커밋 이름은 [git.md](git.md)에 있다.

## 파일·폴더

| 대상             | 규칙                                                                     | 예                                                        |
| ---------------- | ------------------------------------------------------------------------ | --------------------------------------------------------- |
| 파일·폴더        | kebab-case                                                               | `note-card.tsx`, `site-header/`, `get-reading-time.ts`    |
| 파일 하나의 내용 | 컴포넌트·hook·함수 하나 (전용 보조 함수는 같이 둠)                       | `get-toc.ts` → `getToc`                                   |
| 파일 이름        | 안의 대표 이름을 kebab-case로 옮긴다                                     | `useMobileMenu` → `use-mobile-menu.ts`                    |
| 화면 스타일      | 컴포넌트와 같은 이름 + `.module.scss`                                    | `note-card.tsx` 옆 `note-card.module.scss`                |
| 공용 UI 스타일   | 컴포넌트 이름 `.scss` (루트 클래스와 같음)                               | `filter-chip.scss` → `.sl-filter-chip`                    |
| 단위 테스트      | 대상 옆 `<대상>.test.ts(x)`                                              | `paginate.ts` 옆 `paginate.test.ts`                       |
| 테스트 입력 자료 | 대상 폴더 안 `__fixtures__/`                                             | `shared/api/notion/__fixtures__/note-page-published.json` |
| E2E 테스트       | `apps/web/e2e/<흐름>.spec.ts`                                            |                                                           |
| Storybook        | 컴포넌트 폴더에 `<이름>.stories.ts` + `<이름>.mdx`                       | `apps/storybook/src/button/button.stories.ts`             |
| 공개 입구        | `index.ts`, 서버 전용 `index.server.ts`, 브라우저 전용 `index.client.ts` | [fsd.md](fsd.md#공개-입구)                                |

Next 라우팅 폴더(`apps/web/app/`)의 파일 이름은 Next 규칙(`page.tsx`, `layout.tsx`, `route.ts`, `opengraph-image.tsx` …)을 따른다.

## 코드

| 대상               | 규칙                                                                 | 예                                             |
| ------------------ | -------------------------------------------------------------------- | ---------------------------------------------- |
| 컴포넌트           | PascalCase, 명사                                                     | `NoteCard`, `MobileMenuPanel`                  |
| hook               | `use` + 하는 일                                                      | `useMobileMenu`, `useBodyScrollLock`           |
| 함수               | camelCase, 동사로 시작                                               | `getNotes`, `selectRelatedNotes`, `formatDate` |
| 변수               | camelCase                                                            | `publishedAt`, `noteSlugs`                     |
| 불리언             | `is`·`has`·`should` 등으로 시작                                      | `isActive`, `hasToc`                           |
| 상수 (모듈 고정값) | UPPER_SNAKE_CASE                                                     | `NAV_ITEMS`, `GRACE_DAYS`, `BREAKPOINT_MD`     |
| 타입               | PascalCase. 기본은 `type`, 구현 약속만 `interface` (`I` 접두사 없음) | `NoteSummary`, `ServerEnv`                     |
| 이벤트 props       | 받는 쪽 `onX`, 넘기는 함수 `handleX`                                 | `onClose`, `handleToggle`                      |
| 안 쓰는 인자·변수  | `_`로 시작 (ESLint가 허용)                                           | `_event`                                       |

- export는 **named export만** 쓴다. default export는 Next·설정 도구가 요구하는 파일(`page.tsx`, `layout.tsx`, `*.config.*` 등)에만 쓴다.
- import·export 순서는 ESLint(`simple-import-sort`)가 자동 정렬한다. 타입만 가져올 때는 `import type`을 쓴다.
- 경로 별칭은 `apps/web`의 `@/*` → `src/*` 하나다.

## 스타일

| 대상               | 규칙                                         | 예                                           |
| ------------------ | -------------------------------------------- | -------------------------------------------- |
| 토큰(CSS 변수)     | `--sl-<종류>-<이름>`, Figma 변수와 같은 이름 | `--sl-color-text-primary`, `--sl-spacing-md` |
| 공용 UI 클래스     | `sl-` + BEM (각 부분 kebab-case)             | `sl-pagination__item--current`               |
| CSS Modules 클래스 | camelCase (JS에서 `styles.card`)             | `.card`, `.summary`                          |
| Sass mixin·변수    | kebab-case                                   | `media-up(md)`, `focus-ring`, `$breakpoints` |

클래스 이름 형식은 Stylelint `selector-class-pattern`이 검사한다 (ui는 BEM, web 모듈은 camelCase).

## 패키지·환경 변수

- 패키지 이름은 `@sightlab/<이름>`. 설정 패키지는 `@sightlab/<도구>-config` (`@sightlab/eslint-config`).
- 환경 변수는 UPPER_SNAKE_CASE에 서비스 이름을 앞에 둔다 (`NOTION_TOKEN`, `NOTION_WEBHOOK_SECRET`).
  브라우저에 보낼 값이 아니면 `NEXT_PUBLIC_`을 붙이지 않는다. 읽는 곳은 [fsd.md](fsd.md#환경-변수)를 따른다.

## 주석

- 코드가 "무엇"을 하는지보다 **왜** 그렇게 했는지 적는다 (도구 제약, 버린 대안, 브리프 결정 번호).
- 한국어로 쓴다. 다른 문서·결정을 가리킬 때는 결정 번호(`D10`)나 파일 경로를 적는다.
