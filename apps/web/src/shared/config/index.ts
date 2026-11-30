// shared/config 세그먼트의 공개 API (브라우저에서도 쓰는 값). 다른 계층은 '@/shared/config'로 가져온다.
// 환경 변수(env)는 server-only라 여기에 두면 클라이언트 컴포넌트가 이 입구를 쓸 수 없어서
// 서버 전용 입구(index.server.ts)로 나눈다.
export { BREAKPOINT_MD } from './breakpoints';
export { NAV_ITEMS, type NavItem } from './navigation';
export { DEFAULT_OG_IMAGE_ALT, OPEN_GRAPH_BASE, SITE_DESCRIPTION, SITE_NAME } from './site';
