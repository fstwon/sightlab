// 플러그인 타입 파일이 설치되지 않는 @steiger/toolkit(플러그인의 개발용 의존성)을 가리켜서
// configs 타입이 any로 풀린다 (플러그인 0.8.2 배포 문제). 실행에는 영향이 없어 이 파일만 두 검사를 끈다.
/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

// FSD 구조 검사 (D0-1a ①: 앱 내부 FSD는 Steiger). 검사 대상은 src (Next 라우팅 폴더 app/은 FSD 밖).
// 공개 입구는 index.*로 둔다: 서버 전용은 index.server.ts, 브라우저 전용은 index.client.ts.
export default defineConfig([
  ...fsd.configs.recommended,
  {
    // 테스트·fixture는 대상 옆에 두는 규칙(D10)이라 구조를 이루는 모듈이 아니다.
    // 빼지 않으면 shared/lib 모듈 수(기준 15개)에 테스트 파일까지 세어진다.
    ignores: ['**/*.test.ts', '**/*.test.tsx', '**/__fixtures__/**'],
  },
  {
    // 이미지 정리는 Cron 주소(app/api/cleanup-assets)에서만 쓴다. app/은 검사 범위(src) 밖이라
    // Steiger는 쓰는 곳이 없는 slice로 본다. pages는 같은 이유로 규칙이 이미 빠져 있다.
    files: ['./src/features/asset-cleanup/**'],
    rules: { 'fsd/insignificant-slice': 'off' },
  },
]);
