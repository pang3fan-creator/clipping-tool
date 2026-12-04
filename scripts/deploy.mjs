/**
 * 部署到 Cloudflare。
 *
 * 为什么要自己写这一步：ONNX Runtime 的 wasm 有 26MB，超过 Workers 静态资源
 * 单文件 25MiB 的上限，直接 `cf deploy` 会被拒。这个 wasm 只从 /ort/$file
 * 路由读 R2，所以构建完先把它传上 R2、再从产物里删掉，最后用 --prebuilt 部署。
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ASSETS = '.cloudflare/output/v0/workers/default/assets/assets';
const BUCKET = 'clippingtool';
const SECRETS = '.env.production';

function cf(args) {
  const result = spawnSync('cf', args, {
    encoding: 'utf8',
    shell: false,
    stdio: 'inherit',
    env: { ...process.env, CF_SEND_TELEMETRY: 'false' },
  });
  if (result.status !== 0) {
    throw new Error(`cf ${args.join(' ')} failed`);
  }
}

function ortWasmFiles() {
  if (!existsSync(ASSETS)) return [];
  return readdirSync(ASSETS)
    .filter((name) => /^ort-wasm-.*\.wasm$/.test(name))
    .map((name) => join(ASSETS, name));
}

/** 去掉 Vite 加的 hash：ort-wasm-xxx-ABC123.wasm → ort-wasm-xxx.wasm */
function canonicalName(file) {
  return file.replace(/-[A-Za-z0-9_-]{8}\.wasm$/, '.wasm');
}

console.log('› build');
cf(['build']);

for (const file of ortWasmFiles()) {
  const key = `ort/${canonicalName(file.split('/').pop())}`;
  const size = statSync(file).size;
  if (size < 20 * 1024 * 1024) continue;
  console.log(`› upload ${key} (${Math.round(size / 1048576)}MB) to R2`);
  cf([
    'r2',
    'objects',
    'put',
    key,
    '--bucket-name',
    BUCKET,
    '--file',
    file,
    '--content-type',
    'application/wasm',
  ]);
  rmSync(file);
  console.log('› removed from build output so the asset limit passes');
}

console.log('› deploy');
cf([
  'deploy',
  '--prebuilt',
  ...(existsSync(SECRETS) ? ['--secrets-file', SECRETS] : []),
]);
