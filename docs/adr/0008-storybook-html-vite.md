# 0008. Storybook은 html-vite 하나, 독립 앱으로 둔다

- 상태: 채택 (2026-11-17)
- 관련: 브리프 D8 / [0007](0007-shared-ui-css-classes.md)

## 맥락

- 이전 Storybook은 `@storybook/react-vite` 하나라 React가 아닌 컴포넌트를 확인할 수 없었다.
- Storybook tsconfig가 다른 패키지 내부 `.d.ts`를 직접 include하는 등 패키지 경계를 넘었다.
- 공용 UI가 CSS 클래스 + HTML 구조 규칙이 되면서 ([0007](0007-shared-ui-css-classes.md)) 규칙 문서를 둘 곳이 필요했다.

## 결정

- **`@storybook/html-vite` 하나**로 구성한다. 스토리는 HTML 문자열을 돌려준다.
- `apps/storybook` **독립 앱**으로 두고, 공용 패키지(tokens·ui·icons)는 일반 의존성(`workspace:*`)으로만 쓴다. 다른 패키지의 내부 파일은 참조하지 않는다.
- 스토리 파일과 규칙 문서(MDX)는 Storybook 앱 안에 둔다. 공용 UI 패키지에는 CSS와 README만 둔다.
- 규칙 문서(Storybook Docs, MDX)가 공용 UI 마크업의 **정식 문서**다. 변형·상태(BEM 수정자)마다 스토리를 하나씩 둔다.
- Vercel 프로젝트로 공개 배포한다.

## 검토한 대안

| 대안                                 | 고르지 않은 이유                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `@storybook/react-vite`              | React로만 그릴 수 있어 공용 UI가 React 전용처럼 보인다 (이전 시도의 문제)      |
| 프레임워크별 Storybook + Composition | 지금은 프레임워크 래퍼가 없어 Storybook이 하나면 충분하다                      |
| 공용 UI 패키지 안에 스토리           | 배포 패키지에 문서 도구 의존성이 섞이고, 패키지가 자기 역할(CSS 배포)을 넘는다 |

## 결과

- 공용 UI를 프레임워크 없이 실제 HTML로 확인한다. 쓰는 앱이 따라 할 마크업이 스토리와 같다.
- 스토리마다 Chromium에서 렌더하고 접근성(axe)을 검사한다 (addon-vitest, 2026-11-30 CI 연결).
- 프레임워크 래퍼 패키지가 생기면 그 프레임워크의 Storybook을 Composition으로 추가한다.
