import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { NoteEntry, ProjectSummary, StoredAsset } from '@/shared/api';
import { toAssetPathname } from '@/shared/api/asset-storage/asset-pathname';

// 서버 전용 표시와 외부 서비스(Notion·Blob)는 가짜로 바꾼다. 이름 규칙(toAssetPathname)은 실제 것을 쓴다.
vi.mock('server-only', () => ({}));
vi.mock('@/shared/config/index.server', () => ({ getBlobToken: vi.fn() }));
vi.mock('@/entities/note/index.server', async () => ({
  getNoteImageUrls: (await import('@/entities/note/lib/replace-note-images')).getNoteImageUrls,
}));
vi.mock('@/shared/api', async () => ({
  toAssetPathname: (await import('@/shared/api/asset-storage/asset-pathname')).toAssetPathname,
  getPublishedNoteEntries: vi.fn(),
  getPublishedProjects: vi.fn(),
  getNoteMarkdown: vi.fn(),
  listStoredAssets: vi.fn(),
  deleteStoredAssets: vi.fn(),
}));

const { getBlobToken } = await import('@/shared/config/index.server');
const api = await import('@/shared/api');
const { cleanupAssets } = await import('./cleanup-assets');

const NOW = new Date('2026-12-01T00:00:00Z');
const OLD = new Date('2026-10-01T00:00:00Z');
const NOTE_IMAGE = 'https://prod-files-secure.s3.amazonaws.com/ws/note-file/a.png?sig=1';
const PREVIEW = 'https://prod-files-secure.s3.amazonaws.com/ws/preview-file/p.png?sig=2';

function stored(pathname: string, uploadedAt = OLD): StoredAsset {
  return { pathname, url: `https://blob.example/${pathname}`, uploadedAt };
}

const usedNote = stored(toAssetPathname('notes', NOTE_IMAGE) ?? '');
const usedPreview = stored(toAssetPathname('projects', PREVIEW) ?? '');
const orphan = stored('notes/0000000000000000.png');

beforeEach(() => {
  vi.mocked(getBlobToken).mockReturnValue('token');
  vi.mocked(api.getPublishedNoteEntries).mockResolvedValue([
    { summary: { id: 'note-1' } } as NoteEntry,
  ]);
  vi.mocked(api.getPublishedProjects).mockResolvedValue([
    { preview: { name: 'p.png', url: PREVIEW } } as ProjectSummary,
    { preview: null } as ProjectSummary,
  ]);
  vi.mocked(api.getNoteMarkdown).mockResolvedValue(`글\n\n<image source="${NOTE_IMAGE}" />`);
  vi.mocked(api.listStoredAssets).mockImplementation((folder) =>
    Promise.resolve(folder === 'notes' ? [usedNote, orphan] : [usedPreview]),
  );
  vi.mocked(api.deleteStoredAssets).mockReset();
});

describe('Blob 이미지 정리', () => {
  it('공개된 글·프로젝트가 쓰지 않는 이미지만 지운다', async () => {
    const result = await cleanupAssets({ dryRun: false, now: NOW });

    expect(api.deleteStoredAssets).toHaveBeenCalledWith([orphan.url], 'token');
    expect(result).toEqual({
      dryRun: false,
      referenced: 2,
      stored: 3,
      keptRecent: 0,
      deleted: [orphan.pathname],
    });
  });

  it('dryRun이면 지우지 않고 목록만 돌려준다', async () => {
    const result = await cleanupAssets({ dryRun: true, now: NOW });

    expect(api.deleteStoredAssets).not.toHaveBeenCalled();
    expect(result?.deleted).toEqual([orphan.pathname]);
  });

  it('Notion 조회가 실패하면 아무것도 지우지 않는다', async () => {
    vi.mocked(api.getNoteMarkdown).mockRejectedValue(new Error('Notion 오류'));

    await expect(cleanupAssets({ dryRun: false, now: NOW })).rejects.toThrow('Notion 오류');
    expect(api.deleteStoredAssets).not.toHaveBeenCalled();
  });

  it('Blob 토큰이 없으면(로컬) 아무것도 하지 않는다', async () => {
    vi.mocked(getBlobToken).mockReturnValue(undefined);

    await expect(cleanupAssets({ dryRun: false, now: NOW })).resolves.toBeNull();
    expect(api.listStoredAssets).not.toHaveBeenCalled();
  });
});
