/**
 * ATHENS Studio — Quản lý Định danh Thiết bị & Đồng bộ Đa Thiết Bị (Multi-Device Sync)
 * Giai đoạn 4: Theo dõi thiết bị, phát hiện xung đột phiên bản theo version/updated_at và Auto-Sync.
 */
(function (global) {
  'use strict';

  const META_KEY = 'athens_device_sync_meta_v1';

  function detectDefaultDeviceLabel() {
    try {
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      const isMobile = /iPhone|iPad|Android|Mobile/i.test(ua);
      const browser = /Edg/i.test(ua)
        ? 'Edge'
        : (/Chrome/i.test(ua) ? 'Chrome' : (/Safari/i.test(ua) ? 'Safari' : (/Firefox/i.test(ua) ? 'Firefox' : 'Trình duyệt')));
      return `${isMobile ? 'Di động' : 'Máy tính'} · ${browser}`;
    } catch {
      return 'Thiết bị cục bộ';
    }
  }

  function generateDeviceId() {
    try {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return 'dev_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      }
    } catch {}
    return 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function parseIsoMs(iso) {
    if (!iso) return 0;
    const ms = Date.parse(iso);
    return Number.isFinite(ms) ? ms : 0;
  }

  const MultiDeviceSync = {
    META_KEY,
    _autoTimer: null,

    getMeta() {
      const defaults = {
        deviceId: generateDeviceId(),
        deviceLabel: detectDefaultDeviceLabel(),
        autoSyncEnabled: false,
        lastSyncedAt: null,
        lastSyncedVersion: null,
        lastLocalMutationAt: null,
        lastSyncStatus: 'idle',
        lastSyncError: null,
        lastSyncErrorAt: null
      };
      try {
        if (typeof localStorage === 'undefined') return defaults;
        const raw = localStorage.getItem(META_KEY);
        if (!raw) {
          localStorage.setItem(META_KEY, JSON.stringify(defaults));
          return defaults;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return defaults;
        const merged = Object.assign({}, defaults, parsed);
        if (!merged.deviceId) merged.deviceId = generateDeviceId();
        if (!merged.deviceLabel) merged.deviceLabel = detectDefaultDeviceLabel();
        return merged;
      } catch {
        return defaults;
      }
    },

    saveMeta(partial) {
      const next = Object.assign({}, this.getMeta(), partial || {});
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(META_KEY, JSON.stringify(next));
        }
      } catch {}
      return next;
    },

    cancelAutoSync() {
      if (this._autoTimer) {
        clearTimeout(this._autoTimer);
        this._autoTimer = null;
        return true;
      }
      return false;
    },

    markLocalMutation(isoTime = new Date().toISOString()) {
      return this.saveMeta({ lastLocalMutationAt: isoTime });
    },

    markSynced(isoTime = new Date().toISOString(), opts = {}) {
      this.cancelAutoSync();
      const patch = {
        lastSyncedAt: isoTime,
        lastSyncStatus: 'ok',
        lastSyncError: null,
        lastSyncErrorAt: null
      };
      if (opts && Number.isFinite(Number(opts.version)) && Number(opts.version) > 0) {
        patch.lastSyncedVersion = Math.floor(Number(opts.version));
      }
      return this.saveMeta(patch);
    },

    markSyncStatus(status, errorMsg = null) {
      const valid = ['idle', 'syncing', 'ok', 'conflict', 'error'].includes(status) ? status : 'idle';
      const patch = { lastSyncStatus: valid };
      if (valid === 'error' || valid === 'conflict') {
        patch.lastSyncError = String(errorMsg || 'Không rõ lỗi đồng bộ.').slice(0, 220);
        patch.lastSyncErrorAt = new Date().toISOString();
      } else if (valid === 'ok' || valid === 'idle') {
        patch.lastSyncError = null;
        patch.lastSyncErrorAt = null;
      }
      return this.saveMeta(patch);
    },

    clearCloudSyncState() {
      this.cancelAutoSync();
      return this.saveMeta({
        lastSyncedAt: null,
        lastSyncedVersion: null,
        lastSyncStatus: 'idle',
        lastSyncError: null,
        lastSyncErrorAt: null
      });
    },

    /**
     * Phát hiện xung đột giữa bản cục bộ và bản trên Cloud.
     * Trả về { hasConflict, status: 'in_sync' | 'cloud_newer' | 'local_newer' | 'diverged' | 'version_conflict', message }
     */
    detectConflict({ localUpdatedAt, cloudUpdatedAt, lastSyncedAt, localDeviceId, cloudDeviceId, cloudVersion = null, lastSyncedVersion = null }) {
      const tLocal = parseIsoMs(localUpdatedAt);
      const tCloud = parseIsoMs(cloudUpdatedAt);
      const tSync = parseIsoMs(lastSyncedAt);
      const hasCloudVer = Number.isFinite(Number(cloudVersion)) && Number(cloudVersion) > 0;
      const hasLocalVer = Number.isFinite(Number(lastSyncedVersion)) && Number(lastSyncedVersion) > 0;

      if (!tCloud && !hasCloudVer) {
        return { hasConflict: false, status: 'local_newer', message: 'Chưa có bản lưu trên Cloud.' };
      }
      if (hasCloudVer && (!hasLocalVer || Number(cloudVersion) !== Number(lastSyncedVersion))) {
        return {
          hasConflict: true,
          status: 'version_conflict',
          message: `Phiên bản trên Cloud (v${Number(cloudVersion)}) khác với phiên bản đồng bộ gần nhất trên thiết bị này (${hasLocalVer ? 'v' + Number(lastSyncedVersion) : 'chưa đồng bộ'}).`
        };
      }
      const fromOtherDevice = Boolean(cloudDeviceId && localDeviceId && cloudDeviceId !== localDeviceId);
      const cloudChangedSinceSync = tSync > 0 ? tCloud > tSync + 1500 : fromOtherDevice;
      const localChangedSinceSync = tSync > 0 ? tLocal > tSync + 1500 : tLocal > 0;

      if (cloudChangedSinceSync && localChangedSinceSync && fromOtherDevice) {
        return {
          hasConflict: true,
          status: 'diverged',
          message: 'Cả thiết bị này và một thiết bị khác đều có thay đổi mới kể từ lần đồng bộ trước.'
        };
      }
      if (tCloud > tLocal + 1500 && fromOtherDevice) {
        return {
          hasConflict: true,
          status: 'cloud_newer',
          message: 'Trên Cloud đang có bản lưu mới hơn được đẩy từ thiết bị khác.'
        };
      }
      if (tLocal > tCloud + 1500) {
        return { hasConflict: false, status: 'local_newer', message: 'Bản cục bộ trên thiết bị này mới hơn Cloud.' };
      }
      return { hasConflict: false, status: 'in_sync', message: 'Tiến trình cục bộ và Cloud đang đồng nhất.' };
    },

    /**
     * Mô phỏng & kiểm chứng chuẩn kiểm soát phiên bản nguyên tử (OCC) phía ứng dụng,
     * đồng nhất với hàm PostgreSQL upsert_user_progress_atomic(..., FOR UPDATE).
     */
    applyAtomicVersionGuard(currentServerRow, { expectedVersion = null, force = false, nextState = {}, deviceLabel = 'Thiết bị cục bộ', nowIso = new Date().toISOString() } = {}) {
      if (!currentServerRow) {
        return {
          ok: true,
          conflict: false,
          row: { version: 1, updated_at: nowIso, state_json: nextState, deviceLabel }
        };
      }
      const serverVer = Number(currentServerRow.version) || 1;
      const expVer = expectedVersion === null || expectedVersion === undefined ? null : Number(expectedVersion);
      if (!force && (expVer === null || expVer !== serverVer)) {
        return {
          ok: false,
          conflict: true,
          server_version: serverVer,
          server_updated_at: currentServerRow.updated_at || null,
          server_device_label: currentServerRow.deviceLabel || 'thiết bị khác',
          row: currentServerRow
        };
      }
      return {
        ok: true,
        conflict: false,
        row: { version: serverVer + 1, updated_at: nowIso, state_json: nextState, deviceLabel }
      };
    },

    /**
     * Phương án 2: Gộp dữ liệu thông minh theo từng trường (Field-Level Smart Merge)
     * khi 2 thiết bị cùng phát sinh thay đổi độc lập, tránh mất Codex, Timeline hoặc Hồi đã học.
     */
    smartMergeProgress(localEnvelope, remoteEnvelope) {
      const loc = (localEnvelope && typeof localEnvelope === 'object') ? localEnvelope : {};
      const rem = (remoteEnvelope && typeof remoteEnvelope === 'object') ? remoteEnvelope : {};

      const locCore = (loc.progress && typeof loc.progress === 'object') ? loc.progress : loc;
      const remCore = (rem.progress && typeof rem.progress === 'object') ? rem.progress : rem;

      // 1. Hợp tập Codex đã mở khóa
      const locCodex = Array.isArray(locCore.unlockedCodex) ? locCore.unlockedCodex : [];
      const remCodex = Array.isArray(remCore.unlockedCodex) ? remCore.unlockedCodex : [];
      const mergedCodexSet = new Set([...locCodex, ...remCodex].filter((x) => typeof x === 'string' && x.trim()));
      const mergedCodex = Array.from(mergedCodexSet);
      const addedCodexFromRemote = mergedCodex.filter((k) => !locCodex.includes(k)).length;

      // 2. Giữ tiến trình Hồi xa hơn (actIdx + lineIdx)
      const locAct = Number(locCore.actIdx) || 0;
      const remAct = Number(remCore.actIdx) || 0;
      const locLine = Number(locCore.lineIdx) || 0;
      const remLine = Number(remCore.lineIdx) || 0;
      const remoteIsFurther = (remAct > locAct) || (remAct === locAct && remLine > locLine);
      const mergedActIdx = remoteIsFurther ? remAct : locAct;
      const mergedLineIdx = remoteIsFurther ? remLine : locLine;

      // 3. Hợp nhất mảng lịch sử Elenchus & lựa chọn theo Hồi
      const locChoices = (locCore.choices && typeof locCore.choices === 'object') ? locCore.choices : {};
      const remChoices = (remCore.choices && typeof remCore.choices === 'object') ? remCore.choices : {};
      const mergedChoices = Object.assign({}, remChoices, locChoices);

      const locLogs = Array.isArray(locCore.elenchusLogs) ? locCore.elenchusLogs : [];
      const remLogs = Array.isArray(remCore.elenchusLogs) ? remCore.elenchusLogs : [];
      const seenLogKeys = new Set();
      const mergedLogs = [...locLogs, ...remLogs].filter((item) => {
        if (!item || typeof item !== 'object') return false;
        const key = String(item.id || item.ts || JSON.stringify(item).slice(0, 80));
        if (seenLogKeys.has(key)) return false;
        seenLogKeys.add(key);
        return true;
      }).slice(-50);

      // 4. Hợp nhất Progress Timeline (khử trùng lặp theo id hoặc recordedAt+topic, sắp xếp tăng dần, tối đa 50)
      const locTl = Array.isArray(loc.progressTimeline) ? loc.progressTimeline : [];
      const remTl = Array.isArray(rem.progressTimeline) ? rem.progressTimeline : [];
      const tlMap = new Map();
      const addTl = (item) => {
        if (!item || typeof item !== 'object') return;
        const key = item.id || `${item.recordedAt || ''}|${item.topic || ''}`;
        if (!tlMap.has(key)) tlMap.set(key, item);
      };
      locTl.forEach(addTl);
      const beforeRemTl = tlMap.size;
      remTl.forEach(addTl);
      const addedTimelineFromRemote = tlMap.size - beforeRemTl;
      const mergedTimeline = Array.from(tlMap.values())
        .sort((a, b) => parseIsoMs(a.recordedAt) - parseIsoMs(b.recordedAt))
        .slice(-50);

      // 5. Giữ phiên Elenchus có nhiều lượt trao đổi hơn
      const locSess = locCore.elenchusSession && typeof locCore.elenchusSession === 'object' ? locCore.elenchusSession : null;
      const remSess = remCore.elenchusSession && typeof remCore.elenchusSession === 'object' ? remCore.elenchusSession : null;
      const locTurns = locSess && Array.isArray(locSess.transcript) ? locSess.transcript.length : 0;
      const remTurns = remSess && Array.isArray(remSess.transcript) ? remSess.transcript.length : 0;
      const mergedSession = remTurns > locTurns ? remSess : locSess;

      // 6. Tùy chọn giao diện: ưu tiên bản có mốc thời gian mới hơn
      const locTime = parseIsoMs(loc.exportedAt || (loc.deviceMeta && loc.deviceMeta.lastLocalMutationAt));
      const remTime = parseIsoMs(rem.exportedAt || (rem.deviceMeta && rem.deviceMeta.lastLocalMutationAt));
      const mergedPrefs = remTime > locTime
        ? Object.assign({}, loc.preferences || {}, rem.preferences || {})
        : Object.assign({}, rem.preferences || {}, loc.preferences || {});

      const mergedCore = Object.assign({}, remCore, locCore, {
        actIdx: mergedActIdx,
        lineIdx: mergedLineIdx,
        unlockedCodex: mergedCodex,
        choices: mergedChoices,
        elenchusLogs: mergedLogs,
        elenchusSession: mergedSession || locCore.elenchusSession || remCore.elenchusSession
      });

      const mergedEnvelope = Object.assign({}, rem, loc, {
        exportedAt: new Date().toISOString(),
        progress: mergedCore,
        preferences: mergedPrefs,
        progressTimeline: mergedTimeline,
        unlockedCodex: mergedCodex,
        actIdx: mergedActIdx,
        lineIdx: mergedLineIdx
      });

      const summary = `Gộp thông minh: +${addedCodexFromRemote} mục Codex từ Cloud (tổng ${mergedCodex.length}), +${addedTimelineFromRemote} mốc Timeline (tổng ${mergedTimeline.length}), tiến trình Hồi ${mergedActIdx + 1}.`;

      return {
        mergedEnvelope,
        report: {
          codexCount: mergedCodex.length,
          addedCodexFromRemote,
          timelineCount: mergedTimeline.length,
          addedTimelineFromRemote,
          preservedFurtherAct: remoteIsFurther ? 'remote' : 'local',
          summary
        }
      };
    },

    scheduleAutoSync(pushCallback, delayMs = 3500) {
      const meta = this.getMeta();
      if (!meta.autoSyncEnabled || typeof pushCallback !== 'function') return false;
      this.cancelAutoSync();
      this._autoTimer = setTimeout(() => {
        this._autoTimer = null;
        try {
          pushCallback();
        } catch (err) { if (global.ATHENS_DIAGNOSTICS) global.ATHENS_DIAGNOSTICS.report("auto_sync", err); }
      }, delayMs);
      return true;
    }
  };

  global.ATHENS_MULTI_DEVICE_SYNC = MultiDeviceSync;
})(typeof window !== 'undefined' ? window : globalThis);
