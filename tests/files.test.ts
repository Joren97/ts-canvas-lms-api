import { describe, expect, it, vi } from 'vitest';
import { CanvasClient } from '../src/index.js';

const options = { baseUrl: 'https://canvas.example.edu', accessToken: 'secret-token', maxRequestsPerSecond: 1000 };

describe('files.uploadToCourse', () => {
  it('uses the documented three-step upload and keeps credentials off the signed destination', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        upload_url: 'https://upload.example.net/signed?signature=opaque',
        upload_params: { key: 'courses/42/image.svg', policy: 'signed-policy' },
      })))
      .mockResolvedValueOnce(new Response(null, {
        status: 303,
        headers: { Location: 'https://canvas.example.edu/api/v1/files/123/create_success?uuid=opaque' },
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        id: 123, display_name: 'image.svg', url: 'https://canvas.example.edu/files/123/download', size: 18,
      })));
    const canvas = new CanvasClient({ ...options, fetch });
    const image = new Blob(['<svg></svg>'], { type: 'image/svg+xml' });

    const uploaded = await canvas.files.uploadToCourse(42, image, { name: 'image.svg', content_type: 'image/svg+xml' });
    const previewUrl = canvas.files.getInlinePreviewUrl(42, uploaded.id);

    expect(uploaded).toMatchObject({ id: 123, display_name: 'image.svg' });
    expect(previewUrl).toBe('/courses/42/files/123/preview');

    const [initInput, initRequest] = fetch.mock.calls[0] ?? [];
    expect(new URL(String(initInput)).pathname).toBe('/api/v1/courses/42/files');
    expect(initRequest?.method).toBe('POST');
    expect(new Headers(initRequest?.headers).get('Authorization')).toBe('Bearer secret-token');
    const [uploadInput, uploadRequest] = fetch.mock.calls[1] ?? [];
    expect(String(uploadInput)).toBe('https://upload.example.net/signed?signature=opaque');
    expect(uploadRequest?.method).toBe('POST');
    expect(new Headers(uploadRequest?.headers).has('Authorization')).toBe(false);
    const uploadBody = uploadRequest?.body as FormData;
    expect(uploadBody.get('key')).toBe('courses/42/image.svg');
    expect(uploadBody.get('policy')).toBe('signed-policy');
    expect(uploadBody.get('file')).toBeInstanceOf(Blob);
    expect([...uploadBody.keys()].at(-1)).toBe('file');
    const [finishInput, finishRequest] = fetch.mock.calls[2] ?? [];
    expect(new URL(String(finishInput)).pathname).toBe('/api/v1/files/123/create_success');
    expect(finishRequest?.method).toBe('GET');
    expect(new Headers(finishRequest?.headers).get('Authorization')).toBe('Bearer secret-token');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('encodes course and file IDs in the inline preview route', () => {
    const canvas = new CanvasClient(options);
    expect(canvas.files.getInlinePreviewUrl('course/42', 'file/123'))
      .toBe('/courses/course%2F42/files/file%2F123/preview');
  });

  it('does not send credentials to an untrusted upload completion location', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        upload_url: 'https://upload.example.net/signed', upload_params: {},
      })))
      .mockResolvedValueOnce(new Response(null, {
        status: 303, headers: { Location: 'https://other.example.net/steal-token' },
      }));
    const canvas = new CanvasClient({ ...options, fetch });

    await expect(canvas.files.uploadToCourse(42, new Blob(['data']), {
      name: 'image.png', content_type: 'image/png',
    })).rejects.toThrow('Untrusted Canvas URL');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(new Headers(fetch.mock.calls[1]?.[1]?.headers).has('Authorization')).toBe(false);
  });
});
