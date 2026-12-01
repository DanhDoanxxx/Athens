#!/usr/bin/env node
/**
 * ATHENS Studio — Trình kiểm tra link học thuật định kỳ (Academic Link Rot Checker)
 * Quét toàn bộ URL https:// trong src/data/*.js và index.html (không cần npm install).
 * Dùng: node scripts/check_links.mjs [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DRY_RUN = process.argv.includes('--dry-run');

const SKIP_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'example.com',
  'example.github.io',
  'xxxx.supabase.co',
  'athens-399.vercel.app'
]);

function collectUrls() {
  const files = [
    path.join(ROOT, 'index.html'),
    ...fs.readdirSync(path.join(ROOT, 'src/data'))
      .filter((f) => f.endsWith('.js'))
      .map((f) => path.join(ROOT, 'src/data', f))
  ];
  const map = new Map();
  const rx = /https:\/\/[^\s"'<>`)\]}]+/g;
  for (const fp of files) {
    const rel = path.relative(ROOT, fp);
    const txt = fs.readFileSync(fp, 'utf8');
    const matches = txt.match(rx) || [];
    for (const raw of matches) {
      const clean = raw.replace(/[.,;]+$/, '');
      try {
        const u = new URL(clean);
        if (SKIP_HOSTS.has(u.hostname)) continue;
        if (!map.has(clean)) map.set(clean, new Set());
        map.get(clean).add(rel);
      } catch (_) {}
    }
  }
  return map;
}

async function checkOne(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  const headers = { 'User-Agent': 'ATHENS-399-Academic-LinkChecker/1.0 (+https://github.com)' };
  try {
    let res = await fetch(url, { method: 'HEAD', redirect: 'follow', headers, signal: ctrl.signal });
    if (res.status === 405 || res.status === 403 || res.status === 501) {
      res = await fetch(url, { method: 'GET', redirect: 'follow', headers, signal: ctrl.signal });
    }
    clearTimeout(timer);
    return { url, ok: res.status >= 200 && res.status < 400, status: res.status };
  } catch (err) {
    clearTimeout(timer);
    return { url, ok: false, status: 0, error: err && err.message ? err.message : 'network_error' };
  }
}

async function main() {
  const urlMap = collectUrls();
  const urls = Array.from(urlMap.keys()).sort();
  console.log(`ATHENS Academic Link Checker — Tìm thấy ${urls.length} URL học thuật duy nhất.`);

  if (DRY_RUN) {
    console.log('Chế độ --dry-run: bỏ qua gọi mạng, chỉ xác minh danh sách URL.');
    process.exit(0);
  }

  const broken = [];
  const CONCURRENCY = 5;
  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    const batch = urls.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map(checkOne));
    for (const r of results) {
      if (r.ok) {
        console.log(`  ✓ [${r.status}] ${r.url}`);
      } else {
        const sources = Array.from(urlMap.get(r.url) || []).join(', ');
        console.warn(`  ✗ [${r.status || r.error}] ${r.url} (${sources})`);
        broken.push({ ...r, sources });
      }
    }
  }

  console.log(`\nTổng kết: ${urls.length - broken.length}/${urls.length} URL hoạt động bình thường.`);
  if (broken.length > 0) {
    console.warn(`Cảnh báo: phát hiện ${broken.length} URL cần kiểm tra lại.`);
    process.exitCode = 1;
  }
}

main();
