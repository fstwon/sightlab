import { fileURLToPath } from 'node:url';

import { cssModulesConfig } from '@sightlab/stylelint-config/css-modules';
import { extendRules } from '@sightlab/stylelint-config/extend-rules';

// 토큰 진입점 하나만 넘기면 @import를 따라가 모든 --sl-* 변수를 인식한다.
const TOKENS = fileURLToPath(import.meta.resolve('@sightlab/tokens'));

/** @type {import('stylelint').Config} */
export default extendRules(cssModulesConfig, {
  rules: {
    'csstools/value-no-unknown-custom-properties': [true, { importFrom: [TOKENS] }],
  },
});
