# Git 규칙

브랜치·커밋·PR·CI 규칙. 검사 흐름 도식은 [architecture.md](../architecture.md#5-검사와-배포)에 있다.

## 브랜치 (GitHub Flow)

- `main`은 보호 브랜치다. 직접 푸시하지 않고 PR로만 바꾼다. 필수 검사는 CI의 `Lint · Typecheck · Build` 작업이다.
- 작업마다 `main`에서 브랜치를 새로 만든다. 이름은 `<종류>/<내용>` (kebab-case).

| 접두사      | 쓰는 때                      | 예                        |
| ----------- | ---------------------------- | ------------------------- |
| `feat/`     | 기능 추가                    | `feat/asset-cleanup`      |
| `fix/`      | 버그 수정                    | `fix/code-block-contrast` |
| `chore/`    | 설정·의존성·도구             | `chore/steiger`           |
| `docs/`     | 문서만                       | `docs/conventions`        |
| `refactor/` | 동작을 바꾸지 않는 구조 변경 | `refactor/note-api`       |
| `test/`     | 테스트만                     | `test/storybook-a11y`     |

- PR 하나는 **최소 단위** 하나만 담는다 (기능 하나, 설정 하나). 큰 작업은 여러 PR로 나눈다.

## 커밋 메시지

[Conventional Commits](https://www.conventionalcommits.org/) 타입 + 한국어. `commitlint`(`@commitlint/config-conventional`)가 검사한다.

```
<타입>(<범위>)?: <한국어 제목>

- 바뀐 것을 개조체로 한 줄씩
- 이유가 코드에 드러나지 않으면 이유도 적는다
```

- 타입: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **제목은 한국어로 시작한다.** 타입 뒤 첫 단어가 대문자 영어(`docs: README 추가`)면 `subject-case` 규칙에 걸린다.
  영어 이름이 필요하면 한국어 뒤에 둔다 (`docs: 루트 README 추가`).
- 제목은 마침표 없이, 머리줄과 본문 각 줄은 100자 이하.
- 본문은 개조체(`- …`)로 쓴다. 문장 끝 "~했습니다"가 아니라 "~ 추가", "~ 수정"처럼 끝낸다.
- AI 도구가 썼다는 표기(`Co-Authored-By: …`, `Generated with …`)를 넣지 않는다.
- 브리프 결정과 관련된 커밋은 제목 끝에 결정 번호를 적을 수 있다 (`(D15)`).

## 커밋 전 검사 (husky)

| hook         | 실행                    | 하는 일                                               |
| ------------ | ----------------------- | ----------------------------------------------------- |
| `pre-commit` | `pnpm exec lint-staged` | 스테이징한 파일에 ESLint·Stylelint `--fix` → Prettier |
| `commit-msg` | `commitlint --edit`     | 커밋 메시지 형식                                      |

- lint-staged는 파일마다 가장 가까운 설정 파일 하나만 쓴다. 린터가 있는 앱·패키지는 자기 `lint-staged.config.mjs`를 두고
  (공용 명령 조합은 `@sightlab/lint-staged-config`), 나머지는 루트 설정(Prettier만)을 쓴다.
- 타입 검사·테스트는 파일 단위로 할 수 없어 hook에 넣지 않는다 (CI 몫).
- hook을 건너뛰지 않는다 (`--no-verify` 금지). 실패하면 원인을 고치고 새 커밋을 만든다.
- **커밋이 성공한 뒤에만 푸시한다.** hook이 실패하면 커밋이 생기지 않으므로, 확인 없이 이어서 푸시하면 이전 상태가 올라간다.

## PR

- 제목은 커밋 제목과 같은 형식 (`docs: conventions 문서 추가 (D15)`처럼 한국어로 시작).
- 본문은 한국어 개조체로 아래 세 부분을 쓴다.

  ```markdown
  ## 배경

  - 왜 이 PR이 필요한지

  ## 변경 사항

  - 바뀐 것

  ## 확인

  - 실행한 검사와 결과, 화면으로 확인한 것
  ```

- 화면이 바뀌면 Vercel 미리보기 주소에서 확인한 내용을 적는다.
- **병합은 사용자가 직접 merge commit으로 한다.** PR을 만드는 쪽은 병합하지 않는다.

## CI (`.github/workflows/ci.yml`)

PR마다 실행하고, 같은 PR에 새 커밋이 오면 이전 실행을 취소한다.

1. Prettier 검사 (`pnpm format:check`)
2. 패키지 경계 (`pnpm lint:boundaries`)
3. 바뀐 패키지와 그 패키지를 쓰는 패키지만: `turbo run lint lint:css lint:fsd typecheck test build --affected`
4. web이 바뀌었으면 E2E·접근성 (`turbo run test:e2e --affected`, Playwright Chromium). 실패하면 보고서를 Artifacts에 올린다.
5. PR에 포함된 커밋 메시지 (`commitlint --from base --to head`, hook을 건너뛴 커밋 대비)

- 빌드에 필요한 Notion 값은 저장소 Actions secrets에 등록한다. 새 비밀값이 필요하면 `ci.yml`의 `env`와 `turbo.json`의 `build.env`를 함께 고친다.
- 워크플로 파일은 `turbo.json`의 `globalDependencies`에 있어, CI 설정을 바꾸면 모든 패키지를 검사한다.
- 브라우저가 필요한 검사는 해당 앱이 바뀐 PR에서만 Playwright를 설치한다 (설치 시간 절약).

## 하지 않는 것

- `main`에 직접 푸시, 강제 푸시(`--force`), 공유 브랜치의 이력 다시 쓰기
- 비밀값(`.env.local`, 토큰)을 커밋하기. 비밀값은 `.env.example`에 이름과 설명만 둔다
- 내 작업과 관계없는 파일을 같은 커밋에 섞기
