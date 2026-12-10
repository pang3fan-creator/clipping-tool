/**
 * 用 IndexNow 通知搜索引擎：这些页面刚上线或刚改过。
 *
 * 为什么值得做：Bing 的索引还喂着 Copilot / DuckDuckGo / Ecosia，
 * 主动通知能让它们不用等下次自然抓取。
 *
 * 为什么不能指望它：Google 不参加 IndexNow，Google 那边仍然只能靠
 * sitemap + GSC。提交也不保证收录，只是提前告诉人家。
 *
 * 不带参数：提交线上 sitemap 里的全部 URL。
 * 带参数：只提交这几个，参数可以是 /path 或完整 URL。
 *
 *   pnpm indexnow
 *   pnpm indexnow /blog/new-post
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const PUBLIC_DIR = 'public';
const ENV_FILE = '.env.production';

/** 站点域名只从 .env.production 读，避免脚本里再抄一份。 */
function readOrigin() {
  const line = readFileSync(ENV_FILE, 'utf8')
    .split('\n')
    .find((l) => l.startsWith('VITE_BASE_URL='));
  if (!line) throw new Error(`${ENV_FILE} 里没有 VITE_BASE_URL`);
  return line
    .slice('VITE_BASE_URL='.length)
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/$/, '');
}

/**
 * key 文件就是 public/ 下的 {key}.txt，内容等于文件名本身。
 * 用它当唯一来源，脚本里不硬编码 key。
 */
function readKey(origin) {
  for (const name of readdirSync(PUBLIC_DIR)) {
    const match = /^([A-Za-z0-9-]{8,128})\.txt$/.exec(name);
    if (!match) continue;
    if (readFileSync(join(PUBLIC_DIR, name), 'utf8').trim() === match[1]) {
      return { key: match[1], keyLocation: `${origin}/${name}` };
    }
  }
  throw new Error(`${PUBLIC_DIR}/ 下没找到 IndexNow key 文件`);
}

async function sitemapUrls(origin) {
  const res = await fetch(`${origin}/sitemap.xml`);
  if (!res.ok) throw new Error(`取 sitemap 失败：HTTP ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0) throw new Error('sitemap 里一个 <loc> 都没有');
  return urls;
}

const origin = readOrigin();
const { key, keyLocation } = readKey(origin);
const args = process.argv.slice(2);

const urlList =
  args.length === 0
    ? await sitemapUrls(origin)
    : args.map((arg) => (arg.startsWith('http') ? arg : `${origin}${arg}`));

console.log(`› ${urlList.length} 个 URL 提交给 IndexNow`);
for (const url of urlList) console.log(`  ${url}`);

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(origin).host,
    key,
    keyLocation,
    urlList,
  }),
});

const body = (await res.text()).trim();

if (res.status === 200 || res.status === 202) {
  console.log(`› HTTP ${res.status} 已接收（202 表示 key 还在校验）`);
} else {
  console.error(`› HTTP ${res.status} 失败${body ? `：${body}` : ''}`);
  console.error(
    '  400 格式错 / 403 key 对不上（先确认 key 文件线上可访问）/ 422 域名不符 / 429 提交太频繁'
  );
  process.exit(1);
}
