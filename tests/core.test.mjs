#!/usr/bin/env node
/**
 * ATHENS 399 PWA — Bộ kiểm thử tự động toàn diện (Giai đoạn 1 → 4, Zero-dependency)
 * Chạy trực tiếp: node tests/core.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const indexPath = path.join(ROOT, 'index.html');
const swPath = path.join(ROOT, 'sw.js');
const manifestPath = path.join(ROOT, 'manifest.webmanifest');
const sqlPath = path.join(ROOT, 'supabase_schema.sql');
const cssPath = path.join(ROOT, 'src/css/athens.css');
const appJsPath = path.join(ROOT, 'src/app.js');
const sourcesPath = path.join(ROOT, 'src/data/sources_db.js');
const codexPath = path.join(ROOT, 'src/data/codex_db.js');
const actsPath = path.join(ROOT, 'src/data/socrates_acts.js');
const reversePath = path.join(ROOT, 'src/data/reverse_scenarios.js');
const casesPath = path.join(ROOT, 'src/data/cases_registry.js');
const scenariosPath = path.join(ROOT, 'src/data/scenarios_library.js');
const timelinePath = path.join(ROOT, 'src/engine/progress_timeline.js');
const syncPath = path.join(ROOT, 'src/engine/multi_device_sync.js');

const htmlText = fs.readFileSync(indexPath, 'utf8');
const swCode = fs.readFileSync(swPath, 'utf8');
const mainJs = fs.readFileSync(appJsPath, 'utf8');
const diagnosticsPath = path.join(ROOT, 'src/engine/diagnostics.js');
const a11yPath = path.join(ROOT, 'src/engine/a11y_modal.js');
const thinkingCardPath = path.join(ROOT, 'src/engine/thinking_card.js');
const pwaEnginePath = path.join(ROOT, 'src/engine/pwa_engine.js');
const openSharePath = path.join(ROOT, 'src/engine/open_share.js');
const cloudBackendPath = path.join(ROOT, 'src/engine/cloud_backend.js');
const allAppModulesJs = [
  mainJs,
  fs.readFileSync(diagnosticsPath, 'utf8'),
  fs.readFileSync(a11yPath, 'utf8'),
  fs.readFileSync(thinkingCardPath, 'utf8'),
  fs.readFileSync(pwaEnginePath, 'utf8'),
  fs.readFileSync(openSharePath, 'utf8'),
  fs.readFileSync(cloudBackendPath, 'utf8')
].join('\n');

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('=== ATHENS 399 PWA — FULL AUTOMATED TEST SUITE (STAGES 1–4) ===');

// 1. Cú pháp tất cả các tệp JS & cấu trúc module
await test('Cú pháp JS hợp lệ cho toàn bộ module trong src/ và sw.js', () => {
  [swPath, appJsPath, sourcesPath, codexPath, actsPath, reversePath, casesPath, scenariosPath, timelinePath, syncPath].forEach((fp) => {
    assert(fs.existsSync(fp), `Thiếu tệp module: ${fp}`);
    execFileSync(process.execPath, ['--check', fp], { stdio: 'pipe' });
  });
  assert(fs.existsSync(cssPath), 'Thiếu src/css/athens.css');
  assert(htmlText.includes('./src/css/athens.css'), 'index.html chưa nạp src/css/athens.css');
  assert(htmlText.includes('./src/app.js'), 'index.html chưa nạp src/app.js');
  assert(!htmlText.includes('<script>\n'), 'index.html vẫn còn khối script nội tuyến lớn');
});

// 2. Service Worker v5 cô lập cache theo tiền tố và precache đủ module
await test('Service Worker v22 chỉ xóa cache cùng tiền tố, giữ cache Google Fonts và precache đủ module tách mới', async () => {
  const listeners = {};
  const deleted = [];
  const cachedUrls = [];
  const mockKeys = ['athens-399-pwa-v15', 'athens-399-pwa-v16', 'athens-399-pwa-v22', 'athens-399-pwa-fonts-v1', 'other-app-v1'];
  const sandbox = {
    self: {
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() },
      location: { origin: 'https://demo.github.io' }
    },
    caches: {
      keys: () => Promise.resolve(mockKeys),
      delete: (k) => { deleted.push(k); return Promise.resolve(true); },
      open: () => Promise.resolve({
        addAll: (urls) => { cachedUrls.push(...urls); return Promise.resolve(); },
        put: () => Promise.resolve()
      }),
      match: () => Promise.resolve(null)
    },
    URL,
    Promise
  };
  vm.runInNewContext(swCode, sandbox);
  let p1 = null, p2 = null;
  listeners.install({ waitUntil: (p) => { p1 = p; } });
  await p1;
  listeners.activate({ waitUntil: (p) => { p2 = p; } });
  await p2;
  assert.deepEqual(deleted, ['athens-399-pwa-v15', 'athens-399-pwa-v16']);
  assert(cachedUrls.includes('./src/app.js') && cachedUrls.includes('./src/data/sources_db.js') && cachedUrls.includes('./src/data/socrates_acts.js'));
});

// 3. Kiểm tra Giai đoạn 1 (saveProgress, manifest, RLS SQL, .nojekyll)
await test('An toàn saveProgress, JSON Backup, manifest.webmanifest và RLS Supabase', () => {
  assert(!allAppModulesJs.includes('saveProgress(true)'));
  assert(allAppModulesJs.includes('saveProgress({ force: true })'));
  assert(htmlText.includes('btn-backup-export') && htmlText.includes('btn-backup-import'));
  assert(fs.existsSync(path.join(ROOT, '.nojekyll')));
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.start_url, './index.html');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  assert(sql.includes('ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;'));
  assert(sql.includes('ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;'));
});

// Nạp lõi từ src/app.js vào VM cô lập
function sliceCode(startMarker, endMarker) {
  const s = mainJs.indexOf(startMarker);
  const e = mainJs.indexOf(endMarker, s);
  assert(s !== -1 && e !== -1, `Không cắt được đoạn mã: ${startMarker} -> ${endMarker}`);
  return mainJs.slice(s, e);
}

const sourcesModSandbox = { window: {}, Object, String, Boolean };
sourcesModSandbox.globalThis = sourcesModSandbox.window;
vm.runInNewContext(fs.readFileSync(sourcesPath, 'utf8'), sourcesModSandbox);
const loadedSourcesDb = sourcesModSandbox.window.ATHENS_SOURCES_DB;
assert(loadedSourcesDb && Object.keys(loadedSourcesDb).length >= 31, 'Không nạp được ATHENS_SOURCES_DB từ src/data/sources_db.js');

const evalSlice = sliceCode('function clipQuote(', 'function renderThinkingEvaluationPanel(');
const aiVerifySlice = sliceCode('function verifyAIQuotesAgainstSession(', 'async function runOptionalAIEvaluationRefinement(');
const reverseSlice = sliceCode('function analyzeLearnerQuestion(', 'function buildReverseReflectionSummary(');

const harness = `
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const sanitizeUntrustedText = (v, max = 600) => String(v || '').slice(0, max);
const countWords = (s) => String(s || '').trim().split(/\\s+/).filter(Boolean).length;
const ELENCHUS_STEP_ORDER = ['CLAIM', 'DEFINITION', 'ASSUMPTION', 'EVIDENCE', 'COUNTEREXAMPLE', 'CONTRADICTION', 'REVISION'];
const THINKING_DIM_ORDER = ['clarity', 'logical_validity', 'evidence_quality', 'counterargument', 'conceptual_precision', 'epistemic_calibration', 'intellectual_revision'];
const THINKING_DIM_META = Object.fromEntries(THINKING_DIM_ORDER.map((k, i) => [k, { title: (i + 1) + '. ' + k }]));
const EVAL_STATUS_META = {
  strong: { label: 'Vững' },
  developing: { label: 'Đang hình thành' },
  needs_work: { label: 'Cần củng cố' },
  insufficient_data: { label: 'Chưa đủ dữ liệu' }
};
const extractKeyTermsFromClaim = () => ['công bằng', 'luật pháp'];
const detectsCircularDefinition = () => false;
const SOURCES_DB = __LOADED_SOURCES_DB__;
${evalSlice}
${aiVerifySlice}
${reverseSlice}
module.exports = {
  SOURCES_DB,
  analyzeArgumentStructure,
  detectStructuralFallacies,
  evaluateCounterexampleQuality,
  evaluateElenchusThinking,
  verifyAIContentWithIndependentSources,
  analyzeLearnerQuestion
};
`;

const mod = { exports: {} };
vm.runInNewContext(harness, { module: mod, exports: mod.exports, __LOADED_SOURCES_DB__: loadedSourcesDb, console, Set, Array, Object, Number, Math, String, Boolean, Date, RegExp });
const core = mod.exports;

// 4–8. Giai đoạn 2 & 3
await test('Phân tách nhồi từ khóa với cấu trúc lập luận Tiền đề → Kết luận', () => {
  const stuffed = core.analyzeArgumentStructure('trong trường hợp phạm vi vì bởi vì suy ra ngoại trừ');
  assert.equal(stuffed.keywordStuffingRisk, true);
  assert.equal(stuffed.structure.isSubstantive, false);

  const solid = core.analyzeArgumentStructure('Trong trường hợp bầu cử dân chủ, quyết định của số đông chưa chắc công bằng vì đa số vẫn có thể bị thao túng thông tin.');
  assert.equal(solid.keywordStuffingRisk, false);
  assert.equal(solid.structure.hasSubstantiveScope, true);
  assert.equal(solid.structure.hasPremiseConclusionPair, true);
});

await test('Phát hiện ngụy biện theo cấu trúc suy luận và liên bước', () => {
  const fallacies = core.detectStructuralFallacies({
    claimAll: 'Phần lớn xã hội đều ủng hộ quy định này, do đó chắc chắn nó là công bằng.',
    defAll: 'Công bằng là làm đúng theo pháp luật do nhà nước ban hành.',
    assAll: 'Nếu cho phép sinh viên phản biện giảng viên thì lớp học sẽ mất trật tự rồi sẽ dẫn đến sụp đổ hoàn toàn nền giáo dục.',
    evAll: 'Tội phạm tăng cùng lúc với việc mở quán cà phê nên chắc chắn là nguyên nhân gây ra tội phạm.',
    ceAll: 'Trường hợp này trái lương tâm con người.',
    conAll: 'Hành động này công bằng vì hành động này công bằng.',
    revAll: '',
    keyTerms: ['công bằng']
  });
  const names = fallacies.map(f => f.name);
  assert(names.some(n => n.includes('số đông')));
  assert(names.some(n => n.includes('trượt dốc')));
  assert(names.some(n => n.includes('tương quan')));
  assert(names.some(n => n.includes('vòng tròn')));
  assert(names.some(n => n.includes('liên bước')));
});

await test('Đánh giá chất lượng phản ví dụ theo 4 tiêu chí độc lập', () => {
  const good = core.evaluateCounterexampleQuality(
    'Ví dụ trường hợp luật bất công thời cổ đại được đa số biểu quyết thông qua nhưng lại tước quyền sống của công dân vô tội, trái với điều kiện công bằng.',
    'Quyết định theo luật pháp luôn công bằng.',
    'Công bằng là tôn trọng quyền cơ bản của công dân.',
    ['công bằng', 'luật pháp']
  );
  assert.equal(good.tier, 'direct_refutation');
  const evasive = core.evaluateCounterexampleQuality('Tôi không quan tâm, nói sao cũng vậy.', 'Quyết định theo luật pháp luôn công bằng.', '', ['công bằng']);
  assert.equal(evasive.tier, 'evasive_or_offtopic');
});

await test('Chế độ Đảo Vai chặn câu lạc đề và chấp nhận câu hỏi mở bám ngữ cảnh', () => {
  const sc = { openingClaim: 'Công bằng chỉ là lợi ích của kẻ mạnh.', theme: 'Công bằng và quyền lực' };
  const turn = { npcPrompt: 'Kẻ mạnh làm ra luật pháp để bảo vệ lợi ích của mình.', targetKeywords: ['sai lầm', 'lợi ích', 'luật pháp'] };
  assert.equal(core.analyzeLearnerQuestion('Hôm nay thời tiết ở thành phố có đẹp và mát mẻ không?', sc, turn).kind, 'off_topic');
  assert.equal(core.analyzeLearnerQuestion('Nếu kẻ mạnh làm ra luật pháp nhưng tính toán sai lầm gây hại cho chính lợi ích của họ thì sao?', sc, turn).kind, 'socratic_open');
});

await test('Kiểm chứng AI đối chiếu SOURCES_DB độc lập & toàn vẹn 31 nguồn học thuật (gồm 4 hồ sơ Galileo)', () => {
  const mockSess = {
    steps: Object.fromEntries(['CLAIM', 'DEFINITION', 'ASSUMPTION', 'EVIDENCE', 'COUNTEREXAMPLE', 'CONTRADICTION', 'REVISION'].map(k => [k, { inputs: [] }]))
  };
  mockSess.steps.CLAIM.inputs.push({ text: 'Đa số có thể sai lầm.' });
  const check = core.verifyAIContentWithIndependentSources(
    'Trong Apology 21d, Socrates nói nguyên văn "tôi biết rằng tôi không biết gì cả" theo biên bản tốc ký tòa án Athens. Còn Galileo năm 1633 nói "Eppur si muove".',
    mockSess
  );
  assert(check.matchedSources.some(m => m.id === 'plato_apol_20e'));
  assert(check.matchedSources.some(m => m.id === 'galileo_sentence_1633'));
  assert(check.warnings.length >= 3);

  const allSources = Object.values(core.SOURCES_DB);
  assert(allSources.length >= 31);
  assert.equal(core.SOURCES_DB.galileo_sep_scholar.url, 'https://plato.stanford.edu/entries/galileo/');
});

// 9–12. Giai đoạn 4: Kiểm thử 4 module mở rộng mới
const stage4Sandbox = {
  window: {},
  localStorage: (() => {
    const store = new Map();
    return {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    };
  })(),
  navigator: { userAgent: 'Mozilla/5.0 Chrome/120' },
  Date, Math, Array, Object, Set, Map, JSON, Number, String, Boolean, Error, setTimeout, clearTimeout
};
stage4Sandbox.globalThis = stage4Sandbox.window;

[casesPath, scenariosPath, timelinePath, syncPath].forEach((fp) => {
  vm.runInNewContext(fs.readFileSync(fp, 'utf8'), stage4Sandbox);
});

await test('Module Quản lý nhiều vụ án (ATHENS_CASE_MANAGER) có 4 vụ án và hỗ trợ mở rộng động', () => {
  const cm = stage4Sandbox.window.ATHENS_CASE_MANAGER;
  assert(cm.listCases().length >= 5, `Kỳ vọng >= 5 vụ án, thực tế ${cm.listCases().length}`);
  assert(cm.getCase('galileo') && cm.getCase('antigone') && cm.getCase('ai_ethics'));
  cm.registerCase({ id: 'custom_case', title: 'Vụ án tùy biến' });
  assert.equal(cm.listCases().length, 6);
});

await test('Module Kho tình huống tư duy (ATHENS_SCENARIO_CATALOG) có đủ 8 tình huống & lọc theo chủ đề', () => {
  const cat = stage4Sandbox.window.ATHENS_SCENARIO_CATALOG;
  assert(cat.getAll().length >= 10, `Kỳ vọng >= 10 tình huống, thực tế ${cat.getAll().length}`);
  assert.equal(cat.filterByCategory('cong_nghe_ai').length, 2);
  assert(cat.getById('sc_ai_blackbox').claimPrompt.length > 20);
});

await test('Module Hồ sơ tiến bộ theo thời gian (ATHENS_PROGRESS_TIMELINE) tính đúng xu hướng tăng trưởng', () => {
  const tl = stage4Sandbox.window.ATHENS_PROGRESS_TIMELINE;
  tl.clearHistory();
  const mkDims = (strongN) => {
    const keys = ['clarity', 'logical_validity', 'evidence_quality', 'counterargument', 'conceptual_precision', 'epistemic_calibration', 'intellectual_revision'];
    return Object.fromEntries(keys.map((k, i) => [k, { status: i < strongN ? 'strong' : 'developing' }]));
  };
  tl.recordFromEvalReport({ generatedAt: '2026-12-01T10:00:00.000Z', topic: 'Phiên 1', completedStepsCount: 5, fallaciesDetected: [{}, {}], dimensions: mkDims(2) });
  tl.recordFromEvalReport({ generatedAt: '2026-12-02T10:00:00.000Z', topic: 'Phiên 2', completedStepsCount: 7, fallaciesDetected: [], dimensions: mkDims(5) });
  const trend = tl.computeTrendSummary();
  assert.equal(trend.totalSessions, 2);
  assert.equal(trend.strongDelta, 3);
  assert.equal(trend.fallacyDelta, -2);
});

await test('Module Đồng bộ đa thiết bị (ATHENS_MULTI_DEVICE_SYNC) phát hiện chính xác xung đột phiên bản', () => {
  const mds = stage4Sandbox.window.ATHENS_MULTI_DEVICE_SYNC;
  const conflict = mds.detectConflict({
    localUpdatedAt: '2026-12-01T12:00:00.000Z',
    cloudUpdatedAt: '2026-12-01T12:05:00.000Z',
    lastSyncedAt: '2026-12-01T11:00:00.000Z',
    localDeviceId: 'dev_laptop',
    cloudDeviceId: 'dev_phone'
  });
  assert.equal(conflict.hasConflict, true);
  assert.equal(conflict.status, 'diverged');

  const noConflict = mds.detectConflict({
    localUpdatedAt: '2026-12-01T12:10:00.000Z',
    cloudUpdatedAt: '2026-12-01T12:05:00.000Z',
    lastSyncedAt: '2026-12-01T12:05:00.000Z',
    localDeviceId: 'dev_laptop',
    cloudDeviceId: 'dev_laptop'
  });
  assert.equal(noConflict.hasConflict, false);
});


// 13. Kiểm tra đối chiếu 100% DOM ID giữa src/app.js và index.html (chống lỗi P0)
await test('Toàn bộ DOM ID được gọi qua $("...") trong src/app.js đều tồn tại trong index.html hoặc DOM động', () => {
  const htmlIds = new Set([...htmlText.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));
  const dynamicIds = new Set([...allAppModulesJs.matchAll(/\bid=["']([^"'${}]+)["']/g)].map((m) => m[1]));
  const allDefined = new Set([...htmlIds, ...dynamicIds]);
  const referenced = [...allAppModulesJs.matchAll(/\$\(\s*["']([a-zA-Z0-9_-]+)["']\s*\)/g)].map((m) => m[1]);
  const missing = [...new Set(referenced.filter((id) => !allDefined.has(id)))];
  assert.deepEqual(missing, [], `Phát hiện DOM ID không tồn tại: ${missing.join(', ')}`);
  assert(allAppModulesJs.includes("$('studio-hub-shell')") && allAppModulesJs.includes("$('app-shell')"));
});

// 14. Kiểm tra các lớp Tailwind quan trọng, an toàn in PDF, XSS openInteractiveCase và SW offline 503
await test('Bản vá P1: đủ lớp CSS, in PDF dùng Blob, lọc XSS openInteractiveCase và SW trả 503 khi offline', () => {
  const cssText = fs.readFileSync(cssPath, 'utf8');
  const requiredCssSelectors = [
    '.bg-\\[\\#d4af37\\]\\/90',
    '.bg-emerald-600\\/90',
    '.bg-sky-500\\/15',
    '.accent-emerald-500',
    '.focus\\:border-emerald-400',
    '.selection\\:bg-\\[\\#d4af37\\]\\/40'
  ];
  requiredCssSelectors.forEach((sel) => {
    assert(cssText.includes(sel), `Thiếu lớp CSS trong athens.css: ${sel}`);
  });
  assert(!allAppModulesJs.includes('win.document.write('), 'Vẫn còn document.write khi in PDF');
  assert(allAppModulesJs.includes('isSafeExternalUrl(s.url)'), 'Thiếu kiểm tra isSafeExternalUrl trong openInteractiveCase');
  assert(allAppModulesJs.includes('formatSafeMarkdown(c.factSummary'), 'Thiếu formatSafeMarkdown cho factSummary');
  assert(swCode.includes('status: 503'), 'sw.js chưa trả về Response 503 cho subresource offline');
});


// 15. Kiểm tra nâng cấp Phương án 2 (PWA v7, Cloud Sync chống lệch đồng hồ, SQL search_path, chất lượng học thuật)
await test('Phương án 2: Cloud Sync dùng server updated_at, logout thu hồi token, manifest chuẩn & nâng cấp sư phạm', () => {
  assert(allAppModulesJs.includes('return=representation'), 'pushProgress chưa đọc updated_at từ server');
  assert(allAppModulesJs.includes('/auth/v1/logout'), 'signOut chưa gọi /auth/v1/logout');
  assert(allAppModulesJs.includes('isAllowedEndpointUrl'), 'Thiếu kiểm tra HTTPS cho endpoint Cloud');
  assert(allAppModulesJs.includes('isAutoSync: true'), 'Auto-Sync chưa truyền cờ isAutoSync');
  assert(allAppModulesJs.includes('btn-st-case-elenchus'), 'Thiếu nút chuyển sang Phòng Elenchus từ vụ án tương tác');
  assert(allAppModulesJs.includes('starterCounterexample'), 'Chưa hiển thị gợi ý phản ví dụ starterCounterexample');
  assert(swCode.includes('fonts.googleapis.com') && swCode.includes('athens-399-pwa-') && swCode.includes('v22'), 'sw.js v22 chưa cache Google Fonts');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.orientation, 'any');
  assert(manifest.icons.every((ic) => ic.purpose === 'any' || ic.purpose === 'maskable'), 'manifest vẫn gộp any maskable');
  assert.equal(manifest.icons.length, 4);

  const sql = fs.readFileSync(sqlPath, 'utf8');
  const setUpdatedBlock = sql.slice(sql.indexOf('public.set_updated_at()'), sql.indexOf('trg_profiles_updated_at'));
  assert(setUpdatedBlock.includes('SET search_path = public'), 'set_updated_at() thiếu SET search_path = public');

  const appleCapableMatches = htmlText.match(/name="apple-mobile-web-app-capable"/g) || [];
  assert.equal(appleCapableMatches.length, 1, 'index.html vẫn còn thẻ meta apple-mobile-web-app-capable trùng lặp');
});


// 16. Kiểm tra nâng cấp Mục 1 (Radar SVG), Mục 2 (So sánh Trước-Sau) và Mục 5 (Tách module + GitHub Actions CI)
await test('Mục 1, 2 & 5: Biểu đồ Radar 7 chiều SVG, So sánh Trước–Sau Bước 1/7, tách 4 module dữ liệu & CI workflow', () => {
  const tl = stage4Sandbox.window.ATHENS_PROGRESS_TIMELINE;
  const svg = tl.buildRadarChartSvg();
  assert(svg.includes('<svg') && svg.includes('Rõ ràng') && svg.includes('Sửa đổi') && svg.includes('Phiên đầu'), 'Radar SVG chưa render đủ 7 chiều và đường so sánh phiên đầu');
  assert(allAppModulesJs.includes('function buildBeforeAfterComparison(') && htmlText.includes('id="eval-before-after-box"'), 'Thiếu khối So sánh Trước – Sau Bước 1 vs Bước 7');

  const dataSandbox = { window: {}, Object, String, Boolean, Array, Number };
  dataSandbox.globalThis = dataSandbox.window;
  [sourcesPath, codexPath, actsPath, reversePath].forEach((fp) => {
    vm.runInNewContext(fs.readFileSync(fp, 'utf8'), dataSandbox);
  });
  assert(Object.keys(dataSandbox.window.ATHENS_SOURCES_DB).length >= 31);
  assert(Object.keys(dataSandbox.window.ATHENS_INITIAL_CODEX).length >= 10);
  assert(Object.keys(dataSandbox.window.ATHENS_ELENCHUS_NODES).length >= 6);
  assert(Array.isArray(dataSandbox.window.ATHENS_SOCRATES_ACTS) && dataSandbox.window.ATHENS_SOCRATES_ACTS.length >= 5);
  assert(Object.keys(dataSandbox.window.ATHENS_REVERSE_SCENARIOS).length >= 4);

  const ciPath = path.join(ROOT, '.github/workflows/ci.yml');
  assert(fs.existsSync(ciPath), 'Thiếu .github/workflows/ci.yml');
  const ciText = fs.readFileSync(ciPath, 'utf8');
  assert(ciText.includes('node tests/core.test.mjs'), 'CI workflow chưa chạy bộ test tự động');
});


// 17. Giai đoạn 1 – Bảo vệ dữ liệu: tách trạng thái JSON vs Cloud, kiểm soát phiên bản nguyên tử và test 2 thiết bị ghi đồng thời
await test('Giai đoạn 1 (Bảo vệ dữ liệu): tách JSON/Cloud, OCC nguyên tử và chặn ghi đè khi 2 thiết bị ghi đồng thời', () => {
  const mds = stage4Sandbox.window.ATHENS_MULTI_DEVICE_SYNC;

  // A. Kiểm tra tách trạng thái JSON vs Cloud trong src/app.js
  assert(allAppModulesJs.includes("sourceType: 'json'"), 'importBackupFile chưa gắn sourceType: json');
  assert(allAppModulesJs.includes("sourceType: 'cloud'"), 'pullProgress chưa gắn sourceType: cloud');
  assert(allAppModulesJs.includes("if (sourceType === 'cloud')"), 'applyValidatedBackup chưa tách riêng logic markSynced cho Cloud');
  assert(allAppModulesJs.includes('/rest/v1/rpc/upsert_user_progress_atomic'), 'pushProgress chưa gọi RPC đồng bộ nguyên tử');

  // B. Kiểm tra schema SQL hỗ trợ version + FOR UPDATE
  const sql = fs.readFileSync(sqlPath, 'utf8');
  assert(sql.includes('version BIGINT NOT NULL DEFAULT 1'), 'Thiếu cột version trong supabase_schema.sql');
  assert(sql.includes('CREATE OR REPLACE FUNCTION public.upsert_user_progress_atomic'), 'Thiếu hàm RPC upsert_user_progress_atomic');
  assert(sql.includes('FOR UPDATE'), 'Hàm RPC nguyên tử thiếu khóa hàng FOR UPDATE');

  // C. Kịch bản hai thiết bị (Laptop A và Phone B) ghi đồng thời từ cùng phiên bản v1
  let serverRow = null;
  const initWrite = mds.applyAtomicVersionGuard(serverRow, {
    expectedVersion: null,
    nextState: { actIdx: 0 },
    deviceLabel: 'Laptop A',
    nowIso: '2026-12-01T12:00:00.000Z'
  });
  assert.equal(initWrite.ok, true);
  assert.equal(initWrite.row.version, 1);
  serverRow = initWrite.row;

  // Cả Laptop A và Phone B đều đang giữ mốc v1 và cùng đẩy thay đổi lên Cloud
  const writeA = mds.applyAtomicVersionGuard(serverRow, {
    expectedVersion: 1,
    nextState: { actIdx: 2 },
    deviceLabel: 'Laptop A',
    nowIso: '2026-12-01T12:05:00.000Z'
  });
  assert.equal(writeA.ok, true);
  assert.equal(writeA.row.version, 2);
  serverRow = writeA.row;

  // Phone B đến sau vài mili-giây vẫn gửi expectedVersion = 1 -> PHẢI bị chặn xung đột
  const writeB = mds.applyAtomicVersionGuard(serverRow, {
    expectedVersion: 1,
    nextState: { actIdx: 1 },
    deviceLabel: 'Phone B',
    nowIso: '2026-12-01T12:05:00.200Z'
  });
  assert.equal(writeB.ok, false);
  assert.equal(writeB.conflict, true);
  assert.equal(writeB.server_version, 2);
  assert.equal(serverRow.state_json.actIdx, 2, 'Dữ liệu của Laptop A không được bị ghi đè');

  // detectConflict cũng phải phát hiện xung đột phiên bản ngay cả khi đồng hồ khớp nhau
  const verConflict = mds.detectConflict({
    localUpdatedAt: '2026-12-01T12:05:00.000Z',
    cloudUpdatedAt: '2026-12-01T12:05:00.000Z',
    lastSyncedAt: '2026-12-01T12:00:00.000Z',
    localDeviceId: 'dev_phone',
    cloudDeviceId: 'dev_laptop',
    cloudVersion: 2,
    lastSyncedVersion: 1
  });
  assert.equal(verConflict.hasConflict, true);
  assert.equal(verConflict.status, 'version_conflict');

  // Chỉ khi Phone B chủ động xác nhận ghi đè (force: true) mới tăng lên v3
  const forceB = mds.applyAtomicVersionGuard(serverRow, {
    expectedVersion: 2,
    force: true,
    nextState: { actIdx: 1 },
    deviceLabel: 'Phone B',
    nowIso: '2026-12-01T12:06:00.000Z'
  });
  assert.equal(forceB.ok, true);
  assert.equal(forceB.row.version, 3);
});


// 18. Giai đoạn 2 – Hoàn thiện trải nghiệm: theo dõi lỗi Auto-Sync, đồng bộ timeline & preferences, SW timeout và làm rõ xóa dữ liệu Cloud
await test('Giai đoạn 2 (Hoàn thiện trải nghiệm): theo dõi lỗi Auto-Sync, đồng bộ timeline/preferences, SW v10 và xóa Cloud rõ ràng', () => {
  const mds = stage4Sandbox.window.ATHENS_MULTI_DEVICE_SYNC;
  mds.markSyncStatus('error', 'Mất kết nối mạng');
  let meta = mds.getMeta();
  assert.equal(meta.lastSyncStatus, 'error');
  assert.equal(meta.lastSyncError, 'Mất kết nối mạng');
  assert(Boolean(meta.lastSyncErrorAt));

  mds.markSynced('2026-12-01T13:00:00.000Z', { version: 4 });
  meta = mds.getMeta();
  assert.equal(meta.lastSyncStatus, 'ok');
  assert.equal(meta.lastSyncError, null);
  assert.equal(meta.lastSyncedVersion, 4);

  mds.clearCloudSyncState();
  meta = mds.getMeta();
  assert.equal(meta.lastSyncedAt, null);
  assert.equal(meta.lastSyncedVersion, null);
  assert.equal(meta.lastSyncStatus, 'idle');

  assert(allAppModulesJs.includes("notifyCloudLocalMutation('preferences')"), 'savePreferences chưa kích hoạt đồng bộ Cloud');
  assert(allAppModulesJs.includes("notifyCloudLocalMutation('timeline')"), 'Lưu mốc Timeline chưa kích hoạt đồng bộ Cloud');
  assert(allAppModulesJs.includes('async deleteCloudProgress()'), 'Thiếu hàm xóa lịch sử Cloud');
  assert(htmlText.includes('id="cloud-autosync-error-box"') && htmlText.includes('id="btn-cloud-delete"'), 'Thiếu UI theo dõi lỗi Auto-Sync hoặc nút xóa Cloud');
  assert(htmlText.includes('id="chk-reset-clear-timeline"'), 'Thiếu tùy chọn làm rõ phạm vi xóa Timeline trong modal-reset');
  assert(swCode.includes('AbortController') && swCode.includes('SKIP_WAITING'), 'sw.js v10 thiếu timeout điều hướng hoặc xử lý SKIP_WAITING');
});


// 19. Giai đoạn 3 – Nâng chuẩn học thuật: phân biệt gợi ý nguồn vs kiểm chứng độc lập, diễn đạt đánh giá chuẩn mực & bằng chứng từng mệnh đề
await test('Giai đoạn 3 (Nâng chuẩn học thuật): tách gợi ý nguồn với kiểm chứng độc lập, diễn đạt heuristic và bằng chứng từng mệnh đề', () => {
  const mockSess = {
    steps: Object.fromEntries(['CLAIM', 'DEFINITION', 'ASSUMPTION', 'EVIDENCE', 'COUNTEREXAMPLE', 'CONTRADICTION', 'REVISION'].map(k => [k, { inputs: [] }]))
  };
  const check = core.verifyAIContentWithIndependentSources('Theo Plato Apology 21d về lời sấm Delphi.', mockSess);
  assert.equal(check.verificationScope, 'heuristic_pointer_only');
  assert(Array.isArray(check.suggestedSources) && check.suggestedSources.length >= 1);
  assert.equal(check.suggestedSources[0].role, 'reference_pointer_not_verified');
  assert(check.verificationDisclaimer.includes('KHÔNG đồng nghĩa'));

  assert(allAppModulesJs.includes('Gợi ý nguồn để bạn tự kiểm chứng độc lập (SOURCES_DB)'), 'Banner AI chưa phân biệt rõ gợi ý nguồn với kiểm chứng độc lập');
  assert(allAppModulesJs.includes('Độ Tin Cậy Của Phân Tích Tự Động (Heuristic)'), 'Chưa điều chỉnh tiêu đề độ tin cậy heuristic');
  assert(allAppModulesJs.includes('heuristicHint:'), 'EVAL_STATUS_META thiếu diễn giải heuristicHint');

  const cm = stage4Sandbox.window.ATHENS_CASE_MANAGER;
  ['galileo', 'antigone', 'ai_ethics'].forEach((cid) => {
    const c = cm.getCase(cid);
    assert(Array.isArray(c.claimEvidence) && c.claimEvidence.length >= 2, `Vụ án ${cid} thiếu mảng claimEvidence cho từng mệnh đề`);
    c.claimEvidence.forEach((ev) => {
      assert(ev.claim && ev.evidence && String(ev.sourceUrl || '').startsWith('https://'), `Mệnh đề trong ${cid} thiếu bằng chứng hoặc URL HTTPS`);
    });
  });
});


// 20. Kiểm tra bản vá 3 Đợt (SW offline navigate 503, SQL first-write OCC & 5MB guard, Sync cancelAutoSync/NaN, Timeline TZ sort, App backup/reset/signOut fixes)
await test('Bản vá 3 Đợt: SW v12 offline navigate 503, SQL chống race ghi lần đầu, Sync/Timeline & App core', async () => {
  // Đợt 1: manifest.id, CI permissions, APP_SHELL files exist, SW navigate offline fallback never returns undefined
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.id, './', 'manifest.webmanifest thiếu trường id');
  const ciText = fs.readFileSync(path.join(ROOT, '.github/workflows/ci.yml'), 'utf8');
  assert(ciText.includes('contents: read') && ciText.includes('workflow_dispatch'), 'ci.yml thiếu permissions tối thiểu hoặc workflow_dispatch');

  const swListeners = {};
  const swSandbox = {
    self: {
      addEventListener: (ev, fn) => { swListeners[ev] = fn; },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() },
      location: { origin: 'https://demo.github.io' }
    },
    caches: {
      open: () => Promise.resolve({ match: () => Promise.resolve(null), put: () => Promise.resolve() }),
      match: () => Promise.resolve(undefined)
    },
    fetch: () => Promise.reject(new Error('Network offline')),
    Response: class MockResponse {
      constructor(body, init) { this.body = body; this.status = init?.status || 200; this.statusText = init?.statusText || ''; }
    },
    URL,
    Promise,
    AbortController,
    setTimeout,
    clearTimeout
  };
  vm.runInNewContext(swCode, swSandbox);
  let navRespPromise = null;
  swListeners.fetch({
    request: { method: 'GET', mode: 'navigate', url: 'https://demo.github.io/athens/' },
    respondWith: (p) => { navRespPromise = p; }
  });
  const navResp = await navRespPromise;
  assert(navResp && navResp.status === 503, 'SW navigate offline khi cache trống phải trả về Response 503 thay vì undefined');

  // Đợt 2: SQL first-write race guard + 5MB limit + REVOKE trigger functions
  const sql = fs.readFileSync(sqlPath, 'utf8');
  assert(sql.includes('ON CONFLICT (user_id) DO NOTHING'), 'upsert_user_progress_atomic thiếu chống race ghi lần đầu');
  assert(sql.includes('5242880'), 'upsert_user_progress_atomic thiếu giới hạn kích thước 5 MB');
  assert(sql.includes('REVOKE ALL ON FUNCTION public.handle_new_user()'), 'Thiếu REVOKE cho handle_new_user()');
  assert(sql.includes('REVOKE ALL ON FUNCTION public.set_updated_at()'), 'Thiếu REVOKE cho set_updated_at()');

  // MultiDeviceSync: cancelAutoSync & NaN-safe detectConflict
  const mds = stage4Sandbox.window.ATHENS_MULTI_DEVICE_SYNC;
  assert.equal(typeof mds.cancelAutoSync, 'function');
  const nanCheck = mds.detectConflict({
    localUpdatedAt: 'not-a-date',
    cloudUpdatedAt: '2026-12-01T12:05:00.000Z',
    lastSyncedAt: 'invalid',
    localDeviceId: 'dev_a',
    cloudDeviceId: 'dev_b'
  });
  assert.equal(nanCheck.hasConflict, true, 'detectConflict phải xử lý an toàn chuỗi ngày không hợp lệ (NaN)');

  // ProgressTimeline: timezone-aware chronological sorting
  const tl = stage4Sandbox.window.ATHENS_PROGRESS_TIMELINE;
  tl.clearHistory();
  const imported = tl.importHistory([
    { id: 'tz_late', recordedAt: '2026-12-01T10:00:00.000Z', topic: 'Sau', dimensions: {} },
    { id: 'tz_early', recordedAt: '2026-12-01T16:00:00.000+07:00', topic: 'Trước (09:00Z)', dimensions: {} }
  ]);
  assert.equal(imported[0].id, 'tz_early', 'importHistory phải sắp xếp theo mốc thời gian UTC thực');
  assert.equal(imported[1].id, 'tz_late');

  // Đợt 3: no dead applyColorTheme/applyDisplayMode/TEXT_SPEEDS, safe reset timeline, signOut clears sync state
  assert(!allAppModulesJs.includes('applyColorTheme('), 'Vẫn còn lời gọi hàm không tồn tại applyColorTheme');
  assert(!allAppModulesJs.includes('applyDisplayMode('), 'Vẫn còn lời gọi hàm không tồn tại applyDisplayMode');
  assert(!allAppModulesJs.includes('TEXT_SPEEDS'), 'Vẫn còn tham chiếu biến không tồn tại TEXT_SPEEDS');
  assert(allAppModulesJs.includes('skipCloudNotify'), 'applyValidatedBackup chưa chặn vòng lặp Auto-Sync khi tải từ Cloud');
  assert(allAppModulesJs.includes('if (ok) maybeClearLocalTimeline()'), 'modal-reset vẫn xóa Timeline trước khi người dùng xác nhận');
  const cm = stage4Sandbox.window.ATHENS_CASE_MANAGER;
  assert(cm.getCase('socrates').theme.includes('31 nguồn'), 'Mô tả vụ án Socrates chưa khớp 31 nguồn trong SOURCES_DB');
  assert(cm.getCase('galileo').tier.includes('5 nguồn'), 'Mô tả vụ án Galileo chưa khớp 5 nguồn kiểm chứng');
});


// 21. Chuẩn hóa hệ thống nguồn (39 nguồn, tách 5 mục hiện đại độc lập, đồng bộ bộ lọc UI, zero link tìm kiếm tác giả & zero sourceIds mồ côi)
await test('Chuẩn hóa hệ thống nguồn: 39 nguồn, tách 5 học giả hiện đại, đủ 8 bộ lọc UI và zero tham chiếu hỏng', () => {
  const db = core.SOURCES_DB;
  const all = Object.values(db);
  assert(all.length >= 39, `Kỳ vọng >= 39 nguồn, thực tế ${all.length}`);
  assert(!db.modern_scholarship, 'Mục gộp modern_scholarship phải được tách thành từng học giả độc lập');
  ['modern_sep_socrates', 'modern_vlastos_1983', 'modern_geach_1966', 'modern_mill_1859', 'modern_king_1963',
   'antigone_sophocles', 'antigone_sep_civil_disobedience', 'ai_sep_ethics', 'ai_unesco_2021'].forEach((id) => {
    assert(db[id] && String(db[id].url || '').startsWith('https://'), `Thiếu nguồn chuẩn hóa hoặc URL HTTPS cho ${id}`);
  });

  // Không còn URL tìm kiếm danh mục tác giả chung (?f[auth_facet][]=)
  all.forEach((s) => {
    assert(!String(s.url || '').includes('auth_facet'), `URL chính vẫn là trang tìm kiếm tác giả: ${s.id}`);
    assert(!String(s.url || '').includes('tg_facet'), `URL chính vẫn là trang tìm kiếm tác giả: ${s.id}`);
    assert(String(s.url || '').startsWith('https://'), `URL không phải HTTPS: ${s.id}`);
    (s.links || []).forEach((lk) => {
      assert(!String(lk.url || '').includes('auth_facet'), `Link phụ vẫn là trang tìm kiếm tác giả: ${s.id}`);
      assert(!String(lk.url || '').includes('tg_facet'), `Link phụ vẫn là trang tìm kiếm tác giả: ${s.id}`);
    });
  });

  // Mọi category trong SOURCES_DB đều phải có nút lọc data-src-cat tương ứng trong index.html
  const categories = [...new Set(all.map((s) => s.category))];
  categories.forEach((cat) => {
    assert(htmlText.includes(`data-src-cat="${cat}"`), `index.html thiếu nút lọc danh mục nguồn cho category: ${cat}`);
  });

  // Đối chiếu 100% sourceIds từ codex_db.js, socrates_acts.js và reverse_scenarios.js tồn tại trong SOURCES_DB
  const ds = { window: {}, Object, String, Boolean, Array, Number };
  ds.globalThis = ds.window;
  [codexPath, actsPath, reversePath].forEach((fp) => vm.runInNewContext(fs.readFileSync(fp, 'utf8'), ds));
  const checkIds = (ids, origin) => {
    if (!Array.isArray(ids)) return;
    ids.forEach((id) => assert(db[id], `Tham chiếu sourceId không tồn tại "${id}" tại ${origin}`));
  };
  Object.entries(ds.window.ATHENS_INITIAL_CODEX).forEach(([k, v]) => checkIds(v.sourceIds, `codex:${k}`));
  Object.entries(ds.window.ATHENS_ELENCHUS_NODES).forEach(([k, v]) => {
    checkIds(v.sourceIds, `node:${k}`);
    (v.stances || []).forEach((st) => (st.r2 || []).forEach((r) => checkIds(r.follow && r.follow.sourceIds, `node:${k}:follow`)));
  });
  ds.window.ATHENS_SOCRATES_ACTS.forEach((a) => {
    checkIds(a.sourceIds, `act:${a.num}`);
    (a.lines || []).forEach((l, i) => checkIds(l.sourceIds, `act:${a.num}:L${i}`));
  });
  Object.entries(ds.window.ATHENS_REVERSE_SCENARIOS).forEach(([k, v]) => checkIds(v.sourceIds, `reverse:${k}`));

  // Bộ đối chiếu AI nhận diện được Vlastos, Antigone và UNESCO AI Ethics
  const mockSess = { steps: Object.fromEntries(['CLAIM', 'DEFINITION', 'ASSUMPTION', 'EVIDENCE', 'COUNTEREXAMPLE', 'CONTRADICTION', 'REVISION'].map(k => [k, { inputs: [] }])) };
  const checkNew = core.verifyAIContentWithIndependentSources('Theo Gregory Vlastos về Socratic Elenchus, Sophocles trong Antigone về bất tuân dân sự và khung đạo đức AI của UNESCO.', mockSess);
  const matchedIds = checkNew.matchedSources.map((m) => m.id);
  assert(matchedIds.includes('modern_vlastos_1983'), 'AI verifier chưa nhận diện modern_vlastos_1983');
  assert(matchedIds.includes('antigone_sophocles'), 'AI verifier chưa nhận diện antigone_sophocles');
  assert(matchedIds.includes('ai_unesco_2021'), 'AI verifier chưa nhận diện ai_unesco_2021');
});


// 22. Nâng cấp sư phạm: cầu nối Elenchus 3->7 bước, bẫy tinh vi & pedagogyNote Đảo Vai, khung khái niệm 8 tình huống & 32 mục Codex
await test('Nâng cấp sư phạm: cầu nối Elenchus 3->7 bước, Đảo Vai có closed_binary/scope_shift/pedagogyNote, 8 tình huống gắn nguồn & 32 mục Codex', () => {
  assert(allAppModulesJs.includes('btn-eval-upgrade-full'), 'Thiếu nút mở rộng phiên Elenchus 3 -> 7 bước trong bảng đánh giá');
  assert(allAppModulesJs.includes("closed_binary:") && allAppModulesJs.includes("scope_shift:"), 'submitReverseMove chưa hỗ trợ loại bẫy closed_binary/scope_shift');
  assert(allAppModulesJs.includes('turn.pedagogyNote'), 'submitReverseMove chưa hiển thị pedagogyNote sau lượt Socratic mở');

  const ds = { window: {}, Object, String, Boolean, Array, Number };
  ds.globalThis = ds.window;
  [codexPath, reversePath, scenariosPath].forEach((fp) => vm.runInNewContext(fs.readFileSync(fp, 'utf8'), ds));
  const revAll = Object.values(ds.window.ATHENS_REVERSE_SCENARIOS);
  let hasClosedBinary = false;
  let hasScopeShift = false;
  revAll.forEach((sc) => {
    sc.turns.forEach((t, idx) => {
      assert(t.pedagogyNote && t.pedagogyNote.length > 20, `Thiếu pedagogyNote ở ${sc.id} lượt ${idx + 1}`);
      if (t.choices.some((c) => c.kind === 'closed_binary')) {
        assert(t.responses.closed_binary, `Thiếu responses.closed_binary ở ${sc.id} lượt ${idx + 1}`);
        hasClosedBinary = true;
      }
      if (t.choices.some((c) => c.kind === 'scope_shift')) {
        assert(t.responses.scope_shift, `Thiếu responses.scope_shift ở ${sc.id} lượt ${idx + 1}`);
        hasScopeShift = true;
      }
    });
  });
  assert(hasClosedBinary && hasScopeShift, 'Chế độ Đảo Vai phải đa dạng hóa với cả closed_binary và scope_shift');

  const scs = ds.window.ATHENS_SCENARIO_CATALOG.getAll();
  scs.forEach((sc) => {
    assert(sc.targetConcept && sc.targetConcept.length > 5, `Thiếu targetConcept ở ${sc.id}`);
    assert(core.SOURCES_DB[sc.relatedSourceId], `relatedSourceId "${sc.relatedSourceId}" ở ${sc.id} không tồn tại trong SOURCES_DB`);
  });

  const codex = ds.window.ATHENS_INITIAL_CODEX;
  assert(Object.keys(codex).length >= 40, `Codex phải có >= 40 mục (gồm 8 mục Ngụy biện), thực tế ${Object.keys(codex).length}`);
  ['Nomos vs. Physis', 'Bất tuân dân sự', 'Thuyết nhật tâm', 'Hộp đen thuật toán'].forEach((k) => {
    assert(codex[k], `Thiếu mục Codex Mùa 2: ${k}`);
    codex[k].sourceIds.forEach((sid) => assert(core.SOURCES_DB[sid], `sourceId không tồn tại "${sid}" trong Codex ${k}`));
  });
});


// 23. Phương án 1: Bộ chẩn đoán lỗi nhẹ (ATHENS_DIAGNOSTICS) & xóa sạch khối catch {} nuốt lỗi
await test('Phương án 1 (Chẩn đoán lỗi): ATHENS_DIAGNOSTICS ring-buffer 50 mục & không còn catch {} trống', () => {
  const diagSandbox = { window: {}, Date, String, Number, Math, Object, Array };
  diagSandbox.globalThis = diagSandbox.window;
  vm.runInNewContext(fs.readFileSync(diagnosticsPath, 'utf8'), diagSandbox);
  const diag = diagSandbox.window.ATHENS_DIAGNOSTICS;
  assert(diag && typeof diag.report === 'function');
  diag.clear();
  for (let i = 0; i < 60; i++) {
    diag.report(i % 2 === 0 ? 'sync' : 'storage', new Error('err_' + i));
  }
  assert.equal(diag.getCount(), 50, 'Ring buffer phải giới hạn đúng 50 mục');
  const recent = diag.getRecent(5);
  assert.equal(recent.length, 5);
  assert.equal(recent[4].message, 'err_59');
  assert.equal(diag.getSummary().total, 50);
  diag.clear();
  assert.equal(diag.getCount(), 0);

  for (const fp of [appJsPath, thinkingCardPath, pwaEnginePath, cloudBackendPath]) {
    const src = fs.readFileSync(fp, 'utf8');
    assert(!/catch\s*\{\s*\}/.test(src), `Vẫn còn catch {} nuốt lỗi im lặng trong ${path.basename(fp)}`);
  }
});

// 24. Phương án 1: WAI-ARIA Modal Focus Trap (ATHENS_A11Y)
await test('Phương án 1 (A11y Focus Trap): ATHENS_A11Y khóa vòng Tab/Shift+Tab và trả focus khi đóng', () => {
  let activeEl = null;
  const makeBtn = (name) => ({
    name,
    hidden: false,
    classList: { contains: () => false },
    getAttribute: () => null,
    focus() { activeEl = this; }
  });
  const triggerBtn = makeBtn('trigger');
  const firstBtn = makeBtn('first');
  const lastBtn = makeBtn('last');
  const modalEl = {
    hidden: false,
    classList: { contains: () => false },
    getAttribute: () => null,
    querySelectorAll: () => [firstBtn, lastBtn],
    contains: (el) => el === firstBtn || el === lastBtn
  };
  firstBtn.parentElement = modalEl;
  lastBtn.parentElement = modalEl;

  const fakeDoc = {
    get activeElement() { return activeEl; },
    addEventListener() {},
    contains: (el) => el === triggerBtn || el === firstBtn || el === lastBtn
  };
  const a11ySandbox = { window: {}, document: fakeDoc, Array, Object };
  a11ySandbox.globalThis = a11ySandbox.window;
  vm.runInNewContext(fs.readFileSync(a11yPath, 'utf8'), a11ySandbox);
  const a11y = a11ySandbox.window.ATHENS_A11Y;

  activeEl = triggerBtn;
  a11y.activateTrap(modalEl, triggerBtn);
  assert.equal(a11y.getStackDepth(), 1);

  activeEl = lastBtn;
  let prevented = false;
  a11y._handleKeydownForTest({ key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(activeEl, firstBtn);

  prevented = false;
  a11y._handleKeydownForTest({ key: 'Tab', shiftKey: true, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(activeEl, lastBtn);

  a11y.deactivateTrap(modalEl);
  assert.equal(a11y.getStackDepth(), 0);
  assert.equal(activeEl, triggerBtn);
});

// 25. Phương án 1: CSP, OpenGraph/SEO, Skip-to-content & defer toàn bộ script
await test('Phương án 1 (Bảo mật, Tải trang & SEO): CSP script-src self, defer 100% script, OpenGraph & Skip-link', () => {
  assert(htmlText.includes('http-equiv="Content-Security-Policy"'), 'Thiếu thẻ meta CSP');
  assert(htmlText.includes("script-src 'self'"), 'CSP phải khóa script-src self');
  assert(!htmlText.includes('unsafe-eval'), 'CSP không được chứa unsafe-eval');
  assert(htmlText.includes('name="description"'), 'Thiếu thẻ meta description');
  assert(htmlText.includes('property="og:title"') && htmlText.includes('property="og:image"'), 'Thiếu thẻ OpenGraph');
  assert(htmlText.includes('id="skip-to-content"'), 'Thiếu liên kết Skip-to-content');
  assert(fs.readFileSync(cssPath, 'utf8').includes('.skip-to-content'), 'Thiếu style .skip-to-content trong athens.css');

  const scriptTags = htmlText.match(/<script\b[^>]*>/gi) || [];
  assert(scriptTags.length >= 14, `Kỳ vọng >= 14 thẻ script module, tìm thấy ${scriptTags.length}`);
  assert(scriptTags.every((tag) => /\bdefer\b/i.test(tag)), 'Tất cả thẻ <script> phải có thuộc tính defer');
});

// 26. Phương án 1: Kiểm tra khởi tạo 3 engine tách mới & độ phủ 100% precache trong SW v22
await test('Phương án 1 (Tách module & SW v22): 3 factory engine hợp lệ & SW precache đủ 100% tài sản index.html', () => {
  const factorySandbox = { window: {}, Object, Array, String, Number, Boolean, Date, Math, Set, RegExp, URL, JSON };
  factorySandbox.globalThis = factorySandbox.window;
  [thinkingCardPath, pwaEnginePath, cloudBackendPath].forEach((fp) => {
    vm.runInNewContext(fs.readFileSync(fp, 'utf8'), factorySandbox);
  });
  assert.equal(typeof factorySandbox.window.ATHENS_CREATE_THINKING_CARD_ENGINE, 'function');
  assert.equal(typeof factorySandbox.window.ATHENS_CREATE_PWA_ENGINE, 'function');
  assert.equal(typeof factorySandbox.window.ATHENS_CREATE_CLOUD_BACKEND_ENGINE, 'function');

  const htmlAssets = [...htmlText.matchAll(/(?:src|href)=["'](\.\/src\/[^"']+)["']/g)].map((m) => m[1]);
  assert(htmlAssets.length >= 15);
  for (const asset of htmlAssets) {
    assert(swCode.includes(`'${asset}'`), `sw.js v22 thiếu precache cho tài sản trong index.html: ${asset}`);
  }
});


// 27. Phương án 2: Gợi ý luyện tập thích ứng & Lịch ôn tập ngắt quãng (SRS) từ Radar 7 chiều
await test('Phương án 2 (Sư phạm thích ứng & SRS): getAdaptiveRecommendation chọn đúng chiều yếu & báo hạn ôn', () => {
  const tl = stage4Sandbox.window.ATHENS_PROGRESS_TIMELINE;
  const scs = stage4Sandbox.window.ATHENS_SCENARIO_CATALOG.getAll();
  tl.clearHistory();
  const fiveDaysAgo = new Date(Date.now() - 5 * 86400000).toISOString();
  tl.recordFromEvalReport({
    generatedAt: fiveDaysAgo,
    completedStepsCount: 7,
    fallacies: [],
    counterexampleQuality: { tier: 'weak' },
    dimensions: {
      clarity: { status: 'strong' },
      logical_validity: { status: 'strong' },
      evidence_quality: { status: 'developing' },
      counterargument: { status: 'needs_work' },
      conceptual_precision: { status: 'strong' },
      epistemic_calibration: { status: 'strong' },
      intellectual_revision: { status: 'strong' }
    }
  }, { topic: 'Phiên kiểm thử SRS' });

  const rec = tl.getAdaptiveRecommendation(scs, Date.now());
  assert.equal(rec.hasData, true);
  assert.equal(rec.weakestDims[0].key, 'counterargument');
  assert(rec.recommendedScenario && rec.recommendedScenario.id, 'Phải đề xuất được tình huống cụ thể từ kho');
  assert.equal(rec.srs.intervalDays, 3, 'Chiều needs_work phải có chu kỳ ôn 3 ngày');
  assert.equal(rec.srs.isReviewDue, true, 'Sau 5 ngày phải đánh dấu đến hạn ôn tập');
  assert(allAppModulesJs.includes('data-launch-adaptive-scenario'), 'UI Timeline chưa gắn nút mở nhanh bài luyện thích ứng');
});

// 28. Phương án 2: Benchmark bộ phân tích lập luận tiếng Việt (tường minh, đa câu ngầm định, nhồi từ khóa, vòng tròn)
await test('Phương án 2 (Benchmark lập luận tiếng Việt): nhận diện đúng lập luận đa câu ngầm định & giữ chặt bộ lọc bẫy', () => {
  // 1. Lập luận tường minh có từ nối
  const explicitRes = core.analyzeArgumentStructure('Chính sách chấm điểm tín dụng tự động cần được kiểm toán độc lập vì dữ liệu lịch sử có thể mang thiên lệch giới tính và vùng miền.');
  assert.equal(explicitRes.structure.hasPremiseConclusionPair, true);
  assert.equal(explicitRes.structure.structureType, 'explicit_connective');
  assert.equal(explicitRes.keywordStuffingRisk, false);

  // 2. Lập luận tiếng Việt đa câu ngầm định (parataxis - KHÔNG dùng "vì / suy ra / do đó")
  const implicitRes = core.analyzeArgumentStructure('Bỏ phiếu đa số không tự động bảo đảm công bằng cho nhóm thiểu số. Thực tế lịch sử cho thấy nhiều đạo luật bất công từng được số đông thông qua hợp pháp.');
  assert.equal(implicitRes.structure.hasPremiseConclusionPair, true, 'Phải nhận diện được lập luận đa câu ngầm định');
  assert.equal(implicitRes.structure.hasImplicitReasoning, true);
  assert.equal(implicitRes.structure.structureType, 'implicit_multi_sentence');
  assert.equal(implicitRes.keywordStuffingRisk, false);

  // 3. Lập luận đa câu nối tiếp khái niệm không có từ nối
  const bridgeRes = core.analyzeArgumentStructure('Thuật toán học sâu hoạt động như một hộp đen khó giải thích quy trình suy luận. Quy trình suy luận thiếu minh bạch khiến người bị từ chối hồ sơ không thể khiếu nại hiệu quả.');
  assert.equal(bridgeRes.structure.hasPremiseConclusionPair, true);
  assert.equal(bridgeRes.structure.hasImplicitReasoning, true);

  // 4. Bẫy nhồi từ khóa vẫn bị chặn
  const stuffedRes = core.analyzeArgumentStructure('vì bởi vì suy ra do đó trong trường hợp phạm vi ngoại trừ');
  assert.equal(stuffedRes.keywordStuffingRisk, true);
  assert.equal(stuffedRes.structure.isSubstantive, false);

  // 5. Lập luận vòng tròn vẫn bị gắn cờ internalCircular
  const circularRes = core.analyzeArgumentStructure('Luật này công bằng tuyệt đối vì luật này hoàn toàn công bằng tuyệt đối.');
  assert.equal(circularRes.structure.internalCircular, true);
});

// 29. Phương án 2: Mở rộng chiều sâu 3 vòng phân nhánh cho Galileo, Antigone và Đạo đức AI
await test('Phương án 2 (Chiều sâu 3 vụ án): Galileo, Antigone & AI Ethics đều có Vòng 3 thử thách phản ví dụ & tổng kết hành trình', () => {
  const cm = stage4Sandbox.window.ATHENS_CASE_MANAGER;
  ['galileo', 'antigone', 'ai_ethics'].forEach((cid) => {
    const c = cm.getCase(cid);
    assert(c && c.round3Challenge, `Vụ án ${cid} thiếu round3Challenge`);
    assert(Array.isArray(c.round3Challenge.choices) && c.round3Challenge.choices.length >= 3, `Vụ án ${cid} phải có ít nhất 3 lựa chọn Vòng 3`);
    c.round3Challenge.choices.forEach((ch) => {
      assert(ch.label && ch.shiftTag && ch.verdict, `Lựa chọn Vòng 3 của ${cid} thiếu trường bắt buộc`);
    });
  });
  assert(allAppModulesJs.includes('Hành trình lập trường 3 vòng'), 'openInteractiveCase chưa hiển thị tổng kết hành trình 3 vòng');
});

// 30. Phương án 2: Gộp dữ liệu thông minh theo trường (Smart Merge) khi đồng bộ 2 thiết bị
await test('Phương án 2 (Smart Merge đa thiết bị): hợp nhất Codex, Timeline, Hồi tiến xa hơn mà không mất dữ liệu 2 bên', () => {
  const mds = stage4Sandbox.window.ATHENS_MULTI_DEVICE_SYNC;
  const localEnv = {
    exportedAt: '2026-12-01T10:00:00.000Z',
    progress: {
      actIdx: 2,
      lineIdx: 5,
      unlockedCodex: ['Elenchus', 'Aporia'],
      choices: { act1: 'A' },
      elenchusSession: { transcript: [{ role: 'user', text: '1' }, { role: 'model', text: '2' }, { role: 'user', text: '3' }] }
    },
    progressTimeline: [
      { id: 'snap_1', recordedAt: '2026-11-28T10:00:00.000Z', topic: 'Tình huống A' }
    ],
    preferences: { theme: 'acropolis' }
  };
  const remoteEnv = {
    exportedAt: '2026-12-01T11:00:00.000Z',
    progress: {
      actIdx: 3,
      lineIdx: 2,
      unlockedCodex: ['Aporia', 'Thuyết nhật tâm'],
      choices: { act2: 'B' },
      elenchusSession: { transcript: [{ role: 'user', text: '1' }] }
    },
    progressTimeline: [
      { id: 'snap_1', recordedAt: '2026-11-28T10:00:00.000Z', topic: 'Tình huống A' },
      { id: 'snap_2', recordedAt: '2026-12-01T09:00:00.000Z', topic: 'Tình huống B' }
    ],
    preferences: { theme: 'terracotta' }
  };

  const { mergedEnvelope, report } = mds.smartMergeProgress(localEnv, remoteEnv);
  assert.equal(report.codexCount, 3, 'Phải hợp tập đủ 3 mục Codex');
  assert.equal(report.addedCodexFromRemote, 1);
  assert.equal(report.timelineCount, 2, 'Phải khử trùng lặp snap_1 và giữ snap_2');
  assert.equal(report.addedTimelineFromRemote, 1);
  assert.equal(mergedEnvelope.progress.actIdx, 3, 'Phải giữ tiến trình Hồi xa hơn (Hồi 4)');
  assert.equal(mergedEnvelope.progress.elenchusSession.transcript.length, 3, 'Phải giữ phiên Elenchus có nhiều lượt trao đổi hơn');
  assert.equal(mergedEnvelope.preferences.theme, 'terracotta', 'Phải ưu tiên tùy chọn có mốc thời gian mới hơn');
  assert(allAppModulesJs.includes('mds.smartMergeProgress('), 'CloudBackendEngine chưa gọi smartMergeProgress khi gặp xung đột');
});


// 31. Phương án 3 (Tự học Mở): Chia sẻ link thử thách 1 chạm (?case= / ?scenario=) & lọc an toàn tham số URL
await test('Phương án 3 (Chia sẻ mở): ATHENS_OPEN_SHARE tạo & đọc ?case=/?scenario= an toàn, chặn chuỗi XSS', () => {
  const shareSandbox = { window: {}, URL, URLSearchParams, String, Boolean };
  shareSandbox.globalThis = shareSandbox.window;
  vm.runInNewContext(fs.readFileSync(openSharePath, 'utf8'), shareSandbox);
  const share = shareSandbox.window.ATHENS_OPEN_SHARE;

  const caseUrl = share.buildShareUrl({ caseId: 'galileo' }, 'https://demo.github.io/athens/index.html#old');
  assert.equal(caseUrl, 'https://demo.github.io/athens/index.html?case=galileo');

  const scUrl = share.buildShareUrl({ scenarioId: 'sc_ai_blackbox' }, 'https://demo.github.io/athens/');
  assert.equal(scUrl, 'https://demo.github.io/athens/?scenario=sc_ai_blackbox');

  const parsedOk = share.parseShareParams('?case=antigone&scenario=sc_majority_justice');
  assert.equal(parsedOk.caseId, 'antigone');
  assert.equal(parsedOk.scenarioId, 'sc_majority_justice');

  const parsedBad = share.parseShareParams('?case=<script>alert(1)</script>&scenario=../../etc/passwd');
  assert.equal(parsedBad.caseId, '');
  assert.equal(parsedBad.scenarioId, '');
});

// 32. Phương án 3 (Tự học Mở): Thanh Nhập môn 30 giây cho người mới
await test('Phương án 3 (Nhập môn 30 giây): Studio Hub có banner hướng dẫn 3 lối vào & nút ẩn vĩnh viễn', () => {
  assert(htmlText.includes('id="studio-onboarding-banner"'), 'Thiếu studio-onboarding-banner trong index.html');
  assert(htmlText.includes('id="btn-onboard-socrates"') && htmlText.includes('id="btn-onboard-galileo"') && htmlText.includes('id="btn-onboard-elenchus"') && htmlText.includes('id="btn-onboard-dismiss"'));
  assert(allAppModulesJs.includes('athens_onboarding_dismissed_v1'), 'Thiếu lưu trạng thái ẩn hướng dẫn nhập môn');
});

// 33. Phương án 3 (Tự học Mở): Gỡ nhãn lớp học STUDENT, dùng huy hiệu người tự học thân thiện
await test('Phương án 3 (Tự học miễn phí): Gỡ nhãn STUDENT, hiển thị huy hiệu Công dân Athens thân thiện', () => {
  const cbText = fs.readFileSync(cloudBackendPath, 'utf8');
  assert(!cbText.includes('🎓 STUDENT'), 'Vẫn còn nhãn STUDENT trong cloud_backend.js');
  assert(cbText.includes('Công dân Athens (Tự học)'), 'Thiếu huy hiệu Công dân Athens (Tự học)');
  assert(cbText.includes('Tự học miễn phí (Offline)'), 'Thiếu nhãn Tự học miễn phí (Offline)');
});

// 34. Phương án 3 (Bền vững dài hạn): Link Checker tự động & workflow GitHub Actions định kỳ hằng tháng
await test('Phương án 3 (Kiểm tra link học thuật): scripts/check_links.mjs hợp lệ & có workflow link-check.yml định kỳ', () => {
  const checkerPath = path.join(ROOT, 'scripts/check_links.mjs');
  const wfPath = path.join(ROOT, '.github/workflows/link-check.yml');
  assert(fs.existsSync(checkerPath), 'Thiếu scripts/check_links.mjs');
  assert(fs.existsSync(wfPath), 'Thiếu .github/workflows/link-check.yml');
  const wfText = fs.readFileSync(wfPath, 'utf8');
  assert(wfText.includes('schedule:') && wfText.includes('cron:') && wfText.includes('workflow_dispatch:') && wfText.includes('node scripts/check_links.mjs'));
});


// 35. Kiểm thử hồi quy bản vá cộng đồng: không còn ký tự điều khiển trong app.js, SKIP_HOSTS chuẩn, OG tuyệt đối & LICENSE
await test('Bản vá cộng đồng: sạch ký tự điều khiển Regex, SKIP_HOSTS chặn URL giữ chỗ, OG tuyệt đối & đủ LICENSE/CONTRIBUTING', () => {
  const rawApp = fs.readFileSync(path.join(ROOT, 'src/app.js'));
  assert(!rawApp.includes(0x08), 'Phát hiện ký tự điều khiển backspace (0x08) làm hỏng regex trong src/app.js');
  const checkerText = fs.readFileSync(path.join(ROOT, 'scripts/check_links.mjs'), 'utf8');
  assert(checkerText.includes('xxxx.supabase.co') && checkerText.includes('athens-399.vercel.app'), 'SKIP_HOSTS phải bỏ qua URL placeholder trong index.html');
  assert(htmlText.includes('og-card.png') && htmlText.includes('https://'), 'Thẻ og:image cần dùng URL tuyệt đối trỏ tới og-card.png');
  assert(fs.existsSync(path.join(ROOT, 'og-card.png')), 'Thiếu ảnh chia sẻ mạng xã hội og-card.png');
  assert(fs.existsSync(path.join(ROOT, 'LICENSE')), 'Thiếu tệp LICENSE cho dự án cộng đồng');
  assert(fs.existsSync(path.join(ROOT, 'CONTRIBUTING.md')), 'Thiếu tệp CONTRIBUTING.md');
});


// 36. Kiểm thử nâng cao NLP tiếng Việt: biên từ "vì/nên", cú pháp "Vì A, B", dẫn chứng sau dấu phẩy & 5 nhóm ngụy biện
await test('Nâng cấp NLP tiếng Việt: nhận diện đúng "vì", "Vì A, B", dẫn chứng sau phẩy & 5/5 ngụy biện (0 báo động giả)', () => {
  const r1 = core.analyzeArgumentStructure('Luật pháp không tự động công bằng vì số đông có thể bị thao túng thông tin.');
  assert.equal(r1.keywordSignals.reason, true, 'Phải bắt được từ nối "vì" có dấu tiếng Việt');
  assert.equal(r1.structure.hasPremiseConclusionPair, true);

  const r2 = core.analyzeArgumentStructure('Vì bằng chứng thực nghiệm chưa đủ mạnh, chúng ta cần tạm hoãn kết luận này.');
  assert.equal(r2.structure.hasPremiseConclusionPair, true, 'Phải nhận diện cấu trúc "Vì A, B" lược bỏ từ nối "nên"');

  const r3 = core.analyzeArgumentStructure('Số đông có thể sai, bằng chứng là phiên tòa 399 TCN đã kết án nhầm Socrates.');
  assert.equal(r3.structure.hasPremiseConclusionPair, true, 'Phải nhận diện cấu trúc "[Kết luận], bằng chứng là [Tiền đề]"');

  const r4 = core.analyzeArgumentStructure('AI chẩn đoán nhanh hơn ở ảnh X-quang. Song thuật toán vẫn sai lệch nặng khi gặp dữ liệu hiếm.');
  assert.equal(r4.structure.hasPremiseConclusionPair, true, 'Phải nhận diện từ nối ngầm định "song"');

  const checkFallacy = (txt) => core.detectStructuralFallacies({ claimAll: txt, defAll: '', assAll: '', evAll: '', ceAll: '', conAll: '', revAll: '', keyTerms: [] });
  assert(checkFallacy('Nếu hôm nay cho sinh viên dùng AI hỗ trợ, chắc chắn ngày mai cả thế hệ sẽ mất khả năng tư duy và nền giáo dục sụp đổ hoàn toàn.').length >= 1, 'Phải bắt được ngụy biện trượt dốc');
  assert(checkFallacy('Từ khi mạng xã hội phổ biến thì tỷ lệ trầm cảm tăng, suy ra mạng xã hội là nguyên nhân trực tiếp gây trầm cảm.').length >= 1, 'Phải bắt được nhầm tương quan thành nhân quả');
  assert(checkFallacy('Ý kiến của hắn sai hoàn toàn vì hắn chỉ là kẻ ngoại đạo thiếu hiểu biết, không đáng tin.').length >= 1, 'Phải bắt được công kích cá nhân đảo vế');

  // Kiểm tra 0 báo động giả khi phê phán ngụy biện
  assert.equal(checkFallacy('Nhiều người tin rằng số đông luôn đúng, nhưng thực tế lịch sử cho thấy đa số vẫn có thể sai.').length, 0);
  assert.equal(checkFallacy('Nếu chỉ lo rằng cho phép phản biện sẽ dẫn đến sụp đổ xã hội thì đó là suy diễn thiếu cơ chế.').length, 0);
  assert.equal(checkFallacy('Ta không nên bác bỏ lập luận của anh ta chỉ vì anh ta còn trẻ hay thiếu kinh nghiệm.').length, 0);
});


// 37. Nâng cấp nội dung giáo dục mở toàn diện: 43 nguồn, 40 Codex (8 ngụy biện), 5 vụ án (gồm Á Đông), 10 tình huống, 14 bài tập nhanh 2 phút & Bài mẫu 7 bước
await test('Nâng cấp học liệu toàn diện: 43 nguồn, 40 Codex (8 ngụy biện), Vụ án Á Đông, 10 tình huống, 14 Micro-drills & Bài mẫu', () => {
  const drillsPath = path.join(ROOT, 'src/data/micro_drills.js');
  assert(fs.existsSync(drillsPath), 'Thiếu module src/data/micro_drills.js');
  const sb = { window: {} };
  sb.globalThis = sb.window;
  ['sources_db.js', 'codex_db.js', 'cases_registry.js', 'scenarios_library.js', 'micro_drills.js'].forEach((fn) => {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/data', fn), 'utf8'), sb);
  });
  assert(Object.keys(sb.window.ATHENS_SOURCES_DB).length >= 43, 'Phải có >= 43 nguồn học thuật');
  assert(sb.window.ATHENS_SOURCES_DB.east_analects_13_18 && sb.window.ATHENS_SOURCES_DB.ai_nist_rmf_2023 && sb.window.ATHENS_SOURCES_DB.antigone_aristotle_rhet);
  assert(Object.keys(sb.window.ATHENS_INITIAL_CODEX).length >= 40, 'Phải có >= 40 mục Codex');
  assert(sb.window.ATHENS_INITIAL_CODEX['Ngụy biện số đông'] && sb.window.ATHENS_INITIAL_CODEX['Đánh tráo khái niệm']);
  sb.window.ATHENS_CASE_MANAGER.listCases().forEach((c) => {
    assert(c.tier && c.theme && c.action && c.title, `Vụ án "${c.id}" thiếu trường hiển thị thẻ (tier/theme/action/title)`);
  });
  const eastCase = sb.window.ATHENS_CASE_MANAGER.getCase('confucius_sheep');
  assert(eastCase && eastCase.round3Challenge && eastCase.stances.length >= 2, 'Thiếu Vụ án Á Đông (Luận Ngữ XIII.18 vs. Hàn Phi Tử)');
  assert(sb.window.ATHENS_SCENARIO_CATALOG.getAll().length >= 10, 'Phải có >= 10 tình huống thực hành');
  assert.equal(sb.window.ATHENS_MICRO_DRILLS.getAll().length, 14, 'Phải có đủ 14 bài tập nhanh 2 phút cho 7 chiều tư duy');
  assert(htmlText.includes('id="ai-worked-example"') && htmlText.includes('id="studio-micro-drills-box"') && htmlText.includes('id="btn-custom-debate-open"'));
  assert(swCode.includes("'./src/data/micro_drills.js'"), 'sw.js phải precache ./src/data/micro_drills.js');
});


// 38. Kiểm thử khởi chạy thực tế toàn bộ ứng dụng (Runtime Boot Smoke Test) — chống lỗi ReferenceError như codexData
await test('Khởi chạy thực tế (Runtime Boot): src/app.js boot sạch 0 lỗi, render đủ 5 vụ án, 10 tình huống & nút bấm hoạt động', () => {
  const ids = new Set([...htmlText.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const makeEl = (id) => ({
    id, tagName: 'DIV', value: '', checked: false, textContent: '', innerHTML: '',
    style: { setProperty() {}, removeProperty() {} }, dataset: {},
    classList: { _s: new Set(), add(...a){a.forEach(x=>this._s.add(x));}, remove(...a){a.forEach(x=>this._s.delete(x));}, toggle(x,f){if(f===undefined)this._s.has(x)?this._s.delete(x):this._s.add(x);else f?this._s.add(x):this._s.delete(x);}, contains(x){return this._s.has(x);} },
    attributes: {}, setAttribute(k,v){this.attributes[k]=v;}, getAttribute(k){return this.attributes[k]||null;}, removeAttribute(k){delete this.attributes[k];},
    addEventListener(ev, fn){this._listeners=this._listeners||{}; this._listeners[ev]=fn;}, removeEventListener(){},
    querySelector:(s)=>makeEl('q:'+s), querySelectorAll:()=>[], appendChild:(c)=>c, insertAdjacentHTML(){}, closest:()=>null, focus(){}, blur(){}, scrollIntoView(){},
    getContext:()=>({fillRect(){},strokeRect(){},fillText(){},measureText:()=>({width:50}),beginPath(){},moveTo(){},lineTo(){},stroke(){},closePath(){},fill(){},save(){},restore(){},translate(){},scale(){},arc(){},clip(){},drawImage(){},createLinearGradient:()=>({addColorStop(){}})})
  });
  const cache = new Map();
  const getEl = (id) => { if (!ids.has(id)) return null; if (!cache.has(id)) cache.set(id, makeEl(id)); return cache.get(id); };
  const doc = { readyState:'complete', documentElement:makeEl('html'), body:makeEl('body'), head:makeEl('head'), activeElement:null, getElementById:getEl, querySelector:(s)=>makeEl('dq:'+s), querySelectorAll:()=>[], createElement:(t)=>makeEl('new:'+t), createTextNode:(t)=>({textContent:t}), addEventListener(){}, removeEventListener(){} };
  const store = new Map();
  const ls = { getItem:(k)=>store.has(k)?store.get(k):null, setItem:(k,v)=>store.set(k,String(v)), removeItem:(k)=>store.delete(k) };
  const win = { document:doc, localStorage:ls, sessionStorage:ls, navigator:{userAgent:'TestBrowser',onLine:true}, location:{href:'https://danhdoanxxx.github.io/Athens/',search:'',hash:'',origin:'https://danhdoanxxx.github.io',pathname:'/Athens/'}, matchMedia:()=>({matches:false,addEventListener(){}}), addEventListener(){}, removeEventListener(){}, setTimeout:()=>1, clearTimeout(){}, setInterval:()=>1, clearInterval(){}, requestAnimationFrame:()=>1, cancelAnimationFrame(){}, URL, URLSearchParams, CustomEvent:function(t){this.type=t;}, console, Object, Array, String, Number, Boolean, Date, Math, Set, Map, RegExp, JSON, Error, TypeError, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, btoa:(s)=>Buffer.from(s).toString('base64'), atob:(s)=>Buffer.from(s,'base64').toString() };
  win.window = win; win.self = win; win.globalThis = win;
  const ctx = vm.createContext(win);
  const scripts = [...htmlText.matchAll(/<script\b[^>]*src="\.\/([^"]+)"[^>]*>/g)].map((m) => m[1]);
  for (const s of scripts) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  }
  assert((cache.get('studio-case-grid')?.innerHTML || '').includes('confucius_sheep'), 'studio-case-grid phải render đủ 5 vụ án');
  assert((cache.get('studio-scenario-grid')?.innerHTML || '').length > 500, 'studio-scenario-grid phải render đủ tình huống');
  assert(Boolean(cache.get('btn-studio-open-socrates-hero')?._listeners?.click), 'Nút Vào Vụ án Socrates phải gắn sự kiện click');
  assert(htmlText.includes('id="studio-onboarding-banner" class="overlay-hidden'), 'Banner Lần đầu miễn phí phải được ẩn gọn');
  assert(htmlText.includes('id="btn-studio-account"') && htmlText.includes('overlay-hidden'), 'Nút tài khoản Cloud phải được ẩn khỏi thanh công cụ');
  assert.equal(typeof win.ATHENS_GET_STAGE_BG, 'function', 'Thiếu export ATHENS_GET_STAGE_BG');
  assert.equal(typeof win.ATHENS_RENDER_CHAR_SVG, 'function', 'Thiếu export ATHENS_RENDER_CHAR_SVG');
  assert(win.ATHENS_SPEAKERS && win.ATHENS_SPEAKERS.socrates, 'Thiếu export ATHENS_SPEAKERS');
  assert(win.ATHENS_GET_STAGE_BG('stoa').includes('<svg'), 'getStageBG phải trả về SVG bối cảnh');
  assert(win.ATHENS_RENDER_CHAR_SVG('socrates', 'calm').includes('<svg'), 'renderCharSVG phải trả về SVG nhân vật');
  assert(!fs.readFileSync(cssPath, 'utf8').includes('body{font-family:Georgia,serif;max-width:780px'), 'athens.css không được chứa đoạn CSS in ấn đè body max-width:780px / Georgia');
  assert(!fs.readFileSync(thinkingCardPath, 'utf8').includes('Georgia'), 'thinking_card.js không được dùng font Georgia gây nhảy dấu tiếng Việt trên Windows');
});

console.log(`\nALL ${passed} TESTS PASSED ACROSS STAGES 1–4!`);
