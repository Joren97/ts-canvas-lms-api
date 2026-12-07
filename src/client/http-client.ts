import { CanvasError } from './errors.js';
import { getNextPage } from './pagination.js';
import type { CanvasClientOptions, QueryParams } from '../types/index.js';

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  query?: QueryParams;
  body?: unknown;
}

function appendQuery(url: URL, query?: QueryParams): void {
  if (!query) return;
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, String(item));
    } else {
      url.searchParams.set(key, String(value));
    }
  }
}

function retryDelay(response: Response): number | undefined {
  const raw = response.headers.get('Retry-After');
  if (!raw) return undefined;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(raw);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

export class HttpClient {
  private readonly base: URL;
  private readonly fetcher: typeof fetch;
  private readonly minimumInterval: number;
  private nextRequestAt = 0;

  constructor(private readonly options: CanvasClientOptions) {
    this.base = new URL(options.baseUrl);
    if (this.base.protocol !== 'https:' || this.base.username || this.base.password || this.base.search || this.base.hash) {
      throw new Error('Use an HTTPS Canvas URL without credentials, query, or fragment');
    }
    if (!options.accessToken || /[\r\n]/.test(options.accessToken)) throw new Error('A valid Canvas access token is required');
    const rate = options.maxRequestsPerSecond ?? 10;
    if (!Number.isFinite(rate) || rate <= 0) throw new Error('maxRequestsPerSecond must be greater than zero');
    this.minimumInterval = 1000 / rate;
    this.fetcher = options.fetch ?? globalThis.fetch;
  }

  async request(path: string | URL, init: RequestOptions = {}): Promise<Response> {
    const url = path instanceof URL ? new URL(path) : new URL(path, this.base);
    if (url.origin !== this.base.origin || !url.pathname.startsWith(this.base.pathname.replace(/\/$/, '') + '/')) {
      throw new Error('Untrusted Canvas URL');
    }
    appendQuery(url, init.query);
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${this.options.accessToken}`);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');
    let body = init.body;
    if (body !== undefined && typeof body !== 'string' && !(body instanceof FormData) && !(body instanceof URLSearchParams) && !(body instanceof Blob) && !(body instanceof ArrayBuffer)) {
      body = JSON.stringify(body);
      if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    }
    await this.waitForRequestSlot();
    let response: Response;
    try {
      response = await this.fetcher(url, { ...init, body: body as BodyInit | null | undefined, headers, redirect: 'error' });
    } catch (error) {
      throw new Error(`Canvas request failed: ${error instanceof Error ? error.message : 'network error'}`);
    }
    if (!response.ok) {
      throw new CanvasError(response.status, response.statusText, response.headers.get('X-Request-Id') ?? undefined, retryDelay(response));
    }
    return response;
  }

  /** Upload file bytes to Canvas's signed destination without forwarding the Canvas bearer token. */
  async uploadToSignedUrl(
    uploadUrl: string,
    uploadParams: Readonly<Record<string, string>>,
    file: Blob,
    filename: string,
  ): Promise<Response> {
    const target = new URL(uploadUrl);
    if (target.protocol !== 'https:' || target.username || target.password || target.hash) {
      throw new Error('Canvas returned an invalid signed file upload URL');
    }

    const form = new FormData();
    for (const [key, value] of Object.entries(uploadParams)) form.append(key, value);
    form.append('file', file, filename);

    await this.waitForRequestSlot();
    let response: Response;
    try {
      response = await this.fetcher(target, { method: 'POST', body: form, redirect: 'manual' });
    } catch {
      throw new Error('Canvas file upload to the signed destination failed');
    }

    const location = response.headers.get('Location');
    if (!(response.status === 201 || (response.status >= 300 && response.status < 400)) || !location) {
      throw new CanvasError(response.status, response.statusText, response.headers.get('X-Request-Id') ?? undefined, retryDelay(response));
    }

    // The returned location is expected to point back to this Canvas origin. request() checks
    // the configured origin/base-path boundary before attaching credentials.
    return await this.request(new URL(location, target), { method: 'GET' });
  }

  async get<T>(path: string, query?: QueryParams): Promise<T> {
    const response = await this.request(path, { method: 'GET', query });
    return await response.json() as T;
  }

  private async waitForRequestSlot(): Promise<void> {
    const delay = this.nextRequestAt - Date.now();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    this.nextRequestAt = Date.now() + this.minimumInterval;
  }

  async *paginate<T>(path: string, query?: QueryParams): AsyncGenerator<T, void, undefined> {
    let url = new URL(path, this.base);
    appendQuery(url, query);
    while (true) {
      const response = await this.request(url);
      const page: unknown = await response.json();
      if (!Array.isArray(page)) throw new TypeError('Canvas paginated response must be a JSON array');
      for (const item of page as T[]) yield item;
      const next = getNextPage(response.headers.get('Link'), url);
      if (!next) return;
      if (next.origin !== this.base.origin || !next.pathname.startsWith(this.base.pathname.replace(/\/$/, '') + '/')) {
        throw new Error('Untrusted Canvas pagination URL');
      }
      url = next;
    }
  }
}
