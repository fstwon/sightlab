# 0009. 저장소 최상위는 apps · packages · tooling, 루트는 FSD로 나누지 않는다

- 상태: 채택 (2026-11-17)
- 관련: 브리프 D0-1, D9, D9-1, D9-3 / [0001](0001-nextjs-and-monorepo.md), [0010](0010-dependency-checks.md), [0012](0012-web-fsd-and-css-modules.md)

## 맥락

- 이전 시도에서 패키지 lint가 `../../eslint.config.mjs`를 참조하고 ESLint 플러그인이 루트 devDependencies에 있었다. 패키지가 자기 폴더 밖 설정에 기댔다.
- 쓰이지 않는 설정 패키지(`@sightlab/vite`)와 오래된 README가 남아 있었다.
- 모노레포 전체를 FSD 계층으로 나눌지, 배포·소유 경계로 나눌지 정해야 했다.

## 결정

- 최상위는 **배포·소유 경계**로 세 개만 둔다.
  - `apps/*`: 배포 단위 (web, storybook, 이후 실험 앱)
  - `packages/design-system/*`: 공용 디자인 시스템 (tokens, ui, icons). 패키지는 각각 두고 폴더로만 묶는다
  - `tooling/*`: 공용 설정 (eslint, stylelint, typescript, vitest, lint-staged)
- **루트는 FSD로 나누지 않는다.** FSD는 앱 하나의 방법론이라 앱 안(`apps/web`)에만 적용한다.
  패키지는 FSD의 Shared 수준(tokens·ui·icons)까지만 두고, Features·Widgets·화면·도메인 UI는 앱에 둔다.
- 의존 방향: apps → packages, ui → tokens, tooling은 devDependency로만. 패키지는 앱을 참조하지 않는다.
- 루트에는 루트에 있어야 하는 파일만 둔다. ESLint·tsconfig는 루트에 두지 않고, 각 앱·패키지가 tooling 패키지를 의존성으로 받아 확장한다.
- 이름은 `@sightlab/*`.
- 콘텐츠(Notion) 패키지는 **만들지 않는다**. 데이터 접근은 web 안에 둔다 ([0011](0011-data-access-layers.md)).

## 검토한 대안

| 대안                                              | 고르지 않은 이유                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------- |
| 루트 전체를 FSD 계층으로 (shared·entities 패키지) | FSD 공식 안내도 모노레포는 패키지마다 적용한다. 배포 단위와 계층이 섞인다 |
| 루트 공용 ESLint·tsconfig 하나                    | 패키지가 자기 폴더 밖 파일에 기대게 된다 (이전 시도의 문제)               |
| `packages/content` (Notion 데이터 패키지)         | 쓰는 앱이 web 하나라 이르다. 다른 앱이 콘텐츠를 쓰게 되면 그때 추출한다   |

## 결과

- 각 패키지가 자기 설정과 의존성을 갖고 있어 따로 옮기거나 지워도 다른 곳이 깨지지 않는다.
- 의존 방향은 문서로만 두지 않고 Turborepo Boundaries로 검사한다 ([0010](0010-dependency-checks.md)).
- 설정 패키지를 고치면 그 설정을 쓰는 모든 패키지가 다시 검사된다.
