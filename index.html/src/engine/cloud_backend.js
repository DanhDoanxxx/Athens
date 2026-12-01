/**
 * ATHENS Studio — Động cơ Cloud Sync (Supabase Auth RBAC + OCC) & Sao lưu JSON v2
 * Phương án 1: Tách thành module độc lập từ src/app.js.
 */
(function (global) {
  'use strict';

  global.ATHENS_CREATE_CLOUD_BACKEND_ENGINE = function createCloudBackendEngine(deps) {
    const {
      $,
      ACTS,
      SAVE_SCHEMA_VERSION,
      askConfirm,
      audio,
      buildPreferencesObject,
      buildProgressCore,
      closeModal,
      hide,
      hydrateJourneyFromSave,
      isPlainObject,
      loadAct,
      openModal,
      persistence,
      getRefreshStudioTimelineUI,
      savePreferences,
      saveProgress,
      setColorTheme,
      show,
      showQuickToast,
      state,
      syncAudioUI,
      syncDisplayModeUI,
      syncTitleResumeButton,
      updateCodexBadges,
      validateAndMigrateSave,
      diagLog
    } = deps;

    const CloudBackendEngine = {
      STORAGE_CFG_KEY: 'athens_cloud_cfg_v4',
      STORAGE_AUTH_KEY: 'athens_cloud_auth_v4',
      cfg: { vercelUrl: '', sbUrl: '', sbAnonKey: '' },
      session: null,
      role: 'guest',

      loadConfig() {
        try {
          const saved = JSON.parse(localStorage.getItem(this.STORAGE_CFG_KEY) || '{}');
          if (saved && typeof saved === 'object') {
            this.cfg = Object.assign(this.cfg, saved);
          }
          // Auto-fill from optional window.ATHENS_CLOUD_CONFIG when deployed on Vercel
          if (window.ATHENS_CLOUD_CONFIG) {
            if (!this.cfg.sbUrl && window.ATHENS_CLOUD_CONFIG.sbUrl) this.cfg.sbUrl = window.ATHENS_CLOUD_CONFIG.sbUrl;
            if (!this.cfg.sbAnonKey && window.ATHENS_CLOUD_CONFIG.sbAnonKey) this.cfg.sbAnonKey = window.ATHENS_CLOUD_CONFIG.sbAnonKey;
            if (!this.cfg.vercelUrl && window.ATHENS_CLOUD_CONFIG.vercelUrl) this.cfg.vercelUrl = window.ATHENS_CLOUD_CONFIG.vercelUrl;
          }
          const auth = JSON.parse(localStorage.getItem(this.STORAGE_AUTH_KEY) || 'null');
          if (auth && auth.access_token && auth.user) {
            this.session = auth;
            this.role = auth.role || 'student';
          }
        } catch (err) { diagLog('cloud_backend', err); }
      },

      saveConfig() {
        try { localStorage.setItem(this.STORAGE_CFG_KEY, JSON.stringify(this.cfg)); } catch (err) { diagLog('cloud_backend', err); }
      },

      saveAuth() {
        try {
          if (this.session) localStorage.setItem(this.STORAGE_AUTH_KEY, JSON.stringify(Object.assign({}, this.session, { role: this.role })));
          else localStorage.removeItem(this.STORAGE_AUTH_KEY);
        } catch (err) { diagLog('cloud_backend', err); }
      },

      getApiBase() {
        if (this.cfg.vercelUrl && this.cfg.vercelUrl.trim()) {
          return this.cfg.vercelUrl.trim().replace(/\/+$/, '');
        }
        // If hosted on Vercel (*.vercel.app or custom domain with /api), relative paths work automatically
        if (location.protocol === 'https:' && !location.hostname.endsWith('github.io')) {
          return '';
        }
        return '';
      },

      

      buildFullBackupEnvelope() {
        const progress = typeof buildProgressCore === 'function' ? buildProgressCore('full') : {};
        const preferences = typeof buildPreferencesObject === 'function' ? buildPreferencesObject() : {};
        return {
          backupFormat: 'athens-backup-v2',
          deviceMeta: window.ATHENS_MULTI_DEVICE_SYNC ? window.ATHENS_MULTI_DEVICE_SYNC.getMeta() : null,
          progressTimeline: window.ATHENS_PROGRESS_TIMELINE ? window.ATHENS_PROGRESS_TIMELINE.getHistory() : [],
          app: 'ATHENS 399 PWA',
          schemaVersion: SAVE_SCHEMA_VERSION,
          exportedAt: new Date().toISOString(),
          progress,
          preferences,
          // Giữ tương thích ngược cho bản đọc cũ
          colorTheme: preferences.colorTheme || state.colorTheme || 'acropolis',
          act5Question: progress.act5Question || '',
          elenchusLog: progress.elenchusLog || [],
          elenchusSession: progress.elenchusSession || null,
          unlockedCodex: progress.unlockedCodex || []
        };
      },

      sanitizePreferencesPayload(rawPrefs) {
        if (!isPlainObject(rawPrefs)) return null;
        const clean = {};
        if (rawPrefs.displayMode === 'story' || rawPrefs.displayMode === 'scholar') {
          clean.displayMode = rawPrefs.displayMode;
        }
        if (['acropolis', 'terracotta', 'olive'].includes(rawPrefs.colorTheme)) {
          clean.colorTheme = rawPrefs.colorTheme;
        }
        if (Number.isFinite(Number(rawPrefs.speedIdx))) {
          const sp = Math.floor(Number(rawPrefs.speedIdx));
          const maxSpeeds = (typeof state !== 'undefined' && Array.isArray(state.speeds)) ? state.speeds.length : 3;
          if (sp >= 0 && sp < maxSpeeds) {
            clean.speedIdx = sp;
          }
        }
        if (typeof rawPrefs.musicEnabled === 'boolean') clean.musicEnabled = rawPrefs.musicEnabled;
        if (Number.isFinite(Number(rawPrefs.musicVolume))) {
          clean.musicVolume = Math.max(0, Math.min(1, Math.round(Number(rawPrefs.musicVolume) * 100) / 100));
        }
        if (typeof rawPrefs.sfxEnabled === 'boolean') clean.sfxEnabled = rawPrefs.sfxEnabled;
        return Object.keys(clean).length ? clean : null;
      },

      extractBackupComponents(raw) {
        if (!isPlainObject(raw)) {
          return { ok: false, error: 'Dữ liệu không phải đối tượng JSON hợp lệ.' };
        }
        let rawProgress = null;
        let rawPrefs = null;
        let isLegacyCloudPartial = false;

        if (isPlainObject(raw.progress)) {
          rawProgress = raw.progress;
          rawPrefs = isPlainObject(raw.preferences) ? raw.preferences : null;
        } else if (
          raw.actIdx !== undefined ||
          raw.lineIdx !== undefined ||
          raw.schemaVersion !== undefined ||
          raw.saveVer !== undefined
        ) {
          rawProgress = raw;
          rawPrefs = isPlainObject(raw.preferences) ? raw.preferences : (raw.colorTheme ? { colorTheme: raw.colorTheme } : null);
        } else if (
          raw.elenchusSession !== undefined ||
          Array.isArray(raw.elenchusLog) ||
          Array.isArray(raw.unlockedCodex) ||
          typeof raw.act5Question === 'string' ||
          typeof raw.colorTheme === 'string'
        ) {
          // Bản lưu Cloud thế hệ cũ chỉ có 5 trường: gộp an toàn lên nền tiến trình hiện tại rồi chuẩn hóa
          isLegacyCloudPartial = true;
          const base = typeof buildProgressCore === 'function' ? buildProgressCore('full') : {};
          rawProgress = Object.assign({}, base, {
            act5Question: typeof raw.act5Question === 'string' ? raw.act5Question : base.act5Question,
            elenchusLog: Array.isArray(raw.elenchusLog) ? raw.elenchusLog : base.elenchusLog,
            elenchusSession: raw.elenchusSession !== undefined ? raw.elenchusSession : base.elenchusSession,
            unlockedCodex: Array.isArray(raw.unlockedCodex)
              ? Array.from(new Set([...(base.unlockedCodex || []), ...raw.unlockedCodex]))
              : base.unlockedCodex
          });
          rawPrefs = raw.colorTheme ? { colorTheme: raw.colorTheme } : null;
        } else {
          return { ok: false, error: 'Tệp không chứa cấu trúc tiến trình ATHENS hợp lệ.' };
        }

        const validated = typeof validateAndMigrateSave === 'function'
          ? validateAndMigrateSave(rawProgress)
          : { ok: false, status: 'CORRUPT', data: null, warnings: ['Không tìm thấy bộ xác thực dữ liệu.'] };

        if (!validated.ok || !validated.data) {
          return {
            ok: false,
            error: (validated.warnings && validated.warnings[0]) || 'Dữ liệu sao lưu bị hỏng hoặc không tương thích.'
          };
        }

        return {
          ok: true,
          progress: validated.data,
          status: validated.status,
          warnings: validated.warnings || [],
          preferences: this.sanitizePreferencesPayload(rawPrefs),
          isLegacyCloudPartial,
          exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : null
        };
      },

      async applyValidatedBackup(parsed, { sourceLabel = 'bản sao lưu', sourceType = 'json', cloudUpdatedAt = null, cloudVersion = null, confirmOverwrite = true } = {}) {
        const extracted = this.extractBackupComponents(parsed);
        if (!extracted.ok) {
          showQuickToast('❌ Khôi phục thất bại: ' + extracted.error);
          return { ok: false, error: extracted.error };
        }

        const d = extracted.progress;
        const actObj = (typeof ACTS !== 'undefined' && ACTS[d.actIdx]) ? ACTS[d.actIdx] : null;
        const actLabel = actObj ? actObj.title : `Hồi ${d.actIdx + 1}`;
        const codexCount = Array.isArray(d.unlockedCodex) ? d.unlockedCodex.length : 0;
        const elenchusCount = Array.isArray(d.elenchusLog) ? d.elenchusLog.length : 0;

        if (confirmOverwrite && typeof askConfirm === 'function') {
          const lines = [
            `Nguồn: ${sourceLabel}${extracted.exportedAt ? ' (' + extracted.exportedAt.slice(0, 19).replace('T', ' ') + ' UTC)' : ''}`,
            `• Vị trí hành trình: ${actLabel} (dòng ${d.lineIdx + 1})`,
            `• Codex đã mở: ${codexCount} mục · Nhật ký Elenchus: ${elenchusCount} lượt`
          ];
          if (extracted.isLegacyCloudPartial) {
            lines.push('• Lưu ý: Đây là định dạng Cloud cũ — hệ thống đã gộp an toàn với tiến trình hiện có.');
          }
          if (extracted.warnings.length) {
            lines.push(`• Đã tự động chuẩn hóa ${extracted.warnings.length} chi tiết (${extracted.warnings.slice(0, 2).join('; ')}).`);
          }
          lines.push('\nThao tác này sẽ ghi đè tiến trình hiện tại trên trình duyệt. Bạn có muốn tiếp tục?');

          const confirmed = await askConfirm(lines.join('\n'), 'Xác nhận khôi phục dữ liệu');
          if (!confirmed) return { ok: false, cancelled: true };
        }

        if (typeof hydrateJourneyFromSave === 'function') {
          hydrateJourneyFromSave(d);
        }

        if (extracted.preferences) {
          const p = extracted.preferences;
          if (p.colorTheme && typeof setColorTheme === 'function') setColorTheme(p.colorTheme, false, true);
          if (p.displayMode) {
            state.displayMode = p.displayMode === 'scholar' ? 'scholar' : 'story';
            if (typeof syncDisplayModeUI === 'function') syncDisplayModeUI();
          }
          if (typeof p.speedIdx === 'number' && p.speedIdx >= 0 && p.speedIdx < state.speeds.length) {
            state.speedIdx = p.speedIdx;
            const speedEl = $('speed-label');
            if (speedEl) speedEl.textContent = state.speedLabels[state.speedIdx] || '2x';
          }
          if (typeof p.musicEnabled === 'boolean' && typeof audio !== 'undefined') audio.musicEnabled = p.musicEnabled;
          if (typeof p.musicVolume === 'number' && typeof audio !== 'undefined') audio.musicVolume = p.musicVolume;
          if (typeof p.sfxEnabled === 'boolean' && typeof audio !== 'undefined') audio.sfxEnabled = p.sfxEnabled;
          if (typeof syncAudioUI === 'function') syncAudioUI();
        }

        if (typeof persistence !== 'undefined') {
          persistence.loadIssue = null;
        }
        const skipCloudNotify = sourceType === 'cloud';
        if (typeof saveProgress === 'function') saveProgress({ force: true, skipCloudNotify });
        if (typeof savePreferences === 'function') savePreferences({ force: true, skipCloudNotify });
        if (typeof syncTitleResumeButton === 'function') syncTitleResumeButton();
        if (typeof updateCodexBadges === 'function') updateCodexBadges();

        // Nếu đang ở trong màn chơi (không ở màn hình tiêu đề / Studio), tải lại Hồi & dòng vừa khôi phục
        const gameScreen = $('app-shell');
        if (gameScreen && !gameScreen.classList.contains('overlay-hidden') && typeof loadAct === 'function') {
          loadAct(state.actIdx, state.lineIdx, false, true, true);
        }

        if (Array.isArray(parsed && parsed.progressTimeline) && window.ATHENS_PROGRESS_TIMELINE) {
          window.ATHENS_PROGRESS_TIMELINE.importHistory(parsed.progressTimeline);
          const _refreshTl = typeof getRefreshStudioTimelineUI === 'function' ? getRefreshStudioTimelineUI() : null; if (typeof _refreshTl === 'function') _refreshTl();
        }
        // Tách bạch trạng thái đồng bộ: chỉ tải từ Cloud mới markSynced; khôi phục JSON cục bộ chỉ đánh dấu thay đổi cục bộ
        if (window.ATHENS_MULTI_DEVICE_SYNC) {
          if (sourceType === 'cloud') {
            window.ATHENS_MULTI_DEVICE_SYNC.markSynced(cloudUpdatedAt || new Date().toISOString(), { version: cloudVersion });
          } else {
            window.ATHENS_MULTI_DEVICE_SYNC.markLocalMutation();
          }
        }
        this.renderUI();
        const warnSuffix = extracted.warnings.length ? ` (đã chuẩn hóa ${extracted.warnings.length} mục)` : '';
        const syncHint = sourceType === 'json' && this.session ? ' (chỉ cập nhật cục bộ — bấm “Lưu lên Cloud” nếu muốn đồng bộ)' : '';
        showQuickToast(`✅ Đã khôi phục tiến trình từ ${sourceLabel}${warnSuffix}!${syncHint}`);
        return { ok: true, status: extracted.status, warnings: extracted.warnings };
      },

      exportBackupJson() {
        try {
          const envelope = this.buildFullBackupEnvelope();
          const jsonText = JSON.stringify(envelope, null, 2);
          const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          const a = document.createElement('a');
          a.href = url;
          a.download = `athens-399-backup-${stamp}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          showQuickToast('💾 Đã xuất tệp sao lưu JSON thành công!');
        } catch (err) {
          showQuickToast('❌ Không thể xuất tệp JSON: ' + (err && err.message ? err.message : err));
        }
      },

      async importBackupFile(file) {
        if (!file) return;
        const MAX_BYTES = 5 * 1024 * 1024;
        if (file.size > MAX_BYTES) {
          showQuickToast('❌ Tệp sao lưu quá lớn (giới hạn tối đa 5 MB).');
          return;
        }
        try {
          const text = await file.text();
          let parsed;
          try {
            parsed = JSON.parse(text);
          } catch {
            showQuickToast('❌ Tệp không phải định dạng JSON hợp lệ.');
            return;
          }
          await this.applyValidatedBackup(parsed, { sourceLabel: `tệp "${file.name}"`, sourceType: 'json', confirmOverwrite: true });
        } catch (err) {
          showQuickToast('❌ Lỗi đọc tệp sao lưu: ' + (err && err.message ? err.message : err));
        }
      },

      isAllowedEndpointUrl(rawUrl) {
        try {
          const u = new URL(String(rawUrl || '').trim());
          if (u.protocol === 'https:') return true;
          if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
          return false;
        } catch {
          return false;
        }
      },

      async refreshAccessToken() {
        if (!this.session || !this.session.refresh_token) return false;
        const url = (this.cfg.sbUrl || '').trim().replace(/\/+$/, '');
        const key = (this.cfg.sbAnonKey || '').trim();
        if (!url || !key || !this.isAllowedEndpointUrl(url)) return false;
        try {
          const res = await fetch(url + '/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            headers: { 'apikey': key, 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: this.session.refresh_token })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.access_token) return false;
          this.session = {
            access_token: data.access_token,
            refresh_token: data.refresh_token || this.session.refresh_token,
            user: data.user || this.session.user
          };
          this.saveAuth();
          return true;
        } catch {
          return false;
        }
      },

      async sbFetch(path, opts = {}, _retried = false) {
        const url = (this.cfg.sbUrl || '').trim().replace(/\/+$/, '');
        const key = (this.cfg.sbAnonKey || '').trim();
        if (!url || !key) throw new Error('Chưa nhập Supabase Project URL và Anon Key.');
        if (!this.isAllowedEndpointUrl(url)) throw new Error('Supabase Project URL bắt buộc sử dụng HTTPS (https://).');
        const headers = Object.assign({ 'apikey': key, 'Content-Type': 'application/json' }, opts.headers || {});
        if (this.session && this.session.access_token && !headers['Authorization']) {
          headers['Authorization'] = 'Bearer ' + this.session.access_token;
        }
        const res = await fetch(url + path, Object.assign({}, opts, { headers }));
        if (res.status === 401 && !_retried && this.session && this.session.refresh_token && !path.startsWith('/auth/v1/')) {
          const refreshed = await this.refreshAccessToken();
          if (refreshed) {
            const nextOpts = Object.assign({}, opts, { headers: Object.assign({}, opts.headers || {}) });
            delete nextOpts.headers['Authorization'];
            return this.sbFetch(path, nextOpts, true);
          }
          this.signOut();
          throw new Error('Phiên đăng nhập Cloud đã hết hạn — vui lòng đăng nhập lại.');
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error_description || data.msg || data.message || `HTTP ${res.status}`);
        return data;
      },

      async fetchRole() {
        if (!this.session || !this.session.user) { this.role = 'guest'; return; }
        try {
          const rows = await this.sbFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(this.session.user.id)}&select=role`);
          if (Array.isArray(rows) && rows[0] && rows[0].role) {
            this.role = rows[0].role;
          } else {
            this.role = 'student';
          }
          this.saveAuth();
        } catch {
          this.role = this.role || 'student';
        }
      },

      async signIn(email, password) {
        const data = await this.sbFetch('/auth/v1/token?grant_type=password', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        this.session = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user };
        await this.fetchRole();
        this.saveAuth();
        if ($('cloud-pass')) $('cloud-pass').value = '';
        this.renderUI();
        showQuickToast(`Đăng nhập thành công (${this.role.toUpperCase()})!`);
      },

      async signUp(email, password) {
        const data = await this.sbFetch('/auth/v1/signup', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        if (data.access_token && data.user) {
          this.session = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user };
          this.role = 'student';
          this.saveAuth();
          if ($('cloud-pass')) $('cloud-pass').value = '';
          this.renderUI();
          showQuickToast('Đăng ký & đăng nhập thành công!');
        } else {
          showQuickToast('Đã gửi email xác nhận tài khoản — hãy kiểm tra hộp thư rồi đăng nhập.');
        }
      },

      async signOut() {
        const prevToken = this.session && this.session.access_token;
        const url = (this.cfg.sbUrl || '').trim().replace(/\/+$/, '');
        const key = (this.cfg.sbAnonKey || '').trim();
        if (prevToken && url && key && this.isAllowedEndpointUrl(url)) {
          try {
            await fetch(url + '/auth/v1/logout', {
              method: 'POST',
              headers: { 'apikey': key, 'Authorization': 'Bearer ' + prevToken, 'Content-Type': 'application/json' }
            });
          } catch (err) { diagLog('cloud_backend', err); }
        }
        this.session = null;
        this.role = 'guest';
        this.saveAuth();
        if (window.ATHENS_MULTI_DEVICE_SYNC) {
          window.ATHENS_MULTI_DEVICE_SYNC.clearCloudSyncState();
        }
        this.renderUI();
        showQuickToast('Đã đăng xuất và thu hồi phiên Cloud.');
      },

      async pushProgress({ skipConflictCheck = false, isAutoSync = false } = {}) {
        if (!this.session || !this.session.user) {
          if (!isAutoSync) showQuickToast('Hãy đăng nhập trước khi lưu lên Cloud.');
          return;
        }
        const mds = window.ATHENS_MULTI_DEVICE_SYNC;
        const meta = mds ? mds.getMeta() : {};
        const envelope = this.buildFullBackupEnvelope();

        // Ưu tiên đồng bộ nguyên tử qua RPC upsert_user_progress_atomic (FOR UPDATE) để chặn lost update khi 2 thiết bị ghi đồng thời
        let usedAtomicRpc = false;
        try {
          let rpcRes = await this.sbFetch('/rest/v1/rpc/upsert_user_progress_atomic', {
            method: 'POST',
            body: JSON.stringify({
              p_state_json: envelope,
              p_expected_version: meta.lastSyncedVersion ?? null,
              p_force: Boolean(skipConflictCheck)
            })
          });
          usedAtomicRpc = true;
          if (rpcRes && rpcRes.conflict) {
            const cMsg = `Xung đột phiên bản Cloud (v${rpcRes.server_version || '?'} từ ${rpcRes.server_device_label || 'thiết bị khác'}). Hãy bấm “Tải từ Cloud” hoặc “Lưu lên Cloud” để chọn bản giữ lại.`;
            if (mds) mds.markSyncStatus('conflict', cMsg);
            this.renderUI();
            if (isAutoSync) {
              showQuickToast(`⚠️ Xung đột phiên bản Cloud (v${rpcRes.server_version || '?'}) — mở mục 🔐 Cloud để kiểm tra.`);
              return { ok: false, conflict: true };
            }
            let payloadToPush = envelope;
            let mergeSummary = '';
            if (mds && typeof mds.smartMergeProgress === 'function') {
              try {
                const remoteRows = await this.sbFetch(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(this.session.user.id)}&select=state_json,updated_at,version`);
                if (Array.isArray(remoteRows) && remoteRows[0] && remoteRows[0].state_json) {
                  const merged = mds.smartMergeProgress(envelope, remoteRows[0].state_json);
                  payloadToPush = merged.mergedEnvelope;
                  mergeSummary = merged.report && merged.report.summary ? merged.report.summary : '';
                }
              } catch (mergeErr) {
                diagLog('cloud_smart_merge', mergeErr);
              }
            }
            if (typeof askConfirm === 'function') {
              const cloudTime = rpcRes.server_updated_at ? String(rpcRes.server_updated_at).slice(0, 19).replace('T', ' ') + ' UTC' : 'không rõ';
              const mergeNote = mergeSummary
                ? `\n\n✨ Đề xuất Gộp thông minh (giữ tiến bộ cả 2 thiết bị):\n${mergeSummary}\n\nBấm Đồng ý để gộp & đồng bộ bản hợp nhất lên Cloud.`
                : '\n\nBạn có chắc chắn muốn ghi đè bản trên Cloud không? (Chọn Hủy rồi bấm “Tải từ Cloud” để tránh mất dữ liệu.)';
              const ok = await askConfirm(
                `⚠️ Phát hiện xung đột phiên bản nguyên tử trên Cloud:\nPhiên bản hiện tại trên Cloud là v${rpcRes.server_version || '?'} từ ${rpcRes.server_device_label || 'thiết bị khác'} (${cloudTime}), trong khi thiết bị này đang đồng bộ ở mốc ${meta.lastSyncedVersion ? 'v' + meta.lastSyncedVersion : 'chưa đồng bộ'}.${mergeNote}`,
                'Xung đột phiên bản Cloud'
              );
              if (!ok) return { ok: false, cancelled: true };
            }
            if (mergeSummary) {
              await this.applyValidatedBackup(payloadToPush, { sourceLabel: 'bản gộp thông minh 2 thiết bị', sourceType: 'cloud', confirmOverwrite: false });
            }
            rpcRes = await this.sbFetch('/rest/v1/rpc/upsert_user_progress_atomic', {
              method: 'POST',
              body: JSON.stringify({
                p_state_json: payloadToPush,
                p_expected_version: rpcRes.server_version ?? null,
                p_force: true
              })
            });
          }
          if (rpcRes && rpcRes.ok) {
            if (mds) mds.markSynced(rpcRes.updated_at || new Date().toISOString(), { version: rpcRes.version });
            this.renderUI();
            if (!isAutoSync) showQuickToast(`☁️ Đã đồng bộ nguyên tử lên Supabase Cloud (v${rpcRes.version || 1})!`);
            return { ok: true, version: rpcRes.version };
          }
        } catch (rpcErr) {
          const msg = String(rpcErr && rpcErr.message || '');
          const isMissingRpc = /404|PGRST202|Could not find the function|upsert_user_progress_atomic/i.test(msg);
          if (!isMissingRpc) {
            if (mds) mds.markSyncStatus('error', msg || 'Không thể đồng bộ lên Cloud.');
            this.renderUI();
            if (isAutoSync) return { ok: false, error: msg };
            throw rpcErr;
          }
        }

        if (usedAtomicRpc) return;

        // Fallback tương thích ngược cho DB chưa chạy script SQL hàm RPC nguyên tử
        if (!skipConflictCheck && mds) {
          let rows;
          try {
            rows = await this.sbFetch(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(this.session.user.id)}&select=state_json,updated_at,version`);
          } catch (err) {
            if (isAutoSync) return;
            throw new Error('Không kiểm tra được phiên bản Cloud trước khi ghi đè (' + (err && err.message ? err.message : 'lỗi mạng') + ').');
          }
          if (Array.isArray(rows) && rows[0] && rows[0].updated_at) {
            const cloudDevId = rows[0].state_json && rows[0].state_json.deviceMeta && rows[0].state_json.deviceMeta.deviceId;
            const cloudDevName = (rows[0].state_json && rows[0].state_json.deviceMeta && rows[0].state_json.deviceMeta.deviceLabel) || 'thiết bị khác';
            const conflict = mds.detectConflict({
              localUpdatedAt: meta.lastLocalMutationAt,
              cloudUpdatedAt: rows[0].updated_at,
              lastSyncedAt: meta.lastSyncedAt,
              localDeviceId: meta.deviceId,
              cloudDeviceId: cloudDevId,
              cloudVersion: rows[0].version ?? null,
              lastSyncedVersion: meta.lastSyncedVersion ?? null
            });
            if (conflict.hasConflict) {
              if (isAutoSync) {
                showQuickToast('⚠️ Có xung đột đồng bộ Cloud từ thiết bị khác — mở mục 🔐 Cloud để kiểm tra.');
                return;
              }
              if (typeof askConfirm === 'function') {
                const ok = await askConfirm(
                  `⚠️ Phát hiện xung đột đồng bộ đa thiết bị:\n${conflict.message}\nThiết bị trên Cloud: ${cloudDevName} (${rows[0].updated_at.slice(0, 19).replace('T', ' ')} UTC).\n\nBạn có chắc chắn muốn ghi đè bản trên Cloud bằng dữ liệu thiết bị này không? (Chọn Hủy rồi bấm “Tải từ Cloud” nếu muốn giữ bản mới hơn.)`,
                  'Xung đột đồng bộ đa thiết bị'
                );
                if (!ok) return;
              }
            }
          }
        }
        const nowIso = new Date().toISOString();
        const payload = {
          user_id: this.session.user.id,
          state_json: envelope,
          updated_at: nowIso
        };
        const savedRows = await this.sbFetch('/rest/v1/user_progress?select=updated_at,version', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates,return=representation' },
          body: JSON.stringify(payload)
        });
        const serverUpdatedAt = (Array.isArray(savedRows) && savedRows[0] && savedRows[0].updated_at) || nowIso;
        const serverVersion = (Array.isArray(savedRows) && savedRows[0] && savedRows[0].version) || null;
        if (mds) mds.markSynced(serverUpdatedAt, { version: serverVersion });
        this.renderUI();
        if (!isAutoSync) showQuickToast('☁️ Đã đồng bộ đầy đủ tiến trình lên Supabase Cloud!');
      },

      async deleteCloudProgress() {
        if (!this.session || !this.session.user) return showQuickToast('Hãy đăng nhập trước khi xóa bản lưu trên Cloud.');
        if (typeof askConfirm === 'function') {
          const ok = await askConfirm(
            'Thao tác này sẽ XÓA VĨNH VIỄN bản sao lưu tiến trình & lịch sử trên Supabase Cloud cho tài khoản hiện tại.\n\nTiến trình cục bộ đang lưu trên trình duyệt này sẽ KHÔNG bị xóa. Bạn có chắc chắn muốn tiếp tục?',
            'Xác nhận xóa lịch sử Cloud'
          );
          if (!ok) return;
        }
        await this.sbFetch(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(this.session.user.id)}`, {
          method: 'DELETE'
        });
        if (window.ATHENS_MULTI_DEVICE_SYNC) {
          window.ATHENS_MULTI_DEVICE_SYNC.clearCloudSyncState();
        }
        this.renderUI();
        showQuickToast('🗑️ Đã xóa bản lưu trên Supabase Cloud (dữ liệu cục bộ vẫn được giữ nguyên).');
      },

      async pullProgress() {
        if (!this.session || !this.session.user) return showQuickToast('Hãy đăng nhập trước khi tải từ Cloud.');
        let rows;
        try {
          rows = await this.sbFetch(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(this.session.user.id)}&select=state_json,updated_at,version`);
        } catch {
          rows = await this.sbFetch(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(this.session.user.id)}&select=state_json,updated_at`);
        }
        if (!Array.isArray(rows) || !rows[0] || !rows[0].state_json) {
          return showQuickToast('Chưa có bản lưu nào trên Cloud cho tài khoản này.');
        }
        const raw = isPlainObject(rows[0].state_json) ? Object.assign({}, rows[0].state_json) : rows[0].state_json;
        if (isPlainObject(raw) && !raw.exportedAt && rows[0].updated_at) {
          raw.exportedAt = rows[0].updated_at;
        }
        await this.applyValidatedBackup(raw, {
          sourceLabel: 'Supabase Cloud',
          sourceType: 'cloud',
          cloudUpdatedAt: rows[0].updated_at || null,
          cloudVersion: rows[0].version ?? null,
          confirmOverwrite: true
        });
      },

      async testHealth() {
        const sbUrl = (this.cfg.sbUrl || '').trim().replace(/\/+$/, '');
        const sbKey = (this.cfg.sbAnonKey || '').trim();
        const proxyBase = (this.cfg.vercelUrl || '').trim().replace(/\/+$/, '');
        const results = [];

        if (sbUrl && sbKey) {
          if (!this.isAllowedEndpointUrl(sbUrl)) {
            showQuickToast('❌ Supabase Project URL phải bắt đầu bằng https://');
            return;
          }
          try {
            const res = await fetch(`${sbUrl}/auth/v1/settings`, {
              headers: { 'apikey': sbKey }
            });
            results.push(res.ok ? '✅ Supabase Auth kết nối ổn định' : `⚠️ Supabase trả mã HTTP ${res.status}`);
          } catch {
            results.push('❌ Không kết nối được Supabase Project URL');
          }
        }

        if (proxyBase) {
          if (!this.isAllowedEndpointUrl(proxyBase)) {
            results.push('❌ Proxy URL phải bắt đầu bằng https://');
          } else {
            try {
              const res = await fetch(`${proxyBase}/api/health`);
              const d = await res.json().catch(() => ({}));
              results.push(res.ok && d.ok ? '✅ Proxy AI hoạt động' : '⚠️ Proxy /api/health chưa phản hồi OK');
            } catch {
              results.push('⚠️ Không kết nối được Proxy AI');
            }
          }
        }

        if (!results.length) {
          showQuickToast('ℹ️ Chưa nhập Supabase Project URL + Anon Key (hoặc Proxy URL) để kiểm tra.');
          return;
        }
        showQuickToast(results.join(' · '));
      },

      renderUI() {
        if ($('cfg-vercel-url')) $('cfg-vercel-url').value = this.cfg.vercelUrl || '';
        if ($('cfg-sb-url')) $('cfg-sb-url').value = this.cfg.sbUrl || '';
        if ($('cfg-sb-key')) $('cfg-sb-key').value = this.cfg.sbAnonKey || '';
        if (window.ATHENS_MULTI_DEVICE_SYNC) {
          const dm = window.ATHENS_MULTI_DEVICE_SYNC.getMeta();
          if ($('cloud-device-id-pill')) $('cloud-device-id-pill').textContent = dm.deviceId;
          if ($('cfg-device-name')) $('cfg-device-name').value = dm.deviceLabel || '';
          if ($('cfg-auto-sync')) $('cfg-auto-sync').checked = Boolean(dm.autoSyncEnabled);
          if ($('cloud-last-sync-note')) {
            const verTag = dm.lastSyncedVersion ? ` · v${dm.lastSyncedVersion}` : '';
            const stIcon = dm.lastSyncStatus === 'ok' ? '✅ ' : (dm.lastSyncStatus === 'conflict' ? '⚠️ ' : (dm.lastSyncStatus === 'error' ? '❌ ' : ''));
            $('cloud-last-sync-note').textContent = dm.lastSyncedAt
              ? `${stIcon}Đồng bộ gần nhất: ${dm.lastSyncedAt.slice(0, 19).replace('T', ' ')} UTC${verTag}`
              : 'Chưa có mốc đồng bộ nào trong phiên này.';
          }
          const errBox = $('cloud-autosync-error-box');
          const errTxt = $('cloud-autosync-error-text');
          if (errBox && errTxt) {
            if ((dm.lastSyncStatus === 'error' || dm.lastSyncStatus === 'conflict') && dm.lastSyncError) {
              const errTime = dm.lastSyncErrorAt ? ` (${dm.lastSyncErrorAt.slice(11, 19)} UTC)` : '';
              errTxt.textContent = `${dm.lastSyncStatus === 'conflict' ? '⚠️' : '❌'} ${dm.lastSyncError}${errTime}`;
              show(errBox);
            } else {
              hide(errBox);
            }
          }
        }

        const roleBadge = $('cloud-role-badge');
        const userDesc = $('cloud-user-desc');
        const btnIcon = $('account-btn-icon');
        const btnLbl = $('account-btn-label');

        if (this.session && this.session.user) {
          hide($('cloud-login-box'));
          show($('cloud-signedin-box'));
          const isAdmin = this.role === 'admin' || this.role === 'teacher';
          if (isAdmin) show($('cloud-admin-panel'));
          else hide($('cloud-admin-panel'));
          if (roleBadge) roleBadge.textContent = isAdmin ? '🏛️ Biên tập viên Mở' : '🏛️ Công dân Athens (Tự học)';
          if (userDesc) userDesc.textContent = `Đã đăng nhập: ${this.session.user.email || 'Người dùng'} · Dữ liệu bảo vệ bằng Supabase Row Level Security.`;
          if (btnIcon) btnIcon.textContent = isAdmin ? '👑' : '☁️';
          if (btnLbl) btnLbl.textContent = isAdmin ? 'Admin' : 'Cloud';
        } else {
          show($('cloud-login-box'));
          hide($('cloud-signedin-box'));
          hide($('cloud-admin-panel'));
          if (roleBadge) roleBadge.textContent = '🏛️ Tự học miễn phí (Offline)';
          if (userDesc) userDesc.textContent = 'Chưa kết nối Supabase. Bạn vẫn học và lưu tiến trình cục bộ (hoặc xuất tệp JSON) hoàn toàn bình thường; kết nối Supabase để đồng bộ đa thiết bị chuẩn RLS.';
          if (btnIcon) btnIcon.textContent = '🔐';
          if (btnLbl) btnLbl.textContent = 'Cloud';
        }
      },

      

      init() {
        this.loadConfig();
        this.renderUI();

        if ($('btn-studio-account')) $('btn-studio-account').addEventListener('click', () => { this.renderUI(); openModal('modal-account'); });
        if ($('close-account')) $('close-account').addEventListener('click', () => closeModal('modal-account'));
        if ($('modal-account')) $('modal-account').addEventListener('click', (e) => { if (e.target === $('modal-account')) closeModal('modal-account'); });

        if ($('btn-cfg-save')) {
          $('btn-cfg-save').addEventListener('click', () => {
            const nextVercel = ($('cfg-vercel-url')?.value || '').trim();
            const nextSb = ($('cfg-sb-url')?.value || '').trim();
            if (nextSb && !this.isAllowedEndpointUrl(nextSb)) {
              showQuickToast('❌ Supabase Project URL phải bắt đầu bằng https://');
              return;
            }
            if (nextVercel && !this.isAllowedEndpointUrl(nextVercel)) {
              showQuickToast('❌ URL Proxy AI phải bắt đầu bằng https://');
              return;
            }
            this.cfg.vercelUrl = nextVercel;
            this.cfg.sbUrl = nextSb;
            this.cfg.sbAnonKey = ($('cfg-sb-key')?.value || '').trim();
            this.saveConfig();
            this.renderUI();
            showQuickToast('💾 Đã lưu cấu hình Supabase Cloud!');
          });
        }
        if ($('btn-cfg-test')) $('btn-cfg-test').addEventListener('click', () => this.testHealth());
        if ($('btn-cloud-signin')) {
          $('btn-cloud-signin').addEventListener('click', async () => {
            try {
              await this.signIn(($('cloud-email')?.value || '').trim(), $('cloud-pass')?.value || '');
            } catch (err) { showQuickToast('Lỗi đăng nhập: ' + (err.message || err)); }
          });
        }
        if ($('btn-cloud-signup')) {
          $('btn-cloud-signup').addEventListener('click', async () => {
            try {
              await this.signUp(($('cloud-email')?.value || '').trim(), $('cloud-pass')?.value || '');
            } catch (err) { showQuickToast('Lỗi đăng ký: ' + (err.message || err)); }
          });
        }
        if ($('btn-cloud-signout')) $('btn-cloud-signout').addEventListener('click', () => this.signOut());
        if ($('btn-cloud-push')) $('btn-cloud-push').addEventListener('click', () => this.pushProgress().catch(e => showQuickToast('Lỗi lưu Cloud: ' + e.message)));
        if ($('btn-cloud-pull')) $('btn-cloud-pull').addEventListener('click', () => this.pullProgress().catch(e => showQuickToast('Lỗi tải Cloud: ' + e.message)));
        if ($('btn-cloud-retry-sync')) $('btn-cloud-retry-sync').addEventListener('click', () => this.pushProgress().catch(e => showQuickToast('Lỗi đồng bộ lại: ' + e.message)));
        if ($('btn-cloud-delete')) $('btn-cloud-delete').addEventListener('click', () => this.deleteCloudProgress().catch(e => showQuickToast('Lỗi xóa Cloud: ' + e.message)));
        if ($('btn-backup-export')) $('btn-backup-export').addEventListener('click', () => this.exportBackupJson());
        if ($('cfg-device-name')) {
          $('cfg-device-name').addEventListener('change', (e) => {
            if (window.ATHENS_MULTI_DEVICE_SYNC) {
              window.ATHENS_MULTI_DEVICE_SYNC.saveMeta({ deviceLabel: String(e.target.value || '').trim().slice(0, 40) });
              showQuickToast('📱 Đã cập nhật tên thiết bị.');
            }
          });
        }
        if ($('cfg-auto-sync')) {
          $('cfg-auto-sync').addEventListener('change', (e) => {
            if (window.ATHENS_MULTI_DEVICE_SYNC) {
              const on = Boolean(e.target.checked);
              window.ATHENS_MULTI_DEVICE_SYNC.saveMeta({ autoSyncEnabled: on });
              showQuickToast(on ? '🔄 Đã bật Tự động đồng bộ đa thiết bị.' : '⏸ Đã tắt Tự động đồng bộ.');
            }
          });
        }
        if ($('btn-backup-import') && $('backup-file-input')) {
          $('btn-backup-import').addEventListener('click', () => $('backup-file-input').click());
          $('backup-file-input').addEventListener('change', (e) => {
            const f = e.target && e.target.files && e.target.files[0];
            if (f) this.importBackupFile(f);
            e.target.value = '';
          });
        }
      }
    };

    return CloudBackendEngine;
  };
})(typeof window !== 'undefined' ? window : globalThis);
