import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  DEFAULT_MEMORIAL_APP_CONFIG,
  getMemorialAppConfig,
  updateMemorialAppConfig,
} from '@/lib/appConfig';
import { supabase } from '@/lib/supabase';

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('Memorial App Config in appConfig.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns default fallback config when Supabase returns an error', async () => {
    (supabase.from as any).mockReturnValue({
      select: vi.fn().mockReturnValue({
        in: vi.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database connection error' },
        }),
      }),
    });

    const config = await getMemorialAppConfig(true);
    expect(config).toEqual(DEFAULT_MEMORIAL_APP_CONFIG);
    expect(config.enabled).toBe(true);
    expect(config.apkUrl).toBe('/downloads/memorial.apk');
    expect(config.version).toBe('1.0.0');
  });

  it('correctly maps remote values from app_config', async () => {
    (supabase.from as any).mockReturnValue({
      select: vi.fn().mockReturnValue({
        in: vi.fn().mockResolvedValue({
          data: [
            { key: 'memorial_app_enabled', value: true },
            { key: 'memorial_app_apk_url', value: 'https://r2.bibliavive.com.br/memorial-v1.1.0.apk' },
            { key: 'memorial_app_version', value: '1.1.0' },
          ],
          error: null,
        }),
      }),
    });

    const config = await getMemorialAppConfig(true);
    expect(config.enabled).toBe(true);
    expect(config.apkUrl).toBe('https://r2.bibliavive.com.br/memorial-v1.1.0.apk');
    expect(config.version).toBe('1.1.0');
  });

  it('upserts updated values to supabase', async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    (supabase.from as any).mockReturnValue({
      upsert: upsertMock,
    });

    const res = await updateMemorialAppConfig({
      version: '1.2.0',
      apkUrl: 'https://example.com/app.apk',
    });

    expect(res.success).toBe(true);
    expect(upsertMock).toHaveBeenCalledWith([
      { key: 'memorial_app_apk_url', value: 'https://example.com/app.apk' },
      { key: 'memorial_app_version', value: '1.2.0' },
    ]);
  });
});
