import { HttpClient } from './http-client.js';
import type { CanvasClientOptions } from '../types/index.js';
export class CanvasClient {
  readonly http: HttpClient;
  constructor(options: CanvasClientOptions) { this.http = new HttpClient(options); }
}
