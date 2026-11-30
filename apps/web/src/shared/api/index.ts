// shared/api 세그먼트의 공개 API. 다른 계층은 '@/shared/api'로만 가져온다 (Steiger fsd/public-api).
// 두 모듈 모두 서버 전용이라 한 입구로 묶어도 브라우저 번들에 섞이지 않는다
// (브라우저 코드는 여기서 타입만 가져오고, 타입 import는 빌드 때 지워진다).
// 각 모듈이 무엇을 공개할지는 그 모듈의 index.ts가 정한다.
export * from './asset-storage';
export * from './notion';
