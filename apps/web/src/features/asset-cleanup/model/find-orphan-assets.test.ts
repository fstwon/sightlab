import { describe, expect, it } from 'vitest';

import type { StoredAsset } from '@/shared/api';

import { findOrphanAssets } from './find-orphan-assets';

const NOW = new Date('2026-12-01T00:00:00Z');

function asset(pathname: string, daysAgo: number): StoredAsset {
  return {
    pathname,
    url: `https://store.public.blob.vercel-storage.com/${pathname}`,
    uploadedAt: new Date(NOW.getTime() - daysAgo * 24 * 60 * 60 * 1000),
  };
}

describe('쓰지 않는 Blob 이미지 고르기', () => {
  it('지금 쓰는 이미지는 오래됐어도 남긴다', () => {
    const result = findOrphanAssets([asset('notes/a.png', 100)], new Set(['notes/a.png']), NOW);
    expect(result).toEqual({ orphans: [], keptRecent: 0 });
  });

  it('쓰지 않고 올린 지 7일이 지난 이미지만 고른다', () => {
    const old = asset('notes/old.png', 8);
    const exactlySeven = asset('notes/seven.png', 7);
    const recent = asset('projects/recent.png', 2);

    const result = findOrphanAssets([old, exactlySeven, recent], new Set(), NOW);

    expect(result.orphans).toEqual([old, exactlySeven]);
    expect(result.keptRecent).toBe(1);
  });

  it('유예 기간을 바꿀 수 있다', () => {
    const result = findOrphanAssets([asset('notes/a.png', 2)], new Set(), NOW, 1);
    expect(result.orphans).toHaveLength(1);
  });
});
