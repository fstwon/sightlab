import 'server-only';

import { del, list } from '@vercel/blob';

import type { AssetFolder } from './asset-pathname';

// Blob에 올려 둔 이미지 하나
export type StoredAsset = {
  pathname: string;
  url: string;
  uploadedAt: Date;
};

// 폴더 안의 이미지를 모두 가져온다. list는 고급 작업 한도(Hobby 월 2,000)에 들어가므로 부르는 쪽이 횟수를 아낀다.
// 한 번에 최대 1,000개씩 오므로 cursor를 따라 끝까지 읽는다.
export async function listStoredAssets(folder: AssetFolder, token: string): Promise<StoredAsset[]> {
  const assets: StoredAsset[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: `${folder}/`, token, ...(cursor ? { cursor } : {}) });
    for (const blob of page.blobs) {
      assets.push({ pathname: blob.pathname, url: blob.url, uploadedAt: blob.uploadedAt });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return assets;
}

// 이미지를 한 번의 요청으로 지운다. 삭제는 요금에 들어가지 않는다 (Vercel Blob 요금 문서).
export async function deleteStoredAssets(urls: string[], token: string): Promise<void> {
  if (urls.length === 0) return;
  await del(urls, { token });
}
