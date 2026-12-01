# 0012. web은 FSD 구조, 화면 스타일은 CSS Modules

- 상태: 채택 (2026-11-17)
- 관련: 브리프 D0-3, D10, D10-1 / [0009](0009-repository-layout.md), [0010](0010-dependency-checks.md), [0007](0007-shared-ui-css-classes.md)

## 맥락

- web은 화면 다섯 개(홈, 노트 목록·상세, 프로젝트 목록·상세)와 공통 틀, 도메인 둘(note, project)로 이루어진다.
- 폴더 구조 기준이 없으면 컴포넌트·훅·조회 함수가 섞여 어디에 둘지 매번 정해야 한다.
- 공용 UI는 `sl-*` 클래스로 배포되고 ([0007](0007-shared-ui-css-classes.md)), 앱 전용 화면 스타일을 쓸 방식을 정해야 했다.

## 결정

**구조: FSD**

- `src/` 안을 `app → pages → widgets → features → entities → shared`로 나눈다. 위 계층은 아래 계층만 가져온다.
- Next 라우팅 폴더 `app/`은 FSD 밖에 두고 얇게 유지한다. 화면은 `src/pages`에서 가져온다.
- Next.js 패턴: 서버 컴포넌트가 데이터를 조회하고 클라이언트 컴포넌트는 상호작용만. 상태 화면은 `error.tsx`·`not-found.tsx`, 검색·필터 상태는 URL 쿼리.
- 실험 앱의 FSD 적용은 앱마다 정한다.

**스타일: CSS Modules**

- 화면·도메인 컴포넌트 스타일은 컴포넌트 옆 `*.module.scss`. 값은 `var(--sl-*)` 토큰만.
- 모듈 클래스 이름은 camelCase (`.card` → `styles.card`).

세부 규칙은 [conventions/fsd.md](../conventions/fsd.md), [conventions/styles.md](../conventions/styles.md), [conventions/components.md](../conventions/components.md).

## 검토한 대안

| 대안               | 고르지 않은 이유                                                        |
| ------------------ | ----------------------------------------------------------------------- |
| Atomic Design 폴더 | FSD 계층과 겹치고, 도메인 경계가 없으며 atoms·molecules 구분이 애매하다 |

스타일 방식은 공용 UI(BEM 클래스 + 토큰)와 같은 CSS 계열로 맞추는 것을 전제로 정해, 유틸리티 클래스·CSS-in-JS는 따로 비교하지 않았다.

## 결과

- 무엇을 어디에 둘지가 계층 기준으로 정해지고, Steiger가 검사한다 ([0010](0010-dependency-checks.md)).
- `src/pages`를 Next가 Pages Router로 읽지 않도록 `apps/web/pages/README.md`(빈 폴더)를 둔다. ESLint의 Pages Router 전용 규칙도 끈다.
- 브리프에는 `*.module.css`로 적었지만, 공용 Sass mixin(breakpoint, focus 링)을 쓰기 위해 `*.module.scss`로 쓰고 있다.
