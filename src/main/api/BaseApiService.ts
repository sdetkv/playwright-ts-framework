import { test, type APIRequestContext, type APIResponse } from '@playwright/test';
import { getLogger } from '../utils/logger';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Normalized result of one API call. `body` is parsed JSON when possible, otherwise raw text. */
export interface ApiResult<T> {
  method: HttpMethod;
  url: string;
  status: number;
  ok: boolean;
  headers: Record<string, string>;
  body: T;
  durationMs: number;
}

const log = getLogger('api');

/**
 * Base class for API services. Owns the HTTP verbs, response normalization, logging, and
 * Allure attachments of each request and response. Subclasses supply a resource path and
 * domain-level methods, and never handle HTTP details.
 *
 * @typeParam T    the resource shape returned by the server
 * @typeParam TNew the payload shape accepted by create and replace
 */
export abstract class BaseApiService<T, TNew = Partial<T>> {
  /**
   * @param context  a dedicated APIRequestContext, owned and disposed by the caller
   * @param resource the resource path, starting with "/", e.g. "/posts"
   */
  protected constructor(
    protected readonly context: APIRequestContext,
    private readonly resource: string,
  ) {}

  /** GET {resource} */
  list(): Promise<ApiResult<T[]>> {
    return this.send<T[]>('GET', this.resource);
  }

  /** GET {resource}/{id} */
  getById(id: number): Promise<ApiResult<T>> {
    return this.send<T>('GET', `${this.resource}/${id}`);
  }

  /** POST {resource} */
  create(body: TNew): Promise<ApiResult<T>> {
    return this.send<T>('POST', this.resource, body);
  }

  /** PUT {resource}/{id}: full replacement. */
  replace(id: number, body: TNew): Promise<ApiResult<T>> {
    return this.send<T>('PUT', `${this.resource}/${id}`, body);
  }

  /** PATCH {resource}/{id}: partial update. */
  update(id: number, body: Partial<TNew>): Promise<ApiResult<T>> {
    return this.send<T>('PATCH', `${this.resource}/${id}`, body);
  }

  /** DELETE {resource}/{id} */
  remove(id: number): Promise<ApiResult<unknown>> {
    return this.send<unknown>('DELETE', `${this.resource}/${id}`);
  }

  /**
   * Sends one request inside a Playwright step and attaches the full exchange to the test report.
   * Must be called from inside a test, because attachments use test.info().
   */
  protected send<R>(method: HttpMethod, path: string, body?: unknown): Promise<ApiResult<R>> {
    return test.step(`${method} ${path}`, async () => {
      const started = Date.now();
      const response: APIResponse = await this.context.fetch(path, { method, data: body });
      const raw = await response.text();

      const result: ApiResult<R> = {
        method,
        url: response.url(),
        status: response.status(),
        ok: response.ok(),
        headers: response.headers(),
        body: parseBody<R>(raw),
        durationMs: Date.now() - started,
      };

      log.info(`${method} ${result.url} -> ${result.status} (${result.durationMs} ms)`);
      await attachExchange(method, path, body, result);
      return result;
    });
  }
}

/** Parses a response body as JSON, falling back to the raw text for non-JSON responses. */
function parseBody<R>(raw: string): R {
  if (raw.trim() === '') {
    return undefined as R;
  }
  try {
    return JSON.parse(raw) as R;
  } catch {
    return raw as unknown as R;
  }
}

/** Attaches the request and response to the current test as JSON, shown in the Allure report. */
async function attachExchange<R>(
  method: HttpMethod,
  path: string,
  requestBody: unknown,
  result: ApiResult<R>,
): Promise<void> {
  const payload = JSON.stringify(
    {
      request: { method, path, body: requestBody ?? null },
      response: {
        status: result.status,
        headers: result.headers,
        body: result.body ?? null,
        durationMs: result.durationMs,
      },
    },
    null,
    2,
  );
  await test.info().attach(`${method} ${path}`, { body: payload, contentType: 'application/json' });
}
