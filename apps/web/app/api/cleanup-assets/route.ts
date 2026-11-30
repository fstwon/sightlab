import { cleanupAssets } from '@/features/asset-cleanup/index.server';
import { getCronSecret } from '@/shared/config/index.server';

// 공개된 글·프로젝트가 더 이상 쓰지 않는 Blob 이미지를 지우는 주소 (GET /api/cleanup-assets, D4-5).
// Vercel Cron이 하루 1회 부른다 (vercel.json crons). 손으로 확인할 때는 ?dryRun=1을 붙이면 지우지 않고 목록만 받는다.
// Notion 본문을 노트마다 받으므로, 글이 늘어도 시간이 모자라지 않게 최대 실행 시간을 늘려 둔다.
export const maxDuration = 300;

export async function GET(request: Request): Promise<Response> {
  // CRON_SECRET이 없으면 누구도 부를 수 없게 한다 (비밀값 없이 열린 삭제 주소가 되지 않도록).
  const secret = getCronSecret();
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ cleaned: false }, { status: 401 });
  }

  const dryRun = new URL(request.url).searchParams.get('dryRun') === '1';
  try {
    const result = await cleanupAssets({ dryRun });
    if (!result) {
      return Response.json({ cleaned: false, reason: 'BLOB_READ_WRITE_TOKEN 없음' });
    }
    // Vercel 로그(Cron 실행 기록)에서 무엇을 지웠는지 볼 수 있게 남긴다
    console.info(`[asset-cleanup] ${JSON.stringify(result)}`);
    return Response.json({ cleaned: !dryRun, ...result });
  } catch (error) {
    // 조회가 실패하면 아무것도 지우지 않았다. Cron은 다시 시도하지 않으므로 다음 날 실행을 기다린다.
    console.error(`[asset-cleanup] 실패, 아무것도 지우지 않음: ${String(error)}`);
    return Response.json({ cleaned: false }, { status: 500 });
  }
}
