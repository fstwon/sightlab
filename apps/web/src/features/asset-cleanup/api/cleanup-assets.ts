import 'server-only';

import { getNoteImageUrls } from '@/entities/note/index.server';
import {
  type AssetFolder,
  deleteStoredAssets,
  getNoteMarkdown,
  getPublishedNoteEntries,
  getPublishedProjects,
  listStoredAssets,
  toAssetPathname,
} from '@/shared/api';
import { getBlobToken } from '@/shared/config/index.server';

import { findOrphanAssets } from '../model/find-orphan-assets';

// Notion 요청 한도(초당 평균 3번)에 맞춰 노트 본문을 3개씩 받는다.
const NOTION_CONCURRENCY = 3;

const FOLDERS: AssetFolder[] = ['notes', 'projects'];

export type CleanupResult = {
  dryRun: boolean;
  // 지금 공개된 글·프로젝트가 쓰는 이미지 수
  referenced: number;
  // Blob에 있는 이미지 수
  stored: number;
  // 쓰지 않지만 올린 지 얼마 안 돼 남긴 이미지 수
  keptRecent: number;
  // 지운(dryRun이면 지울) 이미지 이름
  deleted: string[];
};

async function mapInBatches<T, R>(
  items: T[],
  size: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let index = 0; index < items.length; index += size) {
    results.push(...(await Promise.all(items.slice(index, index + size).map(fn))));
  }
  return results;
}

// 지금 공개된 노트 본문·프로젝트 미리보기가 쓰는 Blob 이름. 복사할 때와 같은 이름 규칙(toAssetPathname)을 쓴다.
// 캐시 층(entities/*/api)을 거치지 않고 Notion을 바로 읽는다: 캐시 함수는 이미지를 복사(업로드)하고,
// 정리는 캐시가 아닌 지금의 Notion을 기준으로 해야 한다.
// 조회가 하나라도 실패하면 예외를 그대로 던진다 (빠진 글의 이미지를 지우지 않도록 아무것도 지우지 않는다).
async function collectReferenced(now: Date): Promise<Set<string>> {
  const [entries, projects] = await Promise.all([
    getPublishedNoteEntries(now),
    getPublishedProjects(now),
  ]);
  const noteImageUrls = await mapInBatches(entries, NOTION_CONCURRENCY, async (entry) =>
    getNoteImageUrls(await getNoteMarkdown(entry.summary.id)),
  );

  const pathnames = [
    ...noteImageUrls.flat().map((url) => toAssetPathname('notes', url)),
    ...projects.map((project) =>
      project.preview ? toAssetPathname('projects', project.preview.url) : null,
    ),
  ];
  return new Set(pathnames.filter((pathname) => pathname !== null));
}

// 공개된 글·프로젝트가 더 이상 쓰지 않는 Blob 이미지를 지운다 (D4-5, 하루 1회 Vercel Cron).
// dryRun이면 지우지 않고 지울 목록만 돌려준다. Blob 토큰이 없으면(로컬) null.
export async function cleanupAssets({
  dryRun,
  now = new Date(),
}: {
  dryRun: boolean;
  now?: Date;
}): Promise<CleanupResult | null> {
  const token = getBlobToken();
  if (!token) return null;

  const referenced = await collectReferenced(now);
  const stored = (
    await Promise.all(FOLDERS.map((folder) => listStoredAssets(folder, token)))
  ).flat();
  const { orphans, keptRecent } = findOrphanAssets(stored, referenced, now);

  if (!dryRun) {
    await deleteStoredAssets(
      orphans.map((asset) => asset.url),
      token,
    );
  }

  return {
    dryRun,
    referenced: referenced.size,
    stored: stored.length,
    keptRecent,
    deleted: orphans.map((asset) => asset.pathname),
  };
}
