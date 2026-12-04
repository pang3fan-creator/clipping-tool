import { env } from 'cloudflare:workers';
import { createRuntimeConfigReporter } from '@/env/runtime-config';
import { withResponseSecurityHeaders } from '@/lib/response-headers';
// DO NOT DELETE THIS FILE!!!
// This file is a good smoke test to make sure the custom server entry is working
import { logOperationalEvent } from '@/lib/observability';
import handler from '@tanstack/react-start/server-entry';
import { localeMiddleware } from '@/locale/middleware';
import { getUnavailableContentRedirect } from '@/lib/content-links';
import { serverEnv } from '@/env/server';
import { websiteConfig } from '@/config/website';
import {
  MULTIPART_OVERHEAD_BYTES,
  withRequestBodyLimit,
} from '@/lib/request-body';
import { DEFAULT_MAX_FILE_SIZE } from '@/storage/constants';
import {
  getTrustedExtensionOrigins,
  getTrustedOrigins,
  isTrustedExtensionOrigin,
} from '@/auth/trusted-origins';

/**
 * TanStack Start server entry
 * https://github.com/backpine/tanstack-start-on-cloudflare/blob/main/src/server.ts
 */
logOperationalEvent.info(
  "[server-entry]: using custom server entry in 'src/server.ts'"
);

/**
 * CORS support for the browser extension (mkext-template).
 * Extension requests arrive with `Origin: chrome-extension://<id>`. We only add
 * CORS headers for that origin so normal web/SSR traffic is completely unaffected.
 * Bearer-token auth is used (not cookies), so credentials are not required.
 */
const trustedExtensionOrigins = getTrustedExtensionOrigins(
  getTrustedOrigins(serverEnv.BETTER_AUTH_TRUSTED_ORIGINS)
);

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Expose-Headers': 'set-auth-token',
    Vary: 'Origin',
  };
}

const reportRuntimeConfig = createRuntimeConfigReporter((issues) => {
  logOperationalEvent.warn('Runtime configuration issues:', issues);
});

export default {
  async fetch(request: Request) {
    // www 统一 301 到裸域：两个 host 都能打开会导致重复收录。
    // 放在最前面，www 请求不进入后面的中间件和 SSR。
    const incoming = new URL(request.url);
    if (incoming.hostname.startsWith('www.')) {
      incoming.hostname = incoming.hostname.slice(4);
      return withResponseSecurityHeaders(Response.redirect(incoming, 301));
    }

    // 中文版已下线：/zh/xxx 永久跳到对应的英文页，不要让它落到 404。
    if (incoming.pathname === '/zh' || incoming.pathname.startsWith('/zh/')) {
      const rest = incoming.pathname.slice(3);
      incoming.pathname = rest.startsWith('/') ? rest : `/${rest}`;
      return withResponseSecurityHeaders(Response.redirect(incoming, 301));
    }

    // Local E2E intentionally substitutes mail and disables external services.
    if (!(import.meta.env.DEV && import.meta.env.MODE === 'e2e')) {
      reportRuntimeConfig(websiteConfig, process.env, env, {
        production: import.meta.env.PROD,
      });
    }
    const origin = request.headers.get('Origin');

    // Preflight from the extension: answer directly, don't hit the app handler.
    if (
      isTrustedExtensionOrigin(origin, trustedExtensionOrigins) &&
      request.method === 'OPTIONS'
    ) {
      return withResponseSecurityHeaders(
        new Response(null, { status: 204, headers: corsHeaders(origin) })
      );
    }

    if (request.method === 'GET' || request.method === 'HEAD') {
      const url = new URL(request.url);
      const target = getUnavailableContentRedirect(url.pathname);
      if (target) {
        url.pathname = target;
        return withResponseSecurityHeaders(Response.redirect(url, 308));
      }
    }

    const resolve = (boundedRequest: Request) =>
      localeMiddleware(boundedRequest, () =>
        handler.fetch(boundedRequest, {
          context: {
            fromFetch: true,
          },
        })
      );
    const multipart =
      request.headers
        .get('content-type')
        ?.split(';')[0]
        .trim()
        .toLowerCase() === 'multipart/form-data';
    const response = multipart
      ? await withRequestBodyLimit(
          request,
          (websiteConfig.storage?.maxFileSize ?? DEFAULT_MAX_FILE_SIZE) +
            MULTIPART_OVERHEAD_BYTES,
          resolve
        )
      : await resolve(request);

    // Extension responses get CORS headers in the same single header copy.
    if (isTrustedExtensionOrigin(origin, trustedExtensionOrigins)) {
      return withResponseSecurityHeaders(response, corsHeaders(origin));
    }

    return withResponseSecurityHeaders(response);
  },
};
