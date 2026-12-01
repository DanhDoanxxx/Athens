/**
 * ATHENS Studio — Chia sẻ Thử thách 1 Chạm qua URL (?case= / ?scenario=)
 * Phương án 3 (Tự học Mở): Gửi thẳng vụ án hoặc tình huống Elenchus cho bạn bè không cần tài khoản.
 */
(function (global) {
  'use strict';

  const SAFE_ID_RX = /^[a-z0-9_-]{2,48}$/i;

  function sanitizeId(raw) {
    const val = String(raw || '').trim();
    return SAFE_ID_RX.test(val) ? val : '';
  }

  const OpenShare = {
    parseShareParams(searchStr) {
      const out = { caseId: '', scenarioId: '' };
      try {
        const s = typeof searchStr === 'string'
          ? searchStr
          : (typeof location !== 'undefined' ? location.search : '');
        if (!s) return out;
        const params = new URLSearchParams(s);
        out.caseId = sanitizeId(params.get('case'));
        out.scenarioId = sanitizeId(params.get('scenario'));
      } catch (_) {}
      return out;
    },

    buildShareUrl({ caseId = '', scenarioId = '' } = {}, baseHref) {
      const base = baseHref || (typeof location !== 'undefined' ? location.href : 'https://example.github.io/athens/');
      const u = new URL(base);
      u.search = '';
      u.hash = '';
      const safeCase = sanitizeId(caseId);
      const safeScenario = sanitizeId(scenarioId);
      if (safeScenario) u.searchParams.set('scenario', safeScenario);
      else if (safeCase) u.searchParams.set('case', safeCase);
      return u.toString();
    },

    async copyShareLink(url) {
      const text = String(url || '').trim();
      if (!text) return false;
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      try {
        if (typeof document !== 'undefined') {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          return Boolean(ok);
        }
      } catch (_) {}
      return false;
    }
  };

  global.ATHENS_OPEN_SHARE = OpenShare;
})(typeof window !== 'undefined' ? window : globalThis);
