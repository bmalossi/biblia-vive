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

  it('deduplicates in-flight calls so only a single supabase query is executed for concurrent callers', async () => {
    let resolveQuery: (val: any) => void;
    const queryPromise = new Promise((resolve) => {
      resolveQuery = resolve;
    });

    const inMock = vi.fn().mockReturnValue(queryPromise);
    const selectMock = vi.fn().mockReturnValue({ in: inMock });
    const fromMock = vi.fn().mockReturnValue({ select: selectMock });
    (supabase.from as any) = fromMock;

    // Dispara 4 chamadas concorrentes simultâneas (como ocorre no carregamento da página por Layout, HomePage, etc.)
    const call1 = getMemorialAppConfig(true); // inicia a requisição
    const call2 = getMemorialAppConfig();     // deve compartilhar a promessa em voo
    const call3 = getMemorialAppConfig();     // deve compartilhar a promessa em voo
    const call4 = getMemorialAppConfig();     // deve compartilhar a promessa em voo

    // Conclui a resposta do Supabase
    resolveQuery!({
      data: [
        { key: 'memorial_app_enabled', value: true },
        { key: 'memorial_app_apk_url', value: '/downloads/custom.apk' },
        { key: 'memorial_app_version', value: '2.0.0' },
      ],
      error: null,
    });

    const [res1, res2, res3, res4] = await Promise.all([call1, call2, call3, call4]);

    expect(res1.version).toBe('2.0.0');
    expect(res2.version).toBe('2.0.0');
    expect(res3.version).toBe('2.0.0');
    expect(res4.version).toBe('2.0.0');

    // Comprova a otimização: uma única consulta executada na tabela app_config
    expect(fromMock).toHaveBeenCalledTimes(1);
  });
});
