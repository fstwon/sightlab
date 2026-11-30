import { PRETTIER } from '@sightlab/lint-staged-config';

// lint-staged 루트 설정. 스테이징한 파일마다 가장 가까운 설정 하나만 쓴다 (합쳐지지 않음).
// 공용 명령 조합은 @sightlab/lint-staged-config에 있다.
// 자기 설정이 없는 곳(루트 파일, icons, tooling 일부)은 prettier만
export default {
  '*': PRETTIER,
};
