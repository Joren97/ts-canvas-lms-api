export interface CanvasClientOptions {
  baseUrl: string;
  accessToken: string;
  fetch?: typeof fetch;
  /** Maximum requests per second. Defaults to 10. */
  maxRequestsPerSecond?: number;
}

export type QueryValue = string | number | boolean | null | undefined | readonly (string | number | boolean)[];
export type QueryParams = Readonly<Record<string, QueryValue>>;
