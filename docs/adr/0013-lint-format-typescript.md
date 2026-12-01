# 0013. 린트·서식·타입 설정: tooling 패키지로 나누고 각 패키지가 확장한다

- 상태: 채택 (2026-11-17)
- 관련: 브리프 D9-2, D11, D11-1, D12 / [0009](0009-repository-layout.md), [0006](0006-design-tokens.md)

## 맥락

- 이전 시도에서 패키지 lint가 루트 설정(`../../eslint.config.mjs`)을 참조했고, ESLint 플러그인이 루트 의존성에 있었다.
- Next 16은 `next lint`가 없어 ESLint를 직접 실행해야 한다.
- 스타일 값이 토큰을 벗어나는 것을 리뷰만으로 막기 어렵다 ([0006](0006-design-tokens.md)).

## 결정

**ESLint (D11)**

- ESLint 9 flat config + typescript-eslint(타입 정보 기반 recommended). `tooling/eslint-config`에 `base`·`react`·`next` 설정을 두고, 플러그인은 이 패키지의 의존성으로 둔다.
- 각 앱·패키지가 자기 `eslint.config.mjs`에서 확장한다. 루트 ESLint 설정은 없다.
- import·export 자동 정렬(`simple-import-sort`), `import type` 강제. 서식 규칙은 `eslint-config-prettier`로 끈다.

**Prettier (D9-2)**

- 저장소에 설정 **하나**(루트 `prettier.config.mjs` + `.prettierignore`), devDependency도 루트. 한 줄 100자, 작은따옴표, 끝 쉼표.
- 서식은 패키지마다 다를 이유가 없어 예외로 루트에 둔다.

**Stylelint (D11-1)**

- `tooling/stylelint-config`에 `base`·`bem`(공용 UI)·`css-modules`(web) 설정.
- `stylelint-config-standard`(+ SCSS), `recess-order`(속성 순서 자동 정렬),
  `declaration-strict-value`(색·간격·글자 크기 등은 `var()`만), `value-no-unknown-custom-properties`(없는 `--sl-*` 검출).
- 클래스 이름: ui는 `sl-` BEM, web 모듈은 camelCase. Prettier와 역할이 겹치지 않아 `stylelint-config-prettier`는 쓰지 않는다.

**TypeScript (D12)**

- `strict` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`, `module: "preserve"`, `moduleResolution: "bundler"`, `verbatimModuleSyntax`.
- `tooling/typescript-config`의 `base`·`nextjs`·`vite.json`을 `extends`. web 경로 별칭은 `@/*` → `src/*` 하나.
- 각 앱·패키지에 `typecheck`(`tsc --noEmit`). web은 먼저 `next typegen`으로 Next 타입 파일을 만든다.

## 검토한 대안

| 대안                        | 고르지 않은 이유                                         |
| --------------------------- | -------------------------------------------------------- |
| 루트 ESLint·tsconfig 하나   | 패키지가 자기 폴더 밖 설정에 기댄다 (이전 시도의 문제)   |
| 패키지마다 Prettier 설정    | 서식이 패키지마다 다를 이유가 없다                       |
| `stylelint-config-prettier` | 지금 Stylelint 규칙에 Prettier와 겹치는 서식 규칙이 없다 |

## 결과

- 설정 패키지를 고치면 그 설정을 쓰는 모든 패키지가 CI에서 다시 검사된다.
- 엄격한 타입 옵션 때문에 배열 접근(`arr[0]`)은 `undefined`를 다뤄야 하고, 선택 속성에 `undefined`를 넣을 수 없다. 코드가 조금 길어지는 대신 빈 값 오류를 컴파일 때 잡는다.
- Prettier를 다시 검토하는 조건: 패키지마다 다른 서식이 필요해질 때.
- 세부 규칙은 각 tooling 패키지 README와 [conventions/](../conventions/)에 있다.
