import { fileURLToPath } from 'node:url';

import { cssModulesConfig } from '@sightlab/stylelint-config/css-modules';
import { extendRules } from '@sightlab/stylelint-config/extend-rules';

const TOKENS = fileURLToPath(import.meta.resolve('@sightlab/tokens'));

/** @type {import('stylelint').Config} */
export default extendRules(cssModulesConfig, {
  rules: {
    'csstools/value-no-unknown-custom-properties': [true, { importFrom: [TOKENS] }],
  },
});
