import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';

/**
 * ONNX Runtime 的 wasm 有 26MB，超过 Workers 静态资源 25MiB 的单文件上限，
 * 所以放在 R2 里由这个路由发出去。
 *
 * 文件名由 onnxruntime-web 自己决定（见 transcribe.ts 里的 wasmPaths）。
 */
export const Route = createFileRoute('/ort/$file')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const name = new URL(request.url).pathname.split('/').pop() ?? '';
        const isWasm = /^[\w.-]+\.wasm$/.test(name);
        const isGlue = /^[\w.-]+\.mjs$/.test(name);
        if (!isWasm && !isGlue) {
          return new Response('Not found', { status: 404 });
        }

        const object = await env.BUCKET.get(`ort/${name}`);
        if (!object) return new Response('Not found', { status: 404 });

        return new Response(object.body, {
          headers: {
            'Content-Type': isWasm
              ? 'application/wasm'
              : 'text/javascript; charset=utf-8',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      },
    },
  },
});
