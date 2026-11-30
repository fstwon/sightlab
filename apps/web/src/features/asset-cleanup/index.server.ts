// 서버 전용 공개 API. Cron 주소(app/api/cleanup-assets)에서만 쓴다.
// 노트와 프로젝트 두 엔티티의 이미지를 함께 다루므로 entities가 아닌 features에 둔다.
export { cleanupAssets, type CleanupResult } from './api/cleanup-assets';
