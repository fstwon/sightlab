# @sightlab/web

Sightlab 블로그 웹 앱. Next.js App Router + FSD(Feature-Sliced Design). 글과 프로젝트는 Notion에서 가져온다.
전체 구조·데이터 흐름 도식은 [docs/architecture.md](../../docs/architecture.md)에 있다.

## 실행

```bash
cp .env.example .env.local                          # 값 채우기 (아래 환경 변수)
pnpm --filter @sightlab/web dev                     # http://localhost:3000
pnpm turbo run build --filter @sightlab/web         # tokens·ui 빌드 후 next build
pnpm --filter @sightlab/web test                    # Vitest 단위 테스트
pnpm --filter @sightlab/web test:e2e                # Playwright E2E·접근성 (빌드 결과로 실행)
```

`dev`는 공용 패키지의 `dist`를 읽으므로 먼저 tokens·ui를 빌드하거나 각 패키지의 `dev`(sass watch)를 함께 실행한다.

## 구조

```
app/                    Next 라우팅만 (page·layout·opengraph-image·sitemap·robots·api). 화면은 src/pages에서 가져온다
  api/revalidate/       Notion 웹훅 → 캐시 태그 무효화
  api/cleanup-assets/   Vercel Cron(하루 1회) → 쓰지 않는 Blob 이미지 삭제
pages/README.md         빈 폴더. Next가 src/pages를 Pages Router로 오인하지 않게 한다
e2e/                    Playwright 테스트 (화면 흐름, 접근성, OG 이미지, 404)
src/                    FSD 계층
  app/                  layouts(공통 틀), styles(전역 스타일 한 곳: tokens → ui → global.css)
  pages/                home · notes · note-detail · projects · project-detail
  widgets/              site-header · site-footer
  features/             asset-cleanup
  entities/             note · project (조회 캐시 층, 카드 등 UI, 순수 함수)
  shared/               api(notion · asset-storage) · config · lib · ui
```

- 슬라이스는 `index.*`로만 공개한다. 서버 전용은 `index.server.ts`, 브라우저 전용은 `index.client.ts`
- 경로 별칭: `@/*` → `src/*` (`@/pages/home`, `@/shared/ui`)
- Next 필수 파일(`app/layout.tsx`, `app/page.tsx` 등)만 default export, 나머지는 named export (D10)
- 스타일 값은 토큰(`var(--sl-*)`)만 쓴다. 화면 스타일은 CSS Modules(`*.module.scss`, 클래스 camelCase)
- 공용 Sass는 단일 파일 진입점으로 불러온다: `@use '@sightlab/tokens/sass/breakpoints' as *;`(`media-up(md)`),
  `@use '@sightlab/ui/sass/focus-ring' as *;`. Turbopack은 여러 파일을 모으는 `./sass` 진입점을 해석하지 못한다
- 컴포넌트를 나누는 기준은 [docs/conventions/components.md](../../docs/conventions/components.md)

## 환경 변수

`.env.example`에 설명이 있다. 로컬은 `.env.local`, 배포는 Vercel 환경 변수, CI는 GitHub Actions secrets에 같은 이름으로 넣는다.

| 이름                                                                            | 쓰는 곳                             | 없으면                                  |
| ------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------- |
| `NOTION_TOKEN`, `NOTION_NOTES_DATA_SOURCE_ID`, `NOTION_PROJECTS_DATA_SOURCE_ID` | 빌드·요청 때 Notion 조회            | 빌드 실패                               |
| `BLOB_READ_WRITE_TOKEN`                                                         | 이미지 복사·정리 (Vercel이 넣어 줌) | 이미지를 복사하지 않고 Notion 주소 사용 |
| `NOTION_WEBHOOK_SECRET`                                                         | `/api/revalidate` 서명 확인         | 웹훅 이벤트 거절                        |
| `CRON_SECRET`                                                                   | `/api/cleanup-assets` 호출 확인     | 정리 요청 모두 거절                     |

빌드에 쓰는 값은 루트 `turbo.json`의 `build.env`에도 적는다 (Turborepo strict env 모드). 요청 때만 읽는 비밀값은 적지 않는다.

## 설정

| 파일                   | 내용                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `next.config.ts`       | `turbopack.root`를 모노레포 루트로 지정, `cacheComponents`, `partialPrefetching: false` |
| `tsconfig.json`        | `@sightlab/typescript-config/nextjs.json` + 경로 별칭                                   |
| `eslint.config.mjs`    | `@sightlab/eslint-config/next`                                                          |
| `stylelint.config.mjs` | `@sightlab/stylelint-config/css-modules` + 토큰 변수 검사                               |
| `steiger.config.ts`    | FSD 구조 검사 (`lint:fsd`). 테스트·fixture 제외                                         |
| `vitest.config.ts`     | `@sightlab/vitest-config/base` + tsconfig 경로 별칭(Vite 내장 `resolve.tsconfigPaths`)  |
| `playwright.config.ts` | 빌드 결과(`next start`)를 desktop·mobile 폭 Chromium으로 검사                           |
| `vercel.json`          | 빌드 명령 `turbo run build` (공용 패키지를 먼저 빌드), Cron 일정                        |

`typecheck`는 `next typegen`으로 Next 타입 파일을 만든 뒤 `tsc --noEmit`을 실행한다 (CI에는 빌드 결과물이 없음).

테스트는 대상 옆 `*.test.ts`에 둔다. 규칙은 `@sightlab/vitest-config` README를 따른다
(기본 환경 node, 네트워크 대신 fixture, async 서버 컴포넌트는 E2E로 검사).

## 배포

Vercel 프로젝트를 앱마다 따로 만든다. 이 앱은 Root Directory를 `apps/web`으로 두면 `vercel.json`의 빌드 명령이 적용된다.
Notion 웹훅 구독은 `/api/revalidate`를, Vercel Cron은 `/api/cleanup-assets`를 부른다 (매일 18:00 UTC = 서울 03:00).
