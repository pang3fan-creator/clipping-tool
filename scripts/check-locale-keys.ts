import { readFile } from 'node:fs/promises';

const JSON_MESSAGE_KEYS = [
  'auth_error_codes',
  'pricing_plans_free_features',
  'pricing_plans_free_limits',
  'pricing_plans_lifetime_features',
  'pricing_plans_lifetime_limits',
  'pricing_plans_pro_features',
  'pricing_plans_pro_limits',
] as const;

interface ProjectSettings {
  baseLocale: string;
  locales: string[];
}

async function readMessages(locale: string) {
  const raw = await readFile(`project.inlang/messages/${locale}.json`, 'utf8');
  return JSON.parse(raw) as Record<string, string>;
}

const settings = JSON.parse(
  await readFile('project.inlang/settings.json', 'utf8'),
) as ProjectSettings;

// 只校验项目实际在用的语言。已经下线的语言即使文件还在，
// 也不该把 key 对齐卡住。
const baseLocale = settings.baseLocale;
const locales = settings.locales;

const base = await readMessages(baseLocale);
const baseKeys = Object.keys(base).sort();

const missing: Record<string, string[]> = {};
const emptyValues: string[] = [];

for (const locale of locales) {
  const messages = await readMessages(locale);

  if (locale !== baseLocale) {
    const keys = Object.keys(messages).sort();
    const diff = [
      ...baseKeys
        .filter((key) => !keys.includes(key))
        .map((key) => `missing:${key}`),
      ...keys
        .filter((key) => !baseKeys.includes(key))
        .map((key) => `extra:${key}`),
    ];
    if (diff.length) missing[locale] = diff;
  }

  for (const [key, value] of Object.entries(messages)) {
    if (value === '') emptyValues.push(`${locale}.${key}`);
  }

  for (const key of JSON_MESSAGE_KEYS) {
    try {
      JSON.parse(messages[key] ?? '');
    } catch {
      throw new Error(`${locale}.${key} is not valid JSON`);
    }
  }
}

if (Object.keys(missing).length || emptyValues.length) {
  console.error(
    JSON.stringify({ comparedWith: baseLocale, missing, emptyValues }, null, 2),
  );
  process.exit(1);
}

console.log(
  `Locale keys OK (${baseKeys.length} keys, locales: ${locales.join(', ')})`,
);
