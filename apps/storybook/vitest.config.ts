import path from 'node:path';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// 스토리마다 테스트 하나: 실제 Chromium에서 스토리를 그린 뒤 렌더 오류와 접근성(axe)을 검사한다.
// 접근성 위반은 preview의 a11y.test 값에 따른다 ('error'면 테스트 실패 → CI 실패).
// preview 설정(공용 CSS·a11y)은 플러그인이 .storybook에서 읽어 테스트에도 적용한다.
export default defineConfig({
  plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
  test: {
    name: 'storybook',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
