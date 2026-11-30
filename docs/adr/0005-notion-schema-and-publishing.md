# 0005. Notion 구조를 새로 만들고, 공개 조건은 코드 필터로, 본문은 마크다운 API로 받는다

- 상태: 채택 (2026-11-17), 예약 발행 규칙 일부 변경 (2026-11-25)
- 관련: 브리프 D4-2, D4-2a, D4-3, D5 / [0003](0003-notion-fetching-and-revalidation.md)

## 맥락

- 기존 Notion 구조는 컨테이너를 DB로 만든 형태였고, 요구사항에 필요한 속성(References 여러 개, 실험 앱 링크, Role, 미리보기)이 없고 쓰지 않는 속성이 많았다.
- 목록에 보일 글의 조건(공개 상태, 발행일)을 어디서 관리할지 정해야 했다.
- 본문은 Notion 블록 API(구조화, 재귀 호출 필요)와 마크다운 API(`pages.retrieveMarkdown`) 중에서 골라야 했다.

## 결정

**워크스페이스 구조 (D5)**

- 비공개 페이지 `Sightlab` 아래 `Notes`·`Projects` DB를 새로 만든다. 속성 이름은 영문, 선택지 이름은 화면 표시용 라벨.
- URL slug는 `Slug` 속성, 태그·카테고리 slug는 코드에서 자동 생성한다 (`Next.js` → `nextjs`).
- 주요 속성 — Notes: Title, Slug, Status, PublishedAt, Summary, Category, Tags, Type, Project(관계 최대 1), Series·SeriesOrder, References, DemoUrl, SourceUrl.
  Projects: Title, Slug, Status, PublishedAt, Summary, Preview, Role, Stack, Progress, Notes(관계).

**공개 조건 (D4-2)**

- 공개 조건은 `Status = Published` **그리고** `PublishedAt <= 오늘(서울)`. Notion 저장 뷰가 아니라 **코드의 API `filter`·`sorts`** 로 쓴다 (발행일 내림차순).
- 미래 날짜 글은 Published여도 숨기고, 하루 단위 재조회로 그날 나타난다.

**본문 (D4-3)**

- 본문은 **마크다운 API**로 받고, 앱에서 HTML로 바꾼다 (react-markdown + remark-gfm + rehype, 코드 강조는 shiki).
- bookmark·embed 블록은 마크다운 API가 `<unknown>`으로 주므로 작성 규칙으로 쓰지 않는다.

## 검토한 대안

| 대안                       | 고르지 않은 이유                                                                               |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| 기존 Notion 구조 유지      | 요구사항 속성이 없고 쓰지 않는 속성이 많다                                                     |
| Notion 저장 뷰로 필터 관리 | 공개 조건이 코드 밖(Notion 화면)에서 바뀔 수 있어 검토·테스트가 어렵다                         |
| 블록 API                   | 블록마다 재귀 호출이 필요하고 변환 코드가 길어진다. 지원 블록 범위(F8)는 마크다운으로 충분하다 |

## 결과

- 공개 조건이 코드와 테스트에 있어 PR에서 검토할 수 있다.
- 2026-11-25 변경: 이미 한 작업을 기록한 글은 `PublishedAt`을 실제 작업일(git 이력 기준)로 둔다. 새로 쓰는 글의 예약 발행 규칙은 그대로다.
- 마크다운으로 표현되지 않는 Notion 블록은 쓸 수 없다. 콜아웃 등은 변환 단계에서 공용 UI 마크업으로 바꾼다.
