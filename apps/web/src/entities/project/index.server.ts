// 서버 전용 공개 API (데이터 조회, 캐시 층). 서버 컴포넌트에서만 import한다.
// 이름을 index.*로 두는 것은 Steiger(FSD 검사)가 index로 시작하는 파일만 공개 입구로 인정하기 때문이다.
export { getProject, getProjectSlugs } from './api/get-project';
export { getProjects } from './api/get-projects';
