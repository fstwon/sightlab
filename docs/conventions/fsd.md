# FSD 구조 규칙

`apps/web` 안의 폴더 구조 규칙. FSD(Feature-Sliced Design)는 앱 하나 안에만 적용하고, 저장소 루트는 `apps`·`packages`·`tooling`으로 나눈다.
계층 도식은 [architecture.md](../architecture.md#3-appsweb-fsd-계층), 컴포넌트를 나누는 기준은 [components.md](components.md)에 있다.

검사: `pnpm lint:fsd` (Steiger, `@feature-sliced/steiger-plugin` recommended).

## 계층

위 계층은 아래 계층만 가져온다. 같은 계층의 다른 슬라이스는 가져오지 않는다.

| 계층       | 두는 것                                                   | 지금 슬라이스                                          |
| ---------- | --------------------------------------------------------- | ------------------------------------------------------ |
| `app`      | 앱 전체 틀: 레이아웃, 전역 스타일 진입점                  | `layouts`, `styles` (슬라이스 없이 세그먼트)           |
| `pages`    | 주소 하나의 화면 전체. 그 화면에서만 쓰는 조각도 여기     | home · notes · note-detail · projects · project-detail |
| `widgets`  | 여러 화면에 놓이는 큰 덩어리                              | site-header · site-footer                              |
| `features` | 사용자·시스템이 하는 동작 하나                            | asset-cleanup                                          |
| `entities` | 도메인 대상: 조회 캐시 층, 카드 같은 도메인 UI, 순수 함수 | note · project                                         |
| `shared`   | 도메인을 모르는 공용 코드 (슬라이스 없이 세그먼트)        | api · config · lib · ui                                |

- **처음에는 쓰는 곳(대개 `pages`)에 둔다.** 두 화면 이상이 쓰게 되면 그때 아래 계층으로 내린다.
- 도메인 이름(note, project)이 들어간 코드는 `shared`에 두지 않는다. `shared/api/notion`처럼 외부 서비스 응답을 도메인 타입으로 바꾸는 층은 예외로 `shared`에 둔다 (D0-2).

## 세그먼트

슬라이스 안은 역할별 세그먼트로 나눈다. 필요한 세그먼트만 만든다.

| 세그먼트 | 두는 것                                                    |
| -------- | ---------------------------------------------------------- |
| `ui`     | 컴포넌트와 그 스타일 모듈                                  |
| `model`  | 상태와 효과(hook), 판단 규칙                               |
| `api`    | 데이터 조회·외부 호출                                      |
| `lib`    | 계산만 하는 순수 함수 (옆에 테스트)                        |
| `config` | 고정 값 (`shared/config`의 메뉴·사이트 정보·breakpoint 등) |

`shared/ui`는 컴포넌트마다 폴더를 두고 폴더마다 `index.ts`를 둔다 (`shared/ui/logo/`).

## 공개 입구

슬라이스(와 shared 세그먼트)는 `index.*` 파일로만 공개한다. 다른 계층은 입구만 가져오고 안쪽 파일 경로를 쓰지 않는다.

| 파일              | 내용                                                            | 가져오는 곳                  |
| ----------------- | --------------------------------------------------------------- | ---------------------------- |
| `index.ts`        | 서버·브라우저 어디서나 쓸 수 있는 것 (UI, 타입, 순수 함수)      | 모든 곳                      |
| `index.server.ts` | 서버 전용 (`'use cache'` 조회, `server-only` 모듈, 무거운 변환) | 서버 컴포넌트, `app/` 라우트 |
| `index.client.ts` | 클라이언트 파일만 쓰는 것 (`error.tsx`가 쓰는 화면)             | 클라이언트 파일              |

- 나누는 이유: `'use cache'` 함수나 `server-only` 모듈이 클라이언트 컴포넌트의 import 경로에 섞이면 빌드가 실패하거나 브라우저 번들이 커진다.
- 이름을 `index.*`로 두는 이유: Steiger(`fsd/public-api`)가 `index`로 시작하는 파일만 공개 입구로 인정한다.
- 입구 파일 맨 위에 무엇을 공개하고 왜 나눴는지 주석으로 적는다.
- 같은 슬라이스 안에서는 상대 경로(`./note-tags`, `../lib/tag-filter`)로 가져오고, 다른 슬라이스·계층은 별칭(`@/entities/note`)으로 가져온다.
- `shared`의 입구 단위: `api`·`config`는 세그먼트 입구(`@/shared/api`), `ui`는 컴포넌트 폴더(`@/shared/ui/logo`),
  `lib`은 입구 없이 파일 하나가 모듈 하나(`@/shared/lib/format-date`)다.

## Next 라우팅 폴더 `app/`

- `apps/web/app/`은 FSD 밖이다. `page.tsx`·`layout.tsx`·`route.ts` 등은 `src/`의 입구를 가져와 연결만 한다 (데이터 조회·마크업을 두지 않음).
- `generateMetadata`·`generateStaticParams`처럼 Next가 요구하는 함수는 라우트 파일에 두되, 안에서 부르는 조회 함수는 `src/`에 둔다.
- `apps/web/pages/README.md`(빈 폴더 표시)는 지우지 않는다. 없으면 Next가 `src/pages`를 Pages Router로 읽는다.

## 서버·클라이언트

- 기본은 서버 컴포넌트다. `'use client'`는 상태나 브라우저 API가 필요한 가장 작은 조립 컴포넌트에만 붙인다 ([components.md](components.md) P2).
- 서버 전용 모듈은 맨 위에 `import 'server-only';`를 둔다 (`shared/api/*`, `shared/config/env.ts`).
- `shared/api/notion`은 Next·React를 가져오지 않는다. 캐시(`'use cache'`·`cacheTag`·`cacheLife`)는 `entities/*/api`에서만 붙인다 (D0-2).

## 환경 변수

- `process.env`는 `shared/config/env.ts`에서만 읽고, 값마다 `getXxx()` 함수로 공개한다 (`shared/config/index.server.ts`).
- 빌드에 필요한 값은 루트 `turbo.json`의 `build.env`에도 적는다 (Turborepo strict env 모드).

## Steiger 예외

규칙을 끌 때는 `apps/web/steiger.config.ts`에 대상 파일을 좁게 지정하고 이유를 주석으로 남긴다.

| 대상                           | 끈 규칙                   | 이유                                                                   |
| ------------------------------ | ------------------------- | ---------------------------------------------------------------------- |
| `*.test.ts(x)`, `__fixtures__` | 검사 대상에서 제외        | 대상 옆에 두는 테스트 파일이 구조 모듈 수에 세어지지 않게              |
| `features/asset-cleanup`       | `fsd/insignificant-slice` | Cron 주소(`app/api/…`)에서만 쓰는데 `app/`은 검사 범위(`src`) 밖이라서 |
