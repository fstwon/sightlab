# 0010. 의존 규칙은 도구로 검사한다: 앱 안은 Steiger, 패키지 사이는 Turborepo Boundaries

- 상태: 채택 (2026-11-17), 도구 도입 (2026-11-30)
- 관련: 브리프 D0-1a / [0009](0009-repository-layout.md), [0012](0012-web-fsd-and-css-modules.md)

## 맥락

- 계층·의존 방향 규칙은 문서만으로는 지켜지지 않는다. 리뷰에서 놓치기 쉽다.
- 처음부터 도구를 붙이면 구조가 자리 잡기 전에 예외 설정만 늘어난다.
- 검사할 경계가 두 종류다: 앱 안의 FSD 계층과, 패키지 사이의 의존 방향.

## 결정

- **단계적으로 도입한다.** ① 규칙을 문서로 먼저 정하고 구조를 만든다 → ② 패키지·슬라이스가 생긴 뒤 도구를 붙인다.
- 앱 안 FSD: **Steiger** + `@feature-sliced/steiger-plugin` recommended (`pnpm lint:fsd`, `apps/web`).
  - 공개 입구는 Steiger가 인정하는 `index.*`로 통일한다 (`index.ts`, `index.server.ts`, `index.client.ts`).
  - 규칙을 끌 때는 대상 파일을 좁게 지정하고 이유를 주석으로 남긴다.
- 패키지 사이: **Turborepo Boundaries** (`pnpm lint:boundaries`, 저장소 전체를 한 번에 검사).
  - 다른 패키지의 내부 파일을 경로로 가져오는 것, `package.json`에 적지 않은 의존성을 막는다.
  - 태그로 방향을 고정한다: `app`은 어떤 패키지도 의존할 수 없고, `design-system`은 design-system·tooling만, `tooling`은 tooling만 의존한다.
- 둘 다 CI에서 실행한다.

## 검토한 대안

| 대안                                                              | 고르지 않은 이유                                                              |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ESLint import 제한 규칙(`no-restricted-imports` 등)으로 직접 작성 | 계층 규칙을 손으로 옮겨 적어야 한다. Boundaries에 문제가 생기면 대안으로 쓴다 |
| 처음부터 도구 도입                                                | 구조가 자리 잡기 전에 예외가 늘어난다                                         |
| 문서로만 관리                                                     | 어겨도 알 수 없다                                                             |

## 결과

- 2026-11-30 두 도구를 붙였다. Boundaries 첫 실행에서 5건이 나왔다: 각 패키지의 lint-staged 설정이 루트 파일을 `../../`로 가져오고 있었다. 공용 조합을 `tooling/lint-staged-config` 패키지로 옮겨 고쳤다.
- Steiger 도입 때 공개 입구 이름을 `server.ts` → `index.server.ts` 등으로 바꿨다.
- Turborepo Boundaries는 실험 기능이다. 동작이 바뀌거나 문제가 생기면 ESLint import 제한으로 대체한다.
- Steiger는 Next 라우팅 폴더(`app/`)를 보지 못해, 그곳에서만 쓰는 슬라이스는 "쓰는 곳 없음"으로 본다 (`features/asset-cleanup` 예외).
