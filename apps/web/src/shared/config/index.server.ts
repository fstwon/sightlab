// shared/config 세그먼트의 서버 전용 공개 API. 서버 코드는 '@/shared/config/index.server'로 가져온다.
// env.ts가 server-only라 브라우저용 입구(index.ts)와 나눈다. Steiger는 index.*를 모두 공개 입구로 본다.
export {
  getBlobToken,
  getCronSecret,
  getNotionWebhookSecret,
  getServerEnv,
  getSiteUrl,
  type ServerEnv,
} from './env';
