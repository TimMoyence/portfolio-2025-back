import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { Agent, fetch, type Headers, type Response } from 'undici';
import { AUDIT_AUTOMATION_CONFIG } from '../../../../domain/token';
import {
  assertSafeHttpUrl,
  resoudreVersUneAdressePublique,
} from './ssrf-guard.util';
import type { AuditAutomationConfig } from '../../pipeline/audit.config';
import { withHardTimeout } from '../../../../../../common/infrastructure/llm/llm-execution.guardrails';

const REDIRECT_STATUS_CODES = new Set([301, 302, 303, 307, 308]);

interface SautHttp {
  statusCode: number;
  headers: Record<string, string>;
  ttfbMs: number;
  location: string | null;
  body: string | null;
}

export interface SafeFetchResult {
  requestedUrl: string;
  finalUrl: string;
  redirectChain: string[];
  statusCode: number;
  headers: Record<string, string>;
  body: string | null;
  ttfbMs: number;
  totalMs: number;
  contentLength: number | null;
}

export interface Visite {
  readonly poidsMax: number;
  readonly signal: AbortSignal;
  readonly verifierLeSaut: (url: URL) => void;
}

const CONNEXION_MAX_MS = 3000;

@Injectable()
export class SafeFetchService implements OnModuleDestroy {
  private readonly connexionsPubliques = new Agent({
    connect: { lookup: resoudreVersUneAdressePublique },
  });
  private readonly connexionsDeVisite = new Agent({
    connect: {
      lookup: resoudreVersUneAdressePublique,
      timeout: CONNEXION_MAX_MS,
    },
  });

  constructor(
    @Inject(AUDIT_AUTOMATION_CONFIG)
    private readonly config: AuditAutomationConfig,
  ) {}

  async onModuleDestroy(): Promise<void> {
    await Promise.all([
      this.connexionsPubliques.close(),
      this.connexionsDeVisite.close(),
    ]);
  }

  async fetchText(
    url: string,
    maxBytes: number = this.config.textMaxBytes,
  ): Promise<SafeFetchResult> {
    return this.suivre(url, (saut) =>
      withHardTimeout(`Fetch ${saut}`, this.config.fetchTimeoutMs, (signal) =>
        this.fetchOnce(saut, maxBytes, signal, this.connexionsPubliques),
      ),
    );
  }

  async visiter(
    url: string,
    { poidsMax, signal, verifierLeSaut }: Visite,
  ): Promise<SafeFetchResult> {
    return this.suivre(
      url,
      (saut) => this.fetchOnce(saut, poidsMax, signal, this.connexionsDeVisite),
      verifierLeSaut,
    );
  }

  private async suivre(
    targetUrl: string,
    lire: (url: string) => Promise<SautHttp>,
    verifierLeSaut?: (url: URL) => void,
  ): Promise<SafeFetchResult> {
    const redirectChain: string[] = [];
    let currentUrl = new URL(targetUrl);
    let finalResponse: SafeFetchResult | null = null;
    const globalStart = performance.now();

    for (let hop = 0; hop <= this.config.maxRedirects; hop += 1) {
      verifierLeSaut?.(currentUrl);
      await assertSafeHttpUrl(currentUrl);
      const url = currentUrl.toString();
      const saut = await lire(url);

      if (saut.location !== null) {
        redirectChain.push(url);
        currentUrl = new URL(saut.location, currentUrl);
        continue;
      }

      finalResponse = {
        requestedUrl: targetUrl,
        finalUrl: url,
        redirectChain,
        statusCode: saut.statusCode,
        headers: saut.headers,
        body: saut.body,
        ttfbMs: saut.ttfbMs,
        totalMs: performance.now() - globalStart,
        contentLength: this.parseContentLength(saut.headers['content-length']),
      };
      break;
    }

    if (!finalResponse) {
      throw new Error(
        `Too many redirects (>${this.config.maxRedirects}) for ${targetUrl}`,
      );
    }

    return finalResponse;
  }

  private async fetchOnce(
    url: string,
    maxBytes: number,
    signal: AbortSignal,
    connexions: Agent,
  ): Promise<SautHttp> {
    const debut = performance.now();
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      signal,
      dispatcher: connexions,
      headers: {
        'user-agent':
          'AsiliAuditBot/1.0 (+https://asilidesign.fr; contact=admin@asilidesign.fr)',
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    const ttfbMs = performance.now() - debut;
    const headers = this.normalizeHeaders(response.headers);
    const location =
      REDIRECT_STATUS_CODES.has(response.status) && headers.location
        ? headers.location
        : null;
    const saut = { statusCode: response.status, headers, ttfbMs, location };

    if (location !== null) {
      await response.body?.cancel();
      return { ...saut, body: null };
    }
    return {
      ...saut,
      body: await this.readBodyWithLimit(response, maxBytes),
    };
  }

  private async readBodyWithLimit(
    response: Response,
    maxBytes: number,
  ): Promise<string> {
    if (!response.body) {
      return '';
    }

    const reader = (response.body as ReadableStream<Uint8Array>).getReader();
    const decoder = new TextDecoder();
    let total = 0;
    const chunks: string[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(`Response body exceeds max allowed size (${maxBytes})`);
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }

    chunks.push(decoder.decode());
    return chunks.join('');
  }

  private normalizeHeaders(headers: Headers): Record<string, string> {
    const normalized: Record<string, string> = {};
    headers.forEach((value, key) => {
      normalized[key.toLowerCase()] = value;
    });
    return normalized;
  }

  private parseContentLength(raw: string | undefined): number | null {
    if (!raw) return null;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : null;
  }
}
