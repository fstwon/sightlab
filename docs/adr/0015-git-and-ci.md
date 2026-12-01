# 0015. Git은 GitHub Flow, PR 검사는 워크플로 하나에서 바뀐 패키지만

- 상태: 채택 (2026-11-17), 구현 기준으로 갱신 (2026-11-29)
- 관련: 브리프 D14 / [0003](0003-notion-fetching-and-revalidation.md), [0010](0010-dependency-checks.md), [0014](0014-test-strategy.md)

## 맥락

- 혼자 작업하지만 PR 단위로 기록을 남기고 검사를 통과한 것만 `main`에 넣고 싶다.
- 커밋·PR이 한국어 작업 기록으로 남는다.
- 모노레포라 모든 패키지를 매번 검사하면 느리다.

## 결정

**브랜치·커밋**

- **GitHub Flow**: `main` 보호, 작업마다 `feat/ fix/ chore/ docs/ refactor/ test/` 브랜치에서 PR.
- 커밋은 Conventional Commits 타입 + **한국어 제목·개조체 본문**. AI 도구 표기는 넣지 않는다. commitlint로 검사한다.
- husky: `pre-commit`에서 lint-staged(바뀐 파일만 린터 `--fix` → Prettier), `commit-msg`에서 commitlint.
- **PR 병합은 사용자가 직접 merge commit으로** 한다.

**CI (`.github/workflows/ci.yml` 하나)**

1. 전체 이력 checkout (`--affected`가 main과 비교), pnpm 캐시
2. Prettier 검사 → 패키지 경계 (`turbo boundaries`)
3. `turbo run lint lint:css lint:fsd typecheck test build --affected`
4. web이 바뀌었으면 Playwright E2E·접근성 (Chromium 캐시)
5. PR 커밋 메시지 다시 검사 (hook을 건너뛴 커밋 대비)

- 미리보기는 Vercel PR 배포를 쓴다.

## 검토한 대안

| 대안                                                   | 고르지 않은 이유                                                                                    |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `content-refresh.yml` (예약·수동 → Deploy Hook 재빌드) | 데이터 갱신을 캐시 + 웹훅으로 바꿔 필요 없어졌다 ([0003](0003-notion-fetching-and-revalidation.md)) |
| Turborepo 원격 캐시 (Vercel)                           | 도입하지 않았다. CI 시간이 문제가 되면 다시 검토한다                                                |
| 매번 모든 패키지 검사                                  | 문서·한 패키지만 바뀐 PR도 전체를 빌드해 느리다                                                     |
| 로컬 hook만으로 검사                                   | `--no-verify`로 건너뛸 수 있어, 병합 전 최종 관문은 CI가 맡는다                                     |

## 결과

- 브랜치 보호 필수 검사는 작업 이름 `Lint · Typecheck · Build` 하나다. 검사 단계를 더해도 이름을 바꾸지 않아 보호 설정을 다시 고칠 필요가 없다.
- 워크플로 파일은 `turbo.json`의 `globalDependencies`에 있어, CI 설정을 바꾸면 전체를 검사한다.
- 커밋 제목이 대문자 영어로 시작하면 `subject-case` 규칙에 걸린다. 제목은 한국어로 시작한다.
- 세부 규칙은 [conventions/git.md](../conventions/git.md).
