# 아키텍처

지금 저장소가 어떻게 생겼는지 보여 주는 문서. 왜 이렇게 정했는지는 `docs/adr/`, 코드 규칙은 `docs/conventions/`에 둔다.
도식은 Mermaid로 그려 GitHub에서 바로 보인다. 구조가 바뀌면 이 문서도 같은 PR에서 고친다.

## 1. 모노레포: 패키지와 의존 방향

최상위는 배포·소유 경계로 나눈다: `apps`(배포 단위), `packages/design-system`(공용 디자인 시스템), `tooling`(공용 설정).
루트는 FSD로 나누지 않는다. FSD는 앱 하나 안(`apps/web`)에만 적용한다.

```mermaid
flowchart TB
  subgraph apps["apps (태그 app)"]
    web["@sightlab/web<br/>블로그 · Next.js"]
    sb["@sightlab/storybook<br/>디자인 시스템 문서"]
  end
  subgraph ds["packages/design-system (태그 design-system)"]
    ui["@sightlab/ui<br/>공용 UI CSS"]
    tokens["@sightlab/tokens<br/>디자인 토큰 CSS"]
    icons["@sightlab/icons<br/>SVG 아이콘"]
  end
  subgraph tooling["tooling (태그 tooling)"]
    cfg["eslint · stylelint · typescript<br/>vitest · lint-staged 설정"]
  end
  web --> ui & tokens & icons
  sb --> ui & tokens & icons
  ui --> tokens
  web -.개발 의존성.-> cfg
  sb -.-> cfg
  ds -.-> cfg
```

의존 방향은 `pnpm lint:boundaries`(Turborepo Boundaries)가 검사한다 (루트 `turbo.json`의 `boundaries.tags`).

| 태그            | 규칙                                                |
| --------------- | --------------------------------------------------- |
| `app`           | 다른 어떤 패키지도 앱에 의존할 수 없다 (앱은 맨 위) |
| `design-system` | `design-system`·`tooling`에만 의존한다              |
| `tooling`       | `tooling`에만 의존한다                              |

이 밖에 다른 패키지의 내부 파일을 경로로 가져오는 것과 `package.json`에 적지 않은 의존성도 막는다.

## 2. 스타일: 토큰 → 공용 UI → 앱

```mermaid
flowchart LR
  figma["Figma 변수<br/>(01 Foundations)"] -.같은 이름.-> tokens["tokens<br/>--sl-* CSS 변수"]
  tokens --> ui["ui<br/>.sl-* 클래스 (BEM)"]
  tokens --> app["web 화면 스타일<br/>CSS Modules"]
  ui --> app
  ui --> sb["Storybook<br/>마크업 규칙 문서"]
```

- 원본은 CSS 변수 파일이다. Figma 변수 이름을 그대로 `--sl-*`로 쓴다.
- 공용 UI는 React 컴포넌트가 아니라 **CSS 클래스 + HTML 구조 규칙**으로 배포한다 (React가 아닌 앱도 쓸 수 있게). 구조 규칙은 Storybook 문서가 정식 문서다.
- web은 전역 스타일을 한 곳(`src/app/styles`)에서 tokens → ui → `global.css` 순서로 불러오고, 화면 스타일은 컴포넌트 옆 `*.module.scss`에 둔다.
- 스타일 값은 토큰만 쓴다 (Stylelint가 색·간격 등의 직접 값을 막는다).

## 3. `apps/web`: FSD 계층

Next 라우팅 폴더 `app/`은 FSD 밖에 두고 얇게 유지한다. 화면은 `src/pages`에서 가져온다.
위 계층은 아래 계층만 가져올 수 있고, 같은 계층의 다른 슬라이스는 가져오지 않는다 (`pnpm lint:fsd`, Steiger).

```mermaid
flowchart TB
  route["app/ (Next 라우팅)<br/>page · layout · opengraph-image · api"]
  subgraph src["src/ (FSD)"]
    appl["app<br/>layouts · styles"]
    pages["pages<br/>home · notes · note-detail · projects · project-detail"]
    widgets["widgets<br/>site-header · site-footer"]
    features["features<br/>asset-cleanup"]
    entities["entities<br/>note · project"]
    shared["shared<br/>api · config · lib · ui"]
  end
  route --> appl & pages & features
  appl --> widgets
  pages --> widgets & entities & shared
  widgets --> shared
  features --> entities & shared
  entities --> shared
```

- 슬라이스는 `index.*` 파일로만 공개한다. 서버 전용은 `index.server.ts`, 브라우저 전용은 `index.client.ts`로 나눈다
  (`'use cache'` 함수가 클라이언트 컴포넌트의 import 경로에 섞이지 않게).
- `shared`는 슬라이스가 없고 세그먼트(`api`·`config`·`lib`·`ui`)로 나눈다.

## 4. 데이터: Notion → 정적 페이지

```mermaid
flowchart LR
  notion[("Notion<br/>Notes · Projects")]
  subgraph web["apps/web"]
    api["shared/api/notion<br/>SDK 호출 · 도메인 타입으로 변환"]
    storage["shared/api/asset-storage<br/>이미지 복사"]
    cache["entities/*/api<br/>'use cache' · cacheTag"]
    page["src/pages<br/>서버 컴포넌트"]
    revalidate["/api/revalidate"]
    cleanup["/api/cleanup-assets"]
  end
  blob[("Vercel Blob<br/>이미지")]
  html["정적 HTML · sitemap · OG 이미지"]

  notion --> api --> cache --> page --> html
  cache --> storage --> blob
  notion -.웹훅.-> revalidate -.revalidateTag.-> cache
  cron["Vercel Cron<br/>하루 1회"] -.-> cleanup
  cleanup --> api
  cleanup -.쓰지 않는 이미지 삭제.-> blob
```

| 층                         | 하는 일                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------ |
| `shared/api/notion`        | Notion SDK 호출과 응답 변환. `server-only`, Next·React를 가져오지 않는다                         |
| `shared/api/asset-storage` | Notion 이미지(1시간 뒤 만료)를 Vercel Blob에 복사해 만료 없는 주소로 바꾼다                      |
| `entities/*/api`           | 캐시 층. `cacheLife('days')`로 하루마다 다시 조회하고, `cacheTag('notes' · 'projects')`를 붙인다 |
| `/api/revalidate`          | Notion 웹훅 서명을 확인하고 두 태그를 바로 무효화한다 (글을 고치면 다음 방문 때 새로 그림)       |
| `/api/cleanup-assets`      | 하루 1회 Vercel Cron. 공개된 글이 쓰지 않고 올린 지 7일 지난 Blob 이미지를 지운다                |

공개 조건: `Status = Published` 그리고 `PublishedAt <= 오늘(서울)`. 미래 날짜 글은 하루 단위 재조회로 그날 나타난다.

## 5. 검사와 배포

```mermaid
flowchart LR
  commit["커밋"] --> hook["husky<br/>lint-staged · commitlint"]
  hook --> pr["PR"]
  pr --> ci["GitHub Actions CI<br/>format → boundaries → lint · fsd · typecheck · test · build (--affected) → E2E"]
  pr --> preview["Vercel 미리보기<br/>(앱마다 프로젝트)"]
  ci --> merge["main 병합"] --> prod["Vercel 운영 배포"]
```

- CI는 main과 비교해 바뀐 패키지와 그 패키지를 쓰는 패키지만 검사한다 (`turbo run … --affected`).
- 브라우저가 필요한 검사(web E2E·접근성, Storybook 스토리 테스트)는 해당 앱이 바뀐 PR에서만 Playwright Chromium을 설치한다.
