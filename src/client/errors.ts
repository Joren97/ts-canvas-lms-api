export class CanvasError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText = '',
    public readonly requestId?: string,
    public readonly retryAfter?: number,
  ) {
    super(`Canvas HTTP error ${status}${statusText ? `: ${statusText}` : ''}`);
    this.name = 'CanvasError';
  }
}
