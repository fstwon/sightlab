import type { StoredAsset } from '@/shared/api';

const DAY_MS = 24 * 60 * 60 * 1000;

// 올린 지 이 기간이 안 된 이미지는 지우지 않는다.
// 정리가 Notion을 읽은 뒤 다른 요청이 새 이미지를 올리는 경우(글을 막 고친 경우)를 지우지 않기 위해서다.
export const GRACE_DAYS = 7;

export type OrphanAssets = {
  // 지울 이미지
  orphans: StoredAsset[];
  // 쓰지 않지만 올린 지 얼마 안 돼 남긴 이미지 수
  keptRecent: number;
};

// Blob에는 있지만 지금 공개된 글·프로젝트가 쓰지 않는 이미지를 고른다.
export function findOrphanAssets(
  stored: StoredAsset[],
  referenced: ReadonlySet<string>,
  now: Date,
  graceDays: number = GRACE_DAYS,
): OrphanAssets {
  const cutoff = now.getTime() - graceDays * DAY_MS;
  const unused = stored.filter((asset) => !referenced.has(asset.pathname));
  const orphans = unused.filter((asset) => asset.uploadedAt.getTime() <= cutoff);
  return { orphans, keptRecent: unused.length - orphans.length };
}
