# @sightlab/lint-staged-config

커밋 전에 스테이징한 파일만 검사·정리하는 lint-staged 설정이 함께 쓰는 명령 조합.
lint-staged는 파일마다 가장 가까운 설정 하나만 쓰므로, 린터가 있는 앱·패키지는 자기 `lint-staged.config.mjs`를 두고 이 패키지를 가져다 쓴다.

예전에는 루트 `lint-staged.config.mjs`를 `../../`로 가져왔지만, 패키지 폴더 밖 파일을 가져오는 것은 패키지 경계 검사(`turbo boundaries`)에 걸려 패키지로 옮겼다.

## export

| 이름                             | 내용                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------ |
| `PRETTIER`                       | `prettier --write --ignore-unknown`                                            |
| `withLinter(extensions, linter)` | 지정한 확장자는 린터 → Prettier 순서로, 나머지 파일은 Prettier만 실행하는 설정 |

## 사용법

```jsonc
// package.json
{
  "devDependencies": {
    "@sightlab/lint-staged-config": "workspace:*",
  },
}
```

```js
// lint-staged.config.mjs (이 폴더에서 실행되므로 린터는 이 폴더의 설정을 쓴다)
import { withLinter } from '@sightlab/lint-staged-config';

export default withLinter(['ts', 'tsx', 'mjs'], 'eslint --fix --no-warn-ignored');
```
