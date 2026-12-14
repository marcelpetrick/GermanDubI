import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api, ApiError } from './client';

describe('the HTTP client', () => {
  const request = vi.fn<typeof fetch>();
  const source = 'https://www.youtube.com/watch?v=abcdefghijk';

  beforeEach(() => {
    request.mockReset();
    vi.stubGlobal('fetch', request);
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each([undefined, null, 'de_DE-voice'])('creates a project with voice %s', async (voice) => {
    request.mockResolvedValue(Response.json({ id: 'my-project' }, { status: 201 }));

    await expect(api.createProject(source, voice)).resolves.toEqual({ id: 'my-project' });

    const [url, options] = request.mock.calls[0]!;
    expect(url).toBe('/api/v1/projects');
    expect(options?.method).toBe('POST');
    expect(new Headers(options?.headers).get('Content-Type')).toBe('application/json');
    expect(options?.body).toBe(JSON.stringify(voice ? { url: source, voice } : { url: source }));
  });

  it('lets a segment edit explicitly request regeneration', async () => {
    request.mockResolvedValue(Response.json({ id: 'my-segment' }));

    await api.updateSegment('my-project', 'my-segment', { translation: 'Hallo' }, true);

    expect(request).toHaveBeenCalledWith(
      '/api/v1/projects/my-project/segments/my-segment?regenerate=true',
      expect.objectContaining({ method: 'PATCH', body: '{"translation":"Hallo"}' }),
    );
  });

  it('accepts a successful delete with no response body', async () => {
    request.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(api.deleteProject('my-project')).resolves.toBeUndefined();

    const [url, options] = request.mock.calls[0]!;
    expect(url).toBe('/api/v1/projects/my-project');
    expect(options?.method).toBe('DELETE');
    expect(new Headers(options?.headers).has('Content-Type')).toBe(false);
  });

  it('preserves the server error code and details on a JSON response', async () => {
    request.mockResolvedValue(
      Response.json(
        { code: 'invalid_source', message: 'Invalid source', details: { field: 'url' } },
        { status: 422 },
      ),
    );

    const rejection = api.createProject(source);
    await expect(rejection).rejects.toBeInstanceOf(ApiError);
    await expect(rejection).rejects.toMatchObject({
      code: 'invalid_source',
      message: 'Invalid source',
      status: 422,
      details: { field: 'url' },
    });
  });

  it('reports the HTTP status when an upstream error is plain text', async () => {
    request.mockResolvedValue(
      new Response('unusable body', { status: 502, statusText: 'Bad Gateway' }),
    );

    await expect(api.latestRun('my-project')).rejects.toMatchObject({
      code: 'unknown_error',
      message: '502 Bad Gateway',
      status: 502,
      details: {},
    });
  });

  it('escapes identifiers in voice sample URLs', () => {
    expect(api.voiceSampleUrl('Klara/Studio #1')).toBe(
      '/api/v1/voices/Klara%2FStudio%20%231/sample',
    );
  });
});
