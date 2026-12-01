/**
 * ATHENS Studio — Bộ Ghi Nhận Chẩn Đoán Nhẹ (In-Memory Diagnostics Ring Buffer)
 * Phương án 1: Thay thế các khối catch {} nuốt lỗi im lặng bằng bộ đệm vòng 50 mục an toàn.
 */
(function (global) {
  'use strict';

  const MAX_ENTRIES = 50;
  const entries = [];

  function formatErr(err) {
    if (!err) return { name: 'Error', message: 'Unknown error' };
    if (typeof err === 'string') return { name: 'Error', message: err.slice(0, 240) };
    return {
      name: String(err.name || 'Error').slice(0, 60),
      message: String(err.message || err).slice(0, 240)
    };
  }

  const Diagnostics = {
    MAX_ENTRIES,

    report(scope, err) {
      try {
        const info = formatErr(err);
        const item = {
          ts: new Date().toISOString(),
          scope: String(scope || 'app').slice(0, 60),
          name: info.name,
          message: info.message
        };
        entries.push(item);
        if (entries.length > MAX_ENTRIES) {
          entries.splice(0, entries.length - MAX_ENTRIES);
        }
        return item;
      } catch (_) {
        return null;
      }
    },

    getRecent(limit = 20) {
      const n = Math.max(1, Math.min(MAX_ENTRIES, Number(limit) || 20));
      return entries.slice(-n);
    },

    getCount() {
      return entries.length;
    },

    getSummary() {
      const byScope = {};
      for (const e of entries) {
        byScope[e.scope] = (byScope[e.scope] || 0) + 1;
      }
      return {
        total: entries.length,
        byScope,
        lastError: entries.length ? entries[entries.length - 1] : null
      };
    },

    clear() {
      entries.length = 0;
    }
  };

  global.ATHENS_DIAGNOSTICS = Diagnostics;
})(typeof window !== 'undefined' ? window : globalThis);
