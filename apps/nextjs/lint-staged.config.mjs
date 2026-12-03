import { PRETTIER } from '@sightlab/lint-staged-config';

export default {
  '*.{ts,tsx,mjs}': ['eslint --fix --no-warn-ignored', PRETTIER],
  '*.{css,scss}': ['stylelint --fix', PRETTIER],
  '!(*.{ts,tsx,mjs,css,scss})': PRETTIER,
};
