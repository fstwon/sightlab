# 스타일 규칙

디자인 토큰·공용 UI·앱 화면 스타일을 쓰는 규칙. 흐름 도식은 [architecture.md](../architecture.md#2-스타일-토큰--공용-ui--앱),
패키지별 사용법은 [tokens README](../../packages/design-system/tokens/README.md)·[ui README](../../packages/design-system/ui/README.md)에 있다.

검사: `pnpm lint:css` (Stylelint). 커밋 전에 lint-staged가 바뀐 파일을 고친다.

## 순서: Figma 먼저

- 화면·컴포넌트 디자인은 디자인 시스템 Figma 파일에 먼저 그리고, 코드는 시안을 따른다. Figma에 없는 디자인은 코드보다 시안을 먼저 만든다.
- 파일 맨 위 주석에 Figma 위치(페이지·node)를 적는다 (`// Prose (Figma 02 Components / Markdown Content, node 77:37)`).

## 어디에 쓰나

| 스타일                              | 위치                                 | 형식                              |
| ----------------------------------- | ------------------------------------ | --------------------------------- |
| 토큰 (색·글자·간격·모서리·그림자 …) | `packages/design-system/tokens`      | CSS 변수 `--sl-*`                 |
| 도메인과 무관한 공용 컴포넌트       | `packages/design-system/ui`          | `sl-` BEM 클래스 + HTML 구조 규칙 |
| 앱 전역 (reset, body 등)            | `apps/web/src/app/styles/global.css` | 일반 CSS                          |
| 앱 화면·도메인 컴포넌트             | 컴포넌트 옆 `*.module.scss`          | CSS Modules, camelCase 클래스     |

- 공용 UI에 두는 기준: 어떤 앱에서도 같은 모양으로 쓰고 도메인(노트·프로젝트)을 모른다. NoteCard·ProjectCard 같은 도메인 UI는 `apps/web`에 둔다.
- 전역 스타일은 `src/app/styles/index.ts`에서 tokens → ui → `global.css` 순서로 **한 번만** 불러온다.

## 토큰

- 색·간격·글자 크기·글꼴·모서리·그림자 값은 **토큰만** 쓴다. Stylelint(`declaration-strict-value`)가 다음 속성의 직접 값을 막는다:
  `color`·`background-color` 등 `*color`, `fill`, `stroke`, `box-shadow`, `border-radius`, `margin*`, `padding*`, `gap`, `font-size`, `font-family`.
  `0`·`auto`·`none`·`inherit`·`transparent`·`currentColor` 등 키워드는 허용한다.
- 컴포넌트·화면은 **역할 토큰**(`--sl-color-text-primary`, `--sl-color-bg-surface`)을 쓰고 원색 토큰(`--sl-color-purple-600`)은 쓰지 않는다.
- 정의되지 않은 `--sl-*` 변수는 Stylelint가 찾아낸다 (오타 방지).
- 맞는 토큰이 없을 때는 가까운 토큰에서 `calc()`로 만들고 이유를 주석으로 남긴다. 같은 값이 여러 곳에 필요해지면 Figma 변수와 토큰을 추가한다.

  ```scss
  // Figma 모바일 15px: 맞는 토큰이 없어 body(16px)에서 1px를 뺀다
  font-size: calc(var(--sl-text-body-size) - 1px);
  ```

- 토큰 이름은 Figma 변수 이름과 같게 둔다 (`color/text/primary` → `--sl-color-text-primary`).

## 공용 UI (`@sightlab/ui`)

- 컴포넌트마다 SCSS 파일 하나, 루트 클래스 하나 (`button.scss` → `.sl-button`). 패키지 빌드가 CSS로 바꿔 배포하므로 쓰는 앱에 Sass가 없어도 된다.
- 클래스는 `sl-block`, `sl-block__element`, `sl-block--modifier`, `sl-block__element--modifier`.
- 변형과 상태는 모두 **BEM 수정자**로 표현한다 (`.sl-pagination__item--current`, `.sl-callout--warning`).
  `aria-*` 속성은 접근성을 위해 마크업 규칙에 적지만 스타일 선택자로 쓰지 않는다 (D7-1).
- 요소 선택자는 BEM 요소 안의 아이콘(`.sl-callout__icon svg`)처럼 좁게만 쓴다.
  본문 HTML 요소(`h2`, `p`, `table` …) 전체에 스타일을 주는 것은 변환기가 만든 HTML을 받는 `sl-prose` 하나다.
- 마크업 규칙(루트 태그, 필수·선택 하위 요소, 수정자, 상태, 접근성)은 Storybook 문서(`apps/storybook/src/<컴포넌트>/<컴포넌트>.mdx`)가 정식 문서다.
  수정자마다 스토리를 하나씩 둔다.
- JS 동작(목차, 모바일 메뉴, 복사 버튼)은 공용 UI에 넣지 않고 각 앱이 구현한다.

## 앱 화면 (CSS Modules)

- 컴포넌트마다 스타일 모듈 하나: `note-card.tsx` 옆 `note-card.module.scss`, 코드에서는 `styles.card`.
- 모듈 클래스는 camelCase. 공용 UI 클래스를 감쌀 때는 `:global(.sl-tag)`로 참조할 수 있다.
- 공용 UI로 해결되는 모양은 모듈에서 다시 만들지 않고 `sl-*` 클래스를 붙인다.
- Sass 공용 기능은 **단일 파일 진입점**으로 불러온다. Turbopack은 여러 파일을 모으는 `./sass` 진입점을 해석하지 못한다.

  ```scss
  @use '@sightlab/tokens/sass/breakpoints' as *;
  @use '@sightlab/ui/sass/focus-ring' as *;

  .link:focus-visible {
    @include focus-ring;
  }
  ```

## 반응형

- 모바일 먼저 쓰고 넓은 화면을 덧붙인다: `@include media-up(md) { … }` (`md` 768px, `lg` 1280px).
- CSS 변수는 미디어 쿼리 안에서 쓸 수 없어서 breakpoint는 토큰이 아닌 Sass 값(`$breakpoints`)으로 둔다.
  JS에서 같은 값이 필요하면 `shared/config/breakpoints.ts`를 쓴다.
- 공용 UI 패키지 안에서는 media-up 없이 `@media (width >= 768px)`를 직접 쓴 곳이 있다 (Sass 의존을 늘리지 않기 위해).

## 속성 순서·서식

- 속성 순서는 `stylelint-config-recess-order`가 정렬한다 (위치 → 상자 → 글자 → 꾸밈 순). 손으로 맞추지 않고 `stylelint --fix`에 맡긴다.
- 들여쓰기·따옴표 등 서식은 Prettier가 맡는다.

## 접근성

- 글자와 배경의 대비는 WCAG AA(본문 4.5:1)를 지킨다. Storybook a11y 테스트와 web E2E(axe)가 검사한다.
- 넓은 선택자(`figcaption`, `span`)는 다른 컴포넌트를 덮어쓰기 쉽다. 대상 구조를 좁혀 쓴다 (`img + figcaption`).
- focus 표시는 `focus-ring` mixin으로 통일한다. `outline: none`을 쓰면 그 대신 다른 요소(카드 전체 등)에 `focus-ring`을 그린다.
