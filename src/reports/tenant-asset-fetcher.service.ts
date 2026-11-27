import { BadGatewayException, Injectable, Logger } from '@nestjs/common';

const FETCH_TIMEOUT_MS = 10_000;

interface FetchedAsset {
  contentType: string;
  body: Buffer;
}

/**
 * Downloads tenant templates/images from the presigned URLs the caller sends. The caller gives every
 * upload a fresh object key, so an object's content never changes and the URL without its signature
 * query string is a safe cache key across requests (the signature itself changes per request).
 */
@Injectable()
export class TenantAssetFetcherService {
  private readonly logger = new Logger(TenantAssetFetcherService.name);
  private readonly cache = new Map<string, Promise<FetchedAsset>>();

  async getText(url: string): Promise<string> {
    return (await this.fetch(url)).body.toString('utf-8');
  }

  async getDataUri(url: string): Promise<string> {
    const { contentType, body } = await this.fetch(url);
    return `data:${contentType};base64,${body.toString('base64')}`;
  }

  private fetch(url: string): Promise<FetchedAsset> {
    const cacheKey = url.split('?')[0];
    let pending = this.cache.get(cacheKey);
    if (!pending) {
      pending = this.download(url, cacheKey);
      this.cache.set(cacheKey, pending);
      // Don't cache failures, so the next request retries.
      pending.catch(() => this.cache.delete(cacheKey));
    }
    return pending;
  }

  private async download(url: string, cacheKey: string): Promise<FetchedAsset> {
    let response: Response;
    try {
      response = await fetch(url, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch (err) {
      throw new BadGatewayException(
        `Failed to fetch tenant asset ${cacheKey}: ${err.message}`,
      );
    }
    if (!response.ok) {
      throw new BadGatewayException(
        `Failed to fetch tenant asset ${cacheKey}: HTTP ${response.status}`,
      );
    }
    const body = Buffer.from(await response.arrayBuffer());
    this.logger.log(`Fetched tenant asset ${cacheKey} (${body.length} bytes)`);
    return {
      contentType:
        response.headers.get('content-type') ?? 'application/octet-stream',
      body,
    };
  }
}
