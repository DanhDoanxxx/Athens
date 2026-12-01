(function() {
    'use strict';

    function diagLog(scope, err) {
      if (window.ATHENS_DIAGNOSTICS && typeof window.ATHENS_DIAGNOSTICS.report === 'function') {
        window.ATHENS_DIAGNOSTICS.report(scope, err);
      }
    }

    /* 0. TIỆN ÍCH AN TOÀN (ESCAPE HTML, MARKDOWN NHẸ, COPY CLIPBOARD) */
    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function sanitizeUntrustedText(str, maxLen = 6000) {
      const cleaned = String(str ?? '')
        // Loại bỏ ký tự điều khiển nguy hiểm & ký tự đảo hướng văn bản (BiDi spoofing)
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '');
      return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen)}…` : cleaned;
    }

    function formatSafeMarkdown(str) {
      return escapeHtml(sanitizeUntrustedText(str, 6000))
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
    }

    /* v4.8: xáo thứ tự có hạt giống (ổn định trong một lần tải trang) để vị trí đáp án không lộ loại lựa chọn */
    const OPTION_SEED = String(Math.random());
    function seededOrder(n, key) {
      let h = 2166136261 >>> 0;
      for (const c of `${OPTION_SEED}|${key}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
      const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const a = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }

    function isSafeExternalUrl(rawUrl) {
      try {
        const u = new URL(String(rawUrl || ''));
        return u.protocol === 'https:';
      } catch (_) {
        return false;
      }
    }

    function isPublicDeployment() {
      try {
        const proto = window.location && window.location.protocol;
        const host = (window.location && window.location.hostname || '').toLowerCase();
        if (proto === 'file:') return false;
        if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1') return false;
        return true;
      } catch (_) {
        return true;
      }
    }

    function isPrivateOrLocalHost(hostname) {
      const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
      if (!h) return true;
      if (h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.local') || h.endsWith('.internal')) return true;
      if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
      if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
      if (/^(fc|fd|fe80:)/i.test(h)) return true;
      return false;
    }

    function validateProxyUrl(raw) {
      const trimmed = String(raw || '').trim();
      if (!trimmed) return { ok: true, normalizedUrl: '', host: '', isCustomHost: false, warning: '', error: '' };
      if (trimmed.length > 512) {
        return { ok: false, error: 'URL Proxy quá dài (tối đa 512 ký tự).' };
      }
      let parsed;
      try {
        parsed = new URL(trimmed);
      } catch (_) {
        return { ok: false, error: 'URL Proxy không đúng định dạng URL hợp lệ.' };
      }
      if (parsed.username || parsed.password) {
        return { ok: false, error: 'Không cho phép nhúng tên đăng nhập hoặc mật khẩu trực tiếp trong URL Proxy.' };
      }
      const isPub = isPublicDeployment();
      const proto = parsed.protocol.toLowerCase();
      const host = parsed.hostname.toLowerCase();

      if (proto !== 'https:') {
        const allowLocalHttp = !isPub && proto === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]');
        if (!allowLocalHttp) {
          return { ok: false, error: 'Trong môi trường triển khai công khai, URL Proxy bắt buộc dùng giao thức https:// để chống nghe lén.' };
        }
      }
      if (isPub && isPrivateOrLocalHost(host)) {
        return { ok: false, error: 'Không chấp nhận địa chỉ nội bộ, localhost hoặc metadata IP làm Proxy trong môi trường triển khai công khai.' };
      }
      if (host === 'generativelanguage.googleapis.com') {
        return { ok: false, error: 'Không điền trực tiếp URL của Google vào ô Proxy. Hãy dùng ô API Key hoặc nhập URL máy chủ Proxy backend của bạn.' };
      }
      const warning = proto === 'http:'
        ? `Cảnh báo: Đang dùng HTTP cục bộ (${parsed.host}) chỉ dành cho phát triển tại máy cá nhân.`
        : `Cảnh báo máy chủ bên ngoài: Mọi nội dung bạn đồng ý gửi sẽ đi trực tiếp đến tên miền "${parsed.host}". Chỉ dùng Proxy do bạn kiểm soát hoặc tin cậy tuyệt đối.`;

      return {
        ok: true,
        normalizedUrl: parsed.href,
        host: parsed.host,
        isCustomHost: true,
        warning,
        error: ''
      };
    }

    function prefersReducedMotion() {
      try {
        return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }

    function announceForSR(text) {
      const el = $('sr-announcer');
      if (!el || !text) return;
      el.textContent = '';
      timers.setTimeout('sr_announce', () => {
        el.textContent = String(text).slice(0, 500);
      }, 30);
    }

    function syncVisualViewport() {
      const root = document.documentElement;
      const vv = window.visualViewport;
      if (vv) {
        const vvh = Math.max(240, Math.round(vv.height));
        const vvTop = Math.max(0, Math.round(vv.offsetTop));
        root.style.setProperty('--vvh', `${vvh}px`);
        root.style.setProperty('--vv-top', `${vvTop}px`);
        // Phát hiện bàn phím ảo mở trên iOS / mobile
        const kbdLikelyOpen = (window.innerHeight - vv.height) > 120;
        root.classList.toggle('ios-kbd-open', kbdLikelyOpen);
        if (kbdLikelyOpen && document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
          try {
            document.activeElement.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          } catch (_) {}
        }
      } else {
        root.style.setProperty('--vvh', `${window.innerHeight}px`);
        root.style.setProperty('--vv-top', '0px');
        root.classList.remove('ios-kbd-open');
      }
    }

    function checkTailwindOfflineFallback() {
      try {
        const probe = document.createElement('div');
        probe.className = 'hidden';
        probe.setAttribute('aria-hidden', 'true');
        document.body.appendChild(probe);
        const isStyled = window.getComputedStyle(probe).display === 'none';
        document.body.removeChild(probe);
        if (!isStyled) {
          document.documentElement.classList.add('tw-offline');
          showTitleStorageAlert({
            text: 'Mạng yếu hoặc ngoại tuyến: không tải được gói giao diện Tailwind CDN. Ứng dụng đã kích hoạt chế độ giao diện dự phòng cục bộ — mọi tính năng học tập vẫn hoạt động đầy đủ.'
          });
        } else {
          document.documentElement.classList.remove('tw-offline');
        }
      } catch (_) {}
    }

    function copyTextToClipboard(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
      }
      return Promise.resolve(fallbackCopy(text));
    }

    function fallbackCopy(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (_) {
        return false;
      }
    }

    /* 1. SAFE STORAGE (Chống lỗi iframe / Safari Private Mode / QuotaExceededError) */
    const SafeStorage = (() => {
      const mem = Object.create(null);
      let available = false;
      let lastErrorCode = 'OK';
      let lastErrorMessage = '';

      function isQuotaErr(err) {
        if (!err) return false;
        return err.name === 'QuotaExceededError'
          || err.name === 'NS_ERROR_DOM_QUOTA_REACHED'
          || err.code === 22
          || err.code === 1014;
      }

      function probe() {
        const probeKey = '__athens399_storage_probe__';
        try {
          const ls = window.localStorage;
          if (!ls) {
            available = false;
            lastErrorCode = 'UNAVAILABLE';
            lastErrorMessage = 'Trình duyệt không cung cấp localStorage.';
            return false;
          }
          ls.setItem(probeKey, '1');
          const ok = ls.getItem(probeKey) === '1';
          ls.removeItem(probeKey);
          available = ok;
          lastErrorCode = ok ? 'OK' : 'UNAVAILABLE';
          lastErrorMessage = ok ? '' : 'Không thể xác minh đọc/ghi localStorage.';
          return ok;
        } catch (err) {
          available = false;
          lastErrorCode = isQuotaErr(err) ? 'QUOTA_EXCEEDED' : 'UNAVAILABLE';
          lastErrorMessage = String((err && err.message) || err || 'localStorage không khả dụng');
          return false;
        }
      }

      probe();

      return {
        probe,
        isAvailable() { return available; },
        getStatus() {
          return {
            available,
            lastErrorCode,
            lastErrorMessage,
            usingMemoryFallback: !available
          };
        },
        readRaw(k) {
          try {
            const ls = window.localStorage;
            if (ls) {
              const v = ls.getItem(k);
              available = true;
              if (v !== null) return { ok: true, value: v, source: 'localStorage', code: 'OK' };
              if (Object.prototype.hasOwnProperty.call(mem, k)) {
                return { ok: true, value: mem[k], source: 'memory', code: 'OK' };
              }
              return { ok: true, value: null, source: 'none', code: 'EMPTY' };
            }
          } catch (err) {
            available = false;
            lastErrorCode = 'UNAVAILABLE';
            lastErrorMessage = String((err && err.message) || err || '');
            if (Object.prototype.hasOwnProperty.call(mem, k)) {
              return { ok: false, value: mem[k], source: 'memory', code: 'UNAVAILABLE' };
            }
            return { ok: false, value: null, source: 'none', code: 'UNAVAILABLE' };
          }
          if (Object.prototype.hasOwnProperty.call(mem, k)) {
            return { ok: false, value: mem[k], source: 'memory', code: 'UNAVAILABLE' };
          }
          return { ok: false, value: null, source: 'none', code: 'UNAVAILABLE' };
        },
        get(k) {
          return this.readRaw(k).value;
        },
        set(k, v) {
          const str = String(v);
          mem[k] = str;
          try {
            const ls = window.localStorage;
            if (!ls) {
              available = false;
              lastErrorCode = 'UNAVAILABLE';
              lastErrorMessage = 'localStorage không khả dụng.';
              return { ok: false, persisted: false, code: 'UNAVAILABLE', error: lastErrorMessage };
            }
            ls.setItem(k, str);
            available = true;
            lastErrorCode = 'OK';
            lastErrorMessage = '';
            return { ok: true, persisted: true, code: 'OK', error: null };
          } catch (err) {
            const quota = isQuotaErr(err);
            if (!quota) available = false;
            lastErrorCode = quota ? 'QUOTA_EXCEEDED' : 'UNAVAILABLE';
            lastErrorMessage = String((err && err.message) || err || '');
            return { ok: false, persisted: false, code: lastErrorCode, error: lastErrorMessage };
          }
        },
        remove(k) {
          delete mem[k];
          try {
            const ls = window.localStorage;
            if (!ls) {
              available = false;
              lastErrorCode = 'UNAVAILABLE';
              return { ok: false, persisted: false, code: 'UNAVAILABLE' };
            }
            ls.removeItem(k);
            available = true;
            return { ok: true, persisted: true, code: 'OK' };
          } catch (err) {
            available = false;
            lastErrorCode = 'UNAVAILABLE';
            lastErrorMessage = String((err && err.message) || err || '');
            return { ok: false, persisted: false, code: 'UNAVAILABLE' };
          }
        }
      };
    })();
    const SAVE_KEY = 'athens399_phil_exp_3_0';
    const LEGACY_SAVE_KEY = 'athens399_phil_exp_2_0';
    const SAVE_BACKUP_KEY = 'athens399_phil_exp_incompatible_backup';
    const PREFS_KEY = 'athens399_prefs_1_0';
    const SAVE_SCHEMA_VERSION = 8;
    const PREFS_SCHEMA_VERSION = 1;
    const DEFAULT_JURY_SIM = 44;

    /* 2. TIMER MANAGER TẬP TRUNG */
    class TimerManager {
      constructor() { this.groups = new Map(); }
      _g(name) {
        if (!this.groups.has(name)) this.groups.set(name, { t: new Set(), i: new Set(), r: new Set() });
        return this.groups.get(name);
      }
      setTimeout(name, fn, ms) {
        const g = this._g(name);
        const id = window.setTimeout(() => { g.t.delete(id); fn(); }, ms);
        g.t.add(id);
        return id;
      }
      setInterval(name, fn, ms) {
        const g = this._g(name);
        const id = window.setInterval(fn, ms);
        g.i.add(id);
        return id;
      }
      requestAnimationFrame(name, fn) {
        const g = this._g(name);
        const id = window.requestAnimationFrame((ts) => { g.r.delete(id); fn(ts); });
        g.r.add(id);
        return id;
      }
      clearGroup(name) {
        const g = this.groups.get(name);
        if (!g) return;
        g.t.forEach(id => window.clearTimeout(id));
        g.i.forEach(id => window.clearInterval(id));
        g.r.forEach(id => window.cancelAnimationFrame(id));
        g.t.clear(); g.i.clear(); g.r.clear();
      }
      clearScene() { ['typewriter', 'scene', 'vote', 'fx', 'auto', 'act5'].forEach(n => this.clearGroup(n)); }
      clearAll() { for (const n of this.groups.keys()) this.clearGroup(n); }
    }
    const timers = new TimerManager();

    /* 3. HỆ THỐNG NHẠC NỀN AMBIENT & SFX (TỐI ƯU NODE GC & SAFARI iOS RESUME) */
    class AthensAudio {
      constructor() {
        this.ctx = null;
        this.masterComp = null;
        this.musicBus = null;
        this.sfxBus = null;
        this.delayNode = null;
        this.delayFeedback = null;
        this.delayFilter = null;

        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.musicVolume = 0.20;
        this.currentMood = 'intro';
        this.isUnlocked = false;
        this.isBackgrounded = false;

        this.playbackGen = 0;
        this.activePadNodes = [];
        this.activePadFilters = [];
        this.activeBufferSource = null;
        this.activeBufferGain = null;
        this.customAudioBuffer = null;
        this.customTrackName = '';
        this.lastBlip = 0;

        this.MOOD_PROFILES = {
          intro: {
            label: 'Giới thiệu hồi — Đàn Lyre D Dorian trầm tĩnh',
            drone: [146.83, 220.00],
            motifs: [
              [293.66, 329.63, 392.00, 440.00, 392.00, 329.63],
              [440.00, 392.00, 349.23, 329.63, 293.66],
              [293.66, 349.23, 440.00, 493.88, 440.00]
            ],
            stepMs: 1350, restMs: 2600, timbre: 'lyre', padGain: 0.20, noteGain: 0.34, filterHz: 1480
          },
          agora: {
            label: 'Đối thoại Stoa — Lyre & Ambient tối giản',
            drone: [130.81, 196.00],
            motifs: [
              [261.63, 293.66, 392.00, 329.63],
              [392.00, 440.00, 392.00, 293.66, 261.63],
              [329.63, 293.66, 261.63, 196.00]
            ],
            stepMs: 1750, restMs: 3200, timbre: 'lyre', padGain: 0.16, noteGain: 0.26, filterHz: 1180
          },
          court: {
            label: 'Phiên tòa Heliaia — Nhạc dây trầm trang nghiêm',
            drone: [110.00, 164.81],
            motifs: [
              [220.00, 233.08, 293.66, 261.63, 220.00],
              [329.63, 293.66, 261.63, 233.08, 220.00],
              [220.00, 261.63, 329.63, 293.66]
            ],
            stepMs: 1950, restMs: 3400, timbre: 'strings', padGain: 0.26, noteGain: 0.24, filterHz: 820
          },
          verdict: {
            label: 'Hoàng hôn Phán quyết — Trầm lắng, trang trọng',
            drone: [98.00, 146.83],
            motifs: [
              [196.00, 220.00, 233.08, 293.66, 233.08],
              [293.66, 261.63, 233.08, 220.00, 196.00]
            ],
            stepMs: 2150, restMs: 3600, timbre: 'strings', padGain: 0.24, noteGain: 0.22, filterHz: 760
          },
          prison: {
            label: 'Ngục thất Athens — Nhạc chậm, tiết chế',
            drone: [98.00, 130.81],
            motifs: [
              [196.00, 233.08, 220.00, 196.00],
              [261.63, 233.08, 220.00, 196.00]
            ],
            stepMs: 2550, restMs: 4400, timbre: 'lyre', padGain: 0.16, noteGain: 0.20, filterHz: 680
          },
          death: {
            label: 'Socrates qua đời — Giảm nhạc dần về im lặng',
            silent: true
          },
          silence: {
            label: 'Khoảng lặng trên bầu trời Athens',
            silent: true
          },
          memorial: {
            label: 'Hồi tưởng & Tưởng niệm — Nhạc ấm, sâu lắng',
            drone: [146.83, 185.00, 220.00],
            motifs: [
              [293.66, 369.99, 440.00, 493.88, 440.00],
              [554.37, 493.88, 440.00, 369.99, 293.66]
            ],
            stepMs: 1850, restMs: 3200, timbre: 'piano', padGain: 0.22, noteGain: 0.29, filterHz: 1200
          }
        };

        this._bindLifecycle();
      }

      _bindLifecycle() {
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            this.isBackgrounded = true;
            this._pauseForBackground();
          } else {
            this.isBackgrounded = false;
            this._resumeFromBackground();
          }
        });
        window.addEventListener('pagehide', () => {
          this.isBackgrounded = true;
          this._pauseForBackground();
        });
        window.addEventListener('pageshow', () => {
          if (!document.hidden) {
            this.isBackgrounded = false;
            this._resumeFromBackground();
          }
        });
      }

      _ensureContext() {
        if (this.ctx) return true;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();

        this.masterComp = this.ctx.createDynamicsCompressor();
        this.masterComp.threshold.setValueAtTime(-16, this.ctx.currentTime);
        this.masterComp.ratio.setValueAtTime(4, this.ctx.currentTime);
        this.masterComp.connect(this.ctx.destination);

        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        this.musicBus.connect(this.masterComp);

        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.setValueAtTime(0.38, this.ctx.currentTime);
        this.delayFilter = this.ctx.createBiquadFilter();
        this.delayFilter.type = 'lowpass';
        this.delayFilter.frequency.setValueAtTime(820, this.ctx.currentTime);
        this.delayFeedback = this.ctx.createGain();
        this.delayFeedback.gain.setValueAtTime(0.24, this.ctx.currentTime);

        this.delayNode.connect(this.delayFilter);
        this.delayFilter.connect(this.delayFeedback);
        this.delayFeedback.connect(this.delayNode);
        this.delayFilter.connect(this.musicBus);

        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.setValueAtTime(this.sfxEnabled ? 1 : 0, this.ctx.currentTime);
        this.sfxBus.connect(this.masterComp);
        return true;
      }

      unlock() {
        try {
          if (!this._ensureContext()) return;
          const finishUnlock = () => {
            this.isUnlocked = true;
            this._applySfxState();
            if (this.musicEnabled && !this.isBackgrounded) {
              const prof = this.MOOD_PROFILES[this.currentMood];
              if (prof && !prof.silent && !this._isMusicActive()) {
                this._startSceneMusic(this.currentMood, 1.4);
              }
            }
            this._notifyUI();
          };
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().then(finishUnlock).catch((err) => { diagLog('app_async', err); });
          } else {
            finishUnlock();
          }
        } catch (_) {}
      }

      _isMusicActive() {
        return this.activePadNodes.length > 0 || Boolean(this.activeBufferSource);
      }

      isActivelyPlaying() {
        const prof = this.MOOD_PROFILES[this.currentMood];
        return Boolean(
          this.isUnlocked &&
          this.musicEnabled &&
          this.musicVolume > 0 &&
          !this.isBackgrounded &&
          prof && !prof.silent &&
          this.ctx && this.ctx.state === 'running'
        );
      }

      _pauseForBackground() {
        this.playbackGen++;
        timers.clearGroup('ambient_music');
        this._stopPads(0.2);
        this._stopBufferSource(0.2);
        try {
          if (this.ctx && this.musicBus) {
            const now = this.ctx.currentTime;
            this.musicBus.gain.cancelScheduledValues(now);
            this.musicBus.gain.setTargetAtTime(0.0001, now, 0.08);
          }
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch((err) => { diagLog('app_async', err); });
          }
        } catch (_) {}
        this._notifyUI();
      }

      _resumeFromBackground() {
        if (!this.isUnlocked || !this.ctx) return;
        try {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().then(() => {
              if (this.musicEnabled && !this.isBackgrounded) {
                const prof = this.MOOD_PROFILES[this.currentMood];
                if (prof && !prof.silent) {
                  this._startSceneMusic(this.currentMood, 1.5);
                }
              }
              this._notifyUI();
            }).catch((err) => { diagLog('app_async', err); });
          }
        } catch (_) {}
      }

      async loadCustomFile(file) {
        if (!file) return { ok: false, reason: 'Không tìm thấy tệp âm thanh.' };
        if (file.size > 30 * 1024 * 1024) {
          return { ok: false, reason: 'Tệp quá lớn (tối đa 30MB). Hãy chọn tệp nhỏ hơn.' };
        }
        try {
          if (!this._ensureContext()) return { ok: false, reason: 'Trình duyệt không hỗ trợ Web Audio API.' };
          if (this.ctx.state === 'suspended') await this.ctx.resume();
          this.isUnlocked = true;
          const arrBuf = await file.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arrBuf);
          this.customAudioBuffer = decoded;
          this.customTrackName = file.name;
          if (this.musicEnabled && !this.isBackgrounded) {
            const prof = this.MOOD_PROFILES[this.currentMood];
            if (prof && !prof.silent) this._startSceneMusic(this.currentMood, 1.2);
          }
          this._notifyUI();
          return { ok: true };
        } catch (_) {
          return { ok: false, reason: 'Không thể giải mã tệp âm thanh — giữ nguyên đàn Lyre.' };
        }
      }

      clearCustomFile() {
        this.customAudioBuffer = null;
        this.customTrackName = '';
        if (this.isUnlocked && this.musicEnabled && !this.isBackgrounded) {
          const prof = this.MOOD_PROFILES[this.currentMood];
          if (prof && !prof.silent) this._startSceneMusic(this.currentMood, 1.2);
        }
        this._notifyUI();
      }

      setMood(mood, fadeSec = 1.6) {
        const nextMood = this.MOOD_PROFILES[mood] ? mood : 'agora';
        const changed = nextMood !== this.currentMood;
        this.currentMood = nextMood;

        const prof = this.MOOD_PROFILES[nextMood];
        if (prof.silent) {
          this.fadeOutMusic(mood === 'death' ? 3.0 : 1.8);
          this._notifyUI();
          return;
        }
        if (this.isUnlocked && this.musicEnabled && !this.isBackgrounded) {
          if (changed || !this._isMusicActive()) {
            this._startSceneMusic(nextMood, fadeSec);
          }
        }
        this._notifyUI();
      }

      fadeOutMusic(sec = 2.4) {
        this.playbackGen++;
        timers.clearGroup('ambient_music');
        this._stopPads(sec);
        this._stopBufferSource(sec);
        try {
          if (this.ctx && this.musicBus) {
            const now = this.ctx.currentTime;
            this.musicBus.gain.cancelScheduledValues(now);
            this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), now);
            this.musicBus.gain.linearRampToValueAtTime(0.0001, now + sec);
          }
        } catch (_) {}
      }

      _stopPads(fadeSec = 1.1) {
        if (!this.ctx || !this.activePadNodes.length) return;
        const now = this.ctx.currentTime;
        const nodesToStop = this.activePadNodes.splice(0);
        const filtersToClean = this.activePadFilters.splice(0);
        nodesToStop.forEach(item => {
          try {
            item.gain.gain.cancelScheduledValues(now);
            item.gain.gain.setValueAtTime(Math.max(0.0001, item.gain.gain.value), now);
            item.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
            item.osc.onended = () => {
              try { item.osc.disconnect(); item.gain.disconnect(); } catch (_) {}
            };
            item.osc.stop(now + fadeSec + 0.08);
          } catch (_) {}
        });
        if (filtersToClean.length) {
          window.setTimeout(() => {
            filtersToClean.forEach(f => { try { f.disconnect(); } catch (_) {} });
          }, Math.round((fadeSec + 0.25) * 1000));
        }
      }

      _stopBufferSource(fadeSec = 1.1) {
        if (!this.ctx || !this.activeBufferSource) return;
        const src = this.activeBufferSource;
        const g = this.activeBufferGain;
        this.activeBufferSource = null;
        this.activeBufferGain = null;
        const now = this.ctx.currentTime;
        try {
          if (g) {
            g.gain.cancelScheduledValues(now);
            g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
            g.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
          }
          src.onended = () => {
            try { src.disconnect(); if (g) g.disconnect(); } catch (_) {}
          };
          src.stop(now + fadeSec + 0.08);
        } catch (_) {}
      }

      _playExternalBuffer(buffer, gen, fadeSec) {
        if (gen !== this.playbackGen || !this.ctx || !this.musicEnabled || this.isBackgrounded) return;
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(1.0, now + fadeSec);
        src.connect(g);
        g.connect(this.musicBus);
        src.start(now);
        this.activeBufferSource = src;
        this.activeBufferGain = g;
      }

      _startSceneMusic(mood, fadeSec = 1.6) {
        if (!this.ctx || !this.musicBus || !this.musicEnabled || this.isBackgrounded) return;
        const prof = this.MOOD_PROFILES[mood];
        if (!prof || prof.silent) return;

        const gen = ++this.playbackGen;
        timers.clearGroup('ambient_music');
        this._stopPads(Math.min(1.1, fadeSec));
        this._stopBufferSource(Math.min(1.1, fadeSec));

        const now = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), now);
        this.musicBus.gain.linearRampToValueAtTime(Math.max(0.0001, this.musicVolume), now + fadeSec);

        if (this.customAudioBuffer) {
          this._playExternalBuffer(this.customAudioBuffer, gen, fadeSec);
          return;
        }
        this._startSynthLayer(prof, gen, fadeSec);
      }

      _startSynthLayer(prof, gen, fadeSec) {
        if (gen !== this.playbackGen || !this.ctx || !this.musicEnabled || this.isBackgrounded) return;
        const now = this.ctx.currentTime;

        const padFilter = this.ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(prof.filterHz * 0.48, now);
        padFilter.connect(this.musicBus);
        this.activePadFilters.push(padFilter);

        (prof.drone || []).forEach((freq, idx) => {
          try {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = idx === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            osc.detune.setValueAtTime(idx % 2 === 0 ? -3.2 : 3.2, now);

            const targetG = (prof.padGain || 0.18) / Math.max(1, prof.drone.length);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(targetG, now + fadeSec + 0.8);

            osc.connect(g);
            g.connect(padFilter);
            osc.start(now);
            this.activePadNodes.push({ osc, gain: g });
          } catch (_) {}
        });

        const motifs = prof.motifs || [[293.66, 329.63, 392.00]];
        let motifIdx = 0;
        let noteIdx = 0;

        const playNextInMotif = () => {
          if (gen !== this.playbackGen || !this.musicEnabled || this.isBackgrounded) return;
          const motif = motifs[motifIdx % motifs.length];
          try {
            if (this.ctx && this.ctx.state === 'running') {
              this._playAmbientNote(motif[noteIdx], prof);
            }
          } catch (_) {}

          noteIdx++;
          let waitMs;
          if (noteIdx >= motif.length) {
            noteIdx = 0;
            motifIdx = (motifIdx + 1) % motifs.length;
            waitMs = (prof.restMs || 3000) + Math.random() * 900;
          } else {
            waitMs = (prof.stepMs || 1600) + Math.random() * 450;
          }
          timers.setTimeout('ambient_music', playNextInMotif, waitMs);
        };
        timers.setTimeout('ambient_music', playNextInMotif, 650);
      }

      _playAmbientNote(freq, prof) {
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const osc2Gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        filter.type = 'lowpass';
        if (prof.timbre === 'lyre') {
          osc1.type = 'triangle';
          osc2.type = 'sine';
          osc1.frequency.setValueAtTime(freq, now);
          osc2.frequency.setValueAtTime(freq * 2, now);
          filter.frequency.setValueAtTime(prof.filterHz, now);
          filter.frequency.exponentialRampToValueAtTime(380, now + 1.5);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(prof.noteGain, now + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0006, now + 2.8);
        } else if (prof.timbre === 'piano') {
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(freq, now);
          osc2.frequency.setValueAtTime(freq, now);
          osc2.detune.setValueAtTime(2.5, now);
          filter.frequency.setValueAtTime(prof.filterHz, now);
          filter.frequency.exponentialRampToValueAtTime(520, now + 2.2);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(prof.noteGain, now + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0006, now + 3.4);
        } else {
          osc1.type = 'triangle';
          osc2.type = 'sine';
          osc1.frequency.setValueAtTime(freq * 0.5, now);
          osc2.frequency.setValueAtTime(freq, now);
          filter.frequency.setValueAtTime(prof.filterHz, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(prof.noteGain * 0.78, now + 0.48);
          gain.gain.exponentialRampToValueAtTime(0.0006, now + 3.3);
        }

        osc2Gain.gain.setValueAtTime(0.26, now);
        osc1.connect(filter);
        osc2.connect(osc2Gain);
        osc2Gain.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicBus);
        gain.connect(this.delayNode);

        // Giải phóng sạch node sau khi kết thúc nốt
        osc1.onended = () => {
          try {
            osc1.disconnect(); osc2.disconnect(); osc2Gain.disconnect();
            filter.disconnect(); gain.disconnect();
          } catch (_) {}
        };

        osc1.start(now);
        osc2.start(now);
        const stopAt = now + 3.7;
        osc1.stop(stopAt);
        osc2.stop(stopAt);
      }

      setMusicEnabled(on) {
        this.musicEnabled = Boolean(on);
        if (this.musicEnabled) {
          if (this.musicVolume === 0) this.musicVolume = 0.20;
          this.unlock();
          const prof = this.MOOD_PROFILES[this.currentMood];
          if (prof && !prof.silent && this.isUnlocked) this._startSceneMusic(this.currentMood, 1.0);
        } else {
          this.fadeOutMusic(0.5);
        }
        this._notifyUI();
        return this.musicEnabled;
      }

      setMusicVolume(vol01) {
        this.musicVolume = Math.max(0, Math.min(1, Number(vol01) || 0));
        try {
          if (this.ctx && this.musicBus && this.musicEnabled) {
            const prof = this.MOOD_PROFILES[this.currentMood];
            if (prof && !prof.silent) {
              this.musicBus.gain.setTargetAtTime(Math.max(0.0001, this.musicVolume), this.ctx.currentTime, 0.06);
            }
          }
        } catch (_) {}
        this._notifyUI();
      }

      setSfxEnabled(on) {
        this.sfxEnabled = Boolean(on);
        this._applySfxState();
        this._notifyUI();
        return this.sfxEnabled;
      }

      _applySfxState() {
        try {
          if (this.ctx && this.sfxBus) {
            this.sfxBus.gain.setTargetAtTime(this.sfxEnabled ? 1 : 0, this.ctx.currentTime, 0.02);
          }
        } catch (_) {}
      }

      getSceneLabel() {
        const prof = this.MOOD_PROFILES[this.currentMood];
        return prof ? prof.label : 'Athens cổ đại';
      }

      getSourceLabel() {
        if (this.customTrackName) return `File: ${this.customTrackName.slice(0, 22)}`;
        return 'Web Audio API (Lyre & Dây)';
      }

      _notifyUI() {
        if (typeof window.__syncAudioUI === 'function') window.__syncAudioUI();
      }

      playBlip(speaker, ch, isFF) {
        try {
          if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
          const now = this.ctx.currentTime;
          if (now - this.lastBlip < (isFF ? 0.028 : 0.044)) return;
          this.lastBlip = now;
          const o = this.ctx.createOscillator(), g = this.ctx.createGain();
          const map = {
            socrates: [148, 'triangle', 0.09], plato: [246, 'sine', 0.08],
            meletus: [332, 'sawtooth', 0.045], euthyphro: [268, 'triangle', 0.075],
            crito: [176, 'sine', 0.08], phaedo: [212, 'triangle', 0.07],
            narrator: [285, 'sine', 0.045]
          };
          const [base, type, vol] = map[speaker] || map.narrator;
          const boost = /[aăâeêioôơuưy]/i.test(ch) ? 14 : -6;
          o.type = type; o.frequency.setValueAtTime(base + boost + (Math.random() * 8 - 4), now);
          g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(vol, now + 0.006);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
          o.connect(g); g.connect(this.sfxBus);
          o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (_) {} };
          o.start(now); o.stop(now + 0.05);
        } catch (_) {}
      }

      playGavel() {
        try {
          if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
          const now = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(38, now + 0.26);
          g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          o.connect(g); g.connect(this.sfxBus);
          o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (_) {} };
          o.start(now); o.stop(now + 0.32);
        } catch (_) {}
      }

      playCrowd() {
        try {
          if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
          const len = Math.floor(this.ctx.sampleRate * 0.65);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
          const src = this.ctx.createBufferSource(); src.buffer = buf;
          const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 420;
          const g = this.ctx.createGain();
          const now = this.ctx.currentTime;
          g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.13, now + 0.15);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
          src.connect(filter); filter.connect(g); g.connect(this.sfxBus);
          src.onended = () => { try { src.disconnect(); filter.disconnect(); g.disconnect(); } catch (_) {} };
          src.start(now);
        } catch (_) {}
      }

      playCoin() {
        try {
          if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
          const now = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(1650 + Math.random() * 320, now);
          g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          o.connect(g); g.connect(this.sfxBus);
          o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (_) {} };
          o.start(now); o.stop(now + 0.11);
        } catch (_) {}
      }
    }
    const audio = new AthensAudio();

    /* 4. HỆ THỐNG 7 NHÃN HỌC THUẬT, CƠ SỞ DỮ LIỆU NGUỒN (ATHENS 4.0) & 40 MỤC CODEX */
    const ACADEMIC_LABELS = {
      fact: {
        key: 'fact',
        tag: '[FACT]',
        shortName: 'Sự kiện lịch sử',
        cls: 'lbl-fact',
        desc: 'Sự kiện, thể chế hoặc mốc lịch sử có cơ sở vững chắc, được hỗ trợ bởi nhiều nguồn tư liệu cổ đại đáng tin cậy và/hoặc bằng chứng khảo cổ học.',
        howToRead: 'Phản ánh điều giới sử học đánh giá có độ tin cậy cao (ví dụ: phiên tòa năm 399 TCN, sự tồn tại của tòa án nhân dân, đạo luật ân xá 403 TCN), nhưng vẫn tách biệt với diễn giải động cơ.'
      },
      primary_source: {
        key: 'primary_source',
        tag: '[PRIMARY SOURCE]',
        shortName: 'Nguồn tư liệu gốc',
        cls: 'lbl-primary',
        desc: 'Thông tin, lập luận hoặc tình tiết bắt nguồn trực tiếp từ văn bản cổ đại (Plato, Xenophon, Aristotle, Aristophanes...).',
        howToRead: 'QUAN TRỌNG: Sự tồn tại trong nguồn sơ cấp KHÔNG đồng nghĩa với độ chính xác lịch sử tuyệt đối. Lời của nhân vật Socrates trong đối thoại Plato là văn bản triết học – văn chương của Plato, không mặc định là lời nói nguyên văn lịch sử của Socrates.'
      },
      interpretation: {
        key: 'interpretation',
        tag: '[INTERPRETATION]',
        shortName: 'Diễn giải học thuật',
        cls: 'lbl-interp',
        desc: 'Nhận định, tổng hợp khái niệm hoặc cách lý giải của giới nghiên cứu triết học và sử học hiện đại từ các mảnh sử liệu cổ.',
        howToRead: 'Một diễn giải hợp lý có thể cùng tồn tại với các cách diễn giải khác; người học cần xem xét bằng chứng đi kèm thay vì coi đây là chân lý khép kín.'
      },
      reconstruction: {
        key: 'reconstruction',
        tag: '[RECONSTRUCTION]',
        shortName: 'Tái dựng có căn cứ',
        cls: 'lbl-recon',
        desc: 'Lời thoại, bối cảnh hoặc kịch bản được tái dựng có cơ sở từ dữ liệu lịch sử và văn bản cổ để phục vụ trải nghiệm học tập, nhưng không thể xác nhận đầy đủ từng chi tiết.',
        howToRead: 'Bao gồm các đoạn diễn đạt lại gọn bằng tiếng Việt, nén dòng thời gian giữa hai đối thoại, hoặc khôi phục lập luận có khả năng cao đã tồn tại (như nỗi lo công dân của Meletus).'
      },
      fiction: {
        key: 'fiction',
        tag: '[FICTION]',
        shortName: 'Nội dung sáng tạo',
        cls: 'lbl-fiction',
        desc: 'Tình tiết dàn dựng, hiệu ứng nghe nhìn hiện đại hoặc văn bản tưởng niệm do biên tập sáng tác phục vụ trải nghiệm tương tác.',
        howToRead: 'Không xuất hiện trong sử liệu cổ (ví dụ: cuộc trò chuyện Socrates–Plato tại Stoa Poikile, hiệu ứng đổ mồ hôi, âm thanh gõ kiểu búa tòa án hiện đại).'
      },
      disputed: {
        key: 'disputed',
        tag: '[DISPUTED]',
        shortName: 'Còn tranh luận',
        cls: 'lbl-disputed',
        desc: 'Nội dung có mâu thuẫn trực tiếp giữa các nguồn cổ đại (ví dụ Plato vs. Xenophon) hoặc còn tranh luận lớn giữa các nhà nghiên cứu hiện đại.',
        howToRead: 'Không được trình bày một cách hiểu duy nhất như sự thật đã ngã ngũ; bấm vào nhãn để xem các cách diễn giải chính và lý do chúng khác nhau.'
      },
      uncertain: {
        key: 'uncertain',
        tag: '[UNCERTAIN]',
        shortName: 'Chưa đủ dữ liệu',
        cls: 'lbl-uncertain',
        desc: 'Thiếu tư liệu trực tiếp hoặc bằng chứng khảo cổ để kết luận chắc chắn (như quy mô 500 hay 501 bồi thẩm viên, hay cuộc gặp Euthyphro có xảy ra ngoài đời không).',
        howToRead: 'Thiếu bằng chứng không phải là bằng chứng phủ định; hệ thống giữ nguyên trạng thái chờ kiểm chứng thay vì bịa đặt chi tiết để tạo cảm giác hoàn chỉnh.'
      }
    };

    /* Tương thích ngược với khóa ep cũ (v3.1) trong localStorage */
    const EP_TYPES = {
      source: { label: '[PRIMARY SOURCE]', cls: 'lbl-primary', mapped: ['primary_source'] },
      interp: { label: '[INTERPRETATION]', cls: 'lbl-interp',  mapped: ['interpretation'] },
      recon:  { label: '[RECONSTRUCTION]', cls: 'lbl-recon',   mapped: ['reconstruction'] },
      cinema: { label: '[FICTION]',        cls: 'lbl-fiction', mapped: ['fiction'] }
    };

    const LEGACY_EP_MAP = {
      source: ['primary_source'],
      interp: ['interpretation'],
      recon:  ['reconstruction'],
      cinema: ['fiction']
    };

    function normalizeLabels(obj) {
      if (obj && Array.isArray(obj.labels) && obj.labels.length) {
        return obj.labels.filter(k => Boolean(ACADEMIC_LABELS[k]));
      }
      if (obj && obj.ep && LEGACY_EP_MAP[obj.ep]) return LEGACY_EP_MAP[obj.ep].slice();
      return ['reconstruction'];
    }

    /* CƠ SỞ DỮ LIỆU NGUỒN ĐÃ KIỂM ĐỊNH HỌC THUẬT (ATHENS 4.4 — PHÂN TÁCH RÕ NIÊN ĐẠI, LOẠI NGUỒN & TRẠNG THÁI URL) */
    const SOURCES_DB = (typeof window !== 'undefined' && window.ATHENS_SOURCES_DB) || {};
    const EDITION_STANDARD_NOTE = (typeof window !== 'undefined' && window.ATHENS_EDITION_STANDARD_NOTE) || '';

    const HISTORICAL_PRINCIPLES = [
      { title: '1. Tồn tại của nguồn ≠ Tính chính xác của nguồn', body: 'Một chi tiết xuất hiện trong văn bản cổ (như lời thoại trong Plato hay con số trong Diogenes Laërtius) chỉ chứng minh tác giả ấy đã viết như vậy, không tự động chứng minh sự việc xảy ra đúng nguyên văn.' },
      { title: '2. Phân biệt Tác giả — Người thuật lại — Nhân vật', body: 'Trong Phaedo, Plato (tác giả, vắng mặt theo 59b) để Phaedo (người thuật lại) kể cho Echecrates nghe lời nhân vật Socrates. Ba tầng này không được đánh đồng với Socrates lịch sử.' },
      { title: '3. Thời điểm sáng tác, mục đích & thiên kiến tác giả', body: 'Plato và Xenophon viết sau năm 399 TCN nhằm biện hộ và bảo vệ di sản người thầy (Xenophon vắng mặt năm 399 TCN); Aristophanes viết hài kịch châm biếm (423–417 TCN); Aristotle sinh sau Socrates 15 năm; Aeschines nói chuyện năm 345 TCN; Diogenes Laërtius biên soạn hơn 600 năm sau.' },
      { title: '4. Không coi nhiều nguồn là độc lập nếu có thể phụ thuộc nhau', body: 'Aristotle học tại Học viện Plato ~20 năm (ví dụ NE VII.2 dựa sát Protagoras), còn Diogenes Laërtius tổng hợp các nguồn trung gian muộn (như Favorinus). Nhiều nguồn nhắc cùng chi tiết không tự động chứng minh chúng độc lập.' },
      { title: '5. Không đánh đồng thiếu bằng chứng với bằng chứng phủ định', body: 'Khi thiếu tư liệu xác nhận (như cuộc gặp Euthyphro hay quy mô 500 vs 501 bồi thẩm viên), hệ thống gắn nhãn [UNCERTAIN] thay vì bác bỏ dứt khoát hay khẳng định chắc chắn.' },
      { title: '6. Mức độ chắc chắn không bao giờ vượt quá bằng chứng', body: 'Khi có nhiều cách diễn giải học thuật hợp lý hoặc mâu thuẫn nguồn cổ (như Plato vs. Xenophon về Prytaneion, Daimonion, vai trò Arginusae, hay ý nghĩa con gà trống dâng Asclepius), ATHENS trình bày song song các quan điểm và gắn nhãn [DISPUTED].' }
    ];

    const UNVERIFIED_REGISTER = [
      { item: 'Tỷ số phiếu vòng 1 (280/281 vs 220/221) & vòng 2 (~360 vs ~141)', labels: ['disputed', 'uncertain'], reason: 'Plato (Apology 36a) chỉ nói chênh 30 phiếu (và có dị bản bản thảo “3 phiếu”) và không nêu tổng số; văn bản Diogenes Laërtius 2.41 (thế kỷ III SCN) viết “hơn 281 phiếu” nên cần hiệu đính văn bản học.' },
      { item: 'Socrates có đề nghị đãi cơm tại Prytaneion & phạt 30 mina không', labels: ['disputed'], reason: 'Plato (Apology 36d–38b) ghi nhận chi tiết này, nhưng Xenophon (Apology 23) lại khẳng định Socrates từ chối đề xuất bất kỳ hình phạt thay thế nào.' },
      { item: 'Tính chất của Daimonion, lời sấm Delphi & vai trò cụ thể vụ Arginusae', labels: ['disputed'], reason: 'Plato nói Daimonion chỉ ngăn cản, lời sấm nói “không ai khôn ngoan hơn” và Socrates là prytanis (Apol. 32b); Xenophon nói Daimonion vừa khuyên làm vừa ngăn cản, lời sấm nói “không ai tự do, công chính, tiết độ hơn” và gọi Socrates là epistatēs (Mem. 1.1.18).' },
      { item: 'Thủ tục dùng đĩa đồng trục đặc/rỗng (Psephos) vào năm 399 TCN', labels: ['reconstruction', 'uncertain'], reason: 'Athenaion Politeia 68–69 mô tả hệ thống thế kỷ IV TCN (thập niên 330–320, cách năm 399 TCN hơn 70 năm); năm 399 TCN có thể vẫn dùng sỏi/vỏ sò thả vào hai vò như Aristophanes (Wasps, 422 TCN).' },
      { item: 'Tính lịch sử của cuộc gặp Euthyphro & cuộc trò chuyện riêng trong Crito', labels: ['uncertain', 'disputed'], reason: 'Chỉ xuất hiện trong đối thoại văn chương của Plato (dù Xenophon Apol. 23 có xác nhận bạn bè từng đề nghị đưa Socrates trốn ngục).' },
      { item: 'Mức độ chân thực y học của cái chết bằng Hemlock & ý nghĩa gà trống dâng Asclepius', labels: ['disputed'], reason: 'Giới y sử tranh luận liệu Plato (viết ~15–25 năm sau và vắng mặt theo Phaedo 59b) có lý tưởng hóa các triệu chứng Conium maculatum; lời dặn ở Phaedo 118a có nhiều cách giải thích khác nhau.' },
      { item: 'Trạng thái truy cập trực tiếp của 26 liên kết ngoài & liên kết sâu tới từng đoạn Stephanus/Bekker', labels: ['uncertain'], reason: 'Trong kỳ kiểm định này không thực hiện truy cập HTTP trực tiếp nên tất cả 26 mục URL đều được đánh dấu CHƯA KIỂM CHỨNG truy cập trực tiếp. Phần lớn liên kết hiện trỏ tới cấp tác phẩm/danh mục (và riêng liên kết Internet Archive ở xen_apol/xen_symp cần đối chiếu lại mục lục tập sách). Bài báo P. T. Geach (1966) có bản quyền nên chỉ giữ trích dẫn học thuật.' }
    ];

    const INITIAL_CODEX = (typeof window !== 'undefined' && window.ATHENS_INITIAL_CODEX) || {};
    function createInitialCodex() { return JSON.parse(JSON.stringify(INITIAL_CODEX)); }
    let codexData = createInitialCodex();
    const ELENCHUS_NODES = (typeof window !== 'undefined' && window.ATHENS_ELENCHUS_NODES) || {};
    const getStageBG = (typeof window !== 'undefined' && window.ATHENS_GET_STAGE_BG) || (() => '');
    const renderCharSVG = (typeof window !== 'undefined' && window.ATHENS_RENDER_CHAR_SVG) || (() => '');
    const SPEAKERS = (typeof window !== 'undefined' && window.ATHENS_SPEAKERS) || {};
    const ACTS = (typeof window !== 'undefined' && window.ATHENS_SOCRATES_ACTS) || [];

    /* 8. TRẠNG THÁI ỨNG DỤNG, MODAL MANAGER & TOAST QUEUE */
    const state = {
      journeyStarted: false,
      actIdx: 0, lineIdx: 0, extraQueue: [],
      sceneToken: 0,
      isTyping: false, currentLineObj: null,
      displayMode: 'story',
      colorTheme: 'acropolis',
      speedIdx: 1, speeds: [30, 16, 7], speedLabels: ['1x', '2x', '3x'],
      fastForward: false, autoPlay: false,
      jurySim: 44,
      commitments: {},
      elenchusLog: [],
      chatHistory: [],
      codexNotifications: [],
      codexFilter: 'all',
      historyStack: [],
      act5Question: '',
      aiConfig: {
        apiKey: '',
        proxyUrl: '',
        activeHost: '',
        consentExternal: false,
        consentSendHistory: false,
        lastCallAt: 0,
        cooldownUntil: 0,
        sessionCalls: 0,
        maxSessionCalls: 20
      },
      elenchusSession: null,
      reverseSession: null,
      reverseCompleted: [],
      aiBusy: false,
      lastFocusedEl: null,
      savedScrollPositions: {},
      sourcesCatFilter: 'all',
      currentKwKey: null,
      currentActIntro: null,
      currentElenchusNode: null,
      currentElenchusStance: null
    };

    const $ = (id) => document.getElementById(id);
    const show = (el) => { if (el) el.classList.remove('overlay-hidden'); };
    const hide = (el) => { if (el) el.classList.add('overlay-hidden'); };

    const BLOCKING_MODAL_IDS = ['chat-modal-backdrop', 'modal-codex', 'modal-sources', 'modal-reset', 'modal-audit', 'modal-ai', 'modal-reverse', 'modal-inspector', 'modal-audio', 'modal-card', 'modal-pwa', 'modal-account', 'modal-confirm'];

    let pendingConfirmResolve = null;
    function askConfirm(message, title = 'Xác nhận thao tác') {
      return new Promise((resolve) => {
        if (pendingConfirmResolve) {
          pendingConfirmResolve(false);
          pendingConfirmResolve = null;
        }
        pendingConfirmResolve = resolve;
        $('confirm-modal-title').textContent = title;
        $('confirm-modal-body').textContent = String(message || '');
        openModal('modal-confirm');
      });
    }
    function settleConfirm(answer) {
      const fn = pendingConfirmResolve;
      pendingConfirmResolve = null;
      closeModal('modal-confirm');
      if (fn) fn(Boolean(answer));
    }
    const SCENE_OVERLAY_IDS = ['act-intro-overlay', 'elenchus-overlay', 'psephos-overlay', 'act5-overlay'];

    function isAnyBlockingModalOpen() {
      return BLOCKING_MODAL_IDS.some(id => {
        const el = $(id);
        return el && !el.classList.contains('overlay-hidden');
      });
    }

    function isAnySceneOverlayOpen() {
      return SCENE_OVERLAY_IDS.some(id => {
        const el = $(id);
        return el && !el.classList.contains('overlay-hidden');
      });
    }

    function getTopOpenModalEl() {
      for (let i = BLOCKING_MODAL_IDS.length - 1; i >= 0; i--) {
        const el = $(BLOCKING_MODAL_IDS[i]);
        if (el && !el.classList.contains('overlay-hidden')) return el;
      }
      return null;
    }

    function openModal(modalId) {
      if (!isAnyBlockingModalOpen() && document.activeElement instanceof HTMLElement) {
        state.lastFocusedEl = document.activeElement;
      }
      const dlg = $('dialogue-click-area');
      const introScroll = $('intro-scroll-area');
      if (dlg) state.savedScrollPositions.dialogue = dlg.scrollTop;
      if (introScroll) state.savedScrollPositions.intro = introScroll.scrollTop;

      hide($('codex-toast'));
      const modalEl = $(modalId);
      show(modalEl);
      document.body.classList.add('modal-open');
      if (window.ATHENS_A11Y && typeof window.ATHENS_A11Y.activateTrap === 'function') {
        window.ATHENS_A11Y.activateTrap(modalEl, state.lastFocusedEl);
      }
      window.requestAnimationFrame(() => {
        if (!modalEl) return;
        const firstFocusable = modalEl.querySelector('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (firstFocusable) firstFocusable.focus({ preventScroll: true });
      });
    }

    function closeModal(modalId) {
      const modalEl = $(modalId);
      hide(modalEl);
      if (window.ATHENS_A11Y && typeof window.ATHENS_A11Y.deactivateTrap === 'function') {
        window.ATHENS_A11Y.deactivateTrap(modalEl);
      }
      if (!isAnyBlockingModalOpen()) {
        document.body.classList.remove('modal-open');
        window.requestAnimationFrame(() => {
          const dlg = $('dialogue-click-area');
          const introScroll = $('intro-scroll-area');
          if (dlg && typeof state.savedScrollPositions.dialogue === 'number') {
            dlg.scrollTop = state.savedScrollPositions.dialogue;
          }
          if (introScroll && typeof state.savedScrollPositions.intro === 'number') {
            introScroll.scrollTop = state.savedScrollPositions.intro;
          }
          if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function' && document.contains(state.lastFocusedEl)) {
            state.lastFocusedEl.focus({ preventScroll: true });
          }
          state.lastFocusedEl = null;
        });
        flushPendingToasts();
      }
    }

    /* HỆ THỐNG TOAST ĐA DỤNG (CODEX + THÔNG BÁO SAO CHÉP) */
    let pendingToastBatch = [];
    let activeToastTargetKw = null;

    function showQuickToast(message) {
      activeToastTargetKw = null;
      $('codex-toast-text').textContent = message;
      show($('codex-toast'));
      timers.clearGroup('toast_hide');
      timers.setTimeout('toast_hide', () => hide($('codex-toast')), 2400);
    }

    function queueCodexToast(kw) {
      if (!pendingToastBatch.includes(kw)) pendingToastBatch.push(kw);
      timers.clearGroup('toast_batch');
      timers.setTimeout('toast_batch', () => flushPendingToasts(), 350);
    }

    function flushPendingToasts() {
      if (pendingToastBatch.length === 0 || isAnyBlockingModalOpen() || isAnySceneOverlayOpen()) return;
      const batch = pendingToastBatch.splice(0, pendingToastBatch.length);
      activeToastTargetKw = batch[0];
      const msg = batch.length === 1
        ? `Mở khóa Codex: ${batch[0]}`
        : `Mở khóa ${batch.length} mục Codex: ${batch.slice(0, 2).join(', ')}${batch.length > 2 ? '…' : ''}`;
      $('codex-toast-text').textContent = msg;
      show($('codex-toast'));
      timers.clearGroup('toast_hide');
      timers.setTimeout('toast_hide', () => hide($('codex-toast')), 2800);
    }

    function syncAudioUI() {
      const isPlaying = audio.musicEnabled && audio.musicVolume > 0;
      document.querySelectorAll('.audio-status-icon').forEach(el => {
        el.textContent = isPlaying ? '🎵' : '🔇';
      });
      const eq = $('audio-eq-indicator');
      if (eq) {
        eq.classList.toggle('eq-paused', !audio.isActivelyPlaying());
      }
      const btnMusic = $('btn-toggle-music');
      if (btnMusic) {
        const active = audio.musicEnabled && audio.musicVolume > 0;
        btnMusic.textContent = active ? 'Đang bật' : 'Đang tắt';
        btnMusic.className = active
          ? 'touch-btn px-4 rounded-xl bg-[#d4af37] text-[#0b0e17] font-bold text-xs cursor-pointer flex-shrink-0'
          : 'touch-btn px-4 rounded-xl bg-white/10 text-slate-300 font-bold text-xs cursor-pointer flex-shrink-0';
      }
      const btnSfx = $('btn-toggle-sfx');
      if (btnSfx) {
        btnSfx.textContent = audio.sfxEnabled ? 'Đang bật' : 'Đang tắt';
        btnSfx.className = audio.sfxEnabled
          ? 'touch-btn px-4 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer flex-shrink-0'
          : 'touch-btn px-4 rounded-xl bg-white/10 text-slate-300 font-bold text-xs cursor-pointer flex-shrink-0';
      }
      const slider = $('music-volume-slider');
      const pct = Math.round(audio.musicVolume * 100);
      if (slider) slider.value = String(pct);
      const valEl = $('music-volume-val');
      if (valEl) valEl.textContent = pct === 0 ? '0% (Tĩnh lặng)' : `${pct}%`;
      const sceneEl = $('audio-scene-label');
      if (sceneEl) sceneEl.textContent = `Bối cảnh: ${audio.getSceneLabel()}`;
      const srcBadge = $('audio-source-badge');
      if (srcBadge) srcBadge.textContent = audio.getSourceLabel();
      const clearBtn = $('btn-clear-custom-audio');
      if (clearBtn) {
        if (audio.customTrackName) show(clearBtn);
        else hide(clearBtn);
      }
    }
    window.__syncAudioUI = syncAudioUI;

    function syncDisplayModeUI() {
      const isScholar = state.displayMode === 'scholar';
      document.body.classList.toggle('mode-story', !isScholar);
      document.body.classList.toggle('mode-scholar', isScholar);

      document.querySelectorAll('.display-mode-icon').forEach(el => {
        el.textContent = isScholar ? '🎓' : '📖';
      });
      document.querySelectorAll('.display-mode-label').forEach(el => {
        el.textContent = isScholar ? 'Học thuật' : 'Kể chuyện';
      });
      [$('btn-display-mode'), $('btn-title-display-mode')].forEach(btn => {
        if (!btn) return;
        btn.setAttribute('aria-pressed', isScholar ? 'true' : 'false');
      });
      const srcToggle = $('btn-source-toggle');
      if (srcToggle) {
        srcToggle.textContent = isScholar ? 'ⓘ Nguồn' : 'ⓘ Kiểm chứng nguồn';
      }
      const peekBtn = $('btn-intro-peek-acad');
      if (peekBtn) {
        if (!isScholar && state.currentActIntro && state.currentActIntro.academicNote) {
          show(peekBtn);
        } else {
          hide(peekBtn);
        }
      }
    }

    function toggleDisplayMode() {
      state.displayMode = state.displayMode === 'scholar' ? 'story' : 'scholar';
      // Reset temporary story-peek classes when switching globally
      ['intro-academic-bar', 'intro-academic-note', 'title-label-legend'].forEach(id => {
        const el = $(id);
        if (el) el.classList.remove('story-peek');
      });
      syncDisplayModeUI();
      savePreferences();
      showQuickToast(state.displayMode === 'scholar'
        ? 'Đã bật Chế độ Học thuật (hiển thị đầy đủ 7 nhãn & ghi chú sử liệu).'
        : 'Đã bật Chế độ Kể chuyện (gọn mắt — vẫn có thể bấm Kiểm chứng nguồn bất cứ lúc nào).');
    }

    const THEME_META = {
      acropolis:  { icon: '🌙', label: 'Acropolis', toast: 'Bảng màu: Đêm Acropolis (Obsidian & Vàng cổ)' },
      terracotta: { icon: '🏺', label: 'Gốm Đỏ',    toast: 'Bảng màu: Gốm Đỏ Attic (Than cổ & Đồng đất nung)' },
      olive:      { icon: '🌿', label: 'Ô-liu Cổ',  toast: 'Bảng màu: Rừng Ô-liu Sparta (Ngọc lục bảo trầm & Vàng ngà)' }
    };
    const THEME_ORDER = ['acropolis', 'terracotta', 'olive'];

    function syncThemeUI() {
      const t = THEME_META[state.colorTheme] ? state.colorTheme : 'acropolis';
      document.body.classList.remove('theme-acropolis', 'theme-terracotta', 'theme-olive');
      document.body.classList.add(`theme-${t}`);
      const meta = THEME_META[t];
      document.querySelectorAll('.theme-icon').forEach(el => { el.textContent = meta.icon; });
      document.querySelectorAll('.theme-label').forEach(el => { el.textContent = meta.label; });
      document.querySelectorAll('.theme-pick-btn').forEach(btn => {
        const on = btn.dataset.pickTheme === t;
        btn.classList.toggle('ring-2', on);
        btn.classList.toggle('ring-[#d4af37]', on);
      });
    }

    function setColorTheme(nextTheme, announce = true, skipSave = false) {
      if (!THEME_META[nextTheme]) return;
      state.colorTheme = nextTheme;
      syncThemeUI();
      if (!skipSave) savePreferences();
      if (announce) showQuickToast(THEME_META[nextTheme].toast);
    }

    function cycleColorTheme() {
      const idx = THEME_ORDER.indexOf(state.colorTheme);
      const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
      setColorTheme(next, true);
    }

    /* HỆ THỐNG LƯU TRỮ, KIỂM TRA TÍNH HỢP LỆ & DI TRÚ PHIÊN BẢN (ATHENS 4.1 — GIAI ĐOẠN 2) */
    const persistence = {
      lastSavedProgressCanonical: null,
      lastSavedPrefsCanonical: null,
      progressDirty: false,
      prefsDirty: false,
      lastSaveResult: { ok: true, persisted: SafeStorage.isAvailable(), code: SafeStorage.isAvailable() ? 'OK' : 'UNAVAILABLE' },
      loadIssue: null,
      warnedUnavailable: false
    };

    function isPlainObject(v) {
      return Boolean(v && typeof v === 'object' && !Array.isArray(v));
    }

    function migrateActIdx(sv) {
      const rawIdx = Number(sv && sv.actIdx);
      let i = Number.isFinite(rawIdx) ? Math.floor(rawIdx) : 0;
      const v = Number((sv && (sv.schemaVersion ?? sv.saveVer)) || 1);
      if (v < 2 && i >= 1) i += 1;   // thêm Hồi I·B
      if (v < 3 && i >= 4) i += 1;   // thêm Hồi III·B
      if (v < 8 && i >= 6) i += 1;   // thêm Hồi IV·B (đẩy Hồi V từ 6 -> 7)
      return Math.max(0, Math.min(ACTS.length - 1, i));
    }

    function updateSaveStatusUI(statusCode, customText) {
      const pill = $('save-status-pill');
      if (!pill) return;
      if (statusCode === 'SAVING') {
        pill.textContent = customText || '• Đang lưu…';
        pill.className = 'text-[10px] font-mono text-amber-300/90';
      } else if (statusCode === 'SAVED') {
        pill.textContent = customText || '✓ Đã lưu';
        pill.className = 'text-[10px] font-mono text-emerald-300/85';
      } else if (statusCode === 'COMPACTED') {
        pill.textContent = customText || '✓ Đã lưu (rút gọn)';
        pill.className = 'text-[10px] font-mono text-amber-300';
      } else if (statusCode === 'UNAVAILABLE') {
        pill.textContent = customText || '⚠ Chỉ lưu tạm';
        pill.className = 'text-[10px] font-mono text-amber-300';
      } else if (statusCode === 'QUOTA_EXCEEDED' || statusCode === 'ERROR') {
        pill.textContent = customText || '⚠ Lưu thất bại';
        pill.className = 'text-[10px] font-mono text-rose-300 font-semibold';
      } else {
        pill.textContent = '';
      }
    }

    function showTitleStorageAlert({ text, showRecover = false, showCopyRaw = false } = {}) {
      const box = $('title-storage-alert');
      if (!box) return;
      $('title-storage-alert-text').textContent = text || '';
      if (showRecover) show($('btn-storage-recover')); else hide($('btn-storage-recover'));
      if (showCopyRaw) show($('btn-storage-copy-raw')); else hide($('btn-storage-copy-raw'));
      show(box);
    }

    function hideTitleStorageAlert() {
      hide($('title-storage-alert'));
    }

    const ALLOWED_EP_CLASSES = new Set([
      'lbl-fact', 'lbl-primary', 'lbl-interp', 'lbl-recon',
      'lbl-fiction', 'lbl-disputed', 'lbl-uncertain',
      'ep-source', 'ep-interp', 'ep-recon', 'ep-cinema'
    ]);

    function sanitizeChatHistory(rawList, maxItems = 80) {
      if (!Array.isArray(rawList)) return { items: [], repaired: rawList !== undefined };
      let repaired = false;
      const out = [];
      for (const item of rawList) {
        if (!isPlainObject(item) || typeof item.text !== 'string' || !item.text.trim()) {
          repaired = true;
          continue;
        }
        const labels = Array.isArray(item.labels)
          ? item.labels.filter(k => typeof k === 'string' && Boolean(ACADEMIC_LABELS[k]))
          : [];
        out.push({
          speaker: typeof item.speaker === 'string' && item.speaker.trim() ? item.speaker.slice(0, 80) : 'Ghi Chú Sử Liệu',
          labels: labels.length ? labels : ['reconstruction'],
          epLabel: typeof item.epLabel === 'string' ? item.epLabel.slice(0, 32) : '[RECONSTRUCTION]',
          epCls: (typeof item.epCls === 'string' && ALLOWED_EP_CLASSES.has(item.epCls)) ? item.epCls : 'lbl-recon',
          cite: typeof item.cite === 'string' ? item.cite.slice(0, 240) : '',
          text: item.text
        });
      }
      return { items: out.slice(-maxItems), repaired };
    }

    function sanitizeElenchusLog(rawList) {
      if (!Array.isArray(rawList)) return { items: [], repaired: rawList !== undefined };
      let repaired = false;
      const out = [];
      const seen = new Set();
      for (const item of rawList) {
        if (!isPlainObject(item) || typeof item.nodeId !== 'string' || !item.nodeId) {
          repaired = true;
          continue;
        }
        if (seen.has(item.nodeId)) continue;
        seen.add(item.nodeId);
        out.push({
          nodeId: item.nodeId,
          actNum: typeof item.actNum === 'string' ? item.actNum : '',
          topic: typeof item.topic === 'string' ? item.topic : '',
          stance: typeof item.stance === 'string' ? item.stance : '',
          premise: typeof item.premise === 'string' ? item.premise : '',
          mode: ['refine', 'aporia', 'counter', 'rigid'].includes(item.mode) ? item.mode : 'refine',
          response: typeof item.response === 'string' ? item.response : '',
          verdict: typeof item.verdict === 'string' ? item.verdict : '',
          crossWarn: typeof item.crossWarn === 'string' ? item.crossWarn : null
        });
      }
      return { items: out, repaired };
    }

    function sanitizeCommitments(rawObj) {
      if (!isPlainObject(rawObj)) return { map: {}, repaired: rawObj !== undefined };
      let repaired = false;
      const map = {};
      for (const [k, v] of Object.entries(rawObj)) {
        if (typeof k === 'string' && typeof v === 'string' && k && v) {
          map[k] = v;
        } else {
          repaired = true;
        }
      }
      return { map, repaired };
    }

    function sanitizeCodexNotifications(rawList, maxItems = 30) {
      if (!Array.isArray(rawList)) return { items: [], repaired: rawList !== undefined };
      let repaired = false;
      const out = [];
      for (const item of rawList) {
        if (!isPlainObject(item) || typeof item.kw !== 'string' || !INITIAL_CODEX[item.kw]) {
          repaired = true;
          continue;
        }
        out.push({
          kw: item.kw,
          title: typeof item.title === 'string' ? item.title : INITIAL_CODEX[item.kw].title,
          actNum: typeof item.actNum === 'string' ? item.actNum : 'Athens'
        });
      }
      return { items: out.slice(0, maxItems), repaired };
    }

    function sanitizeExtraQueue(rawList, maxItems = 3) {
      if (!Array.isArray(rawList)) return { items: [], repaired: rawList !== undefined };
      let repaired = false;
      const out = [];
      for (const item of rawList) {
        if (!isPlainObject(item) || typeof item.speaker !== 'string' || typeof item.text !== 'string') {
          repaired = true;
          continue;
        }
        out.push({
          speaker: item.speaker,
          ep: typeof item.ep === 'string' ? item.ep : 'recon',
          labels: Array.isArray(item.labels) ? item.labels.filter(k => Boolean(ACADEMIC_LABELS[k])) : undefined,
          sourceIds: Array.isArray(item.sourceIds) ? item.sourceIds.filter(id => Boolean(SOURCES_DB[id])) : undefined,
          cite: typeof item.cite === 'string' ? item.cite : '',
          note: typeof item.note === 'string' ? item.note : '',
          debate: typeof item.debate === 'string' ? item.debate : undefined,
          left: typeof item.left === 'string' ? item.left : null,
          leftExpr: typeof item.leftExpr === 'string' ? item.leftExpr : 'calm',
          right: typeof item.right === 'string' ? item.right : null,
          rightExpr: typeof item.rightExpr === 'string' ? item.rightExpr : 'calm',
          text: item.text
        });
      }
      return { items: out.slice(0, maxItems), repaired };
    }

    /* ĐỊNH NGHĨA STATE MACHINE 7 BƯỚC ELENCHUS */
    const ELENCHUS_STEP_ORDER = [
      'CLAIM',
      'DEFINITION',
      'ASSUMPTION',
      'EVIDENCE',
      'COUNTEREXAMPLE',
      'CONTRADICTION',
      'REVISION'
    ];
    const ELENCHUS_QUICK_ORDER = ['CLAIM', 'COUNTEREXAMPLE', 'REVISION'];

    function getActiveStepOrder(session) {
      return (session && session.mode === 'quick') ? ELENCHUS_QUICK_ORDER : ELENCHUS_STEP_ORDER;
    }

    const ELENCHUS_STEP_DEFS = {
      CLAIM: {
        id: 'CLAIM', index: 0, num: 1, shortLabel: '1. Luận đề', title: 'CLAIM — Xác định luận đề',
        prompt: 'Bạn thực sự đang khẳng định điều gì? Hãy nêu luận đề cụ thể, rõ phạm vi và có thể kiểm tra.',
        placeholder: 'Ví dụ: “Trong xã hội dân chủ, phán quyết của đa số là chuẩn mực công lý tốt nhất vì...”',
        criteriaLabels: [
          'Nêu luận đề khẳng định cụ thể (không quá mơ hồ)',
          'Phản hồi câu hỏi làm rõ / xác nhận bản viết lại có thể kiểm tra'
        ]
      },
      DEFINITION: {
        id: 'DEFINITION', index: 1, num: 2, shortLabel: '2. Định nghĩa', title: 'DEFINITION — Làm rõ định nghĩa',
        prompt: 'Các khái niệm trọng tâm trong luận đề có nghĩa chính xác là gì? Có sự nhập nhằng hay đánh tráo khái niệm không?',
        placeholder: 'Định nghĩa các khái niệm chính bằng lời của bạn (tránh lặp lại chính từ đang định nghĩa)...',
        criteriaLabels: [
          'Định nghĩa khái niệm trọng tâm không vòng tròn',
          'Kiểm tra sự nhập nhằng hoặc ranh giới khái niệm sau câu hỏi'
        ]
      },
      ASSUMPTION: {
        id: 'ASSUMPTION', index: 2, num: 3, shortLabel: '3. Giả định', title: 'ASSUMPTION — Phơi bày tiền giả định',
        prompt: 'Bạn đang mặc định điều gì ở nền tảng? Tiền giả định nào chưa được chứng minh?',
        placeholder: 'Nêu những tiền đề ẩn bạn đang dựa vào và chỉ ra điều nào chưa được chứng minh...',
        criteriaLabels: [
          'Nhận diện ít nhất một tiền giả định nền tảng',
          'Đánh giá tiền giả định nào chưa được chứng minh'
        ]
      },
      EVIDENCE: {
        id: 'EVIDENCE', index: 3, num: 4, shortLabel: '4. Chứng cứ', title: 'EVIDENCE — Kiểm tra chứng cứ',
        prompt: 'Chứng cứ hoặc căn cứ nào hỗ trợ luận đề? Nguồn có đáng tin không và có nhầm tương quan với nhân quả không?',
        placeholder: 'Trình bày chứng cứ, độ tin cậy của nguồn và quan hệ nhân quả (hoặc nêu rõ nếu chưa đủ dữ liệu)...',
        criteriaLabels: [
          'Nêu chứng cứ/căn cứ (hoặc thừa nhận trung thực khoảng trống dữ liệu)',
          'Kiểm tra độ tin cậy nguồn và phân biệt tương quan vs. nhân quả'
        ]
      },
      COUNTEREXAMPLE: {
        id: 'COUNTEREXAMPLE', index: 4, num: 5, shortLabel: '5. Phản ví dụ', title: 'COUNTEREXAMPLE — Tìm phản ví dụ',
        prompt: 'Có trường hợp nào làm luận đề không còn đúng? Có phản chứng mạnh nào chưa được xem xét không?',
        placeholder: 'Thử tự nêu phản ví dụ hoặc phản hồi trực diện trước phản chứng mạnh nhất...',
        criteriaLabels: [
          'Xem xét ít nhất một phản ví dụ hoặc phản chứng mạnh',
          'Đưa ra lập luận ứng phó (bảo vệ có điều kiện, thu hẹp phạm vi, hoặc thừa nhận giới hạn)'
        ]
      },
      CONTRADICTION: {
        id: 'CONTRADICTION', index: 5, num: 6, shortLabel: '6. Mâu thuẫn', title: 'CONTRADICTION — Kiểm tra mâu thuẫn',
        prompt: 'Các tiền đề bạn đã nêu có xung đột nhau không? Kết luận có thực sự suy ra từ tiền đề không?',
        placeholder: 'So sánh lại luận đề, định nghĩa, giả định và phản hồi phản ví dụ xem có mâu thuẫn hay bước nhảy logic không...',
        criteriaLabels: [
          'Kiểm tra xung đột giữa các tiền đề đã nêu',
          'Kiểm tra tính hợp lệ của bước suy luận từ tiền đề sang kết luận'
        ]
      },
      REVISION: {
        id: 'REVISION', index: 6, num: 7, shortLabel: '7. Điều chỉnh', title: 'REVISION — Điều chỉnh nhận thức',
        prompt: 'Bạn chọn giữ nguyên, sửa đổi, từ bỏ luận đề hay tạm hoãn (Aporia)? Vì sao, và mức độ tin tưởng thay đổi dựa trên chứng cứ nào?',
        placeholder: 'Chọn hướng ở thanh bên trên, chỉnh mức tin tưởng, rồi viết lý do và chứng cứ căn cứ tại đây...',
        criteriaLabels: [
          'Tự chọn lập trường nhận thức (Giữ nguyên / Sửa đổi / Từ bỏ / Aporia)',
          'Giải thích lý do, chứng cứ căn cứ và mức độ tin tưởng sau truy vấn'
        ]
      }
    };

    function createEmptyStepState(stepId, isFirst) {
      const def = ELENCHUS_STEP_DEFS[stepId];
      const baseData = {
        CLAIM: { rawClaim: '', testableClaim: '', steelman: '', confidence: 70 },
        DEFINITION: { keyTerms: [], userDefinitions: [], ambiguityNotes: '', circularFlag: false },
        ASSUMPTION: { surfacedAssumptions: [], userAssumptions: [], unprovenCheck: '' },
        EVIDENCE: { evidenceList: [], admittedGap: false, reliabilityCheck: '', causationCheck: '' },
        COUNTEREXAMPLE: { presentedCase: '', userCounterResponse: '' },
        CONTRADICTION: { consistencyCheck: '', inferenceCheck: '', crossJourneyNote: '' },
        REVISION: { decision: null, revisedClaim: '', reason: '', evidenceBasis: '', finalConfidence: 70 }
      }[stepId] || {};

      return {
        id: stepId,
        index: def ? def.index : 0,
        status: isFirst ? 'active' : 'pending', // 'pending' | 'active' | 'completed'
        inputs: [],
        aiResponses: [],
        data: baseData,
        criteria: { c1: false, c2: false },
        needsReview: false,
        completedAt: null
      };
    }

    function createElenchusSession(contextNote = '', mode = 'quick') {
      const steps = {};
      ELENCHUS_STEP_ORDER.forEach((id, idx) => {
        steps[id] = createEmptyStepState(id, idx === 0);
      });
      return {
        engineVersion: 1,
        mode: mode === 'full' ? 'full' : 'quick',
        activeStepIndex: 0,
        topic: 'general',
        contextNote: typeof contextNote === 'string' ? contextNote.slice(0, 240) : '',
        initialConfidence: 70,
        finalConfidence: 70,
        steps,
        transcript: [],
        evaluationMeta: {
          learnerStatus: 'unverified',
          learnerNote: '',
          verifiedAt: null,
          aiRefinement: null
        }
      };
    }

    function sanitizeElenchusSession(rawSession, maxTranscript = 80) {
      const fresh = createElenchusSession('');
      if (rawSession === undefined || rawSession === null) {
        return { session: fresh, repaired: false };
      }
      if (!isPlainObject(rawSession)) {
        return { session: fresh, repaired: true };
      }

      let repaired = false;

      // Tương thích ngược với cấu trúc v5 cũ ({ history, step, turnCount, topic })
      if (!isPlainObject(rawSession.steps)) {
        const legacyHistory = Array.isArray(rawSession.history) ? rawSession.history : [];
        const validLegacy = legacyHistory
          .filter(m => isPlainObject(m) && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string')
          .slice(-maxTranscript)
          .map(m => ({
            role: m.role,
            stepId: 'CLAIM',
            text: m.text,
            badge: typeof m.badge === 'string' ? m.badge.slice(0, 60) : 'Di trú từ v5',
            questionType: '',
            ts: ''
          }));
        fresh.transcript = validLegacy;
        if (typeof rawSession.topic === 'string') fresh.topic = rawSession.topic.slice(0, 40);
        const firstUser = validLegacy.find(m => m.role === 'user');
        if (firstUser) {
          fresh.steps.CLAIM.inputs.push({ text: firstUser.text, ts: '' });
          fresh.steps.CLAIM.data.rawClaim = firstUser.text;
          fresh.steps.CLAIM.data.testableClaim = firstUser.text;
          fresh.steps.CLAIM.criteria.c1 = firstUser.text.trim().length >= 15;
        }
        return { session: fresh, repaired: false };
      }

      // Phiên bản v6+ (hỗ trợ cả chế độ Nhanh 3 bước và Chuyên sâu 7 bước)
      fresh.mode = rawSession.mode === 'quick' ? 'quick' : (rawSession.mode === 'full' ? 'full' : 'full');
      const activeOrder = getActiveStepOrder(fresh);
      const rawIdx = Number(rawSession.activeStepIndex);
      fresh.activeStepIndex = Number.isFinite(rawIdx)
        ? Math.max(0, Math.min(activeOrder.length - 1, Math.floor(rawIdx)))
        : 0;
      if (rawSession.activeStepIndex !== undefined && !Number.isFinite(rawIdx)) repaired = true;

      fresh.topic = typeof rawSession.topic === 'string' ? rawSession.topic.slice(0, 40) : 'general';
      fresh.contextNote = typeof rawSession.contextNote === 'string' ? rawSession.contextNote.slice(0, 240) : '';

      const initC = Number(rawSession.initialConfidence);
      fresh.initialConfidence = Number.isFinite(initC) ? Math.max(0, Math.min(100, Math.round(initC))) : 70;
      const finC = Number(rawSession.finalConfidence);
      fresh.finalConfidence = Number.isFinite(finC) ? Math.max(0, Math.min(100, Math.round(finC))) : fresh.initialConfidence;

      const validStatuses = ['pending', 'active', 'completed'];
      ELENCHUS_STEP_ORDER.forEach((stepId, idx) => {
        const srcStep = rawSession.steps[stepId];
        if (!isPlainObject(srcStep)) {
          repaired = true;
          return;
        }
        const target = fresh.steps[stepId];
        target.status = validStatuses.includes(srcStep.status) ? srcStep.status : (idx === fresh.activeStepIndex ? 'active' : 'pending');
        if (Array.isArray(srcStep.inputs)) {
          target.inputs = srcStep.inputs
            .filter(x => isPlainObject(x) && typeof x.text === 'string' && x.text.trim())
            .slice(-20)
            .map(x => ({ text: x.text, ts: typeof x.ts === 'string' ? x.ts : '' }));
        }
        if (Array.isArray(srcStep.aiResponses)) {
          target.aiResponses = srcStep.aiResponses
            .filter(x => isPlainObject(x) && typeof x.text === 'string')
            .slice(-20)
            .map(x => ({
              text: x.text,
              badge: typeof x.badge === 'string' ? x.badge.slice(0, 60) : '',
              questionType: typeof x.questionType === 'string' ? x.questionType.slice(0, 30) : '',
              ts: typeof x.ts === 'string' ? x.ts : ''
            }));
        }
        if (isPlainObject(srcStep.data)) {
          Object.keys(target.data).forEach(k => {
            if (srcStep.data[k] !== undefined) {
              if (Array.isArray(target.data[k])) {
                target.data[k] = Array.isArray(srcStep.data[k])
                  ? srcStep.data[k].filter(v => typeof v === 'string').slice(-15)
                  : target.data[k];
              } else if (typeof target.data[k] === 'number') {
                const n = Number(srcStep.data[k]);
                target.data[k] = Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : target.data[k];
              } else if (typeof target.data[k] === 'boolean') {
                target.data[k] = Boolean(srcStep.data[k]);
              } else if (k === 'decision') {
                target.data[k] = ['keep', 'revise', 'abandon', 'aporia'].includes(srcStep.data[k]) ? srcStep.data[k] : null;
              } else {
                target.data[k] = typeof srcStep.data[k] === 'string' ? srcStep.data[k] : '';
              }
            }
          });
        }
        if (isPlainObject(srcStep.criteria)) {
          target.criteria = { c1: Boolean(srcStep.criteria.c1), c2: Boolean(srcStep.criteria.c2) };
        }
        target.needsReview = Boolean(srcStep.needsReview);
        target.completedAt = typeof srcStep.completedAt === 'string' ? srcStep.completedAt : null;
      });

      // Bảo đảm bất biến state machine: không có nhiều hơn 1 bước active đồng thời
      const activeId = activeOrder[fresh.activeStepIndex] || 'CLAIM';
      const allCompleted = activeOrder.every(id => fresh.steps[id].status === 'completed');
      if (!allCompleted) {
        ELENCHUS_STEP_ORDER.forEach(id => {
          if (id === activeId) {
            if (fresh.steps[id].status !== 'completed') fresh.steps[id].status = 'active';
          } else if (fresh.steps[id].status === 'active') {
            fresh.steps[id].status = 'pending';
          }
        });
      }

      if (Array.isArray(rawSession.transcript)) {
        fresh.transcript = rawSession.transcript
          .filter(m => isPlainObject(m) && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string')
          .slice(-maxTranscript)
          .map(m => ({
            role: m.role,
            stepId: ELENCHUS_STEP_DEFS[m.stepId] ? m.stepId : activeId,
            text: m.text,
            badge: typeof m.badge === 'string' ? m.badge.slice(0, 60) : '',
            questionType: typeof m.questionType === 'string' ? m.questionType.slice(0, 30) : '',
            ts: typeof m.ts === 'string' ? m.ts : ''
          }));
      } else if (rawSession.transcript !== undefined) {
        repaired = true;
      }

      if (isPlainObject(rawSession.evaluationMeta)) {
        const em = rawSession.evaluationMeta;
        const validVer = ['unverified', 'confirmed', 'partially_agreed', 'contested'];
        fresh.evaluationMeta.learnerStatus = validVer.includes(em.learnerStatus) ? em.learnerStatus : 'unverified';
        fresh.evaluationMeta.learnerNote = typeof em.learnerNote === 'string' ? em.learnerNote.slice(0, 600) : '';
        fresh.evaluationMeta.verifiedAt = typeof em.verifiedAt === 'string' ? em.verifiedAt : null;
        if (isPlainObject(em.aiRefinement) && typeof em.aiRefinement.text === 'string') {
          fresh.evaluationMeta.aiRefinement = {
            text: em.aiRefinement.text.slice(0, 3000),
            generatedAt: typeof em.aiRefinement.generatedAt === 'string' ? em.aiRefinement.generatedAt : ''
          };
        }
      }

      return { session: fresh, repaired };
    }


    function validateAndMigrateSave(parsed) {
      if (!isPlainObject(parsed)) {
        return { ok: false, status: 'CORRUPT', data: null, warnings: ['Cấu trúc gốc của dữ liệu lưu không phải đối tượng JSON hợp lệ.'] };
      }

      const warnings = [];
      const rawVer = Number(parsed.schemaVersion ?? parsed.saveVer);
      const hasValidVer = Number.isFinite(rawVer) && rawVer >= 1;
      const sourceVer = hasValidVer ? Math.floor(rawVer) : 1;
      const isFuture = sourceVer > SAVE_SCHEMA_VERSION;
      const isMigrated = sourceVer < SAVE_SCHEMA_VERSION;

      if (isFuture) {
        warnings.push(`Dữ liệu được lưu bởi phiên bản mới hơn (v${sourceVer} > v${SAVE_SCHEMA_VERSION}); chỉ khôi phục các trường tương thích.`);
      }

      const actIdx = migrateActIdx(parsed);
      const act = ACTS[actIdx];
      const rawLine = Number(parsed.lineIdx);
      const lineIdx = act && act.lines.length
        ? Math.max(0, Math.min(act.lines.length - 1, Number.isFinite(rawLine) ? Math.floor(rawLine) : 0))
        : 0;
      if (parsed.actIdx !== undefined && !Number.isFinite(Number(parsed.actIdx))) warnings.push('actIdx không hợp lệ');
      if (parsed.lineIdx !== undefined && !Number.isFinite(rawLine)) warnings.push('lineIdx không hợp lệ');

      const rawJury = Number(parsed.jurySim);
      const jurySim = Number.isFinite(rawJury) ? Math.max(10, Math.min(90, rawJury)) : DEFAULT_JURY_SIM;
      if (parsed.jurySim !== undefined && !Number.isFinite(rawJury)) warnings.push('jurySim không hợp lệ');

      const { map: commitments, repaired: cRep } = sanitizeCommitments(parsed.commitments);
      if (cRep) warnings.push('commitments đã được chuẩn hóa');

      const { items: elenchusLog, repaired: eRep } = sanitizeElenchusLog(parsed.elenchusLog);
      if (eRep) warnings.push('elenchusLog đã được chuẩn hóa');

      const { items: chatHistory, repaired: chRep } = sanitizeChatHistory(parsed.chatHistory, 80);
      if (chRep) warnings.push('chatHistory đã được chuẩn hóa');

      const { items: codexNotifications, repaired: cnRep } = sanitizeCodexNotifications(parsed.codexNotifications, 30);
      if (cnRep) warnings.push('codexNotifications đã được chuẩn hóa');

      const { items: extraQueue, repaired: eqRep } = sanitizeExtraQueue(parsed.extraQueue, 3);
      if (eqRep) warnings.push('extraQueue đã được chuẩn hóa');

      const rawAiSource = parsed.elenchusSession !== undefined
        ? parsed.elenchusSession
        : (parsed.aiSession !== undefined
          ? parsed.aiSession
          : (Array.isArray(parsed.aiHistory) ? { history: parsed.aiHistory, step: parsed.aiStep, turnCount: parsed.aiTurnCount, topic: parsed.aiTopic } : undefined));
      const { session: elenchusSession, repaired: aiRep } = sanitizeElenchusSession(rawAiSource, 80);
      if (aiRep) warnings.push('elenchusSession đã được chuẩn hóa');

      const act5Question = typeof parsed.act5Question === 'string' ? parsed.act5Question : '';
      if (parsed.act5Question !== undefined && typeof parsed.act5Question !== 'string') warnings.push('act5Question không hợp lệ');

      let unlockedCodex = ['Vấn đề Socrates', 'Elenchus'];
      if (Array.isArray(parsed.unlockedCodex)) {
        const validSet = new Set(unlockedCodex);
        let dropped = false;
        parsed.unlockedCodex.forEach(k => {
          if (typeof k === 'string' && INITIAL_CODEX[k]) validSet.add(k);
          else dropped = true;
        });
        if (dropped) warnings.push('unlockedCodex có khóa không hợp lệ đã được bỏ qua');
        unlockedCodex = Array.from(validSet);
      } else if (parsed.unlockedCodex !== undefined) {
        warnings.push('unlockedCodex không hợp lệ');
      }

      const journeyStarted = typeof parsed.journeyStarted === 'boolean'
        ? parsed.journeyStarted
        : true; // Tương thích ngược với các bản lưu v1–v4

      const data = {
        schemaVersion: SAVE_SCHEMA_VERSION,
        saveVer: SAVE_SCHEMA_VERSION,
        journeyStarted,
        actIdx,
        lineIdx,
        extraQueue,
        jurySim,
        commitments,
        elenchusLog,
        chatHistory,
        codexNotifications,
        act5Question,
        unlockedCodex,
        elenchusSession,
        reverseCompleted: Array.isArray(parsed.reverseCompleted)
          ? Array.from(new Set(parsed.reverseCompleted.filter(k => typeof k === 'string'))).slice(0, 10)
          : [],
        reverseSession: isPlainObject(parsed.reverseSession) && typeof parsed.reverseSession.scenarioId === 'string'
          ? {
              scenarioId: parsed.reverseSession.scenarioId,
              turnIdx: Math.max(0, Math.min(3, Math.floor(Number(parsed.reverseSession.turnIdx) || 0))),
              finished: Boolean(parsed.reverseSession.finished),
              needsRetry: Boolean(parsed.reverseSession.needsRetry),
              moves: Array.isArray(parsed.reverseSession.moves) ? parsed.reverseSession.moves.slice(-24) : [],
              transcript: Array.isArray(parsed.reverseSession.transcript) ? parsed.reverseSession.transcript.slice(-36) : []
            }
          : null
      };

      const status = isFuture
        ? 'FUTURE_VERSION'
        : (warnings.length > 0 ? 'REPAIRED' : (isMigrated ? 'MIGRATED' : 'OK'));

      return { ok: true, status, data, warnings, sourceVer };
    }

    /* QUẢN LÝ THIẾT LẬP CÁ NHÂN (TÁCH BIỆT KHỎI DỮ LIỆU HÀNH TRÌNH, CÓ DEBOUNCE & DIRTY-CHECK) */
    function buildPreferencesObject() {
      return {
        schemaVersion: PREFS_SCHEMA_VERSION,
        displayMode: state.displayMode === 'scholar' ? 'scholar' : 'story',
        colorTheme: ['acropolis', 'terracotta', 'olive'].includes(state.colorTheme) ? state.colorTheme : 'acropolis',
        speedIdx: state.speedIdx,
        musicEnabled: audio.musicEnabled,
        musicVolume: Math.round(audio.musicVolume * 100) / 100,
        sfxEnabled: audio.sfxEnabled
      };
    }

    let refreshStudioTimelineUI = null;
    function notifyCloudLocalMutation(reason = 'progress') {
      const mds = window.ATHENS_MULTI_DEVICE_SYNC;
      if (!mds) return;
      mds.markLocalMutation();
      if (typeof CloudBackendEngine !== 'undefined' && CloudBackendEngine.session && CloudBackendEngine.session.user) {
        mds.scheduleAutoSync(() => {
          CloudBackendEngine.pushProgress({ skipConflictCheck: false, isAutoSync: true }).catch((err) => {
            const msg = (err && err.message) ? err.message : 'Lỗi mạng khi tự động đồng bộ.';
            mds.markSyncStatus('error', `Auto-Sync (${reason}): ${msg}`);
            if (typeof CloudBackendEngine.renderUI === 'function') CloudBackendEngine.renderUI();
          });
        }, 3500);
      }
    }

    function savePreferences({ force = false, skipCloudNotify = false } = {}) {
      timers.clearGroup('save_prefs');
      persistence.prefsDirty = false;

      const core = buildPreferencesObject();
      const canonical = JSON.stringify(core);
      if (!force && canonical === persistence.lastSavedPrefsCanonical) {
        return { ok: true, persisted: SafeStorage.isAvailable(), skipped: true, code: 'UNCHANGED' };
      }

      const payload = JSON.stringify(Object.assign({}, core, { updatedAt: new Date().toISOString() }));
      const res = SafeStorage.set(PREFS_KEY, payload);
      if (res.persisted) {
        persistence.lastSavedPrefsCanonical = canonical;
        if (!skipCloudNotify) notifyCloudLocalMutation('preferences');
      } else if (!persistence.warnedUnavailable && res.code === 'UNAVAILABLE') {
        persistence.warnedUnavailable = true;
        updateSaveStatusUI('UNAVAILABLE');
        showQuickToast('Trình duyệt đang chặn localStorage — thiết lập chỉ áp dụng tạm trong phiên.');
      } else if (res.code === 'QUOTA_EXCEEDED') {
        updateSaveStatusUI('QUOTA_EXCEEDED');
        showQuickToast('Bộ nhớ trình duyệt đã đầy — không thể lưu thiết lập âm thanh/tốc độ.');
      }
      return res;
    }

    function scheduleSavePreferences(delayMs = 250) {
      persistence.prefsDirty = true;
      timers.clearGroup('save_prefs');
      timers.setTimeout('save_prefs', () => savePreferences(), delayMs);
    }

    function loadPreferences(legacySaved) {
      let prefs = null;
      const readRes = SafeStorage.readRaw(PREFS_KEY);
      if (readRes.value) {
        try {
          const parsed = JSON.parse(readRes.value);
          if (isPlainObject(parsed)) prefs = parsed;
        } catch (_) {
          // Không tự ý xóa PREFS_KEY bị lỗi; chỉ dùng giá trị mặc định/legacy
        }
      }

      const src = prefs || (isPlainObject(legacySaved) ? legacySaved : null);
      if (!src) return;

      if (typeof src.speedIdx === 'number' && Number.isInteger(src.speedIdx) && src.speedIdx >= 0 && src.speedIdx < state.speeds.length) {
        state.speedIdx = src.speedIdx;
        const speedEl = $('speed-label');
        if (speedEl) speedEl.textContent = state.speedLabels[state.speedIdx] || '2x';
      }
      if (typeof src.musicEnabled === 'boolean') audio.musicEnabled = src.musicEnabled;
      else if (typeof src.lyreOn === 'boolean') audio.musicEnabled = src.lyreOn;
      if (typeof src.musicVolume === 'number' && Number.isFinite(src.musicVolume)) {
        audio.musicVolume = Math.max(0, Math.min(1, src.musicVolume));
      }
      if (typeof src.sfxEnabled === 'boolean') audio.sfxEnabled = src.sfxEnabled;
      else if (typeof src.muted === 'boolean') audio.sfxEnabled = !src.muted;
      if (src.displayMode === 'story' || src.displayMode === 'scholar') {
        state.displayMode = src.displayMode;
      }
      if (['acropolis', 'terracotta', 'olive'].includes(src.colorTheme)) {
        state.colorTheme = src.colorTheme;
      }

      if (prefs) {
        persistence.lastSavedPrefsCanonical = JSON.stringify(buildPreferencesObject());
      } else if (legacySaved && SafeStorage.isAvailable()) {
        // Di trú thiết lập cá nhân từ bản lưu cũ sang PREFS_KEY một lần
        savePreferences({ force: true });
      }
    }

    function serializeElenchusSession(sess, maxTranscript = 80) {
      const s = isPlainObject(sess) && isPlainObject(sess.steps) ? sess : createElenchusSession('');
      const stepsOut = {};
      const maxPerStep = maxTranscript <= 8 ? 3 : (maxTranscript <= 24 ? 8 : 20);
      ELENCHUS_STEP_ORDER.forEach(id => {
        const st = s.steps[id] || createEmptyStepState(id, id === 'CLAIM');
        stepsOut[id] = {
          id: st.id,
          index: st.index,
          status: st.status,
          inputs: Array.isArray(st.inputs) ? st.inputs.slice(-maxPerStep) : [],
          aiResponses: Array.isArray(st.aiResponses) ? st.aiResponses.slice(-maxPerStep) : [],
          data: st.data,
          criteria: st.criteria,
          needsReview: Boolean(st.needsReview),
          completedAt: st.completedAt || null
        };
      });
      return {
        engineVersion: 1,
        mode: s.mode === 'quick' ? 'quick' : 'full',
        activeStepIndex: s.activeStepIndex,
        topic: s.topic,
        contextNote: s.contextNote || '',
        initialConfidence: s.initialConfidence,
        finalConfidence: s.finalConfidence,
        steps: stepsOut,
        transcript: maxTranscript > 0 && Array.isArray(s.transcript) ? s.transcript.slice(-maxTranscript) : [],
        evaluationMeta: isPlainObject(s.evaluationMeta) ? {
          learnerStatus: s.evaluationMeta.learnerStatus || 'unverified',
          learnerNote: (s.evaluationMeta.learnerNote || '').slice(0, 600),
          verifiedAt: s.evaluationMeta.verifiedAt || null,
          aiRefinement: maxTranscript > 8 && isPlainObject(s.evaluationMeta.aiRefinement) ? s.evaluationMeta.aiRefinement : null
        } : { learnerStatus: 'unverified', learnerNote: '', verifiedAt: null, aiRefinement: null }
      };
    }

    /* QUẢN LÝ DỮ LIỆU HÀNH TRÌNH (NGUỒN TRẠNG THÁI DUY NHẤT, CÓ NÉN QUOTA & CHỐNG GHI THỪA) */
    function buildProgressCore(tier = 'full') {
      const unlockedCodex = Object.keys(codexData).filter(k => codexData[k].unlocked);
      const limits = tier === 'minimal'
        ? { chat: 0, notif: 0, ai: 6, extra: 0 }
        : (tier === 'compact'
          ? { chat: 20, notif: 10, ai: 20, extra: 0 }
          : { chat: 80, notif: 30, ai: 60, extra: 3 });

      return {
        schemaVersion: SAVE_SCHEMA_VERSION,
        saveVer: SAVE_SCHEMA_VERSION,
        journeyStarted: Boolean(state.journeyStarted),
        actIdx: state.actIdx,
        lineIdx: state.lineIdx,
        extraQueue: limits.extra > 0 ? state.extraQueue.slice(0, limits.extra) : [],
        jurySim: state.jurySim,
        commitments: state.commitments,
        elenchusLog: state.elenchusLog,
        act5Question: state.act5Question,
        chatHistory: limits.chat > 0 ? state.chatHistory.slice(-limits.chat) : [],
        codexNotifications: limits.notif > 0 ? state.codexNotifications.slice(0, limits.notif) : [],
        unlockedCodex,
        elenchusSession: serializeElenchusSession(state.elenchusSession, limits.ai),
        reverseCompleted: Array.isArray(state.reverseCompleted) ? state.reverseCompleted.slice(0, 10) : [],
        reverseSession: (tier !== 'minimal' && isPlainObject(state.reverseSession)) ? {
          scenarioId: state.reverseSession.scenarioId,
          turnIdx: state.reverseSession.turnIdx,
          finished: Boolean(state.reverseSession.finished),
          needsRetry: Boolean(state.reverseSession.needsRetry),
          moves: Array.isArray(state.reverseSession.moves) ? state.reverseSession.moves.slice(-24) : [],
          transcript: Array.isArray(state.reverseSession.transcript) ? state.reverseSession.transcript.slice(-36) : []
        } : null
      };
    }

    function saveProgress(opts = {}) {
      if (typeof opts === 'boolean') opts = { force: opts };
      const { force = false, silent = false, skipCloudNotify = false } = isPlainObject(opts) ? opts : {};
      timers.clearGroup('save_progress');
      persistence.progressDirty = false;

      // Không ghi đè âm thầm bản lưu bị hỏng hoặc phiên bản tương lai nếu người dùng chưa đồng ý khôi phục
      if (persistence.loadIssue && (persistence.loadIssue.status === 'CORRUPT' || persistence.loadIssue.status === 'FUTURE_VERSION') && !force) {
        updateSaveStatusUI('ERROR', '⚠ Chưa ghi đè dữ liệu cũ');
        return { ok: false, persisted: false, code: 'PROTECTED_RAW_SAVE' };
      }

      const fullCore = buildProgressCore('full');
      const fullCanonical = JSON.stringify(fullCore);
      if (!force && fullCanonical === persistence.lastSavedProgressCanonical) {
        return { ok: true, persisted: SafeStorage.isAvailable(), skipped: true, code: 'UNCHANGED' };
      }

      const tiers = ['full', 'compact', 'minimal'];
      let finalRes = null;
      let usedTier = 'full';

      for (const tier of tiers) {
        const core = tier === 'full' ? fullCore : buildProgressCore(tier);
        const canonical = tier === 'full' ? fullCanonical : JSON.stringify(core);
        const payload = JSON.stringify(Object.assign({}, core, { updatedAt: new Date().toISOString() }));
        const res = SafeStorage.set(SAVE_KEY, payload);
        finalRes = res;
        usedTier = tier;
        if (res.persisted) {
          persistence.lastSavedProgressCanonical = canonical;
          break;
        }
        if (res.code !== 'QUOTA_EXCEEDED') break;
      }

      if (finalRes && finalRes.persisted) {
        const compacted = usedTier !== 'full';
        persistence.lastSaveResult = { ok: true, persisted: true, compacted, tier: usedTier, code: compacted ? 'COMPACTED' : 'OK' };
        updateSaveStatusUI(compacted ? 'COMPACTED' : 'SAVED');
        if (!skipCloudNotify) notifyCloudLocalMutation('progress');
        if (compacted && !silent) {
          showQuickToast('Bộ nhớ trình duyệt gần đầy — đã tự động rút gọn lịch sử phụ để bảo toàn cam kết & tiến trình.');
        }
        return persistence.lastSaveResult;
      }

      const errCode = (finalRes && finalRes.code) || 'UNAVAILABLE';
      persistence.lastSaveResult = { ok: false, persisted: false, compacted: false, code: errCode, error: finalRes && finalRes.error };

      if (errCode === 'QUOTA_EXCEEDED') {
        updateSaveStatusUI('QUOTA_EXCEEDED');
        if (!silent) showQuickToast('Không thể lưu: bộ nhớ localStorage đã đầy. Hãy sao chép Bản Kiểm Toán trước khi đóng trang.');
      } else {
        updateSaveStatusUI('UNAVAILABLE');
        if (!silent && !persistence.warnedUnavailable) {
          persistence.warnedUnavailable = true;
          showQuickToast('Không thể truy cập localStorage — dữ liệu chỉ giữ tạm trong phiên này.');
        }
      }
      return persistence.lastSaveResult;
    }

    function scheduleSaveProgress(delayMs = 220) {
      persistence.progressDirty = true;
      if (SafeStorage.isAvailable()) updateSaveStatusUI('SAVING');
      timers.clearGroup('save_progress');
      timers.setTimeout('save_progress', () => saveProgress(), delayMs);
    }

    function flushPendingSaves() {
      if (persistence.progressDirty) saveProgress({ silent: true });
      if (persistence.prefsDirty) savePreferences();
    }

    function loadProgress() {
      const primaryRead = SafeStorage.readRaw(SAVE_KEY);
      if (primaryRead.code === 'UNAVAILABLE' && !primaryRead.value) {
        return { ok: false, status: 'UNAVAILABLE', data: null, warnings: ['localStorage không khả dụng trên trình duyệt này.'], sourceKey: null, rawText: null };
      }

      let rawText = primaryRead.value;
      let sourceKey = rawText !== null ? SAVE_KEY : null;

      if (rawText === null) {
        const legacyRead = SafeStorage.readRaw(LEGACY_SAVE_KEY);
        if (legacyRead.value !== null) {
          rawText = legacyRead.value;
          sourceKey = LEGACY_SAVE_KEY;
        }
      }

      if (rawText === null) {
        return { ok: true, status: 'EMPTY', data: null, warnings: [], sourceKey: null, rawText: null };
      }

      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch (err) {
        return {
          ok: false,
          status: 'CORRUPT',
          data: null,
          warnings: ['Dữ liệu lưu bị hỏng định dạng JSON và không được tự động xóa để tránh mất thông tin.'],
          sourceKey,
          rawText,
          error: String((err && err.message) || err)
        };
      }

      const validated = validateAndMigrateSave(parsed);
      return Object.assign({}, validated, { sourceKey, rawText });
    }

    function loadSavedData() {
      const res = loadProgress();
      return res.ok ? res.data : null;
    }

    function syncTitleResumeButton() {
      const res = loadProgress();
      if (res.ok && res.data && res.data.journeyStarted) {
        const safeAct = Math.max(0, Math.min(ACTS.length - 1, res.data.actIdx));
        $('resume-label').textContent = `Tiếp tục hành trình (${ACTS[safeAct].num})`;
        show($('btn-resume-saved'));
      } else {
        hide($('btn-resume-saved'));
      }
    }

    function resetJourneyState({ clearCodex = true } = {}) {
      timers.clearGroup('save_progress');
      persistence.progressDirty = false;
      persistence.lastSavedProgressCanonical = null;

      state.journeyStarted = false;
      state.actIdx = 0;
      state.lineIdx = 0;
      state.extraQueue = [];
      state.isTyping = false;
      state.currentLineObj = null;
      state.fastForward = false;
      state.autoPlay = false;
      state.jurySim = DEFAULT_JURY_SIM;
      state.commitments = {};
      state.elenchusLog = [];
      state.chatHistory = [];
      state.codexNotifications = [];
      state.historyStack = [];
      state.act5Question = '';
      state.currentKwKey = null;
      state.currentActIntro = null;
      state.currentElenchusNode = null;
      state.currentElenchusStance = null;
      state.reverseSession = null;
      state.reverseCompleted = [];

      pendingToastBatch = [];
      activeToastTargetKw = null;
      hide($('codex-toast'));

      if (clearCodex) {
        codexData = createInitialCodex();
      }

      const autoDot = $('auto-dot');
      if (autoDot) autoDot.className = 'w-2 h-2 rounded-full bg-slate-500';
      const ffBtn = $('btn-fast-forward');
      if (ffBtn) ffBtn.style.backgroundColor = '';
      const backBtn = $('btn-back');
      if (backBtn) backBtn.disabled = true;
      const dlgText = $('dialogue-text');
      if (dlgText) dlgText.innerHTML = '';
      const chatBody = $('chat-stream-body');
      if (chatBody) chatBody.innerHTML = '';
      const codexNotifs = $('chat-codex-notifs');
      if (codexNotifs) codexNotifs.innerHTML = '';
      const act5Input = $('act5-user-question');
      if (act5Input) act5Input.value = '';
      hide($('act5-saved-q-preview'));
      const aiInput = $('ai-input');
      if (aiInput) aiInput.value = '';

      // Làm mới phiên Phòng Truy Vấn Elenchus của hành trình (giữ nguyên state.aiConfig)
      resetAIChat('');
      updateCodexBadges();
      updateJuryHUD();
    }

    function hydrateJourneyFromSave(saved) {
      if (!isPlainObject(saved)) return false;

      codexData = createInitialCodex();
      if (Array.isArray(saved.unlockedCodex)) {
        saved.unlockedCodex.forEach(k => { if (codexData[k]) codexData[k].unlocked = true; });
      }

      state.journeyStarted = typeof saved.journeyStarted === 'boolean' ? saved.journeyStarted : true;
      state.actIdx = migrateActIdx(saved);
      const act = ACTS[state.actIdx];
      state.lineIdx = act && act.lines.length
        ? Math.max(0, Math.min(act.lines.length - 1, Number(saved.lineIdx) || 0))
        : 0;
      state.extraQueue = Array.isArray(saved.extraQueue) ? JSON.parse(JSON.stringify(saved.extraQueue)) : [];
      state.jurySim = (typeof saved.jurySim === 'number' && Number.isFinite(saved.jurySim))
        ? Math.max(10, Math.min(90, saved.jurySim))
        : DEFAULT_JURY_SIM;
      state.commitments = isPlainObject(saved.commitments)
        ? JSON.parse(JSON.stringify(saved.commitments))
        : {};
      state.elenchusLog = Array.isArray(saved.elenchusLog)
        ? JSON.parse(JSON.stringify(saved.elenchusLog))
        : [];
      state.chatHistory = Array.isArray(saved.chatHistory)
        ? JSON.parse(JSON.stringify(saved.chatHistory))
        : [];
      state.codexNotifications = Array.isArray(saved.codexNotifications)
        ? JSON.parse(JSON.stringify(saved.codexNotifications))
        : [];
      state.act5Question = typeof saved.act5Question === 'string' ? saved.act5Question : '';
      state.historyStack = [];
      state.autoPlay = false;
      state.fastForward = false;
      state.currentLineObj = null;

      // Khôi phục phiên Elenchus 7 bước (State Machine)
      const hydratedElenchus = sanitizeElenchusSession(saved.elenchusSession || saved.aiSession, 80).session;
      state.elenchusSession = JSON.parse(JSON.stringify(hydratedElenchus));
      state.reverseCompleted = Array.isArray(saved.reverseCompleted) ? saved.reverseCompleted.slice(0, 10) : [];
      state.reverseSession = (isPlainObject(saved.reverseSession) && REVERSE_SCENARIOS[saved.reverseSession.scenarioId])
        ? JSON.parse(JSON.stringify(saved.reverseSession))
        : null;

      const autoDot = $('auto-dot');
      if (autoDot) autoDot.className = 'w-2 h-2 rounded-full bg-slate-500';
      const backBtn = $('btn-back');
      if (backBtn) backBtn.disabled = true;
      const act5Input = $('act5-user-question');
      if (act5Input) act5Input.value = state.act5Question;

      persistence.lastSavedProgressCanonical = JSON.stringify(buildProgressCore('full'));
      updateCodexBadges();
      updateJuryHUD();
      return true;
    }

    function updateCodexBadges() {
      const total = Object.keys(codexData).length;
      const unlocked = Object.values(codexData).filter(x => x.unlocked).length;
      $('codex-badge').textContent = `${unlocked}/${total}`;
      $('title-codex-count').textContent = `${unlocked}/${total}`;
      const notifCount = $('log-codex-notif-count');
      if (notifCount) notifCount.textContent = String(state.codexNotifications.length);
    }

    function unlockCodex(kw) {
      if (!codexData[kw] || codexData[kw].unlocked) return;
      codexData[kw].unlocked = true;
      state.codexNotifications.unshift({
        kw,
        title: codexData[kw].title,
        actNum: ACTS[state.actIdx]?.num || 'Athens'
      });
      if (state.codexNotifications.length > 30) state.codexNotifications.pop();
      updateCodexBadges();
      scheduleSaveProgress(180);
      queueCodexToast(kw);
    }

    /* 9. TÁCH TOKEN AN TOÀN (CACHE REGEX + INCREMENTAL DOM RENDERING CHO HIỆU SUẤT IPHONE) */
    const CODEX_KW_REGEX = new RegExp(
      `(${Object.keys(INITIAL_CODEX).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
      'g'
    );

    function tokenizeText(text) {
      const tokens = [];
      for (const p of String(text || '').split(CODEX_KW_REGEX)) {
        if (!p) continue;
        const kw = codexData[p] ? p : null;
        for (const ch of p) tokens.push({ ch, kw });
      }
      return tokens;
    }

    function createCodexKwButton(kw, initialText) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'codex-kw';
      btn.dataset.kw = kw;
      btn.textContent = initialText;
      btn.setAttribute('aria-label', `Mở giải thích Codex: ${kw}`);
      return btn;
    }

    function renderTokensUpTo(tokens, count, showCursor) {
      const box = $('dialogue-text');
      if (!box) return;
      const frag = document.createDocumentFragment();
      let i = 0;
      while (i < count && i < tokens.length) {
        const kw = tokens[i].kw;
        if (kw) {
          let s = '';
          while (i < count && i < tokens.length && tokens[i].kw === kw) { s += tokens[i].ch; i++; }
          frag.appendChild(createCodexKwButton(kw, s));
        } else {
          let s = '';
          while (i < count && i < tokens.length && !tokens[i].kw) { s += tokens[i].ch; i++; }
          frag.appendChild(document.createTextNode(s));
        }
      }
      if (showCursor) {
        const cur = document.createElement('span');
        cur.className = 'typing-cursor';
        cur.setAttribute('aria-hidden', 'true');
        frag.appendChild(cur);
      }
      box.innerHTML = '';
      box.appendChild(frag);
    }

    function createIncrementalTypeRenderer(box) {
      box.innerHTML = '';
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      box.appendChild(cursor);
      let renderedCount = 0;
      let lastNode = null;
      let lastKw = undefined;

      return {
        advanceTo(tokens, targetCount) {
          const limit = Math.min(tokens.length, targetCount);
          while (renderedCount < limit) {
            const tok = tokens[renderedCount++];
            if (tok.kw) {
              if (lastNode && lastKw === tok.kw) {
                lastNode.textContent += tok.ch;
              } else {
                const btn = createCodexKwButton(tok.kw, tok.ch);
                box.insertBefore(btn, cursor);
                lastNode = btn;
                lastKw = tok.kw;
              }
            } else {
              if (lastNode && lastKw === null) {
                lastNode.nodeValue += tok.ch;
              } else {
                const tn = document.createTextNode(tok.ch);
                box.insertBefore(tn, cursor);
                lastNode = tn;
                lastKw = null;
              }
            }
          }
        },
        finish(tokens) {
          this.advanceTo(tokens, tokens.length);
          if (cursor.parentNode === box) box.removeChild(cursor);
        }
      };
    }

    /* 10. HOẠT ẢNH NHÉP MIỆNG & CHỚP MẮT */
    function setMouthOpen(speaker, open) {
      const slot = document.querySelector(`#stage-characters svg[data-char="${speaker}"]`);
      if (!slot) return;
      const c = slot.querySelector('.mouth-closed'), o = slot.querySelector('.mouth-open');
      if (c) c.style.opacity = open ? '0' : '1';
      if (o) o.style.opacity = open ? '1' : '0';
    }

    function startBlinkLoop() {
      timers.clearGroup('blink');
      timers.setInterval('blink', () => {
        const lids = document.querySelectorAll('.eyelid');
        if (!lids.length) return;
        lids.forEach(l => l.setAttribute('opacity', '1'));
        timers.setTimeout('blink', () => lids.forEach(l => l.setAttribute('opacity', '0')), 140);
      }, 3700);
    }

    /* 11. QUẢN LÝ HỒI, INTRO OVERLAY & LÙI XUYÊN HỒI */
    function setStageBackground(scene) {
      const bg = $('bg-layer');
      if (!bg || bg.dataset.scene === scene) return;
      bg.dataset.scene = scene;
      bg.innerHTML = getStageBG(scene);
    }

    function setStageCharacterSlot(slotEl, charId, expr, isSpeaking) {
      if (!slotEl) return;
      if (!charId) {
        if (slotEl.dataset.charKey !== '') {
          slotEl.innerHTML = '';
          slotEl.dataset.charKey = '';
        }
        slotEl.className = 'char-slot char-hidden';
        return;
      }
      const key = `${charId}:${expr || 'calm'}`;
      if (slotEl.dataset.charKey !== key) {
        slotEl.innerHTML = renderCharSVG(charId, expr || 'calm'); slotEl.setAttribute('aria-hidden', 'true');
        slotEl.dataset.charKey = key;
      }
      slotEl.className = `char-slot w-[48%] sm:w-[40%] max-w-[330px] h-[78%] sm:h-[85%] flex items-end justify-center ${isSpeaking ? 'char-speaking' : 'char-listening'}`;
    }

    function clearStageCharacters() {
      const slotL = $('slot-left'), slotR = $('slot-right');
      if (slotL) { slotL.innerHTML = ''; slotL.dataset.charKey = ''; slotL.className = 'char-slot char-hidden'; }
      if (slotR) { slotR.innerHTML = ''; slotR.dataset.charKey = ''; slotR.className = 'char-slot char-hidden'; }
    }

    function setSourceNoteExpanded(open) {
      const p = $('source-note-panel');
      if (open) show(p); else hide(p);
      $('btn-source-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    /* HELPER NHÃN HỌC THUẬT, ACADEMIC INSPECTOR & DANH MỤC NGUỒN (ATHENS 4.0) */
    function renderAcademicBadgesHtml(labelKeys, extraAttrs = '') {
      const keys = (Array.isArray(labelKeys) && labelKeys.length) ? labelKeys : ['reconstruction'];
      return keys.map(k => {
        const meta = ACADEMIC_LABELS[k];
        if (!meta) return '';
        return `<button type="button" data-inspect-label="${k}" ${extraAttrs} class="acad-badge ${meta.cls}" title="${escapeHtml(meta.shortName)} — bấm để xem chi tiết nguồn &amp; giải thích">${meta.tag}</button>`;
      }).join('');
    }

    function renderSourceCardHtml(srcId, expandQuotes = false) {
      const s = SOURCES_DB[srcId];
      if (!s) return '';
      const linkList = (Array.isArray(s.links) && s.links.length)
        ? s.links
        : (s.url ? [{ label: s.url, edition: '', url: s.url }] : []);
      const safeLinks = linkList.filter(lk => lk && isSafeExternalUrl(lk.url));
      const linksHtml = safeLinks.length
        ? `<div class="flex flex-wrap items-center gap-1.5 pt-1">${safeLinks.map(lk =>
            `<a href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-400/45 text-[10px] text-cyan-200 hover:text-white transition" title="${escapeHtml(lk.edition || lk.url)}"><span>🔗</span><span>${escapeHtml(lk.label)}</span>${lk.edition ? `<span class="text-cyan-400/80">(${escapeHtml(lk.edition)})</span>` : ''}</a>`
          ).join('')}</div>`
        : '';
      const quotesHtml = (Array.isArray(s.keyQuotes) && s.keyQuotes.length)
        ? `<details class="philology-box mt-1.5 rounded-lg bg-[#090d18] border border-[#d4af37]/35 overflow-hidden"${expandQuotes ? ' open' : ''}>
            <summary class="px-2.5 py-1.5 cursor-pointer select-none flex items-center justify-between gap-2 text-[11px] font-semibold text-[#f3d98b] hover:bg-white/5">
              <span>🏛️ Nguyên văn Hy Lạp cổ &amp; đối chiếu ấn bản (${s.keyQuotes.length} câu khóa)</span>
              <span class="philology-chevron inline-block transition-transform duration-150 text-[10px]">▶</span>
            </summary>
            <div class="px-2.5 pb-2.5 pt-1 space-y-2 border-t border-[#d4af37]/20">
              ${s.keyQuotes.map(q => `
                <blockquote class="p-2 rounded-lg bg-[#111728] border-l-2 border-[#d4af37] space-y-1">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="text-[10px] font-mono font-bold text-cyan-300">${escapeHtml(q.ref)}</span>
                    <span class="text-[10px] text-slate-400">Hy Lạp cổ · Chuyển tự Latin</span>
                  </div>
                  <p lang="grc" class="greek-polytonic text-xs sm:text-[13px] text-[#fff6d6]">${escapeHtml(q.greek)}</p>
                  <p class="text-[11px] italic text-slate-300 leading-relaxed">${escapeHtml(q.translit)}</p>
                  <p class="text-[11px] text-[#e5e9f0] leading-relaxed"><strong class="text-[#f3d98b]">Dịch nghĩa:</strong> ${escapeHtml(q.vi)}</p>
                  ${q.philologyNote ? `<p class="text-[10px] text-cyan-200/90 leading-relaxed">ⓘ ${escapeHtml(q.philologyNote)}</p>` : ''}
                  <div class="text-[10px] text-slate-400 leading-relaxed">${escapeHtml(q.attribution)}</div>
                </blockquote>
              `).join('')}
            </div>
          </details>`
        : '';
      return `
        <article class="p-3 rounded-xl bg-[#0d1220] border border-cyan-400/30 space-y-1.5 text-xs">
          <div class="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <span class="font-cinzel font-bold text-[#f3d98b]">${escapeHtml(s.author)}</span>
              <span class="text-[#e2e8f0]"> — <em>${escapeHtml(s.work)}</em></span>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-md bg-cyan-950/70 border border-cyan-400/40 font-mono text-[10px] text-cyan-200">${escapeHtml(s.ref)}</span>
              <button type="button" data-copy-src="${escapeHtml(s.id)}" class="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/15 text-[10px] text-[#f3d98b] cursor-pointer" title="Sao chép trích dẫn học thuật">📋 Trích dẫn</button>
            </div>
          </div>
          <div class="text-[10px] text-slate-400">${escapeHtml(s.tier)} · ${escapeHtml(s.textBasis)}</div>
          ${(s.dateApprox || s.timeGap || s.sourceType) ? `<div class="p-2 rounded-lg bg-[#090d18] border border-white/10 text-[10px] text-slate-300 space-y-0.5 leading-relaxed">
            ${s.dateApprox ? `<div><strong class="text-cyan-300">Niên đại:</strong> ${escapeHtml(s.dateApprox)}${s.timeGap ? ` · <span class="text-slate-400">Khoảng cách: ${escapeHtml(s.timeGap)}</span>` : ''}</div>` : ''}
            ${s.sourceType ? `<div><strong class="text-sky-300">Phân loại nguồn:</strong> ${escapeHtml(s.sourceType)}</div>` : ''}
            ${s.certaintyLevel ? `<div><strong class="text-[#f3d98b]">Mức độ chắc chắn:</strong> ${escapeHtml(s.certaintyLevel)}</div>` : ''}
          </div>` : ''}
          ${s.editionInfo ? `<div class="text-[10px] text-slate-300/90 leading-relaxed"><strong class="text-slate-200">Ấn bản &amp; dịch giả:</strong> ${escapeHtml(s.editionInfo)}</div>` : ''}
          <p class="text-[#dce4f0] leading-relaxed"><strong class="text-emerald-300">Nguồn hỗ trợ:</strong> ${escapeHtml(s.supports)}</p>
          ${s.corroboration ? `<p class="text-[11px] text-cyan-100/90 leading-relaxed"><strong class="text-cyan-300">Đối chiếu độc lập / xung đột:</strong> ${escapeHtml(s.corroboration)}</p>` : ''}
          <p class="text-[11px] text-amber-200/95 leading-relaxed"><strong class="text-amber-300">Bối cảnh, thiên kiến &amp; giới hạn sử liệu:</strong> ${escapeHtml(s.biasNote)}</p>
          ${quotesHtml}
          ${linksHtml}
          <div class="text-[10px] text-amber-200/80 leading-relaxed">ⓘ ${escapeHtml(s.urlStatus)}</div>
        </article>`;
    }

    function openAcademicInspector(opts = {}) {
      const activeKey = ACADEMIC_LABELS[opts.labelKey] ? opts.labelKey : ((opts.labels && opts.labels[0]) || 'primary_source');
      const activeMeta = ACADEMIC_LABELS[activeKey];
      const allLabels = (opts.labels && opts.labels.length) ? opts.labels : [activeKey];
      const srcIds = Array.isArray(opts.sourceIds) ? opts.sourceIds.filter(id => Boolean(SOURCES_DB[id])) : [];

      $('inspector-title').textContent = opts.title || `${activeMeta.tag} — ${activeMeta.shortName}`;

      let htmlParts = [];

      // 1. Khối giải thích nhãn đang bấm + toàn bộ nhãn của ngữ cảnh
      htmlParts.push(`
        <div class="p-3.5 rounded-xl bg-[#0b0e17] border border-[#d4af37]/45 space-y-2">
          <div class="flex flex-wrap items-center gap-1.5">
            ${allLabels.map(k => {
              const m = ACADEMIC_LABELS[k];
              if (!m) return '';
              const ring = k === activeKey ? 'ring-2 ring-[#f3d98b] scale-[1.03]' : 'opacity-80';
              return `<button type="button" data-inspector-switch="${k}" class="acad-badge ${m.cls} ${ring}">${m.tag}</button>`;
            }).join('')}
          </div>
          <div class="text-xs sm:text-sm font-bold text-[#f3d98b]">${activeMeta.tag} · ${escapeHtml(activeMeta.shortName)}</div>
          <p class="text-xs text-[#e5e9f0] leading-relaxed">${escapeHtml(activeMeta.desc)}</p>
          <p class="text-[11px] text-cyan-200/95 bg-cyan-950/35 border border-cyan-400/25 rounded-lg px-2.5 py-1.5 leading-relaxed"><strong>Nguyên tắc đọc:</strong> ${escapeHtml(activeMeta.howToRead)}</p>
        </div>`);

      // 2. Chú giải ngữ cảnh cụ thể + Tách bạch Sự kiện / Nguồn cổ / Diễn giải
      if (opts.note || opts.cite || opts.breakdown) {
        let bkHtml = '';
        if (opts.breakdown) {
          if (opts.breakdown.fact) bkHtml += `<li><span class="text-emerald-300 font-bold">[FACT] Cơ sở lịch sử:</span> ${escapeHtml(opts.breakdown.fact)}</li>`;
          if (opts.breakdown.source) bkHtml += `<li><span class="text-cyan-300 font-bold">[PRIMARY SOURCE] Trong văn bản cổ:</span> ${escapeHtml(opts.breakdown.source)}</li>`;
          if (opts.breakdown.framing) bkHtml += `<li><span class="text-amber-300 font-bold">[RECONSTRUCTION / FICTION] Tái dựng &amp; bối cảnh:</span> ${escapeHtml(opts.breakdown.framing)}</li>`;
        }
        htmlParts.push(`
          <div class="p-3.5 rounded-xl bg-[#0d1220] border border-white/12 space-y-2">
            <div class="text-[11px] uppercase tracking-wider font-bold text-[#f3d98b]">Phân tách Sự kiện · Văn bản cổ · Diễn giải</div>
            ${opts.cite ? `<div class="text-[11px] font-mono text-cyan-300">Trích dẫn: ${escapeHtml(opts.cite)}</div>` : ''}
            ${opts.note ? `<p class="text-xs text-[#dce4f0] leading-relaxed">${escapeHtml(opts.note)}</p>` : ''}
            ${bkHtml ? `<ul class="space-y-1.5 text-xs text-[#e2e8f0] pt-1 border-t border-white/10 leading-relaxed">${bkHtml}</ul>` : ''}
          </div>`);
      }

      // 3. Điểm còn tranh luận / Bất định
      if (opts.debate) {
        htmlParts.push(`
          <div class="p-3.5 rounded-xl bg-orange-950/40 border border-orange-400/50 space-y-1">
            <div class="text-[11px] uppercase tracking-wider font-bold text-orange-300">⚖️ Điểm còn tranh luận học thuật / Xung đột nguồn</div>
            <p class="text-xs text-orange-100 leading-relaxed">${escapeHtml(opts.debate)}</p>
          </div>`);
      }

      // 4. Danh sách nguồn đã kiểm chứng gắn với ngữ cảnh
      if (srcIds.length > 0) {
        htmlParts.push(`
          <div class="space-y-2">
            <div class="text-[11px] uppercase tracking-wider font-bold text-cyan-300">📚 Nguồn tư liệu liên quan (${srcIds.length})</div>
            ${srcIds.map(id => renderSourceCardHtml(id, true)).join('')}
          </div>`);
      }

      const body = $('inspector-body');
      body.innerHTML = htmlParts.join('');
      body.scrollTop = 0;

      // Cho phép bấm chuyển đổi giữa các nhãn ngay trong Inspector
      body.querySelectorAll('[data-inspector-switch]').forEach(btn => {
        btn.addEventListener('click', () => {
          openAcademicInspector(Object.assign({}, opts, { labelKey: btn.dataset.inspectorSwitch }));
        });
      });

      openModal('modal-inspector');
    }

    function renderSourcesModal(tab = 'labels') {
      $('sources-total-count').textContent = String(Object.keys(SOURCES_DB).length);

      // Tab buttons
      document.querySelectorAll('.src-tab-btn').forEach(btn => {
        const active = btn.dataset.srcTab === tab;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.className = active
          ? 'src-tab-btn px-3 py-1.5 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold cursor-pointer flex-shrink-0'
          : 'src-tab-btn px-3 py-1.5 rounded-lg bg-[#1a243d] text-[#cbd5e1] border border-white/10 font-semibold cursor-pointer flex-shrink-0';
      });
      if (tab === 'labels') show($('sources-tab-labels')); else hide($('sources-tab-labels'));
      if (tab === 'catalog') show($('sources-tab-catalog')); else hide($('sources-tab-catalog'));
      if (tab === 'principles') show($('sources-tab-principles')); else hide($('sources-tab-principles'));

      // 1. Render 7 labels tab (chỉ dựng 1 lần vì dữ liệu tĩnh)
      if (!$('sources-tab-labels').dataset.rendered) {
        $('sources-tab-labels').dataset.rendered = '1';
        $('sources-tab-labels').innerHTML = `
        <p class="text-xs text-[#cbd5e1] leading-relaxed mb-2">Mọi lời thoại, mục Codex, nút thắt Elenchus và nghi thức bỏ phiếu trong <strong>ATHENS 5.1</strong> đều được phân loại minh bạch theo 7 nhãn học thuật dưới đây. Bạn có thể bấm trực tiếp vào bất kỳ nhãn nào trong khi trải nghiệm để xem nguồn và tranh luận.</p>
        ${Object.values(ACADEMIC_LABELS).map(m => `
          <div class="p-3.5 rounded-xl bg-[#0d1220] border border-white/12 space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="acad-badge ${m.cls}">${m.tag}</span>
              <span class="font-cinzel font-bold text-sm text-[#f7f3e8]">${escapeHtml(m.shortName)}</span>
            </div>
            <p class="text-xs text-[#dce4f0] leading-relaxed">${escapeHtml(m.desc)}</p>
            <p class="text-[11px] text-cyan-200/90 leading-relaxed"><strong>Cách đọc:</strong> ${escapeHtml(m.howToRead)}</p>
          </div>`).join('')}`;
      }

      // 2. Render catalog tab
      const cat = state.sourcesCatFilter || 'all';
      document.querySelectorAll('.src-cat-btn').forEach(btn => {
        const active = btn.dataset.srcCat === cat;
        btn.className = active
          ? 'src-cat-btn px-2.5 py-1 rounded-full bg-cyan-400 text-[#0b0e17] font-bold cursor-pointer flex-shrink-0'
          : 'src-cat-btn px-2.5 py-1 rounded-full bg-[#1a243d] text-[#cbd5e1] border border-white/15 cursor-pointer flex-shrink-0';
      });
      const list = Object.values(SOURCES_DB)
        .filter(s => cat === 'all' || s.category === cat)
        .sort((a, b) => a.priority - b.priority);
      $('sources-catalog-list').innerHTML = list.map(s => renderSourceCardHtml(s.id)).join('');

      // 3. Render principles & unverified register tab (chỉ dựng 1 lần vì dữ liệu tĩnh)
      if (!$('sources-tab-principles').dataset.rendered) {
        $('sources-tab-principles').dataset.rendered = '1';
        $('sources-tab-principles').innerHTML = `
        <div class="space-y-2.5">
          <h4 class="font-cinzel font-bold text-sm text-[#f3d98b] uppercase">6 Nguyên Tắc Sử Liệu Cốt Lõi</h4>
          ${HISTORICAL_PRINCIPLES.map(p => `
            <div class="p-3 rounded-xl bg-[#0d1220] border border-white/12 space-y-1">
              <div class="font-bold text-xs text-cyan-200">${escapeHtml(p.title)}</div>
              <p class="text-xs text-[#dce4f0] leading-relaxed">${escapeHtml(p.body)}</p>
            </div>`).join('')}
        </div>
        <div class="space-y-2.5 pt-2 border-t border-white/10">
          <h4 class="font-cinzel font-bold text-sm text-orange-300 uppercase">Danh Mục Nội Dung Còn Tranh Luận / Chưa Đủ Bằng Chứng</h4>
          <p class="text-xs text-slate-300 leading-relaxed">Theo nguyên tắc minh bạch, các chi tiết dưới đây không bị xóa khỏi trải nghiệm nhưng luôn được gắn nhãn chờ kiểm chứng hoặc trình bày đa chiều:</p>
          ${UNVERIFIED_REGISTER.map(u => `
            <div class="p-3 rounded-xl bg-[#0d1220] border border-orange-400/35 space-y-1.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="font-semibold text-xs text-[#f7f3e8]">${escapeHtml(u.item)}</span>
                <div class="flex items-center gap-1">${u.labels.map(k => `<span class="acad-badge ${ACADEMIC_LABELS[k].cls}">${ACADEMIC_LABELS[k].tag}</span>`).join('')}</div>
              </div>
              <p class="text-xs text-[#cbd5e1] leading-relaxed">${escapeHtml(u.reason)}</p>
            </div>`).join('')}
        </div>`;
      }
    }

    function resetTransientUI() {
      timers.clearScene();
      state.isTyping = false;
      clearStageCharacters();
      hide($('act-intro-overlay'));
      hide($('elenchus-overlay'));
      hide($('psephos-overlay'));
      hide($('act5-overlay'));
      hide($('keyword-popup'));
      hide($('sim-info-popup'));
      setSourceNoteExpanded(false);
      $('stage-wrapper').classList.remove('shake-active');
    }

    function updateJuryHUD() {
      const pro = Math.max(10, Math.min(90, Math.round(state.jurySim)));
      $('jury-pro-val').textContent = `${pro}%`;
      $('jury-con-val').textContent = `${100 - pro}%`;
      $('jury-bar-fill').style.width = `${pro}%`;
    }

    function updateActTabs() {
      document.querySelectorAll('.act-tab').forEach(btn => {
        const idx = Number(btn.dataset.actTab);
        const on = idx === state.actIdx;
        if (on) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
        btn.className = on
          ? 'act-tab text-center px-1 sm:px-2.5 py-1.5 rounded-md bg-[#d4af37] text-[#0b0e17] font-bold cursor-pointer'
          : 'act-tab text-center px-1 sm:px-2.5 py-1.5 rounded-md text-[#a6b0c2] hover:text-white cursor-pointer';
      });
      const act = ACTS[state.actIdx];
      $('hud-act-title').textContent = act.title;
      if (state.actIdx === 2 || state.actIdx === 3) show($('court-mini-hud'));
      else hide($('court-mini-hud'));
    }

    function loadAct(actIdx, lineIdx = 0, showIntro = true, skipSave = false, isRestore = false) {
      const safeAct = Math.max(0, Math.min(ACTS.length - 1, Number(actIdx) || 0));
      const act = ACTS[safeAct];
      const safeLine = act.lines.length ? Math.max(0, Math.min(act.lines.length - 1, Number(lineIdx) || 0)) : 0;

      const token = ++state.sceneToken;
      resetTransientUI();
      state.journeyStarted = true;
      state.actIdx = safeAct;
      state.lineIdx = safeLine;
      if (!isRestore) state.extraQueue = [];
      // Mở khóa mục Codex bổ sung gắn với Hồi này (không xóa dữ liệu hành trình khi chuyển Act)
      const bonus = Object.keys(codexData).filter(k => codexData[k].act === safeAct && !codexData[k].unlocked);
      bonus.forEach((k, i) => {
        codexData[k].unlocked = true;
        state.codexNotifications.unshift({ kw: k, title: codexData[k].title, actNum: act.num || 'Athens' });
        if (i === 0) queueCodexToast(k);
      });
      if (bonus.length) {
        if (state.codexNotifications.length > 30) state.codexNotifications.length = 30;
        updateCodexBadges();
      }
      setStageBackground(act.scene);
      updateActTabs();
      updateJuryHUD();
      if (!skipSave || bonus.length) saveProgress();

      if (act.isEpilogue) {
        if (showIntro) {
          audio.setMood('intro', 1.4);
          openActIntroOverlay(act, token);
        } else {
          launchAct5Sequence(token);
        }
        return;
      }

      if (showIntro) {
        audio.setMood('intro', 1.4);
        openActIntroOverlay(act, token);
      } else {
        audio.setMood(act.mood, 1.5);
        renderCurrentStep(false);
      }
    }

    function openActIntroOverlay(act, token) {
      if (token !== state.sceneToken) return;
      clearStageCharacters();
      state.currentActIntro = act;
      $('intro-act-num').textContent = act.num;
      $('intro-context').textContent = act.context;
      const introLabels = act.academicLabels || ['reconstruction'];
      $('intro-academic-bar').innerHTML = renderAcademicBadgesHtml(introLabels, 'data-inspect-scope="act_intro"');
      $('intro-academic-bar').classList.remove('story-peek');
      $('intro-academic-note').classList.remove('story-peek');
      if (act.academicNote) {
        $('intro-academic-note').textContent = act.academicNote;
        show($('intro-academic-note'));
      } else {
        hide($('intro-academic-note'));
      }
      const peekBtn = $('btn-intro-peek-acad');
      if (peekBtn) {
        peekBtn.textContent = 'ⓘ Xem ghi chú sử liệu';
        if (state.displayMode === 'story' && act.academicNote) show(peekBtn);
        else hide(peekBtn);
      }
      $('intro-title').textContent = act.title;
      $('intro-theme').textContent = act.theme;
      $('intro-question').textContent = act.question;
      $('intro-literary').textContent = act.literary;

      const charContainer = $('intro-char-container');
      const chars = act.introChars || [];
      if (chars.length > 0) {
        charContainer.innerHTML = chars.map(c =>
          `<div class="intro-char-figure">${renderCharSVG(c.id, c.expr || 'calm')}</div>`
        ).join('');
        show(charContainer);
      } else {
        charContainer.innerHTML = '';
        hide(charContainer);
      }

      if (act.isEpilogue) hide($('btn-skip-intro')); else show($('btn-skip-intro'));
      show($('act-intro-overlay'));
      const scroller = $('intro-scroll-area');
      if (scroller) scroller.scrollTop = 0;

      $('btn-start-act').onclick = () => {
        if (token !== state.sceneToken) return;
        audio.unlock();
        hide($('act-intro-overlay'));
        if (act.isEpilogue) {
          launchAct5Sequence(token);
        } else {
          audio.setMood(act.mood, 1.6);
          renderCurrentStep(false);
          flushPendingToasts();
        }
      };

      $('btn-skip-intro').onclick = () => {
        if (token !== state.sceneToken) return;
        audio.unlock();
        hide($('act-intro-overlay'));
        audio.setMood(act.mood, 1.6);
        let firstPhilIdx = act.lines.findIndex(l => !l.isStageIntro);
        if (firstPhilIdx < 0) firstPhilIdx = 0;
        state.lineIdx = firstPhilIdx;
        saveProgress();
        renderCurrentStep(false);
        flushPendingToasts();
      };
    }

    function launchAct5Sequence(token) {
      if (token !== state.sceneToken) return;
      audio.setMood('silence', 2.4);
      clearStageCharacters();
      show($('act5-silence-view'));
      hide($('act5-memorial-view'));
      hide($('act5-complete-view'));
      show($('act5-overlay'));

      timers.setTimeout('act5', () => {
        if (token !== state.sceneToken) return;
        hide($('act5-silence-view'));
        $('act5-user-question').value = state.act5Question || '';
        show($('act5-memorial-view'));
        audio.setMood('memorial', 2.4);
      }, 3500);
    }

    function pushSnapshot() {
      state.historyStack.push(JSON.parse(JSON.stringify({
        actIdx: state.actIdx,
        lineIdx: state.lineIdx,
        extraQueue: state.extraQueue,
        jurySim: state.jurySim,
        commitments: state.commitments,
        elenchusLog: state.elenchusLog,
        chatHistoryLen: state.chatHistory.length
      })));
      if (state.historyStack.length > 90) state.historyStack.shift();
      $('btn-back').disabled = state.historyStack.length === 0;
    }

    function stepBack() {
      if (state.historyStack.length === 0) return;
      const token = ++state.sceneToken;
      resetTransientUI();
      const prev = state.historyStack.pop();
      const actChanged = prev.actIdx !== state.actIdx;
      state.actIdx = prev.actIdx;
      state.lineIdx = prev.lineIdx;
      state.extraQueue = prev.extraQueue || [];
      state.jurySim = prev.jurySim;
      state.commitments = prev.commitments;
      state.elenchusLog = prev.elenchusLog;
      if (typeof prev.chatHistoryLen === 'number') {
        state.chatHistory = state.chatHistory.slice(0, prev.chatHistoryLen);
      }
      const act = ACTS[state.actIdx];
      if (actChanged) {
        setStageBackground(act.scene);
      }
      audio.setMood(act.mood, 1.4);
      updateActTabs();
      updateJuryHUD();
      saveProgress();
      $('btn-back').disabled = state.historyStack.length === 0;
      if (token === state.sceneToken) renderCurrentStep(true);
    }

    function renderCurrentStep(isBack) {
      const token = state.sceneToken;
      const act = ACTS[state.actIdx];
      if (act.isEpilogue) { launchAct5Sequence(token); return; }

      let line = null;
      if (state.extraQueue.length > 0) line = state.extraQueue[0];
      else if (state.lineIdx < act.lines.length) line = act.lines[state.lineIdx];
      else {
        if (state.actIdx < ACTS.length - 1) loadAct(state.actIdx + 1, 0, true);
        return;
      }

      const curNum = Math.min(state.lineIdx + 1, act.lines.length);
      $('progress-text').textContent = `${curNum} / ${act.lines.length}`;
      const bar = $('act-progress-bar');
      if (bar && act.lines.length > 0) {
        bar.style.width = `${Math.round((curNum / act.lines.length) * 100)}%`;
      }
      $('btn-back').disabled = state.historyStack.length === 0;

      if (line.type === 'elenchus') {
        // Tạm dừng Auto khi bước vào nút thắt tương tác
        if (state.autoPlay) {
          state.autoPlay = false;
          $('auto-dot').className = 'w-2 h-2 rounded-full bg-slate-500';
        }
        openElenchusOverlay(ELENCHUS_NODES[line.nodeId], token);
        return;
      }
      if (line.type === 'vote') {
        if (state.autoPlay) {
          state.autoPlay = false;
          $('auto-dot').className = 'w-2 h-2 rounded-full bg-slate-500';
        }
        openPsephosOverlay(line, token);
        return;
      }

      if (line.audioMood) audio.setMood(line.audioMood, 2.8);
      else audio.setMood(act.mood, 1.5);

      state.currentLineObj = line;
      setStageCharacterSlot($('slot-left'), line.left, line.leftExpr || 'calm', line.speaker === line.left);
      setStageCharacterSlot($('slot-right'), line.right, line.rightExpr || 'calm', line.speaker === line.right);

      const sp = SPEAKERS[line.speaker] || SPEAKERS.narrator;
      const spEl = $('speaker-badge');
      spEl.textContent = sp.name; spEl.style.backgroundColor = sp.bg; spEl.style.color = sp.fg;

      const lineLabels = normalizeLabels(line);
      const primaryMeta = ACADEMIC_LABELS[lineLabels[0]] || ACADEMIC_LABELS.reconstruction;
      $('epistemic-badges').innerHTML = renderAcademicBadgesHtml(lineLabels, 'data-inspect-scope="line"');

      $('source-note-cite').textContent = line.cite ? `[${line.cite}]` : '';
      $('source-note-text').textContent = line.note || '';
      const debEl = $('source-note-debate');
      if (line.debate) {
        debEl.textContent = `⚖️ Tranh luận: ${line.debate}`;
        show(debEl);
      } else {
        debEl.textContent = '';
        hide(debEl);
      }

      if (line.sfx === 'gavel') audio.playGavel();
      if (line.sfx === 'crowd') audio.playCrowd();
      if (line.shake && !prefersReducedMotion()) {
        $('stage-wrapper').classList.add('shake-active');
        timers.setTimeout('fx', () => $('stage-wrapper').classList.remove('shake-active'), 420);
      }

      if (!isBack) {
        const lastEntry = state.chatHistory[state.chatHistory.length - 1];
        const isDuplicate = Boolean(lastEntry && lastEntry.speaker === sp.name && lastEntry.text === line.text);
        if (!isDuplicate) {
          state.chatHistory.push({
            speaker: sp.name,
            labels: lineLabels,
            epLabel: primaryMeta.tag,
            epCls: primaryMeta.cls,
            cite: line.cite || '',
            text: line.text
          });
          if (state.chatHistory.length > 80) state.chatHistory.shift();
          scheduleSaveProgress(180);
        }
      }

      const dlgArea = $('dialogue-click-area');
      if (dlgArea) dlgArea.scrollTop = 0;
      const tokens = tokenizeText(line.text);
      state.isTyping = true;
      state.activeTypeTokens = tokens;

      if (prefersReducedMotion()) {
        finishTyping(tokens, line.speaker, token);
        return;
      }

      const renderer = createIncrementalTypeRenderer($('dialogue-text'));
      let idx = 0;

      const stepType = () => {
        if (token !== state.sceneToken) return;
        const chunk = state.fastForward ? 3 : 1;
        idx = Math.min(tokens.length, idx + chunk);
        renderer.advanceTo(tokens, idx);
        const cur = tokens[idx - 1];
        if (cur && cur.ch.trim()) {
          audio.playBlip(line.speaker, cur.ch, state.fastForward);
          setMouthOpen(line.speaker, idx % 2 === 0);
        }
        if (idx < tokens.length) {
          timers.setTimeout('typewriter', stepType, state.fastForward ? 9 : state.speeds[state.speedIdx]);
        } else {
          renderer.finish(tokens);
          finishTyping(tokens, line.speaker, token, true);
        }
      };
      stepType();
    }

    function finishTyping(tokens, speaker, token, alreadyRendered = false) {
      if (token !== state.sceneToken) return;
      timers.clearGroup('typewriter');
      state.isTyping = false;
      if (!alreadyRendered) renderTokensUpTo(tokens, tokens.length, false);
      setMouthOpen(speaker, false);
      const spName = (SPEAKERS[speaker] && SPEAKERS[speaker].name) || 'Socrates';
      if (state.currentLineObj && state.currentLineObj.text) {
        announceForSR(`${spName}: ${state.currentLineObj.text}`);
      }
      new Set(tokens.filter(t => t.kw).map(t => t.kw)).forEach(kw => unlockCodex(kw));
      if (state.autoPlay) {
        timers.setTimeout('auto', () => {
          if (token === state.sceneToken && state.autoPlay && !state.isTyping && !isAnyBlockingModalOpen() && !isAnySceneOverlayOpen()) {
            advanceNext();
          }
        }, 1700);
      }
    }

    function advanceNext() {
      audio.unlock();
      if (state.isTyping && state.currentLineObj) {
        finishTyping(state.activeTypeTokens || tokenizeText(state.currentLineObj.text), state.currentLineObj.speaker, state.sceneToken, false);
        return;
      }
      pushSnapshot();
      if (state.extraQueue.length > 0) state.extraQueue.shift();
      else state.lineIdx++;
      scheduleSaveProgress(180);
      renderCurrentStep(false);
    }

    /* 12. ELENCHUS 2 VÒNG + PHÁT HIỆN 17 CĂNG THẲNG XUYÊN HỒI */
    function checkCrossTension(nodeId, stanceKey, r2Mode) {
      const c = state.commitments;
      if (nodeId === 'act2_inquiry' && stanceKey === 'inquiry_civic_limit' && c.act1_virtue === 'virtue_knowledge') {
        return 'Căng thẳng tư tưởng (Hồi I ↔ Hồi II): Ở Hồi I bạn đặt Tri thức/Lý tính làm gốc Đức hạnh, nhưng ở Hồi II bạn lại cho phép giới hạn tự do truy vấn vì sự ổn định của số đông.';
      }
      if (nodeId === 'act3_death' && stanceKey === 'death_unexamined' && c.act1_virtue === 'virtue_convention') {
        return 'Căng thẳng tư tưởng (Hồi I ↔ Hồi III): Ở Hồi I bạn xem đồng thuận truyền thống của cộng đồng là thước đo đức hạnh, nhưng sang Hồi III bạn lại đặt nguyên tắc tự vấn cá nhân lên trên phán quyết của cộng đồng.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_resist' && c.act1_virtue === 'virtue_convention') {
        return 'Căng thẳng tư tưởng (Hồi I ↔ Hồi IV): Ở Hồi I bạn định nghĩa Đức hạnh theo đồng thuận của đa số thành bang, nhưng sang Hồi IV bạn lại ủng hộ vượt ngục chống lại phán quyết đa số.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_obey' && r2Mode === 'rigid' && c.act2_inquiry === 'inquiry_gadfly') {
        return 'Căng thẳng tư tưởng (Hồi II ↔ Hồi IV): Ở Hồi II bạn bảo vệ quyền chất vấn không khoan nhượng, nhưng ở Hồi IV bạn lại chọn phục tùng mệnh lệnh nhà nước vô điều kiện.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_resist' && c.act3_death === 'death_majority_wrong' && state.elenchusLog.some(x => x.nodeId === 'act3_death' && x.mode === 'rigid')) {
        return 'Căng thẳng tư tưởng (Hồi III ↔ Hồi IV): Ở Hồi III bạn cho rằng phán quyết đúng thủ tục đa số tự động là công bằng, nhưng ở Hồi IV bạn lại coi bản án ấy bất công để ủng hộ vượt ngục.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_obey' && c.act3_death === 'death_prudential') {
        return 'Căng thẳng tư tưởng (Hồi III ↔ Hồi IV): Ở Hồi III bạn ưu tiên bảo toàn mạng sống để tiếp tục tìm sự thật, nhưng sang Hồi IV bạn lại chọn ở lại chịu án tử thay vì thoát thân.';
      }
      if (nodeId === 'act2_inquiry' && stanceKey === 'inquiry_gadfly' && c.act1b_piety === 'piety_divine') {
        return 'Căng thẳng tư tưởng (Hồi I·B ↔ Hồi II): Ở Hồi I·B bạn xem ý muốn thần linh/uy quyền truyền thống là thước đo đạo đức, nhưng sang Hồi II bạn lại bảo vệ quyền chất vấn mọi niềm tin không khoan nhượng.';
      }
      if (nodeId === 'act2_inquiry' && stanceKey === 'inquiry_civic_limit' && c.act1b_piety === 'piety_reason') {
        return 'Căng thẳng tư tưởng (Hồi I·B ↔ Hồi II): Ở Hồi I·B bạn đặt lý trí độc lập lên trên uy quyền, nhưng sang Hồi II bạn lại chấp nhận giới hạn chất vấn vì lợi ích thành bang.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_obey' && c.act3b_escape === 'escape_flee') {
        return 'Căng thẳng tư tưởng (Hồi III·B ↔ Hồi IV): Ở Hồi III·B bạn ủng hộ vượt ngục vì con cái và bạn bè, nhưng sang Hồi IV bạn lại chọn ở lại chịu án vì khế ước với Luật pháp.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_resist' && c.act3b_escape === 'escape_stay') {
        return 'Căng thẳng tư tưởng (Hồi III·B ↔ Hồi IV): Ở Hồi III·B bạn nhấn mạnh chỉ lẽ phải mới đáng theo và nên ở lại, nhưng sang Hồi IV bạn lại ủng hộ vượt ngục chống bản án.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_obey' && r2Mode === 'rigid' && c.act1b_piety === 'piety_reason') {
        return 'Căng thẳng tư tưởng (Hồi I·B ↔ Hồi IV): Ở Hồi I·B bạn đặt lý trí độc lập lên trên mọi uy quyền, nhưng ở Hồi IV bạn lại phục tùng mệnh lệnh nhà nước vô điều kiện.';
      }
      if (nodeId === 'act2_inquiry' && stanceKey === 'inquiry_gadfly' && c.act1b_piety === 'piety_tradition') {
        return 'Căng thẳng tư tưởng (Hồi I·B ↔ Hồi II): Ở Hồi I·B bạn đề cao nghi lễ và tập tục tổ tiên như nền gắn kết cộng đồng, nhưng sang Hồi II bạn lại bảo vệ quyền chất vấn mọi niềm tin không khoan nhượng.';
      }
      if (nodeId === 'act3b_escape' && stanceKey === 'escape_flee' && c.act1b_piety === 'piety_tradition') {
        return 'Căng thẳng tư tưởng (Hồi I·B ↔ Hồi III·B): Ở Hồi I·B bạn đặt trật tự và tập tục chung của thành bang lên trước, nhưng ở Hồi III·B bạn lại ủng hộ vượt ngục để thoát bản án của chính thành bang ấy.';
      }
      if (nodeId === 'act3b_escape' && stanceKey === 'escape_dissent' && c.act2_inquiry === 'inquiry_civic_limit') {
        return 'Căng thẳng tư tưởng (Hồi II ↔ Hồi III·B): Ở Hồi II bạn chấp nhận giới hạn việc chất vấn vì lợi ích thành bang, nhưng ở Hồi III·B bạn lại đề cao quyền công khai phản đối quyết định của chính thành bang.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_resist' && c.act3b_escape === 'escape_dissent') {
        return 'Căng thẳng tư tưởng (Hồi III·B ↔ Hồi IV): Ở Hồi III·B bạn chủ trương phản đối công khai và ở lại chịu trách nhiệm, nhưng sang Hồi IV bạn lại ủng hộ vượt ngục, tức là rời khỏi khuôn khổ công khai ấy.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_obey' && r2Mode === 'rigid' && c.act3b_escape === 'escape_dissent') {
        return 'Căng thẳng tư tưởng (Hồi III·B ↔ Hồi IV): Ở Hồi III·B bạn bảo vệ quyền công khai phản đối bản án, nhưng ở Hồi IV bạn lại chọn phục tùng nhà nước vô điều kiện.';
      }
      if (nodeId === 'act4_nomoi' && stanceKey === 'nomoi_resist' && c.act1b_piety === 'piety_tradition') {
        return 'Căng thẳng tư tưởng (Hồi I·B ↔ Hồi IV): Ở Hồi I·B bạn xem tập tục chung của cộng đồng là nền tảng đáng giữ, nhưng sang Hồi IV bạn lại ủng hộ vượt ngục chống lại phán quyết của cộng đồng.';
      }
      if (nodeId === 'act4b_sources' && stanceKey === 'src_plato_only' && r2Mode === 'rigid') {
        return 'Căng thẳng phương pháp sử học (Hồi IV·B): Bạn xem mọi lời thoại Plato là nguyên văn lịch sử của Socrates, trái với chính ghi chú vắng mặt của Plato (Phaedo 59b) và đối chiếu của Xenophon & Aristotle.';
      }
      if (nodeId === 'act4b_sources' && stanceKey === 'src_skeptic' && r2Mode === 'rigid' && (c.act2_inquiry || c.act3_death || c.act4_nomoi)) {
        return 'Căng thẳng nhận thức (Hồi II–IV ↔ Hồi IV·B): Ở các Hồi trước bạn đã tranh luận và cam kết lập trường dựa trên bối cảnh phiên tòa 399 TCN, nhưng sang Hồi IV·B bạn lại phủ nhận hoàn toàn khả năng biết bất kỳ sự kiện lịch sử nào từ sử liệu cổ.';
      }
      return null;
    }

    function openElenchusOverlay(node, token) {
      if (!node || token !== state.sceneToken) return;
      state.currentElenchusNode = node;
      state.currentElenchusStance = null;
      $('elenchus-step-label').textContent = 'Vòng 1/2 — Nêu lập trường';
      $('elenchus-topic-badge').textContent = `${node.actNum} · ${node.topic}`;
      $('elenchus-badges').innerHTML = renderAcademicBadgesHtml(node.labels || ['interpretation', 'reconstruction'], 'data-inspect-scope="elenchus"');
      $('elenchus-prompt').textContent = node.prompt;
      hide($('elenchus-analysis-box'));
      hide($('elenchus-result-box'));
      const backBtn = $('btn-elenchus-back');
      if (backBtn) {
        if (state.historyStack.length > 0) show(backBtn); else hide(backBtn);
        backBtn.onclick = () => { if (token === state.sceneToken) stepBack(); };
      }
      const optBox = $('elenchus-options');
      optBox.innerHTML = '';
      show(optBox);

      seededOrder(node.stances.length, `${node.id}|r1`).map(k => node.stances[k]).forEach((st, idx) => {
        const btn = document.createElement('button');
        btn.className = 'touch-btn w-full text-left p-3 rounded-xl bg-[#141c2f] hover:bg-[#1e2a45] border border-[#d4af37]/50 hover:border-[#f3d98b] text-xs sm:text-sm text-[#f7f3e8] leading-relaxed cursor-pointer transition';
        btn.innerHTML = `<span class="inline-block px-2 py-0.5 mr-2 rounded bg-[#d4af37] text-[#0b0e17] font-bold text-[11px]">${String.fromCharCode(65 + idx)}</span>${escapeHtml(st.label)}`;
        btn.onclick = () => { if (token === state.sceneToken) { audio.unlock(); openElenchusRound2(node, st, token); } };
        optBox.appendChild(btn);
      });

      const freeBtn = document.createElement('button');
      freeBtn.className = 'touch-btn w-full text-center p-3 rounded-xl bg-sky-950/50 hover:bg-sky-900/60 border border-sky-400/55 text-xs sm:text-sm text-sky-200 font-semibold cursor-pointer transition';
      freeBtn.textContent = '✍️ Hoặc tự viết lập trường của bạn (Mở Chế độ Suy tư tự do 7 bước)';
      freeBtn.onclick = () => openFreeElenchusRoom(`Chủ đề ${node.actNum}: ${node.topic}`);
      optBox.appendChild(freeBtn);

      show($('elenchus-overlay'));
    }

    function openElenchusRound2(node, stance, token) {
      state.currentElenchusStance = stance;
      $('elenchus-step-label').textContent = 'Vòng 2/2 — Bảo vệ, Điều chỉnh hay Phản bác?';
      $('elenchus-premise-text').textContent = stance.premise;
      $('elenchus-counter-speaker').textContent = `⚡ ${stance.counterSpeaker}`;
      const counterLabels = /tái dựng/i.test(stance.counterSpeaker) ? ['reconstruction', 'interpretation'] : ['primary_source', 'reconstruction'];
      $('elenchus-counter-badges').innerHTML = renderAcademicBadgesHtml(counterLabels, 'data-inspect-scope="elenchus"');
      $('elenchus-counter-text').textContent = stance.counterText;
      show($('elenchus-analysis-box'));

      const optBox = $('elenchus-options');
      optBox.innerHTML = '';
      seededOrder(stance.round2.length, `${node.id}|${stance.key}|r2`).map(k => stance.round2[k]).forEach((r2, di) => {
        const btn = document.createElement('button');
        btn.className = 'touch-btn w-full text-left p-3 rounded-xl bg-[#141c2f] hover:bg-[#1e2a45] border border-sky-400/45 hover:border-[#f3d98b] text-xs sm:text-sm text-[#f7f3e8] leading-relaxed cursor-pointer transition';
        btn.textContent = '(' + String.fromCharCode(65 + di) + ') ' + String(r2.label).replace(/^\s*\([A-Da-d]\)\s*/, '');
        btn.onclick = () => { if (token === state.sceneToken) { audio.unlock(); finishElenchus(node, stance, r2, token); } };
        optBox.appendChild(btn);
      });
    }

    function finishElenchus(node, stance, r2, token) {
      hide($('elenchus-options'));
      const preSnap = JSON.parse(JSON.stringify({
        actIdx: state.actIdx,
        lineIdx: state.lineIdx,
        extraQueue: state.extraQueue,
        jurySim: state.jurySim,
        commitments: state.commitments,
        elenchusLog: state.elenchusLog,
        chatHistoryLen: state.chatHistory.length
      }));
      const crossWarn = checkCrossTension(node.id, stance.key, r2.mode);
      state.jurySim = Math.max(10, Math.min(90, state.jurySim + (r2.jury || 0)));
      state.commitments[node.id] = stance.key;
      state.elenchusLog = state.elenchusLog.filter(x => x.nodeId !== node.id);
      state.elenchusLog.push({
        nodeId: node.id, actNum: node.actNum, topic: node.topic,
        stance: stance.label, premise: stance.premise,
        mode: r2.mode, response: r2.label, verdict: r2.verdict, crossWarn
      });
      updateJuryHUD();
      saveProgress();

      $('elenchus-result-verdict').textContent = `✦ ${r2.verdict}`;
      $('elenchus-result-detail').textContent = r2.detail;
      if (crossWarn) { $('elenchus-cross-alert').textContent = `⚠️ ${crossWarn}`; show($('elenchus-cross-alert')); }
      else hide($('elenchus-cross-alert'));
      show($('elenchus-result-box'));

      $('btn-elenchus-done').onclick = () => {
        if (token !== state.sceneToken) return;
        hide($('elenchus-overlay'));
        state.historyStack.push(preSnap);
        if (state.historyStack.length > 90) state.historyStack.shift();
        $('btn-back').disabled = state.historyStack.length === 0;
        state.lineIdx++;
        if (r2.follow) state.extraQueue.push(r2.follow);
        saveProgress();
        renderCurrentStep(false);
      };
    }

    /* 13. HOẠT CẢNH BỎ PHIẾU PSEPHOS */
    function openPsephosOverlay(line, token) {
      $('psephos-title').textContent = line.title;
      $('psephos-primary-cite').textContent = line.primaryCite;
      $('psephos-primary-text').textContent = line.primaryText;
      $('psephos-secondary-cite').textContent = line.secondaryCite;
      $('psephos-lbl-left').textContent = line.leftLbl;
      $('psephos-lbl-right').textContent = line.rightLbl;
      $('psephos-note').textContent = line.note;
      $('vote-left-num').textContent = '~0';
      $('vote-right-num').textContent = '~0';
      hide($('btn-psephos-continue'));
      show($('psephos-overlay'));

      let step = 0; const totalSteps = 28;
      timers.clearGroup('vote');
      timers.setInterval('vote', () => {
        if (token !== state.sceneToken) { timers.clearGroup('vote'); return; }
        step++;
        const ratio = step / totalSteps;
        $('vote-left-num').textContent = `~${Math.round(line.leftTarget * ratio)}`;
        $('vote-right-num').textContent = `~${Math.round(line.rightTarget * ratio)}`;
        if (step % 3 === 0) audio.playCoin();
        if (step >= totalSteps) {
          timers.clearGroup('vote');
          audio.playGavel();
          show($('btn-psephos-continue'));
        }
      }, 55);

      $('btn-psephos-continue').onclick = () => {
        if (token !== state.sceneToken) return;
        timers.clearGroup('vote');
        hide($('psephos-overlay'));
        pushSnapshot();
        state.lineIdx++;
        saveProgress();
        renderCurrentStep(false);
      };
    }

    /* 14. HỆ THỐNG ĐÁNH GIÁ TƯ DUY 7 CHIỀU & BẢN KIỂM TOÁN LẬP LUẬN (KHÔNG CHẤM ĐIỂM SỐ / KHÔNG XẾP HẠNG) */
    const THINKING_DIM_ORDER = [
      'clarity',
      'logical_validity',
      'evidence_quality',
      'counterargument',
      'conceptual_precision',
      'epistemic_calibration',
      'intellectual_revision'
    ];

    const THINKING_DIM_META = {
      clarity: {
        id: 'clarity', num: 1, title: '1. Clarity — Độ rõ ràng',
        desc: 'Luận đề có xác định rõ phạm vi, có thể kiểm tra và tránh nhập nhằng không.'
      },
      logical_validity: {
        id: 'logical_validity', num: 2, title: '2. Logical Validity — Tính hợp lệ logic',
        desc: 'Kết luận có theo sau từ tiền đề không và có phát hiện lỗi suy luận không.'
      },
      evidence_quality: {
        id: 'evidence_quality', num: 3, title: '3. Evidence Quality — Chất lượng chứng cứ',
        desc: 'Chứng cứ có liên quan, kiểm tra độ tin cậy nguồn và phân biệt sự kiện với ý kiến / tương quan với nhân quả không.'
      },
      counterargument: {
        id: 'counterargument', num: 4, title: '4. Counterargument — Xử lý phản biện',
        desc: 'Có hiểu đúng quan điểm đối lập, phản hồi đúng trọng tâm thay vì né tránh phản chứng không.'
      },
      conceptual_precision: {
        id: 'conceptual_precision', num: 5, title: '5. Conceptual Precision — Độ chính xác khái niệm',
        desc: 'Có phân biệt khái niệm gần nhau và tránh đánh tráo nghĩa của thuật ngữ không.'
      },
      epistemic_calibration: {
        id: 'epistemic_calibration', num: 6, title: '6. Epistemic Calibration — Hiệu chỉnh niềm tin',
        desc: 'Mức độ tự tin có tương xứng với chứng cứ và biết thừa nhận “chưa đủ dữ liệu” khi cần không.'
      },
      intellectual_revision: {
        id: 'intellectual_revision', num: 7, title: '7. Intellectual Revision — Sửa đổi nhận thức',
        desc: 'Có nhận ra sai lầm hoặc giữ vững/điều chỉnh luận đề một cách có căn cứ không (không mặc định đổi ý là tốt hơn).'
      }
    };

    const EVAL_STATUS_META = {
      strong:            { label: 'Vững', heuristicHint: 'Tín hiệu cấu trúc rõ trong văn bản phiên này', cls: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/55' },
      developing:        { label: 'Đang hình thành', heuristicHint: 'Đã có tín hiệu bước đầu, có thể làm sắc nét hơn', cls: 'bg-sky-500/20 text-sky-200 border border-sky-400/55' },
      needs_work:        { label: 'Cần củng cố', heuristicHint: 'Chưa thấy rõ dấu hiệu cấu trúc trên câu chữ hiện tại', cls: 'bg-amber-500/20 text-amber-200 border border-amber-400/55' },
      insufficient_data: { label: 'Chưa đủ dữ liệu để đánh giá', heuristicHint: 'Cần bổ sung nội dung ở bước tương ứng', cls: 'bg-purple-500/20 text-purple-200 border border-purple-400/50' }
    };

    function clipQuote(text, maxLen = 135) {
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      if (!clean) return '';
      return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
    }

    function wordOverlapRatio(a, b) {
      const tok = (s) => new Set(String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length >= 2));
      const sa = tok(a), sb = tok(b);
      if (sa.size === 0 || sb.size === 0) return 0;
      let hit = 0;
      sa.forEach(w => { if (sb.has(w)) hit++; });
      return hit / Math.max(sa.size, sb.size);
    }

    /* ==================== GIAI ĐOẠN 2: PHÂN TÍCH CẤU TRÚC LẬP LUẬN, NGỤY BIỆN CẤU TRÚC & CHẤT LƯỢNG PHẢN VÍ DỤ ==================== */
    const VN_STOPWORDS = new Set([
      'là', 'và', 'của', 'có', 'không', 'được', 'cho', 'trong', 'với', 'một', 'những', 'các',
      'này', 'đó', 'thì', 'mà', 'khi', 'như', 'về', 'từ', 'đến', 'để', 'cũng', 'vẫn', 'đang',
      'đã', 'sẽ', 'rất', 'quá', 'lại', 'còn', 'chỉ', 'nếu', 'vì', 'nên', 'bởi', 'do', 'hay',
      'hoặc', 'nhưng', 'tuy', 'nhiên', 'tôi', 'bạn', 'anh', 'chị', 'họ', 'ta', 'mình', 'người',
      'việc', 'điều', 'cái', 'sự', 'theo', 'trên', 'dưới', 'ra', 'vào', 'ở', 'tại', 'qua', 'lên'
    ]);

    function extractContentTokens(text) {
      return String(text || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 2 && !VN_STOPWORDS.has(w));
    }

    function contentOverlapRatio(a, b) {
      const sa = new Set(extractContentTokens(a));
      const sb = new Set(extractContentTokens(b));
      if (sa.size === 0 || sb.size === 0) return 0;
      let hit = 0;
      sa.forEach(w => { if (sb.has(w)) hit++; });
      return hit / Math.min(sa.size, sb.size);
    }

    /* 1. PHÂN BIỆT NHẬN DIỆN TỪ KHÓA BỀ MẶT VỚI CẤU TRÚC LẬP LUẬN THỰC CHẤT */
    function analyzeArgumentStructure(text) {
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      const lower = clean.toLowerCase();
      const contentTokens = extractContentTokens(clean);
      const uniqueContent = new Set(contentTokens);

      // Lớp A: Tín hiệu từ khóa bề mặt
      const kwScopeMatches = lower.match(/(trong trường hợp|phạm vi|ngoại trừ|trừ khi|điều kiện|chỉ khi|giới hạn|xét riêng)/gi) || [];
      const kwReasonMatches = lower.match(/(?:^|[\s,.;:!?()'"“”\-])(bởi vì|tại vì|vì|do đó|suy ra|vì vậy|cho nên|nên|dựa trên|căn cứ vào|nhằm)(?=$|[\s,.;:!?()'"“”\-])/gi) || [];
      const kwContrastMatches = lower.match(/(tuy nhiên|nhưng|trái lại|mặt khác|ngược lại|khác với|phân biệt|không đồng nhất)/gi) || [];
      const totalKwHits = kwScopeMatches.length + kwReasonMatches.length + kwContrastMatches.length;

      // Lớp B: Phân tích cấu trúc mệnh đề (Tiền đề -> Kết luận / Điều kiện -> Hệ quả)
      let premiseClause = '';
      let conclusionClause = '';
      let hasPremiseConclusionPair = false;

      // Dạng 1: [Kết luận] vì/bởi vì/do [Tiền đề]
      const mBecause = clean.match(/^(.{6,}?)\s+(?:bởi vì|vì|do)\s+(.{6,})$/i);
      // Dạng 2: Vì/Do [Tiền đề] nên/suy ra/do đó [Kết luận]
      const mTherefore = clean.match(/(?:vì|bởi vì|do|nếu|giả sử)\s+(.{6,}?)[,;:]?\s+(?:nên|cho nên|do đó|suy ra|vì vậy|thì)\s+(.{6,})/i);
      // Dạng 3: [Tiền đề], suy ra/do đó/vì vậy [Kết luận]
      const mSo = clean.match(/^(.{6,}?)[,;:]\s*(?:suy ra|do đó|vì vậy|cho nên|nên)\s+(.{6,})$/i);
      // Dạng 4: Vì/Do/Nếu [Tiền đề], [Kết luận] (lược bỏ từ nối vế 2 theo văn phong tiếng Việt tự nhiên)
      const mCommaClause = clean.match(/^(?:vì|bởi vì|tại vì|do|nếu|giả sử)\s+(.{6,}?),\s*(.{6,})$/i);
      // Dạng 5: [Kết luận], bằng chứng là/ví dụ như [Tiền đề]
      const mEvidenceClause = clean.match(/^(.{6,}?)[,;:]\s*(?:bằng chứng là|minh chứng là|ví dụ là|ví dụ như|chẳng hạn như)\s+(.{6,})$/i);

      if (mTherefore) {
        premiseClause = mTherefore[1].trim();
        conclusionClause = mTherefore[2].trim();
      } else if (mSo) {
        premiseClause = mSo[1].trim();
        conclusionClause = mSo[2].trim();
      } else if (mBecause) {
        conclusionClause = mBecause[1].trim();
        premiseClause = mBecause[2].trim();
      } else if (mCommaClause) {
        premiseClause = mCommaClause[1].trim();
        conclusionClause = mCommaClause[2].trim();
      } else if (mEvidenceClause) {
        conclusionClause = mEvidenceClause[1].trim();
        premiseClause = mEvidenceClause[2].trim();
      }

      const SCAFFOLD_RX = /(trong trường hợp|phạm vi|ngoại trừ|trừ khi|điều kiện|chỉ khi|giới hạn|xét riêng|bởi vì|do đó|suy ra|vì vậy|cho nên|dựa trên|căn cứ vào|tuy nhiên|trái lại|mặt khác|ngược lại|khác với|phân biệt|không đồng nhất)/gi;
      const stripScaffold = (s) => String(s || '').replace(SCAFFOLD_RX, ' ');

      const premTokens = extractContentTokens(stripScaffold(premiseClause));
      const concTokens = extractContentTokens(stripScaffold(conclusionClause));
      let hasImplicitReasoning = false;
      let structureType = 'none';
      if (premTokens.length >= 2 && concTokens.length >= 2) {
        hasPremiseConclusionPair = true;
        structureType = 'explicit_connective';
      } else {
        // Phương án 2: Nhận diện lập luận đa câu ngầm định (parataxis) trong tiếng Việt không cần từ nối tường minh
        const IMPLICIT_LINK_RX = /(ví dụ|chẳng hạn|thực tế|bằng chứng|ngược lại|tuy nhiên|nhưng|(?:^|[\s,.;:!?])song(?=$|[\s,.;:!?])|hệ quả|điều này cho thấy|nghĩa là|như vậy|từ đó|kết quả là|mặt khác|trái lại|đáng chú ý)/i;
        const sentences = clean.split(/[.!?;\n]+/).map((s) => s.trim()).filter(Boolean);
        if (sentences.length >= 2) {
          for (let i = 0; i < sentences.length - 1; i++) {
            const s1 = sentences[i];
            const s2 = sentences[i + 1];
            const t1 = extractContentTokens(stripScaffold(s1));
            const t2 = extractContentTokens(stripScaffold(s2));
            if (t1.length >= 4 && t2.length >= 4) {
              const set1 = new Set(t1);
              const shared = t2.filter((tok) => set1.has(tok));
              const overlap = contentOverlapRatio(s1, s2);
              const hasDiscourseBridge = IMPLICIT_LINK_RX.test(s2) || shared.length >= 1;
              if (hasDiscourseBridge && overlap < 0.72) {
                premiseClause = s1;
                conclusionClause = s2;
                hasPremiseConclusionPair = true;
                hasImplicitReasoning = true;
                structureType = 'implicit_multi_sentence';
                break;
              }
            }
          }
        }
      }

      // Kiểm tra phạm vi/điều kiện có mệnh đề cụ thể đi kèm (chống viết mỗi từ "phạm vi" hoặc "trong trường hợp")
      const mScopeDetail = clean.match(/(?:trong trường hợp|phạm vi|ngoại trừ|trừ khi|chỉ khi|với điều kiện|giới hạn ở)\s+([^.,;!?]{6,})/i);
      const hasSubstantiveScope = Boolean(mScopeDetail && extractContentTokens(stripScaffold(mScopeDetail[1])).length >= 2);

      // Kiểm tra nguy cơ nhồi từ khóa: loại bỏ các cụm từ nối/phạm vi rồi đếm từ nội dung thực chất còn lại
      const nonKwContent = new Set(extractContentTokens(stripScaffold(lower)));
      const keywordStuffingRisk = (totalKwHits >= 2 && nonKwContent.size < 3) ||
        (totalKwHits >= 3 && !hasPremiseConclusionPair && !hasSubstantiveScope && nonKwContent.size < 5);

      // Kiểm tra lặp vòng tròn giữa tiền đề và kết luận ngay trong một câu lập luận
      const internalCircular = hasPremiseConclusionPair && contentOverlapRatio(premiseClause, conclusionClause) >= 0.72;

      return {
        contentWordCount: contentTokens.length,
        uniqueContentCount: uniqueContent.size,
        keywordSignals: {
          scope: kwScopeMatches.length > 0,
          reason: kwReasonMatches.length > 0,
          contrast: kwContrastMatches.length > 0,
          totalHits: totalKwHits
        },
        structure: {
          hasPremiseConclusionPair,
          hasImplicitReasoning,
          structureType,
          hasSubstantiveScope,
          premiseClause,
          conclusionClause,
          internalCircular,
          isSubstantive: (hasPremiseConclusionPair || hasSubstantiveScope || uniqueContent.size >= 5) && !keywordStuffingRisk
        },
        keywordStuffingRisk
      };
    }

    /* 2. PHÁT HIỆN NGỤY BIỆN THEO CẤU TRÚC SUY LUẬN (NỘI MỆNH ĐỀ & LIÊN BƯỚC) */
    function detectStructuralFallacies({ claimAll, defAll, assAll, evAll, ceAll, conAll, revAll, keyTerms }) {
      const found = [];
      const add = (name, stepId, patternType, explanation, quote) => {
        if (!found.some(f => f.name === name && f.stepId === stepId)) {
          found.push({
            name,
            stepId,
            patternType,
            explanation,
            quote: clipQuote(quote),
            confidenceNote: `Phát hiện theo ${patternType.toLowerCase()} — người học cần tự đối chiếu với ý định lập luận của mình.`
          });
        }
      };

      const stepsText = [
        { id: 'CLAIM', text: claimAll },
        { id: 'DEFINITION', text: defAll },
        { id: 'ASSUMPTION', text: assAll },
        { id: 'EVIDENCE', text: evAll },
        { id: 'COUNTEREXAMPLE', text: ceAll },
        { id: 'CONTRADICTION', text: conAll },
        { id: 'REVISION', text: revAll }
      ].filter(x => x.text);

      // A. Vòng tròn suy luận (Begging the Question) trong cấu trúc Tiền đề -> Kết luận
      stepsText.forEach(({ id, text }) => {
        const st = analyzeArgumentStructure(text);
        if (st.structure.internalCircular) {
          add(
            'Suy luận vòng tròn / Khất đề (Begging the Question)',
            id,
            'Cấu trúc suy luận',
            'Mệnh đề tiền đề và mệnh đề kết luận lặp lại gần như cùng một nội dung khái niệm, khiến lý do không độc lập với điều cần chứng minh.',
            text
          );
        }
      });

      // B. Ngụy biện số đông theo cấu trúc suy luận (Tiền đề: số đông đồng thuận -> Kết luận: đúng/công bằng/chân lý)
      stepsText.forEach(({ id, text }) => {
        const hasPopPremise = /(số đông|đa số|phần lớn|hầu hết mọi người|nhiều người|xã hội|cộng đồng).{0,45}(tin|đồng ý|ủng hộ|bầu chọn|chấp nhận|thừa nhận|cho rằng)/i.test(text);
        const hasTruthJump = /(nên|suy ra|vì vậy|do đó|chứng tỏ|tức là|chắc chắn là|luôn là|tất yếu là).{0,35}(đúng|chân lý|công bằng|công lý|đạo đức|chính đáng)/i.test(text);
        const directPop = /(số đông luôn đúng|đa số quyết định thì chắc chắn đúng|ai cũng tin nên đúng|nhiều người đồng ý là công lý)/i.test(text);
        const isCritiquingPop = /(không đồng nghĩa|chưa chắc|không tự động|sai lầm|có thể sai|không phải cứ)/i.test(text);
        if ((directPop || (hasPopPremise && hasTruthJump)) && !isCritiquingPop) {
          add(
            'Ngụy biện số đông (Argumentum ad populum)',
            id,
            'Cấu trúc suy luận',
            'Suy diễn trực tiếp từ sự đồng thuận của số đông sang tính đúng đắn hay công bằng mà thiếu tiêu chuẩn độc lập.',
            text
          );
        }
      });

      // C. Lưỡng nan giả theo cấu trúc (ép 2 thái cực loại trừ nhau và đóng kín phương án trung gian)
      stepsText.forEach(({ id, text }) => {
        const hasBinary = /(chỉ có hai lựa chọn|chỉ có hai cách|hoặc là .{3,60} hoặc là .{3,60}|nếu không .{3,50} thì chắc chắn .{3,50}|chỉ có đúng hoặc sai hoàn toàn)/i.test(text);
        const closesMiddle = /(không có cách nào khác|không có lựa chọn nào khác|không có vùng xám|chỉ có hai|hoàn toàn)/i.test(text);
        const allowsNuance = /(phương án thứ ba|trung gian|ngoài hai cách|tùy mức độ)/i.test(text);
        if (hasBinary && closesMiddle && !allowsNuance) {
          add(
            'Lưỡng nan giả (False Dilemma)',
            id,
            'Cấu trúc suy luận',
            'Đóng khung vấn đề thành hai cực loại trừ nhau mà chưa chứng minh không tồn tại phương án trung gian hoặc điều kiện biên.',
            text
          );
        }
      });

      // D. Trượt dốc thiếu cơ chế trung gian (Slippery Slope)
      stepsText.forEach(({ id, text }) => {
        const hasChain = /(nếu .{3,65}(?:thì|,|chắc chắn|tất yếu).{2,65}(?:rồi sẽ|sẽ|dẫn đến|kéo theo).{2,75}(?:sụp đổ|hỗn loạn|tan rã|diệt vong|mất hết|mất sạch|mất khả năng|phá hủy hoàn toàn|chấm dứt hoàn toàn))/i.test(text);
        const hasMechanism = /(xác suất|cơ chế|bằng chứng thực nghiệm|nghiên cứu cho thấy)/i.test(text);
        const isMetaCritique = /(chỉ lo rằng|là suy diễn|ngụy biện trượt dốc|thiếu cơ chế|không hẳn sẽ dẫn đến)/i.test(text);
        if (hasChain && !hasMechanism && !isMetaCritique) {
          add(
            'Ngụy biện trượt dốc (Slippery Slope)',
            id,
            'Cấu trúc suy luận',
            'Nhảy từ một hành động ban đầu sang hệ quả thảm khốc cuối chuỗi mà không chứng minh các mắt xích nhân quả trung gian.',
            text
          );
        }
      });

      // E. Nhầm tương quan / trình tự thời gian thành nhân quả (Post Hoc / Correlation -> Causation)
      stepsText.forEach(({ id, text }) => {
        const hasTemporalOrCorr = /(xảy ra (?:trước|cùng lúc|song song)|đi cùng nhau|xuất hiện sau khi|tăng cùng lúc|từ khi .{3,45}(?:thì|,) .{2,45}(?:tăng|giảm|xuất hiện)|cứ sau khi)/i.test(text);
        const hasCausalJump = /(nên chắc chắn là nguyên nhân|(?:suy ra|chứng tỏ|vì thế|do đó) .{0,35}(?:gây ra|gây|là nguyên nhân))/i.test(text);
        const distinguishes = /(chưa chắc là nguyên nhân|tương quan không phải nhân quả|có thể do biến thứ ba|trùng hợp)/i.test(text);
        if (hasTemporalOrCorr && hasCausalJump && !distinguishes) {
          add(
            'Đánh đồng tương quan với nhân quả (Post Hoc / False Cause)',
            id,
            'Cấu trúc suy luận',
            'Kết luận quan hệ nhân quả chỉ dựa trên sự xuất hiện trước–sau hoặc đồng biến mà chưa loại trừ yếu tố đồng nhiễu.',
            text
          );
        }
      });

      // F. Công kích cá nhân / Đánh tráo nguồn phát ngôn (Ad Hominem)
      stepsText.forEach(({ id, text }) => {
        const hasPersonalAttack = /(vì (?:anh ta|ông ta|bà ta|hắn|họ|kẻ đó|người nói) (?:chỉ là |vốn là )?(?:ngu|hèn|đạo đức giả|thiếu tư cách|thiếu hiểu biết|kẻ ngoại đạo|điên|ích kỷ|có động cơ xấu).{0,40}(?:nên|suy ra|vì vậy).{0,35}(?:sai|vô nghĩa|không đáng tin|bác bỏ))/i.test(text);
        const hasPersonalAttackReverse = /(?:sai hoàn toàn|sai|vô nghĩa|không đáng tin|bác bỏ).{0,35}(?:vì|bởi vì|do)\s+(?:anh ta|ông ta|bà ta|hắn|họ|kẻ đó|người nói)\s+(?:chỉ là |vốn là )?(?:ngu|hèn|đạo đức giả|thiếu tư cách|thiếu hiểu biết|kẻ ngoại đạo|điên|ích kỷ|có động cơ xấu)/i.test(text);
        const isMetaCritique = /(không nên bác bỏ|đừng bác bỏ|không thể bác bỏ|ngụy biện công kích cá nhân)/i.test(text);
        if ((hasPersonalAttack || hasPersonalAttackReverse) && !isMetaCritique) {
          add(
            'Công kích cá nhân (Ad Hominem)',
            id,
            'Cấu trúc suy luận',
            'Bác bỏ tính đúng–sai của lập luận dựa vào phẩm chất hoặc động cơ người nói thay vì kiểm tra tiền đề của lập luận.',
            text
          );
        }
      });

      // G. Ngoại lệ tùy tiện (Special Pleading)
      stepsText.forEach(({ id, text }) => {
        if (/(riêng tôi thì khác|chỉ riêng .{2,35} mới được ngoại lệ|luật áp dụng cho người khác chứ không)/i.test(text)) {
          add(
            'Ngoại lệ tùy tiện (Special Pleading)',
            id,
            'Cấu trúc suy luận',
            'Áp dụng tiêu chuẩn chặt cho người khác nhưng tự miễn trừ cho lập trường của mình mà không nêu nguyên tắc chung.',
            text
          );
        }
      });

      // H. Đánh tráo khái niệm liên bước (Cross-step Equivocation)
      if (defAll && (ceAll || conAll)) {
        const defLower = defAll.toLowerCase();
        const laterLower = (ceAll + ' ' + conAll).toLowerCase();
        const definedByLaw = /(theo pháp luật|hợp pháp|luật quy định|nhà nước ban hành)/i.test(defLower) && !/(đạo đức|lương tâm)/i.test(defLower);
        const switchedToMoral = /(trái lương tâm|bất công về đạo đức|luật tự nhiên)/i.test(laterLower) && !/(điều chỉnh định nghĩa|mở rộng định nghĩa|đổi định nghĩa|phân biệt lại)/i.test(laterLower);
        if (definedByLaw && switchedToMoral) {
          add(
            'Nguy cơ đánh tráo khái niệm liên bước (Cross-step Equivocation)',
            'CONTRADICTION',
            'Phân tích liên bước',
            'Ở Bước 2 bạn định nghĩa khái niệm theo tiêu chuẩn pháp luật/hình thức, nhưng ở bước sau lại chuyển sang tiêu chuẩn đạo đức/lương tâm mà chưa tuyên bố điều chỉnh định nghĩa.',
            ceAll || conAll
          );
        }
      }

      return found;
    }

    /* 3. ĐÁNH GIÁ CHẤT LƯỢNG PHẢN VÍ DỤ (4 TIÊU CHÍ ĐỘC LẬP) */
    function evaluateCounterexampleQuality(ceAll, claimAll, defAll, keyTerms = []) {
      const clean = String(ceAll || '').trim();
      if (!clean) {
        return {
          tier: 'insufficient',
          label: 'Chưa có phản ví dụ',
          criteria: { topicRelevance: false, hasConcreteCase: false, targetsCondition: false, notEvasive: true },
          summary: 'Chưa có dữ liệu ở Bước 5 (COUNTEREXAMPLE).'
        };
      }

      const evasive = /(không quan tâm|kệ|vô nghĩa|tào lao|không liên quan|chẳng ảnh hưởng gì|nói sao cũng vậy|tôi vẫn tin thế thôi)/i.test(clean);
      const repetitiveOnly = wordOverlapRatio(clean, claimAll) > 0.72 && !/(tuy nhiên|nhưng|ngoại trừ|điều kiện|trừ khi|phản ví dụ|thừa nhận|điều chỉnh)/i.test(clean);
      const notEvasive = !evasive && !repetitiveOnly;

      // Tiêu chí 1: Tính liên quan tới luận đề / khái niệm cốt lõi
      const lower = clean.toLowerCase();
      const hitsKeyTerm = Array.isArray(keyTerms) && keyTerms.some(t => t && lower.includes(String(t).toLowerCase()));
      const overlapClaim = contentOverlapRatio(clean, claimAll + ' ' + defAll);
      const topicRelevance = hitsKeyTerm || overlapClaim >= 0.14;

      // Tiêu chí 2: Tính cụ thể của tình huống phản chứng / trường hợp biên
      const hasConcreteMarker = /(ví dụ|chẳng hạn|trường hợp|tình huống|giả sử một|khi một người|trong thực tế|vụ án|ngoại lệ khi|bác sĩ|bồi thẩm|tòa án|công dân|học sinh|lính|luật bất công)/i.test(clean);
      const contentCount = extractContentTokens(clean).length;
      const hasConcreteCase = hasConcreteMarker && contentCount >= 5;

      // Tiêu chí 3: Chỉ ra mâu thuẫn với điều kiện cần/đủ của luận đề
      const hasConflictStructure = /(nhưng lại|mà vẫn|tuy .{3,50} nhưng|dù .{3,50} vẫn|trái với|phá vỡ|không còn đúng|mâu thuẫn với|làm lung lay|ngoại lệ này cho thấy|chứng tỏ điều kiện)/i.test(clean);
      const struct = analyzeArgumentStructure(clean);
      const targetsCondition = hasConflictStructure || (struct.structure.hasPremiseConclusionPair && topicRelevance);

      const passedCount = [topicRelevance, hasConcreteCase, targetsCondition, notEvasive].filter(Boolean).length;

      if (!notEvasive || (!topicRelevance && contentCount < 5)) {
        return {
          tier: 'evasive_or_offtopic',
          label: 'Né tránh / Lặp lại / Chưa chạm luận đề',
          criteria: { topicRelevance, hasConcreteCase, targetsCondition, notEvasive },
          summary: evasive
            ? 'Phản hồi mang tính né tránh phản ví dụ thay vì kiểm tra trực diện.'
            : (repetitiveOnly
              ? 'Phản hồi chủ yếu nhắc lại luận đề cũ mà chưa đối diện với trường hợp ngoại lệ.'
              : 'Phản ví dụ chưa bám vào các khái niệm cốt lõi của luận đề ban đầu.')
        };
      }

      if (topicRelevance && hasConcreteCase && targetsCondition && notEvasive) {
        return {
          tier: 'direct_refutation',
          label: 'Phản ví dụ trực diện & cụ thể',
          criteria: { topicRelevance, hasConcreteCase, targetsCondition, notEvasive },
          summary: 'Nêu được tình huống cụ thể bám sát luận đề và chỉ rõ điểm xung đột với điều kiện của lập luận ban đầu.'
        };
      }

      if (passedCount >= 3 || (topicRelevance && (hasConcreteCase || targetsCondition))) {
        return {
          tier: 'boundary_case',
          label: 'Trường hợp biên (cần làm sắc nét mâu thuẫn)',
          criteria: { topicRelevance, hasConcreteCase, targetsCondition, notEvasive },
          summary: !hasConcreteCase
            ? 'Đã chạm đúng trọng tâm luận đề nhưng cần đưa ra một tình huống/ví dụ cụ thể thay vì nói khái quát.'
            : 'Đã nêu được tình huống biên nhưng cần chỉ rõ hơn tình huống đó làm lung lay điều kiện nào của luận đề.'
        };
      }

      return {
        tier: 'concession_only',
        label: 'Chỉ mới nhượng bộ bề mặt (thiếu phản ví dụ cụ thể)',
        criteria: { topicRelevance, hasConcreteCase, targetsCondition, notEvasive },
        summary: 'Mới có dấu hiệu thừa nhận chung chung bằng từ khóa, chưa dựng được một trường hợp phản chứng cụ thể.'
      };
    }

    /* HÀM LÕI ĐÁNH GIÁ TƯ DUY 7 CHIỀU (ĐỊNH TÍNH — PHÂN TÁCH TỪ KHÓA VS CẤU TRÚC LẬP LUẬN) */
    function evaluateElenchusThinking(session = getElenchusSession()) {
      const s = isPlainObject(session) && isPlainObject(session.steps) ? session : createElenchusSession('');
      const stClaim = s.steps.CLAIM;
      const stDef = s.steps.DEFINITION;
      const stAss = s.steps.ASSUMPTION;
      const stEv = s.steps.EVIDENCE;
      const stCe = s.steps.COUNTEREXAMPLE;
      const stCon = s.steps.CONTRADICTION;
      const stRev = s.steps.REVISION;

      const joinInputs = (st) => (st && Array.isArray(st.inputs) ? st.inputs.map(x => x.text).join(' ') : '').trim();
      const firstInput = (st) => (st && Array.isArray(st.inputs) && st.inputs[0] ? st.inputs[0].text : '');
      const lastInput = (st) => (st && Array.isArray(st.inputs) && st.inputs.length ? st.inputs[st.inputs.length - 1].text : '');

      const claimAll = joinInputs(stClaim);
      const defAll = joinInputs(stDef);
      const assAll = joinInputs(stAss);
      const evAll = joinInputs(stEv);
      const ceAll = joinInputs(stCe);
      const conAll = joinInputs(stCon);
      const revAll = joinInputs(stRev);

      const completedCount = ELENCHUS_STEP_ORDER.filter(id => s.steps[id].status === 'completed').length;
      const activeOrAnsweredSteps = ELENCHUS_STEP_ORDER.filter(id => s.steps[id].inputs.length > 0).length;

      const dimensions = {};
      const strengths = [];
      const weaknesses = [];
      const keyTerms = (stDef.data && stDef.data.keyTerms && stDef.data.keyTerms.length)
        ? stDef.data.keyTerms
        : extractKeyTermsFromClaim(claimAll, s.topic);

      const fallaciesDetected = detectStructuralFallacies({
        claimAll, defAll, assAll, evAll, ceAll, conAll, revAll, keyTerms
      });
      const missingEvidence = [];
      const followUpQuestions = [];
      const improvementSuggestions = [];

      const pushFallacy = (name, stepId, explanation, quote, patternType = 'Cấu trúc suy luận') => {
        if (!fallaciesDetected.some(f => f.name === name && f.stepId === stepId)) {
          fallaciesDetected.push({
            name,
            stepId,
            patternType,
            explanation,
            quote: clipQuote(quote),
            confidenceNote: `Phát hiện theo ${patternType.toLowerCase()} — người học cần tự đối chiếu với ý định lập luận của mình.`
          });
        }
      };

      const makeDim = (id, status, reason, quote, signalLayer = 'structural', extraMeta = null) => {
        const layerLabel = signalLayer === 'structural'
          ? 'Phân tích cấu trúc lập luận (Heuristic cục bộ)'
          : (signalLayer === 'keyword_only'
            ? 'Chỉ mới ghi nhận tín hiệu từ khóa bề mặt — chưa đủ cấu trúc lập luận'
            : 'Chưa đủ dữ liệu lập luận');
        return Object.assign({
          id,
          title: THINKING_DIM_META[id].title,
          status,
          statusLabel: EVAL_STATUS_META[status].label,
          reason,
          exampleQuote: clipQuote(quote),
          signalLayer,
          verificationTag: layerLabel
        }, extraMeta || {});
      };

      /* 1. CLARITY — ĐỘ RÕ RÀNG (Tách bạch từ khóa phạm vi vs mệnh đề có phạm vi/căn cứ thực chất) */
      if (!claimAll || stClaim.inputs.length === 0) {
        dimensions.clarity = makeDim('clarity', 'insufficient_data', 'Chưa có luận đề đầu vào ở Bước 1 (CLAIM) nên chưa đủ dữ liệu để đánh giá độ rõ ràng.', '', 'insufficient');
      } else {
        const claimQuote = stClaim.data.testableClaim || firstInput(stClaim);
        const claimStruct = analyzeArgumentStructure(claimAll);
        const hasAbsolutism = /(luôn luôn|tất cả mọi|mọi thứ đều|không bao giờ|tuyệt đối|chắc chắn 100%|hiển nhiên là)/i.test(claimAll);
        const hasVague = /(nói chung là|đại khái|kiểu như|thứ gì đó|gì đó|mấy thứ|tùy thôi)/i.test(claimAll);
        const confirmedClaim = stClaim.inputs.length >= 2;

        if (hasAbsolutism && !claimStruct.structure.hasSubstantiveScope) {
          pushFallacy(
            'Khái quát hóa tuyệt đối thiếu phạm vi',
            'CLAIM',
            'Luận đề dùng lượng từ tuyệt đối nhưng chưa có mệnh đề giới hạn điều kiện áp dụng, dễ bị bác bỏ chỉ bằng một ngoại lệ.',
            claimQuote,
            'Cấu trúc suy luận'
          );
        }

        if (claimStruct.keywordStuffingRisk) {
          dimensions.clarity = makeDim(
            'clarity',
            'needs_work',
            'Phát hiện nhiều từ khóa nối/phạm vi trên bề mặt nhưng chưa hình thành mệnh đề khẳng định rõ ràng (Tiền đề → Kết luận). Hệ thống không chấm cao chỉ dựa trên từ khóa.',
            claimQuote,
            'keyword_only'
          );
          weaknesses.push({ dimension: 'Clarity', text: 'Xuất hiện từ khóa phạm vi/lập luận nhưng thiếu nội dung mệnh đề kiểm chứng được.', quote: clipQuote(claimQuote) });
          improvementSuggestions.push('Viết thành một mệnh đề trọn vẹn có chủ thể, điều kiện áp dụng và lý do cụ thể thay vì liệt kê từ nối.');
        } else if (hasVague) {
          dimensions.clarity = makeDim('clarity', 'needs_work', 'Luận đề chứa cách diễn đạt mơ hồ nên khó xác định chính xác điều kiện kiểm chứng đúng–sai.', claimQuote, 'structural');
          weaknesses.push({ dimension: 'Clarity', text: 'Cách diễn đạt luận đề còn mơ hồ, chưa chỉ rõ đối tượng và điều kiện kiểm tra.', quote: clipQuote(claimQuote) });
          improvementSuggestions.push('Viết lại luận đề theo cấu trúc: “Trong phạm vi [X], mệnh đề [Y] đúng vì [Z]”, bỏ các từ mơ hồ như “nói chung”, “kiểu như”.');
        } else if ((claimStruct.structure.hasSubstantiveScope || claimStruct.structure.hasPremiseConclusionPair) && confirmedClaim && !(hasAbsolutism && !claimStruct.structure.hasSubstantiveScope)) {
          dimensions.clarity = makeDim(
            'clarity',
            'strong',
            'Luận đề hình thành cấu trúc mệnh đề rõ ràng (có điều kiện phạm vi thực chất hoặc quan hệ tiền đề–kết luận) và đã được kiểm tra lại sau bước Steelman.',
            claimQuote,
            'structural'
          );
          strengths.push({ dimension: 'Clarity', text: 'Xác định luận đề theo cấu trúc rõ ràng, có phạm vi/căn cứ thực chất chứ không chỉ nêu khẩu hiệu.', quote: clipQuote(claimQuote) });
        } else {
          const onlySurfaceKw = (claimStruct.keywordSignals.scope || claimStruct.keywordSignals.reason) && !claimStruct.structure.hasSubstantiveScope && !claimStruct.structure.hasPremiseConclusionPair;
          const gapNote = onlySurfaceKw
            ? 'Có dùng từ khóa chỉ phạm vi/lý do nhưng vế điều kiện hoặc tiền đề đi kèm chưa đủ rõ để kiểm chứng thực chất.'
            : (hasAbsolutism && !claimStruct.structure.hasSubstantiveScope
              ? 'Luận đề nêu được khẳng định chính nhưng dùng phát biểu bao quát tuyệt đối mà chưa có mệnh đề giới hạn phạm vi.'
              : 'Luận đề đã nêu được lập trường cơ bản nhưng cần làm rõ hơn phạm vi điều kiện hoặc cặp Tiền đề → Kết luận.');
          dimensions.clarity = makeDim('clarity', 'developing', gapNote, claimQuote, onlySurfaceKw ? 'keyword_only' : 'structural');
          weaknesses.push({ dimension: 'Clarity', text: gapNote, quote: clipQuote(claimQuote) });
          improvementSuggestions.push('Bổ sung mệnh đề phạm vi cụ thể (khi nào luận đề đúng và trường hợp biên nào nằm ngoài phạm vi).');
        }
      }

      /* 5. CONCEPTUAL PRECISION — ĐỘ CHÍNH XÁC KHÁI NIỆM */
      let circularError = false;
      if (!defAll || stDef.inputs.length === 0) {
        dimensions.conceptual_precision = makeDim('conceptual_precision', 'insufficient_data', 'Chưa hoàn thành phần làm rõ thuật ngữ ở Bước 2 (DEFINITION) nên chưa đủ dữ liệu để đánh giá độ chính xác khái niệm.', '', 'insufficient');
      } else {
        const defQuote = lastInput(stDef);
        const defStruct = analyzeArgumentStructure(defAll);
        circularError = Boolean(stDef.data.circularFlag || detectsCircularDefinition(defAll, keyTerms));
        const hasDistinctionKw = /(khác với|phân biệt|ranh giới|không đồng nhất|theo nghĩa hẹp|theo nghĩa rộng|tách bạch|tránh nhầm|không phải là)/i.test(defAll);
        const hasSubstantiveDistinction = hasDistinctionKw && defStruct.uniqueContentCount >= 5 && !defStruct.keywordStuffingRisk;
        const hasEquivocationRisk = /(cũng như nhau|là một thôi|nghĩa nào cũng được|tùy người hiểu)/i.test(defAll);

        if (circularError) {
          pushFallacy('Định nghĩa vòng tròn (Circular Definition)', 'DEFINITION', 'Dùng lại chính thuật ngữ đang cần làm rõ để giải thích chính nó, khiến tiêu chuẩn khái niệm không thể kiểm chứng độc lập.', defQuote, 'Cấu trúc suy luận');
        }
        if (hasEquivocationRisk) {
          pushFallacy('Nguy cơ nhập nhằng / Đánh tráo khái niệm (Equivocation)', 'DEFINITION', 'Gộp chung các sắc thái nghĩa khác nhau của khái niệm then chốt, dễ làm lệch kết luận ở các bước suy luận sau.', defQuote, 'Cấu trúc suy luận');
        }

        if (circularError || hasEquivocationRisk || defStruct.keywordStuffingRisk) {
          const reason = circularError
            ? 'Định nghĩa còn mang tính vòng tròn (lặp lại chính từ cần giải thích) nên chưa tạo được tiêu chuẩn phân biệt rõ.'
            : (defStruct.keywordStuffingRisk
              ? 'Có từ khóa phân biệt trên bề mặt nhưng chưa nêu tiêu chí nhận biết thực chất cho khái niệm.'
              : 'Chưa tách bạch các nghĩa gần nhau của thuật ngữ trung tâm, dễ dẫn tới đánh tráo khái niệm.');
          dimensions.conceptual_precision = makeDim('conceptual_precision', 'needs_work', reason, defQuote, defStruct.keywordStuffingRisk ? 'keyword_only' : 'structural');
          weaknesses.push({ dimension: 'Conceptual Precision', text: reason, quote: clipQuote(defQuote) });
          improvementSuggestions.push(`Định nghĩa lại ${keyTerms.map(t => `“${t}”`).join(', ')} bằng tiêu chí nhận biết độc lập và nêu ít nhất một khái niệm dễ bị nhầm lẫn để tách bạch.`);
        } else if (hasSubstantiveDistinction && stDef.inputs.length >= 2) {
          dimensions.conceptual_precision = makeDim('conceptual_precision', 'strong', 'Đã định nghĩa khái niệm không vòng tròn và chủ động phân biệt ranh giới giữa các khái niệm gần nhau bằng tiêu chí cụ thể.', defQuote, 'structural');
          strengths.push({ dimension: 'Conceptual Precision', text: 'Phân biệt rõ ranh giới giữa các khái niệm gần nhau, giảm nguy cơ đánh tráo thuật ngữ.', quote: clipQuote(defQuote) });
        } else {
          dimensions.conceptual_precision = makeDim('conceptual_precision', 'developing', 'Đã mô tả được nghĩa cơ bản của khái niệm chính nhưng cần chỉ rõ hơn ranh giới phân biệt với các khái niệm gần kề dễ gây nhầm lẫn.', defQuote, hasDistinctionKw ? 'keyword_only' : 'structural');
          improvementSuggestions.push('So sánh trực tiếp khái niệm trung tâm với một khái niệm dễ nhầm (ví dụ: hợp pháp vs. công bằng, liều lĩnh vs. can đảm, đồng thuận vs. chân lý).');
        }
      }

      /* 2. LOGICAL VALIDITY — TÍNH HỢP LỆ LOGIC (Dựa trên cấu trúc suy luận & đối chiếu liên bước) */
      if (!assAll && !conAll) {
        dimensions.logical_validity = makeDim('logical_validity', 'insufficient_data', 'Chưa có dữ liệu từ Bước 3 (ASSUMPTION) và Bước 6 (CONTRADICTION) để kiểm tra quan hệ tiền đề – kết luận.', '', 'insufficient');
      } else {
        const logicQuote = conAll ? lastInput(stCon) : lastInput(stAss);
        const logicStruct = analyzeArgumentStructure((assAll + ' ' + conAll).trim());
        const hasPremiseInferenceCheck = /(tiền đề|kết luận|suy ra|mâu thuẫn|nhất quán|trung gian|tất yếu|bước nhảy|xung đột|hệ quả)/i.test(conAll + ' ' + assAll);
        const recognizedGapOrTension = /(mâu thuẫn|xung đột|chưa suy ra tất yếu|cần thêm tiền đề|lỗ hổng|chưa đủ để suy ra|giả định chưa được chứng minh)/i.test(conAll);

        const logicFlawCount = fallaciesDetected.filter(f => ['CLAIM', 'DEFINITION', 'ASSUMPTION', 'CONTRADICTION'].includes(f.stepId)).length;

        if (!conAll) {
          dimensions.logical_validity = makeDim('logical_validity', logicFlawCount > 0 ? 'needs_work' : 'developing',
            logicFlawCount > 0
              ? 'Đã xuất hiện lỗi cấu trúc suy luận ở các bước đầu nhưng chưa hoàn tất Bước 6 (CONTRADICTION) để kiểm tra tính nhất quán.'
              : 'Đã bắt đầu bóc tách giả định ẩn ở Bước 3, nhưng cần đi qua Bước 6 (CONTRADICTION) để kiểm tra xem tiền đề có thực sự dẫn tới kết luận không.',
            logicQuote,
            logicStruct.structure.isSubstantive ? 'structural' : 'keyword_only');
          if (logicFlawCount > 0) weaknesses.push({ dimension: 'Logical Validity', text: dimensions.logical_validity.reason, quote: clipQuote(logicQuote) });
        } else if (logicStruct.keywordStuffingRisk) {
          dimensions.logical_validity = makeDim('logical_validity', 'needs_work', 'Có nhắc các thuật ngữ logic trên bề mặt nhưng chưa trình bày rõ mối nối thực chất giữa tiền đề và kết luận.', logicQuote, 'keyword_only');
          weaknesses.push({ dimension: 'Logical Validity', text: 'Thiếu lập luận kiểm tra mối nối tiền đề – kết luận thực chất ở Bước 6.', quote: clipQuote(logicQuote) });
        } else if ((logicFlawCount === 0 || recognizedGapOrTension) && (logicStruct.structure.hasPremiseConclusionPair || (hasPremiseInferenceCheck && logicStruct.uniqueContentCount >= 6))) {
          dimensions.logical_validity = makeDim('logical_validity', 'strong',
            recognizedGapOrTension
              ? 'Chủ động phát hiện mâu thuẫn hoặc bước nhảy logic giữa tiền đề và kết luận ở Bước 6 thay vì bỏ qua.'
              : 'Kiểm tra trực tiếp quan hệ tiền đề – kết luận bằng cấu trúc lập luận rõ ràng và không ghi nhận lỗi suy luận hình thức rõ rệt.',
            logicQuote,
            'structural');
          strengths.push({ dimension: 'Logical Validity', text: 'Kiểm tra trực tiếp quan hệ tiền đề – kết luận và sự nhất quán nội tại của lập luận.', quote: clipQuote(logicQuote) });
        } else if (logicFlawCount > 0) {
          dimensions.logical_validity = makeDim('logical_validity', 'needs_work', 'Còn dấu hiệu lỗi cấu trúc suy luận chưa được nhận diện hoặc tháo gỡ ở bước đối chiếu mâu thuẫn.', logicQuote, 'structural');
          weaknesses.push({ dimension: 'Logical Validity', text: 'Chưa tháo gỡ hết điểm căng thẳng hoặc lỗi suy luận giữa tiền đề và kết luận.', quote: clipQuote(logicQuote) });
        } else {
          dimensions.logical_validity = makeDim('logical_validity', 'developing', 'Đã bắt đầu kiểm tra mâu thuẫn nhưng cần chỉ rõ hơn bước nối logic từ tiền đề sang kết luận.', logicQuote, hasPremiseInferenceCheck ? 'keyword_only' : 'structural');
          improvementSuggestions.push('Ở Bước 6 (CONTRADICTION), kiểm tra riêng hai câu hỏi: (1) tiền đề có tự phủ định nhau không; (2) kết luận có vượt quá phạm vi mà tiền đề cho phép không.');
        }
      }

      /* 3. EVIDENCE QUALITY — CHẤT LƯỢNG CHỨNG CỨ */
      if (!evAll || stEv.inputs.length === 0) {
        dimensions.evidence_quality = makeDim('evidence_quality', 'insufficient_data', 'Chưa có câu trả lời ở Bước 4 (EVIDENCE) nên chưa đủ dữ liệu để đánh giá chất lượng chứng cứ.', '', 'insufficient');
        missingEvidence.push('Chưa hoàn thành Bước 4 (EVIDENCE): cần nêu bằng chứng cụ thể hoặc xác định rõ loại dữ liệu còn thiếu để kiểm chứng luận đề.');
      } else {
        const evQuote = lastInput(stEv);
        const evStruct = analyzeArgumentStructure(evAll);
        const admittedGap = Boolean(stEv.data.admittedGap || /(chưa có chứng cứ|không có bằng chứng|chưa đủ dữ liệu|chỉ là trực giác|chưa kiểm chứng|chưa biết dữ liệu)/i.test(evAll));
        const hasSourceCheck = /(nguồn|đáng tin|thiên kiến|kiểm chứng|đối chiếu|độc lập|sử liệu|thực nghiệm|vụ án|trường hợp thực tế|dữ liệu|nghiên cứu)/i.test(evAll);
        const hasFactOpinionOrCausation = /(tương quan|nhân quả|nguyên nhân|trùng hợp|sự kiện|ý kiến|quan điểm cá nhân|khách quan|chủ quan|chọn lọc)/i.test(evAll);
        const reliesOnOpinionOnly = /(tôi cảm thấy|theo cảm giác|ai cũng biết|hiển nhiên|người ta thường nói|xưa nay vẫn vậy)/i.test(evAll) && !hasSourceCheck;

        if (admittedGap) {
          const statesNeededEvidence = /(cần dữ liệu|cần kiểm chứng|cần đối chiếu|cần nghiên cứu|cần khảo sát|cần bằng chứng)/i.test(evAll);
          if (statesNeededEvidence) {
            dimensions.evidence_quality = makeDim('evidence_quality', 'developing', 'Bạn chưa có chứng cứ trực tiếp nhưng đã trung thực nhận diện khoảng trống dữ liệu và nêu rõ cần kiểm chứng thêm bằng chứng loại nào.', evQuote, 'structural');
            strengths.push({ dimension: 'Evidence Quality', text: 'Trung thực chỉ ra khoảng trống dữ liệu thay vì ngụy tạo hoặc lấy cảm tính làm bằng chứng.', quote: clipQuote(evQuote) });
          } else {
            dimensions.evidence_quality = makeDim('evidence_quality', 'needs_work', 'Chưa cung cấp chứng cứ hỗ trợ và chưa xác định rõ loại bằng chứng nào sẽ kiểm chứng được luận đề.', evQuote, 'structural');
            weaknesses.push({ dimension: 'Evidence Quality', text: 'Thiếu chứng cứ liên quan và chưa xác định tiêu chuẩn bằng chứng để kiểm chứng luận đề.', quote: clipQuote(evQuote) });
          }
          missingEvidence.push('Luận đề hiện chưa có chứng cứ kiểm chứng trực tiếp — cần xác định nguồn độc lập hoặc quan sát thực tế có thể ủng hộ hoặc bác bỏ luận đề.');
        } else if (reliesOnOpinionOnly || evStruct.keywordStuffingRisk) {
          dimensions.evidence_quality = makeDim('evidence_quality', 'needs_work',
            evStruct.keywordStuffingRisk
              ? 'Có nhắc các từ khóa về nguồn/chứng cứ nhưng chưa nêu nội dung bằng chứng cụ thể liên kết với luận đề.'
              : 'Căn cứ nêu ra chủ yếu dựa trên cảm tính cá nhân hoặc “ý kiến số đông” thay vì sự kiện kiểm chứng được.',
            evQuote,
            evStruct.keywordStuffingRisk ? 'keyword_only' : 'structural');
          weaknesses.push({ dimension: 'Evidence Quality', text: 'Chưa cung cấp bằng chứng cụ thể phân biệt được sự kiện kiểm chứng với cảm tính.', quote: clipQuote(evQuote) });
          missingEvidence.push('Cần thay thế nhận định cảm tính bằng ít nhất một sự kiện, sử liệu hoặc ví dụ quan sát được có nguồn đối chiếu độc lập.');
        } else if (hasSourceCheck && (hasFactOpinionOrCausation || evStruct.structure.hasPremiseConclusionPair) && evStruct.uniqueContentCount >= 6 && stEv.inputs.length >= 2) {
          dimensions.evidence_quality = makeDim('evidence_quality', 'strong', 'Chứng cứ nêu ra có nội dung cụ thể, gắn trực tiếp với luận đề và có xem xét độ tin cậy nguồn hoặc phân biệt sự kiện/nhân quả.', evQuote, 'structural');
          strengths.push({ dimension: 'Evidence Quality', text: 'Biết kiểm tra độ tin cậy nguồn và gắn chứng cứ thực chất với luận đề thay vì dẫn chứng một chiều.', quote: clipQuote(evQuote) });
          missingEvidence.push('Có thể bổ sung thêm một nguồn độc lập từ góc nhìn đối lập để kiểm tra lại xem dữ liệu hiện có bị chọn lọc xác nhận hay không.');
        } else {
          dimensions.evidence_quality = makeDim('evidence_quality', 'developing', 'Đã nêu căn cứ liên quan đến luận đề, nhưng cần kiểm tra sâu hơn độ tin cậy nguồn và tách rõ sự kiện với diễn giải nhân quả.', evQuote, hasSourceCheck ? 'structural' : 'keyword_only');
          missingEvidence.push('Cần bổ sung đánh giá độ tin cậy của nguồn dẫn (ai ghi chép, có thiên kiến gì không) và chứng cứ đối chứng từ phía ngược lại.');
          improvementSuggestions.push('Với mỗi chứng cứ bạn đưa ra, tự hỏi: “Đây là sự kiện quan sát được hay ý kiến diễn giải? Nếu nguồn này thiên vị, ta kiểm tra chéo bằng nguồn độc lập nào?”');
        }
      }

      /* 4. COUNTERARGUMENT — XỬ LÝ PHẢN BIỆN & CHẤT LƯỢNG PHẢN VÍ DỤ */
      const counterexampleAudit = evaluateCounterexampleQuality(ceAll, claimAll, defAll, keyTerms);
      if (!ceAll || stCe.inputs.length === 0) {
        dimensions.counterargument = makeDim('counterargument', 'insufficient_data', 'Chưa phản hồi phản ví dụ ở Bước 5 (COUNTEREXAMPLE) nên chưa đủ dữ liệu để đánh giá khả năng xử lý phản biện.', '', 'insufficient', { counterexampleAudit });
      } else {
        const ceQuote = lastInput(stCe);
        if (counterexampleAudit.tier === 'evasive_or_offtopic') {
          dimensions.counterargument = makeDim('counterargument', 'needs_work', counterexampleAudit.summary, ceQuote, 'structural', { counterexampleAudit });
          weaknesses.push({ dimension: 'Counterargument', text: counterexampleAudit.summary, quote: clipQuote(ceQuote) });
          improvementSuggestions.push('Nêu một tình huống biên cụ thể gắn trực tiếp với thuật ngữ luận đề, rồi chỉ rõ tình huống đó thách thức điều kiện nào của lập trường ban đầu.');
        } else if (counterexampleAudit.tier === 'direct_refutation') {
          dimensions.counterargument = makeDim('counterargument', 'strong', counterexampleAudit.summary, ceQuote, 'structural', { counterexampleAudit });
          strengths.push({ dimension: 'Counterargument', text: 'Đưa ra hoặc đối diện trực diện với phản ví dụ cụ thể nhắm trúng điều kiện cần/đủ của luận đề.', quote: clipQuote(ceQuote) });
        } else if (counterexampleAudit.tier === 'boundary_case') {
          dimensions.counterargument = makeDim('counterargument', 'developing', counterexampleAudit.summary, ceQuote, 'structural', { counterexampleAudit });
          improvementSuggestions.push('Làm sắc nét phản ví dụ: nêu rõ bối cảnh cụ thể và chỉ ra chính xác nó phá vỡ mệnh đề/điều kiện nào của luận đề.');
        } else {
          dimensions.counterargument = makeDim('counterargument', 'developing', counterexampleAudit.summary, ceQuote, 'keyword_only', { counterexampleAudit });
          weaknesses.push({ dimension: 'Counterargument', text: 'Mới chỉ nhượng bộ bằng từ khóa bề mặt, chưa dựng được trường hợp phản chứng cụ thể.', quote: clipQuote(ceQuote) });
          improvementSuggestions.push('Thay vì chỉ thừa nhận chung chung, hãy đưa ra một trường hợp cụ thể mà luận đề ban đầu không còn đứng vững.');
        }
      }

      /* 6. EPISTEMIC CALIBRATION — HIỆU CHỈNH NIỀM TIN */
      const initConf = Number.isFinite(Number(s.initialConfidence)) ? Number(s.initialConfidence) : 70;
      const finConf = Number.isFinite(Number(s.finalConfidence)) ? Number(s.finalConfidence) : initConf;
      const hasEvidenceOrRev = stEv.inputs.length > 0 || stRev.inputs.length > 0;
      if (!claimAll || !hasEvidenceOrRev) {
        dimensions.epistemic_calibration = makeDim('epistemic_calibration', 'insufficient_data', 'Chưa đi qua bước kiểm tra chứng cứ (Bước 4) hoặc hiệu chỉnh niềm tin (Bước 7) nên chưa đủ dữ liệu đánh giá hiệu chỉnh niềm tin.', '', 'insufficient');
      } else {
        const admittedGap = Boolean(stEv.data.admittedGap || /(chưa đủ dữ liệu|chưa biết|chưa chắc|không đủ bằng chứng|cần thêm dữ liệu|aporia)/i.test(evAll + ' ' + revAll));
        const unresolvedSevereIssues = dimensions.evidence_quality.status === 'needs_work' || dimensions.counterargument.status === 'needs_work' || fallaciesDetected.length >= 2;
        const calQuote = `Mức tin tưởng: ${initConf}% → ${finConf}%${stRev.data.revisionReason ? ` · “${clipQuote(stRev.data.revisionReason, 90)}”` : ''}`;

        if (finConf >= 85 && (unresolvedSevereIssues || admittedGap)) {
          dimensions.epistemic_calibration = makeDim('epistemic_calibration', 'needs_work', `Mức tin tưởng (${finConf}%) chưa tương xứng với nền tảng chứng cứ hiện tại (còn khoảng trống dữ liệu hoặc phản chứng chưa xử lý hết).`, calQuote, 'structural');
          weaknesses.push({ dimension: 'Epistemic Calibration', text: `Mức độ tự tin (${finConf}%) vượt quá độ mạnh của chứng cứ hiện có.`, quote: calQuote });
          improvementSuggestions.push('Hạ mức độ tự tin xuống vùng thận trọng hơn khi chứng cứ còn thiếu, hoặc ghi rõ điều kiện chứng cứ nào cần có để nâng lại mức tin tưởng.');
        } else if (Math.abs(finConf - initConf) >= 40 && !stRev.data.revisionReason && !evAll) {
          dimensions.epistemic_calibration = makeDim('epistemic_calibration', 'needs_work', `Mức tin tưởng sụt giảm mạnh (${initConf}% → ${finConf}%) nhưng chưa nêu rõ chứng cứ hay lý do cụ thể cho sự thay đổi này.`, calQuote, 'structural');
          weaknesses.push({ dimension: 'Epistemic Calibration', text: 'Thay đổi mức tin tưởng mạnh nhưng thiếu giải trình bằng chứng cứ cụ thể.', quote: calQuote });
        } else if (admittedGap || (finConf >= 25 && finConf <= 80 && !unresolvedSevereIssues) || (finConf > 80 && !unresolvedSevereIssues && dimensions.evidence_quality.status === 'strong')) {
          dimensions.epistemic_calibration = makeDim('epistemic_calibration', 'strong',
            admittedGap
              ? `Biết thừa nhận giới hạn dữ liệu và giữ thái độ thận trọng nhận thức (${initConf}% → ${finConf}%) thay vì khẳng định quá mức.`
              : `Mức tin tưởng (${initConf}% → ${finConf}%) tương xứng với độ mạnh của chứng cứ và phản biện đã được kiểm tra.`,
            calQuote,
            'structural');
          strengths.push({ dimension: 'Epistemic Calibration', text: 'Hiệu chỉnh mức độ tự tin tương xứng với chứng cứ và biết giữ thái độ thận trọng khi còn khoảng trống dữ liệu.', quote: calQuote });
        } else {
          dimensions.epistemic_calibration = makeDim('epistemic_calibration', 'developing', `Đã theo dõi mức tin tưởng (${initConf}% → ${finConf}%), nhưng nên giải trình rõ hơn lý do mức chắc chắn hiện tại tương ứng với bằng chứng nào.`, calQuote, 'structural');
        }
      }

      /* 7. INTELLECTUAL REVISION — SỬA ĐỔI NHẬN THỨC (Không mặc định đổi ý là tốt hơn) */
      const revChoice = stRev.data.revisionChoice;
      const revReason = (stRev.data.revisionReason || revAll || '').trim();
      if (!revChoice || !revReason) {
        dimensions.intellectual_revision = makeDim('intellectual_revision', 'insufficient_data', 'Chưa hoàn tất quyết định nhận thức và lý do căn cứ ở Bước 7 (REVISION) nên chưa đủ dữ liệu đánh giá.', '', 'insufficient');
      } else {
        const revStruct = analyzeArgumentStructure(revReason);
        const hasBasisLink = /(vì |bởi vì|dựa trên|chứng cứ|phản ví dụ|giả định|định nghĩa|phạm vi|mâu thuẫn|chưa đủ dữ liệu|lý do|căn cứ)/i.test(revReason) && revStruct.uniqueContentCount >= 4;
        const passiveFlip = /(chắc tôi sai|thôi đổi ý|nghe cũng đúng|đồng ý với bạn|bạn nói đúng)/i.test(revReason) && !hasBasisLink;
        const unresolvedMajor = dimensions.counterargument.status === 'needs_work' || dimensions.logical_validity.status === 'needs_work' || circularError;

        if (revChoice === 'keep') {
          if (!unresolvedMajor && (hasBasisLink || revStruct.structure.hasPremiseConclusionPair)) {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'strong', 'Giữ nguyên luận đề một cách có căn cứ: bạn không đổi ý theo áp lực đối thoại mà bảo vệ lập trường sau khi đã đối diện với phản biện và chứng cứ.', revReason, 'structural');
            strengths.push({ dimension: 'Intellectual Revision', text: 'Giữ nguyên lập trường dựa trên lý lẽ và đối chiếu chứng cứ, không dao động tùy tiện.', quote: clipQuote(revReason) });
          } else if (unresolvedMajor) {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'needs_work', 'Chọn giữ nguyên luận đề trong khi vẫn còn phản chứng hoặc lỗi logic/khái niệm chưa được tháo gỡ ở các bước trước.', revReason, 'structural');
            weaknesses.push({ dimension: 'Intellectual Revision', text: 'Giữ nguyên luận đề trước khi xử lý các lỗi logic hoặc phản ví dụ đã lộ rõ ở Bước 5–6.', quote: clipQuote(revReason) });
            improvementSuggestions.push('Nếu muốn giữ nguyên luận đề, cần trả lời trực diện phản ví dụ mạnh nhất và tháo gỡ lỗi định nghĩa/giả định trước khi chốt.');
          } else {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'developing', 'Chọn giữ nguyên luận đề nhưng cần nêu rõ hơn lý do vì sao luận đề vẫn đứng vững trước phản chứng.', revReason, 'keyword_only');
          }
        } else if (revChoice === 'refine' || revChoice === 'abandon') {
          if (passiveFlip || !hasBasisLink) {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'needs_work', 'Bạn thay đổi/từ bỏ luận đề nhưng chưa chỉ rõ sai lầm hay chứng cứ cụ thể nào dẫn tới thay đổi đó (tránh đổi ý thụ động).', revReason, 'keyword_only');
            weaknesses.push({ dimension: 'Intellectual Revision', text: 'Đổi lập trường nhưng thiếu lập luận giải thích dựa trên chứng cứ hoặc lỗi cụ thể.', quote: clipQuote(revReason) });
            improvementSuggestions.push('Khi sửa đổi hoặc từ bỏ luận đề, ghi rõ 1 câu: “Tôi thay đổi vì phản ví dụ/chứng cứ [X] đã bác bỏ giả định [Y]”.');
          } else {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'strong', `Sửa đổi nhận thức có căn cứ: bạn chỉ ra rõ lý do/chứng cứ dẫn tới việc ${revChoice === 'refine' ? 'thu hẹp & tinh chỉnh phạm vi' : 'từ bỏ luận đề cũ'}.`, revReason, 'structural');
            strengths.push({ dimension: 'Intellectual Revision', text: 'Điều chỉnh luận đề dựa trên phân tích lỗi/chứng cứ cụ thể thay vì đổi ý cảm tính.', quote: clipQuote(revReason) });
          }
        } else {
          if (hasBasisLink) {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'strong', 'Tạm hoãn kết luận (Aporia) có lý do rõ ràng: bạn xác định được điểm chưa đủ dữ liệu thay vì kết luận vội vàng.', revReason, 'structural');
            strengths.push({ dimension: 'Intellectual Revision', text: 'Biết tạm hoãn phán đoán (Aporia) khi chứng cứ và phản biện vẫn còn để ngỏ.', quote: clipQuote(revReason) });
          } else {
            dimensions.intellectual_revision = makeDim('intellectual_revision', 'developing', 'Chọn tạm hoãn (Aporia) nhưng nên ghi rõ chính xác câu hỏi hoặc bằng chứng nào còn thiếu để mở khóa bước tiếp theo.', revReason, 'keyword_only');
          }
        }
      }

      /* CÂU HỎI CẦN SUY NGHĨ TIẾP */
      if (dimensions.clarity.status === 'needs_work' || dimensions.clarity.status === 'developing') {
        followUpQuestions.push('Nếu phải nêu rõ 1 tình huống nằm NGOÀI phạm vi áp dụng của luận đề bạn nêu, tình huống đó là gì?');
      }
      if (dimensions.conceptual_precision.status !== 'strong') {
        followUpQuestions.push(`Nếu hai người cùng dùng khái niệm ${keyTerms[0] ? `“${keyTerms[0]}”` : 'trung tâm'} theo hai nghĩa khác nhau, kết luận của bạn sẽ thay đổi ra sao?`);
      }
      if (dimensions.evidence_quality.status !== 'strong') {
        followUpQuestions.push('Loại bằng chứng thực tế nào — nếu xuất hiện — sẽ buộc bạn phải sửa đổi hoặc từ bỏ luận đề này?');
      }
      if (dimensions.counterargument.status !== 'strong') {
        followUpQuestions.push('Nếu chính bạn phải đứng ở phía đối lập để trình bày phiên bản thuyết phục nhất của phản ví dụ, bạn sẽ nói gì?');
      }
      if (followUpQuestions.length < 2) {
        followUpQuestions.push('Giả định nền tảng nhất trong lập luận hiện tại của bạn đang đứng trên giá trị đạo đức nào, và giá trị đó có thể xung đột với giá trị nào khác?');
      }

      if (improvementSuggestions.length === 0) {
        improvementSuggestions.push('Thử đảo vai: mở một phiên mới và đặt chính phản chứng mạnh nhất làm luận đề ở Bước 1 để kiểm tra xem lập trường mới có chịu nổi chuỗi Elenchus 7 bước không.');
      }

      /* MỨC ĐỘ CHẮC CHẮN CỦA ĐÁNH GIÁ */
      const evaluatedDims = THINKING_DIM_ORDER.filter(k => dimensions[k].status !== 'insufficient_data').length;
      const structuralDims = THINKING_DIM_ORDER.filter(k => dimensions[k].signalLayer === 'structural').length;
      let assessmentConfidence;
      if (evaluatedDims < 3) {
        assessmentConfidence = {
          level: 'low',
          label: 'Thấp (thiếu dữ liệu nhiều bước)',
          reason: `Mới đủ dữ liệu cho ${evaluatedDims}/7 chiều (${activeOrAnsweredSteps}/7 bước có câu trả lời). Kết quả chỉ mang tính sơ bộ và có thể thay đổi đáng kể khi bạn hoàn tất các bước còn lại.`
        };
      } else if (evaluatedDims < 6) {
        assessmentConfidence = {
          level: 'medium',
          label: 'Trung bình (dữ liệu chưa trọn vẹn)',
          reason: `Đủ dữ liệu cho ${evaluatedDims}/7 chiều (${structuralDims} chiều có cấu trúc lập luận rõ). Các nhận xét tự động dựa trên văn bản bạn đã nhập nên vẫn cần bạn đối chiếu lại ngữ cảnh.`
        };
      } else {
        assessmentConfidence = {
          level: 'moderate_high',
          label: 'Khá (đủ dữ liệu phiên · chưa phải xác minh độc lập)',
          reason: `Đã có dữ liệu ở ${evaluatedDims}/7 chiều (${structuralDims} chiều đánh giá theo cấu trúc lập luận) và hoàn tất ${completedCount}/7 bước. Tuy nhiên, đây vẫn là đánh giá tự động cục bộ — không thay thế phản biện từ người thật hay kiểm chứng học thuật độc lập.`
        };
      }

      const em = isPlainObject(s.evaluationMeta) ? s.evaluationMeta : { learnerStatus: 'unverified', learnerNote: '', verifiedAt: null, aiRefinement: null };

      return {
        generatedAt: new Date().toISOString(),
        topic: s.topic || 'Phiên Elenchus chưa có luận đề',
        completedStepsCount: completedCount,
        evaluatedDimsCount: evaluatedDims,
        structuralDimsCount: structuralDims,
        counterexampleAudit,
        assessmentConfidence,
        verification: {
          systemStatus: 'auto_unverified',
          systemLabel: 'Phân tích cấu trúc + từ khóa (tự động — chưa xác minh độc lập)',
          learnerStatus: em.learnerStatus || 'unverified',
          learnerNote: em.learnerNote || '',
          verifiedAt: em.verifiedAt || null
        },
        dimensions,
        strengths,
        weaknesses,
        fallaciesDetected,
        missingEvidence,
        followUpQuestions: followUpQuestions.slice(0, 4),
        improvementSuggestions: improvementSuggestions.slice(0, 4),
        aiRefinement: em.aiRefinement || null
      };
    }

    function buildBeforeAfterComparison(session = getElenchusSession()) {
      const claimInputs = (session && session.steps && session.steps.CLAIM && session.steps.CLAIM.inputs) || [];
      const revInputs = (session && session.steps && session.steps.REVISION && session.steps.REVISION.inputs) || [];
      const claimText = claimInputs.map(x => String(x && x.text || '').trim()).filter(Boolean).join(' ').trim();
      const revisionText = revInputs.map(x => String(x && x.text || '').trim()).filter(Boolean).join(' ').trim();
      const claimWords = countWords(claimText);
      const revisionWords = countWords(revisionText);
      const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
      const isIdentical = Boolean(claimText && revisionText && norm(claimText) === norm(revisionText));
      const isSubstantiallyRevised = Boolean(claimText && revisionText && !isIdentical && revisionWords >= 6);
      let summary = 'Chưa có luận đề Bước 1 để đối chiếu.';
      if (claimText && !revisionText) {
        summary = 'Bạn đã nêu luận đề ở Bước 1. Hoàn thành tới Bước 7 (Điều chỉnh) để xem đối chiếu Trước – Sau.';
      } else if (isIdentical) {
        summary = 'Luận đề Bước 7 đang trùng nguyên văn với Bước 1 — hãy cân nhắc thu hẹp phạm vi hoặc bổ sung điều kiện ngoại lệ.';
      } else if (isSubstantiallyRevised) {
        const delta = revisionWords - claimWords;
        const deltaTxt = delta > 0 ? `(+${delta} từ chi tiết hơn)` : (delta < 0 ? `(${delta} từ cô đọng hơn)` : '(cùng độ dài nhưng đã điều chỉnh nội dung)');
        summary = `Đã ghi nhận bước điều chỉnh lập trường từ Bước 1 sang Bước 7 ${deltaTxt}.`;
      }
      return { hasClaim: Boolean(claimText), hasRevision: Boolean(revisionText), claimText, revisionText, claimWords, revisionWords, isIdentical, isSubstantiallyRevised, summary };
    }

    function renderThinkingEvaluationPanel(evalReport) {
      const r = evalReport || evaluateElenchusThinking(getElenchusSession());
      const v = r.verification;
      const learnerVerLabels = {
        unverified: { txt: 'Chưa được người học đối chiếu', cls: 'bg-slate-700/70 text-slate-200 border border-slate-500/50' },
        confirmed: { txt: '✓ Người học đã đối chiếu: Đồng tình', cls: 'bg-emerald-600/25 text-emerald-200 border border-emerald-400/55' },
        partially_agreed: { txt: '◐ Người học đã đối chiếu: Đồng tình một phần', cls: 'bg-sky-600/25 text-sky-200 border border-sky-400/55' },
        contested: { txt: '⚑ Người học phản biện lại đánh giá tự động', cls: 'bg-orange-600/25 text-orange-200 border border-orange-400/55' }
      };
      const lv = learnerVerLabels[v.learnerStatus] || learnerVerLabels.unverified;

      // 1. Banner phân biệt đánh giá tự động vs kết quả được xác minh
      $('eval-meta-banner').innerHTML = `
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/60">⚙ PHÂN TÍCH CẤU TRÚC LẬP LUẬN + TỪ KHÓA · CHƯA XÁC MINH ĐỘC LẬP</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${lv.cls}">${escapeHtml(lv.txt)}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-slate-300 border border-white/10">Phạm vi dữ liệu: ${r.evaluatedDimsCount}/7 chiều · ${r.completedStepsCount}/7 bước hoàn tất</span>
        </div>
        <p class="text-[11px] text-[#cbd5e1] leading-relaxed">
          <strong>Nguyên tắc diễn đạt kết quả:</strong> Bảng dưới đây phản ánh <em>tín hiệu cấu trúc ngôn ngữ trên văn bản của phiên hiện tại</em> theo 7 chiều định tính — <strong>không chấm điểm tuyệt đối</strong>, <strong>không đánh giá năng lực cá nhân</strong> và <strong>có thể bỏ sót hàm ý sâu hoặc cách diễn đạt ẩn dụ</strong>. Hãy xem đây là gương phản chiếu ban đầu để bạn tự rà soát hoặc phản biện lại ở mục đối chiếu bên dưới.
        </p>
        ${getElenchusSession().mode === 'quick' ? `
          <div class="mt-2 p-2.5 rounded-lg bg-sky-950/35 border border-sky-400/45 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span class="text-[11px] text-sky-100 leading-relaxed">💡 Bạn đang ở <strong>Chế độ Nhanh (3 bước)</strong> nên 4 bước giữa (Định nghĩa, Giả định, Chứng cứ, Mâu thuẫn) chưa có dữ liệu.</span>
            <button type="button" id="btn-eval-upgrade-full" class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] cursor-pointer flex-shrink-0">🎓 Mở rộng sang 7 bước (giữ dữ liệu)</button>
          </div>` : ''}`;
      const upgradeBtn = $('btn-eval-upgrade-full');
      if (upgradeBtn) {
        upgradeBtn.addEventListener('click', () => {
          const sess = getElenchusSession();
          setElenchusMode('full');
          const firstIncomplete = ELENCHUS_STEP_ORDER.findIndex(id => sess.steps[id].status !== 'completed');
          if (firstIncomplete >= 0) {
            sess.activeStepIndex = firstIncomplete;
            if (sess.steps[ELENCHUS_STEP_ORDER[firstIncomplete]].status !== 'completed') {
              sess.steps[ELENCHUS_STEP_ORDER[firstIncomplete]].status = 'active';
            }
          }
          updateAIModeUI();
          closeModal('modal-audit');
          openModal('modal-ai');
          showQuickToast('🎓 Đã mở rộng phiên hiện tại sang 7 bước — dữ liệu đã viết được giữ nguyên!');
        });
      }

      // 2. Mức độ chắc chắn của đánh giá
      const confBadgeCls = r.assessmentConfidence.level === 'moderate_high'
        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
        : (r.assessmentConfidence.level === 'medium'
          ? 'bg-amber-500/20 text-amber-200 border border-amber-400/50'
          : 'bg-purple-500/20 text-purple-200 border border-purple-400/50');
      $('eval-confidence-box').innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <strong class="font-cinzel text-cyan-300 uppercase text-xs sm:text-sm">Độ Tin Cậy Của Phân Tích Tự Động (Heuristic)</strong>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${confBadgeCls}">${escapeHtml(r.assessmentConfidence.label)}</span>
        </div>
        <p class="text-xs text-[#dce4f0] leading-relaxed">${escapeHtml(r.assessmentConfidence.reason)}</p>`;

      // 2B. So sánh Trước – Sau (Bước 1 vs. Bước 7 Elenchus)
      const baBox = $('eval-before-after-box');
      if (baBox) {
        const ba = buildBeforeAfterComparison(getElenchusSession());
        if (ba.hasClaim) {
          show(baBox);
          baBox.innerHTML = `
            <div class="flex items-center justify-between gap-2 flex-wrap mb-2">
              <div class="font-bold text-[#f3d98b] text-[11px] uppercase tracking-wider">⚖️ So Sánh Trước – Sau (Bước 1 vs. Bước 7)</div>
              <span class="text-[10px] ${ba.isSubstantiallyRevised ? 'text-emerald-300' : 'text-amber-200'} font-semibold">${escapeHtml(ba.summary)}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div class="p-2.5 rounded-xl bg-[#0b0e17] border border-white/10 space-y-1">
                <div class="text-[10px] font-bold uppercase text-slate-400">Trước phản biện · Bước 1 (${ba.claimWords} từ)</div>
                <p class="text-slate-200 leading-relaxed">${escapeHtml(ba.claimText)}</p>
              </div>
              <div class="p-2.5 rounded-xl bg-[#0b0e17] border ${ba.isSubstantiallyRevised ? 'border-emerald-400/45' : 'border-amber-400/35'} space-y-1">
                <div class="text-[10px] font-bold uppercase ${ba.isSubstantiallyRevised ? 'text-emerald-300' : 'text-amber-300'}">Sau phản biện · Bước 7 (${ba.revisionWords} từ)</div>
                <p class="text-slate-200 leading-relaxed">${ba.hasRevision ? escapeHtml(ba.revisionText) : '<span class="italic text-slate-400">Chưa nhập Bước 7 — hãy quay lại Phòng Elenchus để điều chỉnh luận đề sau khi kiểm tra phản ví dụ.</span>'}</p>
              </div>
            </div>`;
        } else {
          hide(baBox);
        }
      }

      // 3. Lưới 7 chiều đánh giá
      $('eval-dimensions-grid').innerHTML = THINKING_DIM_ORDER.map(key => {
        const d = r.dimensions[key];
        const stMeta = EVAL_STATUS_META[d.status] || EVAL_STATUS_META.insufficient_data;
        return `
          <article class="p-3 rounded-xl bg-[#0d1220] border border-white/12 space-y-1.5 text-xs">
            <div class="flex items-start justify-between gap-2">
              <div class="font-bold text-[#f3d98b] leading-snug">${escapeHtml(d.title)}</div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0 ${stMeta.cls}">${escapeHtml(d.statusLabel)}</span>
            </div>
            <p class="text-[#dce4f0] leading-relaxed">${escapeHtml(d.reason)}</p>
            ${d.exampleQuote ? `<blockquote class="px-2.5 py-1.5 rounded-lg bg-[#090d18] border-l-2 border-[#d4af37]/70 text-[11px] italic text-slate-300">Ví dụ từ phiên của bạn: “${escapeHtml(d.exampleQuote)}”</blockquote>` : ''}
            ${d.counterexampleAudit && d.counterexampleAudit.tier !== 'insufficient' ? `<div class="px-2 py-1 rounded-lg bg-sky-950/35 border border-sky-400/30 text-[10.5px] text-sky-100"><strong>Chất lượng phản ví dụ:</strong> ${escapeHtml(d.counterexampleAudit.label)}</div>` : ''}
            <div class="text-[10px] ${d.signalLayer === 'keyword_only' ? 'text-amber-300/90' : 'text-slate-500'}">ⓘ ${escapeHtml(d.verificationTag)}</div>
          </article>`;
      }).join('');

      // 4. Điểm mạnh & Điểm yếu
      $('eval-strengths-box').innerHTML = `
        <div class="font-cinzel font-bold text-emerald-300 uppercase text-xs sm:text-sm">✦ Điểm Mạnh</div>
        ${r.strengths.length
          ? `<ul class="space-y-2 text-xs text-[#e2f7ec]">${r.strengths.map(x => `<li class="space-y-0.5"><div><strong>${escapeHtml(x.dimension)}:</strong> ${escapeHtml(x.text)}</div>${x.quote ? `<div class="text-[11px] italic text-emerald-200/80 pl-2 border-l border-emerald-400/40">“${escapeHtml(x.quote)}”</div>` : ''}</li>`).join('')}</ul>`
          : `<p class="text-xs text-slate-400 italic">Chưa đủ dữ liệu để kết luận điểm mạnh nổi bật — hãy hoàn tất thêm các bước truy vấn trong Phòng Elenchus.</p>`}`;

      $('eval-weaknesses-box').innerHTML = `
        <div class="font-cinzel font-bold text-amber-300 uppercase text-xs sm:text-sm">△ Điểm Yếu / Khoảng Trống Cần Soi Lại</div>
        ${r.weaknesses.length
          ? `<ul class="space-y-2 text-xs text-[#fef3c7]">${r.weaknesses.map(x => `<li class="space-y-0.5"><div><strong>${escapeHtml(x.dimension)}:</strong> ${escapeHtml(x.text)}</div>${x.quote ? `<div class="text-[11px] italic text-amber-200/80 pl-2 border-l border-amber-400/40">“${escapeHtml(x.quote)}”</div>` : ''}</li>`).join('')}</ul>`
          : `<p class="text-xs text-slate-400 italic">${r.evaluatedDimsCount < 3 ? 'Chưa đủ dữ liệu để chỉ ra điểm yếu cụ thể.' : 'Chưa ghi nhận điểm yếu cấu trúc rõ rệt trong phạm vi văn bản của phiên này.'}</p>`}`;

      // 5. Lỗi lập luận phát hiện được
      $('eval-fallacies-box').innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="font-cinzel font-bold text-rose-300 uppercase text-xs sm:text-sm">⚠ Lỗi Lập Luận Phát Hiện Được</div>
          <span class="text-[10px] text-rose-200/80">Phát hiện tự động — không phải phán quyết tuyệt đối</span>
        </div>
        ${r.fallaciesDetected.length
          ? `<ul class="space-y-2 text-xs text-rose-100">${r.fallaciesDetected.map(f => `
              <li class="p-2.5 rounded-lg bg-[#160d14] border border-rose-400/35 space-y-1">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <strong class="text-rose-200">${escapeHtml(f.name)}</strong>
                  <span class="px-1.5 py-0.5 rounded bg-rose-950 font-mono text-[10px] text-rose-300">Bước ${escapeHtml(f.stepId)}</span>
                </div>
                <p class="leading-relaxed">${escapeHtml(f.explanation)}</p>
                ${f.quote ? `<div class="text-[11px] italic text-rose-200/80 pl-2 border-l border-rose-400/50">Trích dẫn: “${escapeHtml(f.quote)}”</div>` : ''}
                <div class="text-[10px] text-slate-400">${escapeHtml(f.confidenceNote)}</div>
              </li>`).join('')}</ul>`
          : `<p class="text-xs text-slate-300">${r.evaluatedDimsCount === 0 ? 'Chưa đủ dữ liệu để kiểm tra lỗi lập luận.' : 'Chưa phát hiện lỗi lập luận hình thức rõ rệt từ các mẫu văn bản hiện có (lưu ý: phân tích tự động có thể không thấy các lỗi ẩn sâu trong ngữ cảnh).'}</p>`}`;

      // 6. Chứng cứ còn thiếu
      $('eval-missing-evidence-box').innerHTML = `
        <div class="font-cinzel font-bold text-purple-300 uppercase text-xs sm:text-sm">🔎 Chứng Cứ Còn Thiếu</div>
        <ul class="list-disc list-inside space-y-1 text-xs text-purple-100 leading-relaxed">
          ${r.missingEvidence.map(m => `<li>${escapeHtml(m)}</li>`).join('')}
        </ul>`;

      // 7. Câu hỏi cần suy nghĩ tiếp & Gợi ý cải thiện
      $('eval-followup-box').innerHTML = `
        <div class="font-cinzel font-bold text-sky-300 uppercase text-xs sm:text-sm">? Câu Hỏi Cần Suy Nghĩ Tiếp</div>
        <ol class="list-decimal list-inside space-y-1.5 text-xs text-[#dbeafe] leading-relaxed">
          ${r.followUpQuestions.map(q => `<li>${escapeHtml(q)}</li>`).join('')}
        </ol>`;

      $('eval-suggestions-box').innerHTML = `
        <div class="font-cinzel font-bold text-[#f3d98b] uppercase text-xs sm:text-sm">🧭 Gợi Ý Cải Thiện Cụ Thể</div>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-[#f3e6cc] leading-relaxed">
          ${r.improvementSuggestions.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>`;

      // 8. Phân tích bổ sung từ Gemini AI (nếu có — luôn tách biệt với đánh giá xác minh)
      const aiBox = $('eval-ai-refinement-box');
      if (r.aiRefinement && r.aiRefinement.text) {
        aiBox.innerHTML = `
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <strong class="font-cinzel text-sky-200 uppercase text-xs">✨ Phân Tích Bổ Sung Từ Gemini AI</strong>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-200 border border-sky-400/50">AI TỰ ĐỘNG — CHƯA XÁC MINH ĐỘC LẬP</span>
          </div>
          <div class="text-xs text-[#e0f2fe] leading-relaxed">${formatSafeMarkdown(r.aiRefinement.text)}</div>`;
        show(aiBox);
      } else {
        hide(aiBox);
      }

      // 9. Khung đối chiếu & tự xác minh của người học
      $('eval-verification-box').innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <strong class="font-cinzel text-[#f3d98b] uppercase text-xs">✓ Đối Chiếu &amp; Xác Minh Của Người Học</strong>
          <span class="text-[10px] text-slate-400">Tách bạch đánh giá tự động với xác nhận của bạn</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-eval-verify="confirmed" class="eval-verify-btn px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer ${v.learnerStatus === 'confirmed' ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100 font-bold' : 'bg-[#141c2f] border-white/15 text-slate-300 hover:bg-[#1e2a45]'}">✓ Đồng tình với nhận xét</button>
          <button type="button" data-eval-verify="partially_agreed" class="eval-verify-btn px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer ${v.learnerStatus === 'partially_agreed' ? 'bg-sky-600/35 border-sky-400 text-sky-100 font-bold' : 'bg-[#141c2f] border-white/15 text-slate-300 hover:bg-[#1e2a45]'}">◐ Đồng tình một phần</button>
          <button type="button" data-eval-verify="contested" class="eval-verify-btn px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer ${v.learnerStatus === 'contested' ? 'bg-orange-600/35 border-orange-400 text-orange-100 font-bold' : 'bg-[#141c2f] border-white/15 text-slate-300 hover:bg-[#1e2a45]'}">⚑ Phản biện lại đánh giá tự động</button>
        </div>
        <label for="eval-verify-note" class="sr-only">Ghi chú tự đối chiếu đánh giá tư duy</label>
        <textarea id="eval-verify-note" rows="2" maxlength="600" placeholder="Ghi chú tự đối chiếu của bạn (ví dụ: nhận xét nào đúng, điểm nào đánh giá tự động hiểu chưa sát ngữ cảnh của bạn)..." class="w-full resize-none rounded-lg bg-[#141c2f] border border-white/15 focus:border-[#d4af37] focus:outline-none px-2.5 py-1.5 text-xs text-[#f7f3e8] placeholder:text-slate-400">${escapeHtml(v.learnerNote || '')}</textarea>`;

      // Hiện nút phân tích bổ sung Gemini AI chỉ khi đã cấu hình kết nối VÀ người học đã đồng ý gửi dữ liệu ra ngoài
      const hasConsentedBackend = isRemoteAIConfiguredAndConsented();
      if (hasConsentedBackend && r.evaluatedDimsCount > 0) show($('btn-audit-ai-deep'));
      else hide($('btn-audit-ai-deep'));
    }

    function verifyAIQuotesAgainstSession(aiText, session) {
      const norm = (str) => String(str || '').toLowerCase().replace(/[“”"'`«».,;:!?()\[\]…—–-]/g, ' ').replace(/\s+/g, ' ').trim();
      const learnerCorpus = norm(
        ELENCHUS_STEP_ORDER.flatMap(id => (session.steps[id]?.inputs || []).map(x => x.text)).join(' ')
      );
      const quoted = Array.from(String(aiText || '').matchAll(/[“"]([^“”"\n]{8,140})[”"]/g)).map(m => m[1]);
      if (!quoted.length) return { checked: 0, verified: 0, unverified: 0 };
      let verified = 0;
      quoted.forEach(q => {
        const nq = norm(q);
        if (nq.length >= 6 && learnerCorpus.includes(nq)) verified++;
      });
      return { checked: quoted.length, verified, unverified: quoted.length - verified };
    }

    /* KIỂM CHỨNG NỘI DUNG AI BẰNG NGUỒN SỬ LIỆU ĐỘC LẬP (SOURCES_DB + CẢNH BÁO NGỘ NHẬN PHỔ BIẾN) */
    function verifyAIContentWithIndependentSources(aiText, session) {
      const text = String(aiText || '');
      const lower = text.toLowerCase();
      const quoteCheck = verifyAIQuotesAgainstSession(text, session);
      const matchedSources = [];
      const warnings = [];

      const db = (typeof SOURCES_DB !== 'undefined' && isPlainObject(SOURCES_DB)) ? SOURCES_DB : {};
      const sourceRules = [
        { id: 'plato_apol_18d', rx: /(apology\s*1[89]|clouds|aristophanes)/i },
        { id: 'plato_apol_20e', rx: /(apology\s*2[0-3]|delphi|chaerephon|21d)/i },
        { id: 'plato_apol_24c', rx: /(apology\s*24|meletus|bản cáo trạng|làm hư hỏng thanh niên)/i },
        { id: 'plato_apol_29a', rx: /(apology\s*(29|30|31)|con ruồi trâu|gadfly|38a|cuộc đời không được khảo sát)/i },
        { id: 'plato_crito', rx: /(\bcrito\b|đối thoại crito|luật pháp athens)/i },
        { id: 'plato_phaedo', rx: /(\bphaedo\b|độc cần|hemlock)/i },
        { id: 'xen_apol', rx: /(xenophon|memorabilia)/i },
        { id: 'diog_laert_2_40', rx: /(diogenes laertius)/i },
        { id: 'aeschines_tim', rx: /(aeschines|timarchus)/i },
        { id: 'galileo_christina_1615', rx: /(christina|thư gửi đại công tước|1615)/i },
        { id: 'galileo_dialogue_1632', rx: /(dialogue concerning|hai hệ thống thế giới|simplicio|salviati|1632)/i },
        { id: 'galileo_sentence_1633', rx: /(galileo|tòa án dị giáo|inquisition|arcetri|abjuration|1633)/i },
        { id: 'galileo_sep_scholar', rx: /(two new sciences|stillman drake|finocchiaro|galileo)/i },
        { id: 'modern_sep_socrates', rx: /(vấn đề socrates|socratic problem|debra nails)/i },
        { id: 'modern_vlastos_1983', rx: /(vlastos|socratic elenchus|socratic studies)/i },
        { id: 'modern_geach_1966', rx: /(geach|socratic fallacy|ngụy biện socratic)/i },
        { id: 'modern_mill_1859', rx: /(john stuart mill|on liberty|bàn về tự do)/i },
        { id: 'modern_king_1963', rx: /(martin luther king|birmingham jail)/i },
        { id: 'antigone_sophocles', rx: /(antigone|sophocles|creon|luật bất thành văn)/i },
        { id: 'antigone_sep_civil_disobedience', rx: /(bất tuân dân sự|civil disobedience)/i },
        { id: 'ai_sep_ethics', rx: /(hộp đen|opacity|explainability|đạo đức ai|thuật toán)/i },
        { id: 'ai_unesco_2021', rx: /(unesco|human-in-the-loop|giám sát của con người)/i }
      ];

      sourceRules.forEach(rule => {
        if (rule.rx.test(text) && db[rule.id]) {
          const src = db[rule.id];
          matchedSources.push({
            id: rule.id,
            citation: `${src.author}, ${src.work} (${src.ref})`,
            certaintyLevel: src.certaintyLevel || '',
            url: src.url || ''
          });
        }
      });

      // Cảnh báo ngộ nhận sử liệu phổ biến mà AI thường sinh ra
      if (/(tôi biết rằng tôi không biết gì cả|ta biết rằng ta không biết gì cả|i know that i know nothing)/i.test(lower) &&
          !/(không nói nguyên văn|diễn giải hậu thế|21d6)/i.test(lower)) {
        warnings.push('Cảnh báo đối chiếu nguồn (Plato, Apology 21d6–7): Nguyên văn Hy Lạp không nói “ta biết rằng ta không biết gì cả”, mà nói khiêm tốn hơn: “điều ta không biết, ta cũng không tưởng mình biết” (ἃ μὴ οἶδα οὐδὲ οἴομαι εἰδέναι).');
      }
      if (/(biên bản tốc ký|biên bản chính thức của tòa án athens|lời ghi âm nguyên văn trước tòa)/i.test(lower) &&
          !/(không phải biên bản|không có biên bản)/i.test(lower)) {
        warnings.push('Cảnh báo sử liệu: Phiên tòa 399 TCN không để lại biên bản tốc ký tòa án; Apology của Plato và Xenophon là tác phẩm văn học–triết học viết sau sự kiện.');
      }
      if (/(eppur si muove|dù sao trái đất vẫn quay)/i.test(lower) &&
          !/(giai thoại|thế kỷ xviii|chưa có chứng cứ đương thời|hậu thế)/i.test(lower)) {
        warnings.push('Cảnh báo sử liệu Galileo (1633): Câu “Eppur si muove” là giai thoại xuất hiện muộn ở thế kỷ XVIII, không có chứng cứ đương thời rằng Galileo nói câu này ngay tại tòa án năm 1633.');
      }

      const mentionsExternalClaim = /(năm \d{3,4}|theo sử liệu|theo plato|theo xenophon|theo aristotle|theo galileo|nghiên cứu khoa học|thống kê cho thấy)/i.test(lower);
      if (mentionsExternalClaim && matchedSources.length === 0) {
        warnings.push('AI có nêu dữ kiện lịch sử/bên ngoài chưa khớp trực tiếp với mục nào trong kho nguồn độc lập SOURCES_DB — cần kiểm chứng lại từ nguồn sơ cấp.');
      }

      const suggestedSources = matchedSources.map(m => Object.assign({}, m, { role: 'reference_pointer_not_verified' }));
      return {
        quoteCheck,
        matchedSources,
        suggestedSources,
        warnings,
        verificationScope: 'heuristic_pointer_only',
        verificationDisclaimer: 'Các nguồn được liệt kê chỉ là gợi ý đầu mối tra cứu theo từ khóa trong SOURCES_DB — KHÔNG đồng nghĩa nội dung AI đã được kiểm chứng đúng/sai độc lập. Người học cần tự mở nguồn sơ cấp để đối chiếu.'
      };
    }

    async function runOptionalAIEvaluationRefinement() {
      const sess = getElenchusSession();
      const btn = $('btn-audit-ai-deep');
      if (!btn || state.aiBusy) return;
      if (!isRemoteAIConfiguredAndConsented()) {
        showQuickToast('Cần cấu hình kết nối AI/Proxy và xác nhận đồng ý gửi dữ liệu trong mục ⚙️ trước.');
        return;
      }
      const host = state.aiConfig.activeHost || 'máy chủ bên ngoài';
      const ok = await askConfirm(
        `Xác nhận gửi tóm tắt 7 bước Elenchus của bạn tới máy chủ "${host}" để nhận phân tích định tính bổ sung?\n\nHệ thống không gửi API key tới Proxy và không gửi dữ liệu khi bạn hủy.`,
        'Xác nhận gửi dữ liệu AI'
      );
      if (!ok) return;
      const origText = btn.textContent;
      state.aiBusy = true;
      btn.disabled = true;
      btn.textContent = '⏳ Đang phân tích bằng AI…';
      try {
        const payloadPrompt = `Hãy đưa ra nhận xét bổ sung định tính theo 7 chiều tư duy (Clarity, Logical Validity, Evidence Quality, Counterargument, Conceptual Precision, Epistemic Calibration, Intellectual Revision) cho phiên Elenchus sau.
QUY TẮC BẮT BUỘC:
- KHÔNG chấm điểm số tuyệt đối, KHÔNG xếp hạng, KHÔNG đánh giá theo độ dài câu trả lời.
- KHÔNG mặc định đổi ý là tốt hơn giữ nguyên lập trường.
- Nếu chiều nào thiếu dữ liệu, ghi rõ "Chưa đủ dữ liệu để đánh giá".
- Với mỗi nhận xét, nêu lý do cụ thể và trích dẫn ngắn từ chính lời người học.
- Ghi rõ giới hạn của đánh giá tự động và không bịa đặt trích dẫn lịch sử.
Dữ liệu phiên: ${JSON.stringify({
          claim: sess.steps.CLAIM.data.testableClaim,
          definitions: sess.steps.DEFINITION.data.userDefinitions,
          assumptions: sess.steps.ASSUMPTION.data.userAssumptions,
          evidence: sess.steps.EVIDENCE.data.evidenceList,
          counterResponse: sess.steps.COUNTEREXAMPLE.data.userCounterResponse,
          contradictionCheck: sess.steps.CONTRADICTION.inputs.map(x => x.text),
          revision: sess.steps.REVISION.data,
          confidenceChange: `${sess.initialConfidence}% -> ${sess.finalConfidence}%`
        })}`;
        const aiText = await callRemoteAI(payloadPrompt, sess, 'REVISION', { isEvaluation: true });
        if (!isPlainObject(sess.evaluationMeta)) sess.evaluationMeta = { learnerStatus: 'unverified', learnerNote: '', verifiedAt: null, aiRefinement: null };
        const indCheck = verifyAIContentWithIndependentSources(aiText, sess);
        const qCheck = indCheck.quoteCheck;
        const bannerParts = [];
        bannerParts.push(
          qCheck.checked > 0
            ? `**[Kiểm chứng trích dẫn lời người học]:** ${qCheck.verified}/${qCheck.checked} trích dẫn khớp nguyên văn${qCheck.unverified > 0 ? ` (${qCheck.unverified} trích dẫn cần đối chiếu lại)` : ' ✓'}.`
            : '**[Kiểm chứng trích dẫn lời người học]:** Không có đoạn trích dẫn nguyên văn trong ngoặc kép để đối chiếu tự động.'
        );
        if (indCheck.matchedSources.length > 0) {
          bannerParts.push(`**[Gợi ý nguồn để bạn tự kiểm chứng độc lập (SOURCES_DB)]:** Tìm thấy ${indCheck.matchedSources.length} đầu mối liên quan (${indCheck.matchedSources.map(m => m.citation).join('; ')}). *Lưu ý: khớp từ khóa chỉ là gợi ý tài liệu tra cứu, KHÔNG phải xác nhận AI viết đúng sự thật.*`);
        }
        if (indCheck.warnings.length > 0) {
          bannerParts.push(`**[Cảnh báo rủi ro học thuật phát hiện tự động]:**\n- ${indCheck.warnings.join('\n- ')}`);
        }
        sess.evaluationMeta.aiRefinement = {
          text: aiText + '\n\n' + bannerParts.join('\n\n'),
          generatedAt: new Date().toISOString(),
          independentVerification: indCheck
        };
        renderThinkingEvaluationPanel(evaluateElenchusThinking(sess));
        saveProgress();
      } catch (err) {
        showQuickToast(`Không thể phân tích bằng AI (${formatRemoteAIError(err)}) — giữ nguyên báo cáo cục bộ.`);
      } finally {
        state.aiBusy = false;
        btn.disabled = false;
        btn.textContent = origText;
        updateAIModeUI();
      }
    }

    function setAuditModalTab(tab) {
      const activeTab = tab === 'journey' ? 'journey' : 'elenchus';
      document.querySelectorAll('.audit-tab-btn').forEach(btn => {
        const isOn = btn.dataset.auditTab === activeTab;
        btn.setAttribute('aria-selected', isOn ? 'true' : 'false');
        btn.className = isOn
          ? 'audit-tab-btn px-3 py-1.5 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold cursor-pointer flex-shrink-0'
          : 'audit-tab-btn px-3 py-1.5 rounded-lg bg-[#1a243d] text-[#cbd5e1] border border-white/10 font-semibold cursor-pointer flex-shrink-0';
      });
      if (activeTab === 'elenchus') {
        show($('audit-tab-elenchus'));
        hide($('audit-tab-journey'));
      } else {
        hide($('audit-tab-elenchus'));
        show($('audit-tab-journey'));
      }
    }

    function buildEvaluationPlainText(report) {
      const r = report || evaluateElenchusThinking(getElenchusSession());
      const lines = [
        '=== ATHENS — BẢNG ĐÁNH GIÁ TƯ DUY 7 CHIỀU (ĐỊNH TÍNH · KHÔNG ĐIỂM SỐ) ===',
        `Nguồn đánh giá: ${r.verification.sourceLabel}`,
        `Trạng thái đối chiếu người học: ${r.verification.learnerStatus}${r.verification.learnerNote ? ` (${r.verification.learnerNote})` : ''}`,
        `Mức độ chắc chắn của đánh giá: ${r.assessmentConfidence.label}`,
        `Giải thích độ chắc chắn: ${r.assessmentConfidence.reason}`,
        '',
        '--- 7 CHIỀU TƯ DUY ---'
      ];
      THINKING_DIM_ORDER.forEach(k => {
        const d = r.dimensions[k];
        lines.push(`• ${d.title}: [${d.statusLabel}] ${d.reason}${d.exampleQuote ? ` | Ví dụ: "${d.exampleQuote}"` : ''}`);
      });
      lines.push('', '--- ĐIỂM MẠNH ---');
      if (r.strengths.length) r.strengths.forEach(x => lines.push(`  + [${x.dimension}] ${x.text}${x.quote ? ` ("${x.quote}")` : ''}`));
      else lines.push('  (Chưa đủ dữ liệu)');
      lines.push('', '--- ĐIỂM YẾU ---');
      if (r.weaknesses.length) r.weaknesses.forEach(x => lines.push(`  - [${x.dimension}] ${x.text}${x.quote ? ` ("${x.quote}")` : ''}`));
      else lines.push('  (Chưa ghi nhận hoặc chưa đủ dữ liệu)');
      lines.push('', '--- LỖI LẬP LUẬN PHÁT HIỆN ĐƯỢC ---');
      if (r.fallaciesDetected.length) r.fallaciesDetected.forEach(f => lines.push(`  ! ${f.name} (${f.stepId}): ${f.explanation}${f.quote ? ` | "${f.quote}"` : ''}`));
      else lines.push('  (Chưa phát hiện lỗi rõ rệt trong phạm vi dữ liệu hiện có)');
      lines.push('', '--- CHỨNG CỨ CÒN THIẾU ---');
      r.missingEvidence.forEach(m => lines.push(`  • ${m}`));
      lines.push('', '--- CÂU HỎI CẦN SUY NGHĨ TIẾP ---');
      r.followUpQuestions.forEach((q, i) => lines.push(`  ${i + 1}. ${q}`));
      lines.push('', '--- GỢI Ý CẢI THIỆN ---');
      r.improvementSuggestions.forEach(g => lines.push(`  • ${g}`));
      if (r.aiRefinement && r.aiRefinement.text) {
        lines.push('', '--- PHÂN TÍCH BỔ SUNG TỪ GEMINI AI (CHƯA XÁC MINH ĐỘC LẬP) ---', r.aiRefinement.text);
      }
      return lines.join('\n');
    }

    function buildAuditPlainText() {
      const sessNow = getElenchusSession();
      const parts = [buildEvaluationPlainText(evaluateElenchusThinking(sessNow))];
      const baReport = buildBeforeAfterComparison(sessNow);
      if (baReport.hasClaim) {
        parts.push('', '--- So Sánh Trước – Sau (Bước 1 vs. Bước 7) ---');
        parts.push(`• Trước (Bước 1 — ${baReport.claimWords} từ): ${baReport.claimText}`);
        parts.push(`• Sau (Bước 7 — ${baReport.revisionWords} từ): ${baReport.hasRevision ? baReport.revisionText : '(Chưa hoàn thành Bước 7)'}`);
        parts.push(`• Nhận xét đối chiếu: ${baReport.summary}`);
      }
      const log = state.elenchusLog;
      const warns = log.filter(x => x.crossWarn).map(x => x.crossWarn);
      parts.push('', '=== HÀNH TRÌNH 5 HỒI KỊCH BẢN ATHENS 399 TCN ===');
      parts.push(`Số nút thắt kịch bản đã đi qua: ${log.length}/${Object.keys(ELENCHUS_NODES).length} (lưu ý: số lượng lựa chọn không đồng nghĩa chất lượng tư duy).`);
      parts.push(`Căng thẳng tư tưởng xuyên Hồi: ${warns.length}`);
      warns.forEach((w, i) => parts.push(`  ${i + 1}. ${w}`));
      if (log.length) {
        parts.push('', '--- Chuỗi Lập Trường Trong Kịch Bản ---');
        log.forEach(item => {
          parts.push(`[${item.actNum} · ${item.topic}]`);
          parts.push(`  • Lập trường: ${item.stance}`);
          parts.push(`  • Giả định nền tảng: ${item.premise}`);
          parts.push(`  • Ứng phó & Nhận xét: ${item.verdict}`);
        });
      }
      if (state.act5Question && state.act5Question.trim()) {
        parts.push('', '--- Câu hỏi dành cho Socrates (Hồi V) ---', `"${state.act5Question.trim()}"`);
      }
      return parts.join('\n');
    }

    function openAuditModal(defaultTab) {
      const sess = getElenchusSession();
      const evalReport = evaluateElenchusThinking(sess);
      renderThinkingEvaluationPanel(evalReport);

      const log = state.elenchusLog;
      const warns = log.filter(x => x.crossWarn).map(x => x.crossWarn);
      const refinedItems = log.filter(x => x.mode === 'refine');
      const counterItems = log.filter(x => x.mode === 'counter');
      const aporiaItems = log.filter(x => x.mode === 'aporia');
      const rigidItems = log.filter(x => x.mode === 'rigid');

      if (log.length === 0) {
        $('audit-qualitative').innerHTML = `
          <div class="font-cinzel font-bold text-[#f3d98b] text-xs sm:text-sm uppercase">Phản Chiếu Hành Trình Kịch Bản 5 Hồi</div>
          <p class="text-xs text-purple-200 bg-purple-950/35 border border-purple-400/40 rounded-lg p-2.5"><strong>Chưa đủ dữ liệu để đánh giá:</strong> Bạn chưa đi qua nút thắt Elenchus nào trong kịch bản 5 Hồi. Hãy trải nghiệm Hồi I–IV hoặc dùng Phòng Truy Vấn Elenchus 7 bước để tạo đánh giá sâu hơn.</p>`;
      } else {
        const sampleQuote = (arr) => arr.length ? ` <em>(ví dụ tại ${escapeHtml(arr[0].actNum)}: “${escapeHtml(clipQuote(arr[0].verdict, 95))}”)</em>` : '';
        $('audit-qualitative').innerHTML = `
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="font-cinzel font-bold text-[#f3d98b] text-xs sm:text-sm uppercase">Phản Chiếu Định Tính Hành Trình Kịch Bản</div>
            <span class="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-300">Lựa chọn kịch bản có sẵn — không phải điểm tư duy</span>
          </div>
          <p class="text-[11px] text-slate-400 leading-relaxed">Lưu ý phương pháp luận: số lần chọn tinh chỉnh, phản bác hay Aporia trong kịch bản <strong>không tự động đồng nghĩa</strong> với chất lượng tư duy. Hãy xem trực tiếp lập trường và lý lẽ cụ thể bên dưới, hoặc dùng tab <strong>Đánh giá 7 chiều</strong> cho các lập luận bạn tự viết.</p>
          <ul class="space-y-1.5 text-xs sm:text-sm text-[#e2e8f0] leading-relaxed">
            <li>• <strong>Tính nhất quán xuyên Hồi:</strong> ${warns.length === 0 ? 'Chưa phát hiện mâu thuẫn chéo trực tiếp giữa các cam kết đã chọn trong kịch bản.' : `Xuất hiện ${warns.length} điểm căng thẳng tư tưởng xuyên Hồi cần tự soi chiếu lại.`}</li>
            <li>• <strong>Tinh chỉnh khái niệm:</strong> ${refinedItems.length ? `Bạn từng chọn phương án tinh chỉnh phạm vi/định nghĩa${sampleQuote(refinedItems)}.` : 'Chưa chọn phương án tinh chỉnh khái niệm trong các nút thắt đã qua.'}</li>
            <li>• <strong>Đối diện phản biện &amp; lập trường độc lập:</strong> ${counterItems.length ? `Bạn có phản bác ngược lại tiền đề đối thoại${sampleQuote(counterItems)}.` : 'Chưa chọn nhánh phản bác trực diện.'}${rigidItems.length ? ` Ngoài ra cần soi lại nhánh giữ lập trường thiếu căn cứ${sampleQuote(rigidItems)}.` : ''}</li>
            <li>• <strong>Thận trọng nhận thức (Aporia):</strong> ${aporiaItems.length ? `Bạn từng tạm dừng thừa nhận giới hạn tri thức${sampleQuote(aporiaItems)} — có giá trị khi đi kèm nhận diện rõ lỗ hổng lập luận.` : 'Bạn ưu tiên chốt lập trường rõ ràng thay vì chọn Aporia (không mặc định tốt hay kém hơn nếu có lý lẽ vững).'}</li>
          </ul>`;
      }

      $('audit-contradictions').innerHTML = warns.length
        ? `<div class="font-bold text-rose-300 mb-1">⚠️ Căng thẳng tư tưởng xuyên Hồi:</div>` + warns.map(w => `<p class="text-rose-200">${escapeHtml(w)}</p>`).join('')
        : `<div class="font-bold text-emerald-300">${log.length ? '✓ Không phát hiện mâu thuẫn chéo trực tiếp giữa các lập trường đã cam kết.' : 'ⓘ Chưa có dữ liệu cam kết xuyên Hồi.'}</div>`;

      if (state.act5Question && state.act5Question.trim()) {
        $('audit-act5-q').innerHTML = `<div class="text-[11px] uppercase tracking-wider font-bold text-sky-300 mb-1">Câu hỏi bạn dành cho Socrates ở Hồi V</div><p class="font-cormorant italic text-base text-[#f7f3e8]">“${escapeHtml(state.act5Question.trim()).replace(/\n/g, '<br>')}”</p>`;
        show($('audit-act5-q'));
      } else hide($('audit-act5-q'));

      $('audit-timeline').innerHTML = log.length
        ? log.map(item => `
            <div class="p-3 rounded-xl bg-[#0d1220] border border-white/10 text-xs space-y-1">
              <div class="font-bold text-[#f3d98b]">${escapeHtml(item.actNum)} · ${escapeHtml(item.topic)}</div>
              <div class="text-[#e2e8f0]"><strong>Lập trường:</strong> ${escapeHtml(item.stance)}</div>
              <div class="text-amber-200"><strong>Giả định nền tảng:</strong> ${escapeHtml(item.premise)}</div>
              <div class="text-sky-200"><strong>Cách ứng phó &amp; Nhận xét:</strong> ${escapeHtml(item.verdict)}</div>
            </div>`).join('')
        : `<p class="text-xs text-slate-400 italic">Bạn chưa đi qua nút thắt Elenchus nào trong kịch bản. Hãy trải nghiệm Hồi I–IV hoặc mở Phòng Truy Vấn Elenchus 7 bước.</p>`;

      const chosenTab = typeof defaultTab === 'string'
        ? defaultTab
        : (evalReport.evaluatedDimsCount > 0 ? 'elenchus' : (log.length > 0 ? 'journey' : 'elenchus'));
      setAuditModalTab(chosenTab);
      openModal('modal-audit');
    }

    /* 15. ELENCHUS ENGINE 7 BƯỚC — STATE MACHINE THỰC SỰ (LOCAL + GEMINI AN TOÀN) */
    function getElenchusSession() {
      if (!isPlainObject(state.elenchusSession) || !isPlainObject(state.elenchusSession.steps)) {
        state.elenchusSession = createElenchusSession('');
      }
      return state.elenchusSession;
    }

    function getCurrentStepId(session = getElenchusSession()) {
      const order = getActiveStepOrder(session);
      return order[session.activeStepIndex] || 'CLAIM';
    }


    function countWords(text) {
      return String(text || '').trim().split(/\s+/).filter(Boolean).length;
    }

    function isTrivialReply(text) {
      const t = String(text || '').trim().toLowerCase();
      if (!t) return true;
      if (/^(ok|okay|ừ|uh|được|có|không|đúng|sai|tiếp|next|yes|no|rồi|xong)\.?$/i.test(t)) return true;
      return t.length < 10 || countWords(t) < 3;
    }

    function detectConcept(text) {
      const t = String(text || '').toLowerCase();
      const map = [
        { k: 'piety', words: ['thần linh', 'tôn giáo', 'sùng đạo', 'tín ngưỡng', 'thánh thần'], name: 'Đạo đức & Thần linh', keyTerms: ['sùng đạo / đạo đức', 'ý muốn thần linh'] },
        { k: 'duty', words: ['gia đình', 'con cái', 'bạn bè', 'bổn phận', 'tình thân', 'cha mẹ'], name: 'Bổn phận & Tình thân', keyTerms: ['bổn phận gia đình', 'nguyên tắc công lý'] },
        { k: 'courage', words: ['can đảm', 'dũng cảm', 'nỗi sợ', 'sợ hãi', 'hèn nhát', 'liều lĩnh'], name: 'Lòng can đảm', keyTerms: ['can đảm', 'nỗi sợ hợp lý'] },
        { k: 'majority', words: ['đa số', 'số đông', 'dân chủ', 'bỏ phiếu', 'đám đông'], name: 'Đồng thuận số đông', keyTerms: ['công lý', 'phán quyết của đa số'] },
        { k: 'law', words: ['luật', 'bản án', 'trốn', 'ngục', 'nhà nước', 'hợp pháp', 'bất tuân'], name: 'Luật pháp & Công lý', keyTerms: ['bản án bất công', 'nghĩa vụ tuân thủ luật pháp'] },
        { k: 'knowledge', words: ['biết', 'tri thức', 'đức hạnh', 'akrasia', 'hiểu', 'thấu đáo'], name: 'Tri thức & Đức hạnh', keyTerms: ['biết điều đúng', 'đức hạnh'] },
        { k: 'freedom', words: ['tự do', 'truy vấn', 'ổn định', 'kiểm duyệt', 'cấm', 'phát ngôn'], name: 'Tự do tư tưởng & Ổn định', keyTerms: ['tự do tư tưởng', 'ổn định cộng đồng'] },
        { k: 'death', words: ['chết', 'sự sống', 'hy sinh', 'nguyên tắc', 'mạng sống'], name: 'Sự sống & Nguyên tắc', keyTerms: ['đời sống đáng sống', 'nguyên tắc đạo đức'] },
        { k: 'power_justice', words: ['kẻ mạnh', 'thrasymachus', 'cầm quyền', 'quyền lực', 'lợi ích kẻ mạnh'], name: 'Công lý & Quyền lực (Thrasymachus)', keyTerms: ['công lý', 'lợi ích kẻ mạnh'] },
        { k: 'ai_ethics', words: ['trí tuệ nhân tạo', 'hệ thống ai', 'người thiết kế', 'thuật toán', 'triển khai'], name: 'AI & Trách nhiệm Đạo đức', keyTerms: ['trách nhiệm đạo đức', 'người thiết kế / người dùng'] },
        { k: 'misinfo', words: ['tin giả', 'mạng xã hội', 'gỡ bỏ', 'sai lệch', 'thông tin sai'], name: 'Tin giả & Kiểm duyệt', keyTerms: ['tin giả', 'thẩm quyền kiểm duyệt'] },
        { k: 'privacy', words: ['riêng tư', 'giám sát', 'an ninh', 'dữ liệu cá nhân'], name: 'Quyền riêng tư & An ninh', keyTerms: ['quyền riêng tư', 'an ninh cộng đồng'] }
      ];
      return map.find(m => m.words.some(w => t.includes(w))) || { k: 'general', name: 'Khái niệm cốt lõi', keyTerms: ['khái niệm trung tâm', 'tiêu chuẩn đúng–sai'] };
    }

    function extractKeyTermsFromClaim(claimText, topicKey) {
      const candidates = [
        'công lý', 'đạo đức', 'đức hạnh', 'tự do', 'luật pháp', 'đa số', 'số đông',
        'can đảm', 'bổn phận', 'gia đình', 'thần linh', 'sùng đạo', 'tri thức', 'ổn định',
        'bất công', 'hợp pháp', 'sự thật', 'hạnh phúc', 'nguyên tắc', 'trách nhiệm', 'cái chết', 'sự sống',
        'kẻ mạnh', 'quyền lực', 'lợi ích', 'tin giả', 'kiểm duyệt', 'riêng tư', 'an ninh', 'giám sát'
      ];
      const lower = String(claimText || '').toLowerCase();
      const found = candidates.filter(w => lower.includes(w));
      if (found.length >= 2) return found.slice(0, 3);
      const concept = detectConcept(claimText);
      const merged = Array.from(new Set([...found, ...(concept.keyTerms || [])]));
      return merged.slice(0, 3);
    }

    function detectsUnverifiableEmpiricalRequest(text) {
      const t = String(text || '').toLowerCase();
      return /(bao nhiêu phần trăm|số liệu thống kê|nghiên cứu khoa học mới|tỷ lệ năm 20|khảo sát gần đây|chứng minh bằng số liệu|dẫn chứng khoa học cụ thể|bài báo năm \d{4}|trích dẫn chính xác trang)/i.test(t);
    }

    function detectsCircularDefinition(userText, keyTerms) {
      const lower = String(userText || '').toLowerCase();
      return (keyTerms || []).some(term => {
        const clean = term.toLowerCase().split('/')[0].trim();
        if (!clean || clean.length < 3) return false;
        const re = new RegExp(`${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(là|nghĩa là|chính là)\\s+[^.?!]{0,18}${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
        return re.test(lower);
      });
    }

    function formatTestableClaim(raw) {
      const cleaned = String(raw || '').trim().replace(/^((theo tôi|tôi nghĩ rằng|tôi nghĩ|tôi cho rằng|mình nghĩ|theo mình),?\s*)/i, '');
      if (!cleaned) return '';
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }

    /* ĐÁNH GIÁ ĐIỀU KIỆN HOÀN THÀNH TỪNG BƯỚC (KHÔNG TỰ ĐỘNG HOÀN THÀNH KHI AI CHỈ HỎI) */
    function evaluateStepCompletion(session, stepId) {
      const st = session && session.steps && session.steps[stepId];
      if (!st) return { passed: false, c1: false, c2: false, missing: ['Chưa khởi tạo bước.'] };

      const userInputs = Array.isArray(st.inputs) ? st.inputs : [];
      const aiResponses = Array.isArray(st.aiResponses) ? st.aiResponses : [];
      const substantiveInputs = userInputs.filter(x => !isTrivialReply(x.text));
      const hasAiProbe = aiResponses.length >= 1;
      const respondedAfterProbe = hasAiProbe && userInputs.length >= 2;
      const defs = ELENCHUS_STEP_DEFS[stepId];

      let c1 = false;
      let c2 = false;
      const missing = [];

      const isQuickMode = session && session.mode === 'quick';
      if (stepId === 'CLAIM') {
        const hasClaimText = Boolean(st.data.rawClaim && st.data.rawClaim.trim().length >= 12 && countWords(st.data.rawClaim) >= 4);
        c1 = hasClaimText && substantiveInputs.length >= 1;
        // Ở chế độ Nhanh (3 bước): chỉ cần nêu luận đề rõ + nhận bản Steelman là có thể sang bước 2 ngay (vẫn có thể trả lời thêm để tinh chỉnh).
        c2 = isQuickMode
          ? (hasAiProbe && c1)
          : (hasAiProbe && userInputs.length >= 2 && Boolean(st.data.testableClaim && st.data.testableClaim.trim().length >= 12));
      } else if (stepId === 'DEFINITION') {
        c1 = substantiveInputs.length >= 1 && !st.data.circularFlag;
        c2 = respondedAfterProbe && substantiveInputs.length >= 2;
      } else if (stepId === 'ASSUMPTION') {
        c1 = substantiveInputs.length >= 1;
        c2 = respondedAfterProbe && substantiveInputs.length >= 2;
      } else if (stepId === 'EVIDENCE') {
        const admittedGap = userInputs.some(x => /(chưa có chứng cứ|không có bằng chứng|chưa đủ dữ liệu|chưa biết|chỉ là trực giác|chưa kiểm chứng)/i.test(x.text));
        c1 = substantiveInputs.length >= 1 || admittedGap;
        c2 = respondedAfterProbe && (substantiveInputs.length >= 2 || admittedGap);
      } else if (stepId === 'COUNTEREXAMPLE') {
        c1 = hasAiProbe || substantiveInputs.length >= 1;
        c2 = isQuickMode
          ? (substantiveInputs.length >= 1)
          : (respondedAfterProbe && substantiveInputs.length >= 2);
      } else if (stepId === 'CONTRADICTION') {
        c1 = substantiveInputs.length >= 1;
        c2 = respondedAfterProbe && substantiveInputs.length >= 2;
      } else if (stepId === 'REVISION') {
        c1 = ['keep', 'revise', 'abandon', 'aporia'].includes(st.data.decision);
        c2 = substantiveInputs.length >= 1 && Boolean(st.data.reason && st.data.reason.trim().length >= 15);
      }

      if (!c1 && defs) missing.push(defs.criteriaLabels[0]);
      if (!c2 && defs) missing.push(defs.criteriaLabels[1]);

      st.criteria = { c1, c2 };
      return { passed: c1 && c2, c1, c2, missing };
    }


    function canNavigateToStep(session, targetIndex) {
      const order = getActiveStepOrder(session);
      if (targetIndex < 0 || targetIndex >= order.length) return false;
      const targetId = order[targetIndex];
      const st = session.steps[targetId];
      if (st.status === 'completed' || st.status === 'active') return true;
      // Chỉ mở khóa bước tiếp theo khi tất cả bước trước trong lộ trình hiện tại đã completed
      for (let i = 0; i < targetIndex; i++) {
        if (session.steps[order[i]].status !== 'completed') return false;
      }
      return true;
    }

    function setElenchusMode(nextMode) {
      const session = getElenchusSession();
      const targetMode = nextMode === 'full' ? 'full' : 'quick';
      if (session.mode === targetMode) return;
      const prevStepId = getCurrentStepId(session);
      session.mode = targetMode;
      const newOrder = getActiveStepOrder(session);
      let newIdx = newOrder.indexOf(prevStepId);
      if (newIdx < 0) {
        // Khi chuyển từ Chuyên sâu về Nhanh ở các bước giữa (DEFINITION/ASSUMPTION/EVIDENCE/CONTRADICTION)
        newIdx = prevStepId === 'CONTRADICTION' ? 1 : 0;
      }
      session.activeStepIndex = newIdx;
      const activeId = newOrder[newIdx];
      ELENCHUS_STEP_ORDER.forEach(id => {
        if (id === activeId) {
          if (session.steps[id].status !== 'completed') session.steps[id].status = 'active';
        } else if (session.steps[id].status === 'active') {
          session.steps[id].status = 'pending';
        }
      });
      updateAIModeUI();
      saveProgress();
      showQuickToast(targetMode === 'quick'
        ? 'Đã chuyển sang Elenchus Nhanh (3 bước: Luận đề → Phản ví dụ → Điều chỉnh).'
        : 'Đã mở rộng sang Elenchus Chuyên sâu (7 bước đầy đủ — giữ nguyên dữ liệu bạn đã viết).');
    }

    function recordStepUserInput(session, stepId, text) {
      const st = session.steps[stepId];
      const ts = new Date().toISOString();
      st.inputs.push({ text, ts });
      if (st.inputs.length > 20) st.inputs.shift();

      // Nếu người học quay lại bước cũ đã hoàn thành và bổ sung dữ liệu mới, đánh dấu các bước sau cần đối chiếu lại
      if (st.status === 'completed') {
        st.status = 'active';
        for (let i = st.index + 1; i < ELENCHUS_STEP_ORDER.length; i++) {
          const later = session.steps[ELENCHUS_STEP_ORDER[i]];
          if (later.status === 'completed') later.needsReview = true;
        }
      }
      st.needsReview = false;

      if (stepId === 'CLAIM') {
        if (!st.data.rawClaim) {
          st.data.rawClaim = text;
          const concept = detectConcept(text);
          session.topic = concept.k;
          st.data.testableClaim = formatTestableClaim(text);
          session.steps.DEFINITION.data.keyTerms = extractKeyTermsFromClaim(text, concept.k);
        } else if (!isTrivialReply(text) && !/^(đúng rồi|chính xác|đồng ý với bản viết lại|xác nhận)/i.test(text.trim())) {
          st.data.testableClaim = formatTestableClaim(text);
          session.steps.DEFINITION.data.keyTerms = extractKeyTermsFromClaim(text, session.topic);
        }
        st.data.confidence = session.initialConfidence;
      } else if (stepId === 'DEFINITION') {
        if (!st.data.keyTerms || !st.data.keyTerms.length) {
          st.data.keyTerms = extractKeyTermsFromClaim(session.steps.CLAIM.data.testableClaim || text, session.topic);
        }
        st.data.userDefinitions.push(text);
        if (st.data.userDefinitions.length > 10) st.data.userDefinitions.shift();
        st.data.circularFlag = detectsCircularDefinition(text, st.data.keyTerms);
        if (st.inputs.length >= 2) st.data.ambiguityNotes = text;
      } else if (stepId === 'ASSUMPTION') {
        st.data.userAssumptions.push(text);
        if (st.data.userAssumptions.length > 10) st.data.userAssumptions.shift();
        if (st.inputs.length >= 2) st.data.unprovenCheck = text;
      } else if (stepId === 'EVIDENCE') {
        st.data.evidenceList.push(text);
        if (st.data.evidenceList.length > 10) st.data.evidenceList.shift();
        if (/(chưa có chứng cứ|không có bằng chứng|chưa đủ dữ liệu|chưa biết|chỉ là trực giác|chưa kiểm chứng)/i.test(text)) {
          st.data.admittedGap = true;
        }
        if (st.inputs.length >= 2) {
          st.data.reliabilityCheck = text;
          st.data.causationCheck = text;
        }
      } else if (stepId === 'COUNTEREXAMPLE') {
        st.data.userCounterResponse = text;
      } else if (stepId === 'CONTRADICTION') {
        if (st.inputs.length === 1) st.data.consistencyCheck = text;
        else st.data.inferenceCheck = text;
      } else if (stepId === 'REVISION') {
        st.data.reason = text;
        st.data.evidenceBasis = text;
        st.data.finalConfidence = session.finalConfidence;
        if (st.data.decision === 'revise') st.data.revisedClaim = text;
      }

      evaluateStepCompletion(session, stepId);
    }

    function goToElenchusStep(targetIndex, announce = true) {
      const session = getElenchusSession();
      if (!canNavigateToStep(session, targetIndex)) {
        showQuickToast('Hãy hoàn thành bước hiện tại trước khi chuyển sang bước tiếp theo.');
        return false;
      }

      const prevId = getCurrentStepId(session);
      const prevStep = session.steps[prevId];
      if (prevStep && prevStep.status === 'active' && prevStep.completedAt) {
        prevStep.status = 'completed';
      }

      session.activeStepIndex = targetIndex;
      const nextId = getActiveStepOrder(session)[targetIndex] || 'CLAIM';
      const nextStep = session.steps[nextId];
      if (nextStep.status === 'pending') nextStep.status = 'active';

      updateAIModeUI();
      saveProgress();

      if (announce) {
        const introMsg = buildStepEntryPrompt(session, nextId);
        appendAIMessage('model', introMsg.html, `${ELENCHUS_STEP_DEFS[nextId].title} · Khai mở`);
        session.transcript.push({
          role: 'model',
          stepId: nextId,
          text: introMsg.plain,
          badge: `${ELENCHUS_STEP_DEFS[nextId].shortLabel} · Khai mở`,
          questionType: 'open',
          ts: new Date().toISOString()
        });
        if (session.transcript.length > 80) session.transcript = session.transcript.slice(-80);
        saveProgress();
      }
      return true;
    }

    function prevElenchusStep() {
      const session = getElenchusSession();
      if (session.activeStepIndex <= 0) return false;
      return goToElenchusStep(session.activeStepIndex - 1, false);
    }

    function completeCurrentElenchusStep() {
      const session = getElenchusSession();
      const stepId = getCurrentStepId(session);
      const check = evaluateStepCompletion(session, stepId);
      if (!check.passed) {
        const hint = stepId === 'REVISION' && !check.c1
          ? 'Hãy chọn 1 hướng ở thanh quyết định bên dưới (Giữ nguyên / Sửa đổi / Từ bỏ / Aporia) rồi viết lý do.'
          : `Chưa xong bước này: ${check.missing[0] || 'hãy nhập câu trả lời vào ô bên dưới rồi bấm Gửi ▶'}.`;
        showQuickToast(hint);
        const inp = $('ai-input');
        if (inp) inp.focus();
        return false;
      }

      const st = session.steps[stepId];
      st.status = 'completed';
      st.needsReview = false;
      st.completedAt = new Date().toISOString();

      const order = getActiveStepOrder(session);
      const totalSteps = order.length;
      if (stepId === 'REVISION') {
        const dossier = buildStep7Dossier(session);
        const doneLabel = `Hoàn tất ${totalSteps}/${totalSteps} bước`;
        appendAIMessage('model', dossier.html, doneLabel);
        session.transcript.push({
          role: 'model',
          stepId: 'REVISION',
          text: dossier.plain,
          badge: doneLabel,
          questionType: 'summary',
          ts: new Date().toISOString()
        });
        if (session.transcript.length > 80) session.transcript = session.transcript.slice(-80);
        updateAIModeUI();
        saveProgress({ force: true });
        return true;
      }

      const curPos = order.indexOf(stepId);
      const nextIndex = curPos + 1;
      if (nextIndex >= 0 && nextIndex < totalSteps) {
        const nextId = order[nextIndex];
        if (session.steps[nextId].status === 'pending') {
          session.steps[nextId].status = 'active';
        }
        session.activeStepIndex = nextIndex;
        updateAIModeUI();

        const introMsg = buildStepEntryPrompt(session, nextId);
        appendAIMessage('model', introMsg.html, `Chuyển sang Bước ${nextIndex + 1}/${totalSteps}`);
        session.transcript.push({
          role: 'model',
          stepId: nextId,
          text: introMsg.plain,
          badge: `Bước ${nextIndex + 1}/${totalSteps} · ${nextId}`,
          questionType: 'open',
          ts: new Date().toISOString()
        });
        if (session.transcript.length > 80) session.transcript = session.transcript.slice(-80);
        saveProgress();
      }
      return true;
    }

    function buildStepEntryPrompt(session, stepId) {
      const claim = session.steps.CLAIM.data.testableClaim || session.steps.CLAIM.data.rawClaim || '(chưa nêu luận đề)';
      const terms = session.steps.DEFINITION.data.keyTerms;
      const termList = (terms && terms.length) ? terms.map(t => `“${escapeHtml(t)}”`).join(', ') : 'các khái niệm trọng tâm';

      if (stepId === 'CLAIM') {
        const html = `<p><strong>Bước 1/7 — CLAIM (Xác định luận đề):</strong> Hãy viết một khẳng định cụ thể mà bạn muốn tự kiểm tra, kèm mức độ tin tưởng ban đầu ở thanh trượt bên trên.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Điều cốt lõi bạn muốn khẳng định là gì, và trong phạm vi nào bạn cho rằng nó đúng?</p>`;
        return { html, plain: 'Bước 1/7 (CLAIM): Hãy nêu luận đề cụ thể bạn muốn kiểm tra và phạm vi áp dụng của nó.' };
      }
      if (stepId === 'DEFINITION') {
        const html = `<p><strong>Bước 2/7 — DEFINITION (Làm rõ định nghĩa):</strong> Với luận đề <em>“${escapeHtml(claim)}”</em>, các khái niệm then chốt cần soi rõ gồm: ${termList}.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Theo cách dùng của riêng bạn, mỗi khái niệm đó có nghĩa chính xác là gì — và có nguy cơ nào cùng một từ đang được hiểu theo hai nghĩa khác nhau không?</p>`;
        return { html, plain: `Bước 2/7 (DEFINITION): Với luận đề "${claim}", bạn định nghĩa các khái niệm trọng tâm như thế nào và có điểm nhập nhằng nào không?` };
      }
      if (stepId === 'ASSUMPTION') {
        const html = `<p><strong>Bước 3/7 — ASSUMPTION (Phơi bày tiền giả định):</strong> Để luận đề <em>“${escapeHtml(claim)}”</em> đứng vững, người nói thường phải mặc định một số tiền đề nền tảng chưa nói ra.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Theo bạn, luận đề này đang dựa ngầm vào những tiền giả định nào, và tiền giả định nào hiện vẫn chưa được chứng minh?</p>`;
        return { html, plain: `Bước 3/7 (ASSUMPTION): Luận đề "${claim}" đang mặc định những tiền giả định nền tảng nào, và điều nào chưa được chứng minh?` };
      }
      if (stepId === 'EVIDENCE') {
        const html = `<p><strong>Bước 4/7 — EVIDENCE (Kiểm tra chứng cứ):</strong> Giờ ta tách điều ta <em>tin</em> khỏi căn cứ thực tế nâng đỡ nó.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Những chứng cứ, quan sát lịch sử hay lý lẽ nào đang ủng hộ luận đề của bạn? Nguồn của chúng đáng tin đến đâu, và có khả năng nào đó chỉ là tương quan chứ không phải quan hệ nhân quả không?</p>`;
        return { html, plain: 'Bước 4/7 (EVIDENCE): Chứng cứ hoặc căn cứ nào ủng hộ luận đề của bạn? Nguồn đáng tin đến đâu và có nguy cơ nhầm tương quan với nhân quả không?' };
      }
      if (stepId === 'COUNTEREXAMPLE') {
        const ce = getVerifiedCounterexample(session.topic);
        session.steps.COUNTEREXAMPLE.data.presentedCase = ce.plain;
        const html = `<p><strong>Bước 5/7 — COUNTEREXAMPLE (Tìm phản ví dụ):</strong> Để kiểm tra độ bền của luận đề, ta tìm trường hợp mạnh nhất có thể làm nó lung lay.</p><p class="text-amber-200">${ce.html}</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Trường hợp này — hoặc một phản ví dụ khác mà chính bạn nghĩ tới — tác động thế nào đến luận đề của bạn?</p>`;
        return { html, plain: `Bước 5/7 (COUNTEREXAMPLE): ${ce.plain} Trường hợp này tác động thế nào đến luận đề của bạn?` };
      }
      if (stepId === 'CONTRADICTION') {
        const defText = session.steps.DEFINITION.data.userDefinitions[0] || '(chưa tóm tắt)';
        const assText = session.steps.ASSUMPTION.data.userAssumptions[0] || '(chưa tóm tắt)';
        const ceResp = session.steps.COUNTEREXAMPLE.data.userCounterResponse || '(chưa tóm tắt)';
        const storyKeys = Object.keys(state.commitments || {});
        const storyNote = storyKeys.length
          ? ` Trong các Hồi đã chơi, bạn cũng đã chọn ${storyKeys.length} lập trường Elenchus — bạn có thể tự đối chiếu thêm nếu liên quan.`
          : '';
        session.steps.CONTRADICTION.data.crossJourneyNote = storyNote.trim();
        const html = `<p><strong>Bước 6/7 — CONTRADICTION (Kiểm tra mâu thuẫn):</strong> Hãy đặt 4 mảnh dữ liệu do chính bạn nêu cạnh nhau:</p><ul class="text-xs text-[#cbd5e1] space-y-1 pl-3 border-l border-[#d4af37]/40"><li>• <strong>Luận đề:</strong> ${escapeHtml(claim)}</li><li>• <strong>Định nghĩa:</strong> ${escapeHtml(defText.slice(0, 140))}</li><li>• <strong>Tiền giả định:</strong> ${escapeHtml(assText.slice(0, 140))}</li><li>• <strong>Ứng phó phản ví dụ:</strong> ${escapeHtml(ceResp.slice(0, 140))}</li></ul><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Giữa các tiền đề này có điểm nào xung đột nhau không, và kết luận ban đầu có thực sự suy ra tất yếu từ các tiền đề đó không?${escapeHtml(storyNote)}</p>`;
        return { html, plain: `Bước 6/7 (CONTRADICTION): Đối chiếu Luận đề, Định nghĩa, Tiền giả định và Phản hồi phản ví dụ của bạn — có xung đột nào giữa các tiền đề hoặc khoảng nhảy logic nào không?` };
      }
      // REVISION
      const html = `<p><strong>Bước 7/7 — REVISION (Điều chỉnh nhận thức):</strong> Hệ thống không kết luận thay bạn và không ép bạn đổi ý nếu chứng cứ chưa đủ.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Hãy chọn một quyết định ở thanh <strong>Bước 7/7</strong> bên dưới (<em>Giữ nguyên</em>, <em>Sửa đổi</em>, <em>Từ bỏ</em>, hoặc <em>Tạm hoãn Aporia</em>), điều chỉnh mức tin tưởng (ban đầu: ${session.initialConfidence}%), rồi giải thích ngắn gọn <strong>vì sao</strong> và <strong>dựa trên chứng cứ nào</strong>.</p>`;
      return { html, plain: `Bước 7/7 (REVISION): Bạn chọn giữ nguyên, sửa đổi, từ bỏ luận đề hay tạm hoãn (Aporia)? Vì sao và mức tin tưởng thay đổi thế nào dựa trên chứng cứ nào?` };
    }

    function getVerifiedCounterexample(topicKey) {
      const bank = {
        majority: {
          html: '<strong>Phản chứng lịch sử [FACT / PRIMARY SOURCE]:</strong> Năm 406 TCN, đa số công dân Athens tại Hội đồng biểu quyết xử tử tập thể các tướng lĩnh trận Arginusae trái thủ tục luật định, rồi không lâu sau lại hối hận và truy tố những người xúi giục (Xenophon, <em>Hellenica</em> 1.7; Plato, <em>Apology</em> 32b).',
          plain: 'Phản chứng lịch sử (Xenophon, Hellenica 1.7; Plato, Apology 32b): Năm 406 TCN, đa số công dân Athens biểu quyết xử tử tập thể các tướng trận Arginusae trái luật rồi sau đó hối hận.'
        },
        law: {
          html: '<strong>Phản chứng lịch sử &amp; đối thoại [PRIMARY SOURCE]:</strong> Trong <em>Apology</em> 32c–d, Socrates bất tuân lệnh của chính quyền Ba Mươi Bạo Chúa bắt Leon xứ Salamis; nhưng trong <em>Crito</em> 50a–b, ông lại nêu giả định: nếu mọi công dân bị kết án đều tự hủy hiệu lực bản án bằng cách bỏ trốn, hệ thống pháp luật có còn tồn tại được không?',
          plain: 'Đối chiếu Plato, Apology 32c–d (bất tuân lệnh bắt Leon) và Crito 50a–b (nếu ai cũng tự hủy bản án thì luật pháp có còn tồn tại không).'
        },
        knowledge: {
          html: '<strong>Phản ví dụ kinh điển [PRIMARY SOURCE / INTERPRETATION]:</strong> Hiện tượng <em>Akrasia</em> (yếu đuối ý chí — thảo luận trong Plato, <em>Protagoras</em> 352b–358d và Aristotle, <em>Nicomachean Ethics</em> VII.2): một người hiểu rõ hành vi X gây hại lâu dài nhưng vẫn thực hiện X dưới áp lực cảm xúc hoặc thói quen.',
          plain: 'Phản ví dụ Akrasia (Plato, Protagoras 352b–358d; Aristotle, NE VII.2): biết điều gây hại nhưng vẫn làm vì cảm xúc hoặc thói quen.'
        },
        freedom: {
          html: '<strong>[Giả định tư duy — không phải sự kiện lịch sử]:</strong> Giả sử một cộng đồng đặt lệnh cấm mọi câu hỏi gây bất an để giữ ổn định, nhưng chính chính sách hiện hành của đa số đang chứa sai lầm nghiêm trọng. Khi đó cơ chế nào giúp cộng đồng phát hiện sai lầm ấy?',
          plain: '[Giả định tư duy] Nếu cấm mọi câu hỏi gây bất an để giữ ổn định, cộng đồng lấy cơ chế nào để phát hiện khi chính đa số đang sai?'
        },
        death: {
          html: '<strong>Đối chiếu nguồn cổ [PRIMARY SOURCE]:</strong> Trong <em>Crito</em> 45c–d, Crito đặt phản chứng về trách nhiệm với con cái còn nhỏ: giữ trọn nguyên tắc bằng cái chết có thể đẩy gánh nặng tổn thương sang những người phụ thuộc vào mình.',
          plain: 'Đối chiếu Plato, Crito 45c–d: trách nhiệm cụ thể với con cái và gia đình xung đột với việc chấp nhận án tử vì nguyên tắc.'
        },
        piety: {
          html: '<strong>Thế lưỡng nan kinh điển [PRIMARY SOURCE]:</strong> Trong Plato, <em>Euthyphro</em> 10a: điều sùng đạo (<em>to hosion</em>) được chư thần yêu thích vì tự nó đã đúng, hay nó trở nên đúng chỉ vì được chư thần yêu thích? Nếu các thần bất đồng (7b–8a), cùng một hành động sẽ vừa đúng vừa sai?',
          plain: 'Plato, Euthyphro 10a & 7b–8a: điều đúng được thần yêu vì nó đúng, hay đúng chỉ vì được yêu? Và nếu các thần bất đồng thì sao?'
        },
        duty: {
          html: '<strong>[Giả định tư duy — không phải sự kiện lịch sử]:</strong> Giả sử một người thân phạm lỗi gây thiệt hại nghiêm trọng cho người vô tội, và che giấu cho người thân sẽ khiến người vô tội bị kết án oan. Bổn phận gia đình có còn đứng trên công lý trong trường hợp này không?',
          plain: '[Giả định tư duy] Nếu bảo vệ người thân buộc phải khiến một người vô tội khác chịu oan, bổn phận gia đình có còn đặt trên công lý không?'
        },
        courage: {
          html: '<strong>Phản ví dụ cổ đại [PRIMARY SOURCE]:</strong> Trong Plato, <em>Laches</em> 193b–c (người không biết lặn nhưng vẫn lao xuống giếng sâu) và <em>Protagoras</em> 349d (kẻ rất bất công nhưng liều lĩnh không sợ nguy hiểm): hành động không sợ hãi thiếu hiểu biết có thực sự là can đảm không?',
          plain: 'Plato, Laches 193b–c & Protagoras 349d: người liều lĩnh thiếu hiểu biết hoặc kẻ bất công không biết sợ có phải là can đảm không?'
        },
        power_justice: {
          html: '<strong>Phản chứng kinh điển [PRIMARY SOURCE]:</strong> Trong Plato, <em>Republic</em> I 339b–e, Socrates đặt câu hỏi cho Thrasymachus: nếu kẻ cầm quyền tính toán nhầm và ban hành một đạo luật thực ra gây hại cho chính mình, thì người dân tuân theo đạo luật ấy đang làm điều “có lợi” hay “có hại” cho kẻ mạnh?',
          plain: 'Plato, Republic I 339b–e: nếu kẻ cầm quyền tính sai và đặt ra luật gây hại cho chính mình, tuân theo luật ấy còn là lợi ích của kẻ mạnh không?'
        },
        ai_ethics: {
          html: '<strong>[Giả định tư duy — không phải sự kiện lịch sử]:</strong> Giả sử một hệ thống AI y tế hoặc tài chính được đóng gói như “hộp đen” với thiên lệch ẩn trong dữ liệu huấn luyện mà người dùng cuối không có cách nào kiểm tra được. Khi lỗi xảy ra, gán 100% trách nhiệm cho người dùng cuối có còn đứng vững không?',
          plain: '[Giả định tư duy] Nếu hệ thống AI là hộp đen chứa thiên lệch ẩn mà người dùng không thể kiểm tra, người thiết kế và triển khai có thực sự vô can không?'
        },
        misinfo: {
          html: '<strong>[Giả định tư duy — không phải sự kiện lịch sử]:</strong> Giả sử một phát hiện khoa học hoặc tố cáo sai phạm đúng sự thật ban đầu đi ngược lại đồng thuận hiện hành và bị cơ quan kiểm duyệt xếp vào “thông tin sai lệch” rồi gỡ bỏ không cần tranh luận công khai. Cơ chế nào sửa sai được cho chính người kiểm duyệt?',
          plain: '[Giả định tư duy] Nếu thông tin đúng sự thật nhưng ngược đồng thuận bị gỡ bỏ không qua tranh luận công khai, ai kiểm soát sai lầm của người kiểm duyệt?'
        },
        privacy: {
          html: '<strong>[Giả định tư duy — không phải sự kiện lịch sử]:</strong> Giả sử dữ liệu giám sát toàn diện của công dân tuân thủ pháp luật bị rò rỉ hoặc rơi vào tay một nhóm quyền lực muốn triệt hạ tiếng nói phản biện ôn hòa (tương tự thời Ba Mươi Bạo Chúa ở Athens). Khi đó “không làm gì sai” có còn bảo vệ được công dân không?',
          plain: '[Giả định tư duy] Khi dữ liệu giám sát toàn diện bị rò rỉ hoặc lạm dụng để bịt miệng phản biện ôn hòa, “không làm gì sai” có còn đủ bảo vệ công dân không?'
        },
        general: {
          html: '<strong>[Giả định tư duy — không phải sự kiện lịch sử]:</strong> Hãy thử phép thử biên: nếu một người giữ quan điểm đối lập áp dụng đúng nguyên tắc bạn nêu vào tình huống cực đoan nhất, có trường hợp cụ thể nào dẫn tới hệ quả mà chính bạn cũng không chấp nhận không?',
          plain: '[Giả định tư duy] Nếu áp dụng đúng nguyên tắc bạn nêu vào tình huống biên hoặc cho người có quan điểm ngược lại, có trường hợp nào dẫn tới hệ quả chính bạn không chấp nhận không?'
        }
      };
      return bank[topicKey] || bank.general;
    }

    function buildStep7Dossier(session) {
      const claim = session.steps.CLAIM.data.testableClaim || session.steps.CLAIM.data.rawClaim || '(chưa có)';
      const defs = session.steps.DEFINITION.data.userDefinitions.join(' / ') || '(chưa ghi nhận)';
      const ass = session.steps.ASSUMPTION.data.userAssumptions.join(' / ') || '(chưa ghi nhận)';
      const ev = session.steps.EVIDENCE.data.evidenceList.join(' / ') || '(chưa ghi nhận)';
      const ce = session.steps.COUNTEREXAMPLE.data.userCounterResponse || '(chưa ghi nhận)';
      const con = [session.steps.CONTRADICTION.data.consistencyCheck, session.steps.CONTRADICTION.data.inferenceCheck].filter(Boolean).join(' / ') || '(chưa ghi nhận)';
      const rev = session.steps.REVISION.data;
      const decMap = {
        keep: 'Giữ nguyên luận đề ban đầu',
        revise: 'Sửa đổi / tinh chỉnh luận đề',
        abandon: 'Từ bỏ luận đề ban đầu',
        aporia: 'Tạm hoãn kết luận (Aporia)'
      };
      const decLabel = decMap[rev.decision] || 'Chưa chọn';
      const delta = session.finalConfidence - session.initialConfidence;
      const deltaStr = delta === 0 ? 'không đổi' : (delta > 0 ? `tăng +${delta}%` : `giảm ${delta}%`);
      const evalReport = evaluateElenchusThinking(session);

      const dimChips = THINKING_DIM_ORDER.map(k => {
        const d = evalReport.dimensions[k];
        const stMeta = EVAL_STATUS_META[d.status] || EVAL_STATUS_META.insufficient_data;
        const shortName = d.title.split('—')[0].trim();
        return `<span class="px-2 py-0.5 rounded-full text-[10px] ${stMeta.cls}">${escapeHtml(shortName)}: ${escapeHtml(d.statusLabel)}</span>`;
      }).join('');

      const html = `
        <div class="space-y-2.5">
          <p class="font-bold text-[#f3d98b]">✦ Hồ Sơ Hoàn Tất 7 Bước Elenchus &amp; Đánh Giá Tư Duy 7 Chiều</p>
          <ul class="text-xs text-[#dce4f0] space-y-1 leading-relaxed">
            <li><strong>1. CLAIM:</strong> ${escapeHtml(claim)}</li>
            <li><strong>2. DEFINITION:</strong> ${escapeHtml(defs.slice(0, 180))}</li>
            <li><strong>3. ASSUMPTION:</strong> ${escapeHtml(ass.slice(0, 180))}</li>
            <li><strong>4. EVIDENCE:</strong> ${escapeHtml(ev.slice(0, 180))}</li>
            <li><strong>5. COUNTEREXAMPLE:</strong> ${escapeHtml(ce.slice(0, 180))}</li>
            <li><strong>6. CONTRADICTION:</strong> ${escapeHtml(con.slice(0, 180))}</li>
            <li><strong>7. REVISION:</strong> <span class="text-emerald-300 font-semibold">${escapeHtml(decLabel)}</span> · Tin tưởng: <strong>${session.initialConfidence}% → ${session.finalConfidence}%</strong> (${deltaStr}).</li>
            <li><strong>Lý do &amp; căn cứ của bạn:</strong> ${escapeHtml(rev.reason || '(chưa ghi)')}</li>
          </ul>
          <div class="p-2.5 rounded-xl bg-[#0b0e17] border border-[#d4af37]/40 space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-[11px] font-bold text-[#f3d98b]">📊 Tóm tắt 7 chiều tư duy (Tự động — chưa xác minh)</span>
              <span class="text-[10px] text-cyan-300">Độ chắc chắn đánh giá: ${escapeHtml(evalReport.assessmentConfidence.label)}</span>
            </div>
            <div class="flex flex-wrap gap-1">${dimChips}</div>
            <div class="text-[11px] text-slate-300">
              • <strong>Điểm mạnh:</strong> ${evalReport.strengths.length ? escapeHtml(evalReport.strengths[0].text) : 'Chưa đủ dữ liệu'}<br>
              • <strong>Điểm yếu / Lỗi phát hiện:</strong> ${evalReport.fallaciesDetected.length ? escapeHtml(evalReport.fallaciesDetected.map(f => f.name).join(', ')) : (evalReport.weaknesses.length ? escapeHtml(evalReport.weaknesses[0].text) : 'Chưa phát hiện lỗi rõ rệt')}
            </div>
            <div class="flex flex-wrap items-center gap-1.5 mt-1">
              <button type="button" data-open-eval-panel="1" class="px-3 py-1.5 rounded-lg bg-[#d4af37] hover:bg-[#e5c258] text-[#0b0e17] font-bold text-[11px] cursor-pointer">📊 Xem Bảng Đánh Giá Đầy Đủ &amp; Tự Xác Minh</button>
              ${session.mode === 'quick' ? `<button type="button" data-upgrade-elenchus-full="1" class="px-3 py-1.5 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 border border-sky-400/55 text-sky-100 font-semibold text-[11px] cursor-pointer">🎓 Mở rộng sang 7 bước chuyên sâu</button>` : ''}
            </div>
          </div>
          <p class="text-[11px] text-slate-400">Hồ sơ đã được lưu cục bộ. Bạn có thể mở bảng đánh giá đầy đủ (nút 📊), sao chép (📋), quay lại xem từng bước hoặc bấm <strong>Mới</strong>.</p>
        </div>`;

      const plain = [
        '=== HỒ SƠ 7 BƯỚC ELENCHUS ===',
        `1. CLAIM: ${claim}`,
        `2. DEFINITION: ${defs}`,
        `3. ASSUMPTION: ${ass}`,
        `4. EVIDENCE: ${ev}`,
        `5. COUNTEREXAMPLE: ${ce}`,
        `6. CONTRADICTION: ${con}`,
        `7. REVISION: ${decLabel} | Tin tưởng: ${session.initialConfidence}% -> ${session.finalConfidence}% (${deltaStr})`,
        `Lý do & chứng cứ: ${rev.reason || ''}`,
        '',
        buildEvaluationPlainText(evalReport)
      ].join('\n');

      return { html, plain };
    }

    function buildFullElenchusCopyText() {
      const session = getElenchusSession();
      const dossier = buildStep7Dossier(session).plain;
      const lines = [dossier, '', '--- TOÀN VĂN ĐỐI THOẠI ---'];
      if (session.transcript.length === 0) {
        lines.push('Chưa có lượt đối thoại nào.');
      } else {
        session.transcript.forEach(m => {
          lines.push(`[${m.stepId || 'ELENCHUS'}] ${m.role === 'user' ? 'BẠN' : 'SOCRATES'}: ${m.text}`);
        });
      }
      return lines.join('\n');
    }

    function updateAIModeUI() {
      const session = getElenchusSession();
      const stepId = getCurrentStepId(session);
      const stepDef = ELENCHUS_STEP_DEFS[stepId];
      const stepSt = session.steps[stepId];
      const evalRes = evaluateStepCompletion(session, stepId);

      const hasRemote = isRemoteAIConfiguredAndConsented();
      const b = $('ai-mode-badge');
      if (b) {
        if (hasRemote) {
          const hostTxt = state.aiConfig.activeHost || (state.aiConfig.proxyUrl ? 'Proxy HTTPS' : 'generativelanguage.googleapis.com');
          b.textContent = state.aiConfig.proxyUrl
            ? `Proxy HTTPS: ${hostTxt} (${state.aiConfig.sessionCalls}/${state.aiConfig.maxSessionCalls})`
            : `Gemini API (RAM): ${hostTxt} (${state.aiConfig.sessionCalls}/${state.aiConfig.maxSessionCalls})`;
          b.className = 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/50';
        } else {
          b.textContent = 'Cục bộ (Offline · An toàn)';
          b.className = 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/50';
        }
      }
      const secEl = $('ai-sec-status');
      if (secEl) {
        if (hasRemote) {
          secEl.textContent = `Đích gửi: ${state.aiConfig.activeHost} · Ngữ cảnh gửi: ${state.aiConfig.consentSendHistory ? 'Lịch sử gần nhất + 5 Hồi' : 'Tối giản (chỉ câu hiện tại)'} · Đã gọi: ${state.aiConfig.sessionCalls}/${state.aiConfig.maxSessionCalls}`;
        } else {
          secEl.textContent = 'Trạng thái: Đang chạy hoàn toàn cục bộ trên trình duyệt (0 yêu cầu mạng).';
        }
      }

      const order = getActiveStepOrder(session);
      const totalSteps = order.length;
      const curStepNum = session.activeStepIndex + 1;
      const isQuick = session.mode === 'quick';

      const btnQuick = $('btn-elenchus-mode-quick');
      const btnFull = $('btn-elenchus-mode-full');
      const modeHint = $('elenchus-mode-hint');
      const modalTitle = $('ai-modal-title');
      if (modalTitle) {
        modalTitle.textContent = isQuick
          ? '🧠 Phòng Truy Vấn Elenchus (Nhanh · 3 Bước)'
          : '🧠 Phòng Truy Vấn Elenchus (Chuyên sâu · 7 Bước)';
      }
      if (btnQuick && btnFull) {
        btnQuick.setAttribute('aria-selected', isQuick ? 'true' : 'false');
        btnFull.setAttribute('aria-selected', !isQuick ? 'true' : 'false');
        btnQuick.className = isQuick
          ? 'px-2.5 py-1 rounded-md bg-[#d4af37] text-[#0b0e17] font-bold cursor-pointer'
          : 'px-2.5 py-1 rounded-md text-slate-300 hover:text-white cursor-pointer';
        btnFull.className = !isQuick
          ? 'px-2.5 py-1 rounded-md bg-[#d4af37] text-[#0b0e17] font-bold cursor-pointer'
          : 'px-2.5 py-1 rounded-md text-slate-300 hover:text-white cursor-pointer';
      }
      if (modeHint) {
        modeHint.textContent = isQuick
          ? 'Gọn nhẹ (3–5 phút): Luận đề → Phản ví dụ → Điều chỉnh'
          : 'Đầy đủ 7 bước học thuật (đánh giá trọn 7 chiều tư duy)';
      }

      const stepBadge = $('ai-step-badge');
      if (stepBadge && stepDef) {
        const statusTag = stepSt.status === 'completed' ? ' · Đã xong' : '';
        stepBadge.textContent = `Bước ${curStepNum}/${totalSteps}: ${stepDef.title}${statusTag}`;
      }

      // Render progress strip (3 steps in Quick mode, 7 steps in Full mode)
      const strip = $('elenchus-step-strip');
      if (strip) {
        strip.innerHTML = order.map((id, idx) => {
          const def = ELENCHUS_STEP_DEFS[id];
          const st = session.steps[id];
          const isCur = idx === session.activeStepIndex;
          const canGo = canNavigateToStep(session, idx);
          const icon = st.status === 'completed' ? (st.needsReview ? '↻' : '✓') : (isCur ? '●' : '○');
          const cleanName = def.shortLabel.replace(/^\d+\.\s*/, '');
          const labelTxt = `${idx + 1}. ${cleanName}`;
          const cls = isCur
            ? 'px-2 py-1 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold text-[10px] flex-shrink-0 cursor-pointer ring-1 ring-[#fff4c9]'
            : (st.status === 'completed'
              ? 'px-2 py-1 rounded-lg bg-emerald-950/75 hover:bg-emerald-900/80 border border-emerald-400/55 text-emerald-200 font-semibold text-[10px] flex-shrink-0 cursor-pointer'
              : (canGo
                ? 'px-2 py-1 rounded-lg bg-[#162036] hover:bg-[#1f2e4d] border border-sky-400/40 text-sky-200 text-[10px] flex-shrink-0 cursor-pointer'
                : 'px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-500 text-[10px] flex-shrink-0 opacity-60 cursor-not-allowed'));
          return `<button type="button" data-elenchus-goto="${idx}" ${canGo ? '' : 'disabled'} class="${cls}" title="${escapeHtml(def.title)} (${st.status})">${icon} ${escapeHtml(labelTxt)}</button>`;
        }).join('');
      }

      // Render active step prompt & live criteria checklist
      const promptEl = $('elenchus-step-prompt');
      if (promptEl && stepDef) {
        promptEl.textContent = `Bước ${curStepNum}/${totalSteps} (${stepDef.id}): ${stepDef.prompt}`;
      }
      const critEl = $('elenchus-step-criteria');
      if (critEl && stepDef) {
        critEl.innerHTML = `
          <span class="${evalRes.c1 ? 'text-emerald-300' : 'text-slate-400'}">${evalRes.c1 ? '✓' : '○'} ${escapeHtml(stepDef.criteriaLabels[0])}</span>
          <span class="${evalRes.c2 ? 'text-emerald-300' : 'text-slate-400'}">${evalRes.c2 ? '✓' : '○'} ${escapeHtml(stepDef.criteriaLabels[1])}</span>`;
      }

      // Navigation & completion buttons
      const prevBtn = $('btn-ai-prev-step');
      if (prevBtn) prevBtn.disabled = session.activeStepIndex <= 0;

      const nextBtn = $('btn-ai-next-step');
      if (nextBtn) {
        const isLast = stepId === 'REVISION';
        const isReady = Boolean(evalRes.passed || stepSt.status === 'completed');
        nextBtn.textContent = isLast
          ? (stepSt.status === 'completed' ? `✓ Đã hoàn tất ${totalSteps} bước` : '✓ Ghi nhận kết luận')
          : (stepSt.status === 'completed' ? 'Sang bước tiếp ▶' : (isReady ? 'Sang bước tiếp ▶' : 'Hoàn thành bước ▶'));
        nextBtn.disabled = false;
        nextBtn.setAttribute('aria-disabled', isReady ? 'false' : 'true');
        nextBtn.className = isReady
          ? 'px-2.5 py-1 rounded-lg bg-[#d4af37] hover:bg-[#e5c258] text-[#0b0e17] font-bold text-[11px] shadow cursor-pointer'
          : 'px-2.5 py-1 rounded-lg bg-[#d4af37]/25 border border-[#d4af37]/40 text-[#f3d98b]/80 font-semibold text-[11px] cursor-pointer';
      }

      // Confidence row on Step 1 (CLAIM)
      const claimConfRow = $('ai-claim-confidence-row');
      if (claimConfRow) {
        if (stepId === 'CLAIM') show(claimConfRow); else hide(claimConfRow);
      }
      const initSlider = $('ai-initial-confidence');
      if (initSlider) initSlider.value = String(session.initialConfidence);
      const initVal = $('ai-initial-confidence-val');
      if (initVal) initVal.textContent = `${session.initialConfidence}%`;

      // Starter chips only highlighted on Step 1 when claim is empty
      const startersBar = $('ai-starters-bar');
      if (startersBar) {
        if (stepId === 'CLAIM' && session.steps.CLAIM.inputs.length === 0) show(startersBar);
        else hide(startersBar);
      }

      // Step 7 Revision controls
      const revBar = $('ai-revision-bar');
      if (revBar) {
        if (stepId === 'REVISION') show(revBar); else hide(revBar);
      }
      const finSlider = $('ai-final-confidence');
      if (finSlider) finSlider.value = String(session.finalConfidence);
      const revCompare = $('ai-rev-conf-compare');
      if (revCompare) revCompare.textContent = `${session.initialConfidence}% → ${session.finalConfidence}%`;

      const selectedDec = session.steps.REVISION.data.decision;
      document.querySelectorAll('.ai-rev-btn').forEach(btn => {
        const active = btn.dataset.rev === selectedDec;
        btn.classList.toggle('ring-2', active);
        btn.classList.toggle('ring-[#f3d98b]', active);
        btn.classList.toggle('bg-[#2a395e]', active);
      });

      const inputEl = $('ai-input');
      if (inputEl && stepDef) {
        inputEl.placeholder = `${stepDef.placeholder} (Ctrl+Enter để gửi)`;
      }
    }

    function appendAIMessage(role, safeHtml, badge) {
      const feed = $('ai-chat-feed');
      if (!feed) return;
      const div = document.createElement('div');
      if (role === 'user') {
        div.className = 'ml-auto max-w-[88%] p-3 rounded-xl bg-sky-900/45 border border-sky-400/45 text-xs sm:text-sm text-[#f0f9ff] leading-relaxed';
        div.innerHTML = `<div class="flex items-center justify-between gap-2 mb-1"><span class="text-[10px] font-bold text-sky-300">BẠN</span>${badge ? `<span class="px-1.5 py-0.5 rounded text-[9px] bg-sky-950/70 text-sky-200 font-mono">${escapeHtml(badge)}</span>` : ''}</div><div>${safeHtml}</div>`;
      } else {
        div.className = 'mr-auto max-w-[94%] p-3.5 rounded-xl bg-[#141c2f] border border-[#d4af37]/45 text-xs sm:text-sm text-[#e5e9f0] leading-relaxed space-y-1.5';
        div.innerHTML = `<div class="flex items-center justify-between gap-2 mb-1"><span class="font-cinzel font-bold text-[#f3d98b]">🏛️ Socrates (Elenchus)</span>${badge ? `<span class="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-sky-200">${escapeHtml(badge)}</span>` : ''}</div>${safeHtml}`;
      }
      feed.appendChild(div);
      const rBody = $('reverse-scroll-body'); if (rBody) rBody.scrollTop = rBody.scrollHeight;
    }

    /* ENGINE CỤC BỘ 7 BƯỚC (STEELMAN TRƯỚC, KHÔNG TÂNG BỐC, PHÂN BIỆT CÂU HỎI KHAI MỞ, THỪA NHẬN KHI THIẾU DỮ LIỆU) */
    function localElenchus7StepEngine(session, stepId, userText) {
      const st = session.steps[stepId];
      const turnInStep = st.inputs.length;
      const topic = session.topic || detectConcept(userText).k;
      const claim = session.steps.CLAIM.data.testableClaim || session.steps.CLAIM.data.rawClaim || userText;

      // Trung thực khi người học hỏi dữ liệu thực chứng nằm ngoài tư liệu đã xác minh
      if (detectsUnverifiableEmpiricalRequest(userText)) {
        const html = `<p><strong>Thừa nhận giới hạn dữ liệu:</strong> Tôi không có dữ liệu thực chứng hoặc nguồn thống kê đã kiểm chứng cho yêu cầu cụ thể này trong chế độ cục bộ, nên tôi không thể tự suy đoán hay dựng chứng cứ thay bạn.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Nếu tạm tách phần số liệu chưa kiểm chứng đó ra, lập luận của bạn ở bước <strong>${escapeHtml(stepId)}</strong> hiện dựa trên lý lẽ hoặc quan sát nào mà chính bạn có thể kiểm tra trực tiếp?</p>`;
        return { html, badge: `${stepId} · Không đủ dữ liệu`, questionType: 'open' };
      }

      // Chặn trả lời quá ngắn (không tự đánh dấu hoàn thành)
      if (isTrivialReply(userText) && !(stepId === 'CLAIM' && turnInStep >= 2 && /^(đúng|chính xác|xác nhận|đồng ý)/i.test(userText.trim()))) {
        const html = `<p>Câu trả lời vừa rồi còn quá ngắn để kiểm tra cấu trúc lập luận ở bước <strong>${escapeHtml(ELENCHUS_STEP_DEFS[stepId].title)}</strong>.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Bạn có thể viết thành ít nhất một mệnh đề đầy đủ (nêu rõ chủ thể, điều khẳng định hoặc lý do đi kèm) được không?</p>`;
        return { html, badge: `${stepId} · Cần làm rõ`, questionType: 'open' };
      }

      if (stepId === 'CLAIM') {
        const steelmanMap = {
          majority: 'Phiên bản mạnh nhất của luận đề bạn: trong cộng đồng các công dân bình đẳng không ai nắm độc quyền chân lý, cơ chế quyết định theo đa số là cách khả thi nhất để định chuẩn công lý công cộng.',
          law: 'Phiên bản mạnh nhất của luận đề bạn: tính chính đáng đạo đức của luật pháp phụ thuộc vào công lý; khi một bản án sai lệch rõ rệt, cá nhân không có nghĩa vụ đạo đức phải chấp nhận nó.',
          knowledge: 'Phiên bản mạnh nhất của luận đề bạn: hành động luôn đi theo điều chủ thể thực sự đánh giá là tốt cho mình, nên hành vi sai trái phản ánh sự thiếu thấu suốt về giá trị.',
          freedom: 'Phiên bản mạnh nhất của luận đề bạn: tự do tư tưởng cần nền tảng xã hội ổn định mới tồn tại được, nên cộng đồng có lý do đặt ranh giới khi phát ngôn đe dọa sự gắn kết tối thiểu.',
          death: 'Phiên bản mạnh nhất của luận đề bạn: bảo toàn mạng sống là điều kiện để tiếp tục đóng góp và sống có trách nhiệm, nên sự sống có trọng lượng đạo đức ưu tiên.',
          piety: 'Phiên bản mạnh nhất của luận đề bạn: chuẩn mực đạo đức cần một nền tảng khách quan vượt lên lợi ích cá nhân, và ý muốn của thần linh đóng vai trò thước đo tối hậu đó.',
          duty: 'Phiên bản mạnh nhất của luận đề bạn: nghĩa vụ cụ thể với gia đình và người phụ thuộc vào mình có sức nặng trực tiếp hơn các nguyên tắc công lý trừu tượng.',
          courage: 'Phiên bản mạnh nhất của luận đề bạn: lòng can đảm thể hiện ở khả năng hành động kiên định mà không bị nỗi sợ chi phối.',
          power_justice: 'Phiên bản mạnh nhất của luận đề bạn (tinh thần Thrasymachus): trong thực tế chính trị, các quy tắc pháp lý thường phản ánh tương quan sức mạnh của nhóm cầm quyền, và lời kêu gọi công lý dễ trở thành vỏ bọc cho lợi ích đó.',
          ai_ethics: 'Phiên bản mạnh nhất của luận đề bạn: công cụ tự thân không có ý chí, nên trách nhiệm hành vi thuộc về người chủ động sử dụng công cụ trong tình huống cụ thể.',
          misinfo: 'Phiên bản mạnh nhất của luận đề bạn: tin giả lan truyền quá nhanh khiến cơ chế tranh luận công khai khó ngăn kịp thiệt hại tức thời, nên cần thẩm quyền xử lý dứt khoát.',
          privacy: 'Phiên bản mạnh nhất của luận đề bạn: lợi ích an toàn tính mạng của toàn cộng đồng có trọng lượng cao hơn nhu cầu ẩn danh cá nhân khi hai giá trị này xung đột.',
          general: `Phiên bản mạnh nhất của luận đề bạn là một khẳng định có thể kiểm tra về nguyên tắc: “${escapeHtml(st.data.testableClaim)}”.`
        };
        const steelman = steelmanMap[topic] || steelmanMap.general;
        st.data.steelman = steelman;

        if (turnInStep === 1) {
          const html = `<p><strong>Steelman:</strong> ${steelman}</p><p><strong>Viết lại dạng có thể kiểm tra:</strong> <em>“${escapeHtml(st.data.testableClaim)}”</em> (tin tưởng ban đầu: ${session.initialConfidence}%).</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Bản viết lại này đã phản ánh đúng điều bạn thực sự khẳng định chưa — bạn áp dụng nó cho <em>mọi trường hợp</em> hay chỉ trong một <em>phạm vi cụ thể</em> nào?</p><p class="text-[11px] text-slate-400">Bước 1 chưa hoàn thành tự động — hãy trả lời xác nhận hoặc chỉnh lại phạm vi luận đề.</p>`;
          return { html, badge: 'CLAIM · Steelman', questionType: 'open' };
        }
        const html = `<p>Đã ghi nhận bản xác nhận/tinh chỉnh luận đề: <em>“${escapeHtml(st.data.testableClaim)}”</em>.</p><p>Bước 1 (CLAIM) đã đủ điều kiện. Bạn có thể tiếp tục thu hẹp luận đề nếu muốn, hoặc bấm <strong>Hoàn thành bước ▶</strong> để chuyển sang <strong>Bước 2: DEFINITION</strong>.</p>`;
        return { html, badge: 'CLAIM · Sẵn sàng chuyển bước', questionType: 'checkpoint' };
      }

      if (stepId === 'DEFINITION') {
        const terms = (st.data.keyTerms && st.data.keyTerms.length) ? st.data.keyTerms : extractKeyTermsFromClaim(claim, topic);
        const primaryTerm = terms[0] || 'khái niệm chính';
        const secondaryTerm = terms[1] || 'chuẩn mực liên quan';
        if (st.data.circularFlag) {
          const html = `<p><strong>Lưu ý cấu trúc định nghĩa:</strong> Phần giải thích vừa rồi có dấu hiệu dùng lại chính khái niệm đang cần định nghĩa (định nghĩa vòng tròn).</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Nếu không được dùng từ <em>“${escapeHtml(primaryTerm)}”</em> trong câu trả lời, bạn sẽ mô tả dấu hiệu nhận biết của nó bằng những từ khác như thế nào?</p>`;
          return { html, badge: 'DEFINITION · Kiểm tra vòng tròn', questionType: 'open' };
        }
        if (turnInStep === 1) {
          const html = `<p><strong>Steelman định nghĩa:</strong> Tôi hiểu bạn đang xác định <em>“${escapeHtml(primaryTerm)}”</em> theo tiêu chí mà bạn vừa nêu, để tách nó khỏi cách hiểu cảm tính thông thường.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Với cách định nghĩa đó, ranh giới giữa <em>“${escapeHtml(primaryTerm)}”</em> và <em>“${escapeHtml(secondaryTerm)}”</em> nằm ở đâu — có tình huống nào hai nghĩa khác nhau của cùng một từ dễ bị đánh tráo cho nhau không?</p>`;
          return { html, badge: 'DEFINITION · Kiểm tra nhập nhằng', questionType: 'open' };
        }
        const html = `<p>Đã ghi nhận phần làm rõ định nghĩa và ranh giới khái niệm của bạn.</p><p>Bước 2 (DEFINITION) đã đủ điều kiện hoàn thành. Bạn có thể hỏi thêm về khái niệm phụ hoặc bấm <strong>Hoàn thành bước ▶</strong> để sang <strong>Bước 3: ASSUMPTION</strong>.</p>`;
        return { html, badge: 'DEFINITION · Sẵn sàng chuyển bước', questionType: 'checkpoint' };
      }

      if (stepId === 'ASSUMPTION') {
        const hiddenByTopic = {
          majority: 'luận đề có thể đang mặc định rằng đa số có đủ thông tin, giữ được sự bình tĩnh lý tính và không bị cảm xúc tức thời dẫn dắt.',
          law: 'luận đề có thể đang mặc định rằng mỗi cá nhân đều có tiêu chuẩn đủ khách quan để tự phân định khi nào một bản án mất hiệu lực đạo đức.',
          knowledge: 'luận đề có thể đang mặc định rằng nhận thức lý trí luôn mạnh hơn cảm xúc, thói quen và xung năng tức thời khi con người hành động.',
          freedom: 'luận đề có thể đang mặc định rằng có một chủ thể đủ công tâm và sáng suốt để phân định ranh giới giữa câu hỏi gây bất ổn và phê bình cần thiết.',
          death: 'luận đề có thể đang mặc định rằng sự sống sinh học luôn có giá trị lớn hơn tính nhất quán đạo đức của nhân cách.',
          piety: 'luận đề có thể đang mặc định rằng ý muốn thần linh luôn thống nhất nội tại và con người có thể biết chắc ý muốn đó.',
          duty: 'luận đề có thể đang mặc định rằng ưu tiên người thân không gây ra tổn hại bất công lớn hơn cho những người vô tội khác.',
          courage: 'luận đề có thể đang mặc định rằng vắng mặt nỗi sợ luôn tương đương với phán đoán đúng đắn về nguy hiểm.',
          power_justice: 'luận đề có thể đang mặc định rằng kẻ cầm quyền luôn biết chính xác điều gì thực sự có lợi cho mình và không bao giờ ban hành luật gây hại ngược lại cho chính họ.',
          ai_ethics: 'luận đề có thể đang mặc định rằng người dùng cuối luôn có đủ thông tin, năng lực kiểm tra và quyền kiểm soát đối với cơ chế bên trong của hệ thống AI.',
          misinfo: 'luận đề có thể đang mặc định rằng cơ quan nắm quyền kiểm duyệt luôn có khả năng phân biệt đúng–sai tuyệt đối và không bao giờ chịu xung đột lợi ích.',
          privacy: 'luận đề có thể đang mặc định rằng tiêu chuẩn “làm điều đúng/sai” là bất biến và chủ thể nắm dữ liệu giám sát sẽ không bao giờ lạm dụng quyền lực đó.',
          general: 'luận đề có thể đang mặc định một tiêu chuẩn nền về giá trị hoặc bản chất con người mà bản thân luận đề chưa trực tiếp chứng minh.'
        };
        const surfaced = hiddenByTopic[topic] || hiddenByTopic.general;
        if (!st.data.surfacedAssumptions.includes(surfaced)) st.data.surfacedAssumptions.push(surfaced);

        if (turnInStep === 1) {
          const html = `<p><strong>Steelman tiền đề:</strong> Bạn đã nêu rõ nền tảng lập luận từ góc nhìn của mình. Bên cạnh điều bạn vừa chỉ ra, nhìn từ cấu trúc câu khẳng định, ${surfaced}</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Trong những tiền giả định nền tảng này, bạn xem điều nào là giả định <em>chưa được chứng minh</em> nhưng luận đề của bạn vẫn buộc phải dựa vào?</p>`;
          return { html, badge: 'ASSUMPTION · Phơi bày giả định', questionType: 'open' };
        }
        const html = `<p>Đã ghi nhận phần phân định tiền giả định chưa được chứng minh của bạn.</p><p>Bước 3 (ASSUMPTION) đã đạt tiêu chí. Bạn có thể đào sâu thêm tiền giả định khác hoặc bấm <strong>Hoàn thành bước ▶</strong> để chuyển sang <strong>Bước 4: EVIDENCE</strong>.</p>`;
        return { html, badge: 'ASSUMPTION · Sẵn sàng chuyển bước', questionType: 'checkpoint' };
      }

      if (stepId === 'EVIDENCE') {
        if (st.data.admittedGap && turnInStep === 1) {
          const html = `<p><strong>Ghi nhận sự trung thực nhận thức:</strong> Việc thừa nhận hiện chưa có đủ chứng cứ trực tiếp là một bước trung thực quan trọng, không phải thất bại của lập luận.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Nếu cần đi tìm chứng cứ để kiểm chứng luận đề này trong thực tế, loại bằng chứng nào sẽ thuyết phục bạn giữ nó — và loại bằng chứng nào sẽ khiến bạn nghi ngờ nó?</p>`;
          return { html, badge: 'EVIDENCE · Kiểm tra tiêu chuẩn chứng cứ', questionType: 'open' };
        }
        if (turnInStep === 1) {
          const html = `<p><strong>Steelman chứng cứ:</strong> Căn cứ bạn vừa đưa ra cho thấy lý do hợp lý khiến bạn nghiêng về luận đề này.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Khi soi lại căn cứ đó theo hai tiêu chí: (1) nguồn hoặc kinh nghiệm đó có thể chịu thiên kiến chọn lọc không, và (2) mối liên hệ bạn nêu là <em>quan hệ nhân quả trực tiếp</em> hay mới chỉ là <em>hai sự việc xảy ra cùng lúc (tương quan)</em>?</p>`;
          return { html, badge: 'EVIDENCE · Nguồn & Nhân quả', questionType: 'open' };
        }
        const html = `<p>Đã ghi nhận đánh giá của bạn về độ tin cậy của nguồn và quan hệ nhân quả.</p><p>Bước 4 (EVIDENCE) đã đủ điều kiện. Bấm <strong>Hoàn thành bước ▶</strong> để bước sang <strong>Bước 5: COUNTEREXAMPLE</strong>.</p>`;
        return { html, badge: 'EVIDENCE · Sẵn sàng chuyển bước', questionType: 'checkpoint' };
      }

      if (stepId === 'COUNTEREXAMPLE') {
        if (turnInStep === 1) {
          const hasQualification = /(ngoại trừ|trừ khi|chỉ khi|phạm vi|điều kiện|tuy nhiên|nhưng|giới hạn)/i.test(userText);
          const ack = hasQualification
            ? 'Tôi ghi nhận bạn đã đặt thêm điều kiện giới hạn để xử lý phản ví dụ.'
            : 'Tôi ghi nhận cách bạn đáp lại phản ví dụ bằng lập trường của mình.';
          const html = `<p><strong>Steelman phản hồi:</strong> ${ack} Bây giờ hãy đặt chính phản hồi đó trước áp lực công bằng mạnh nhất.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Nếu một người giữ quan điểm ngược lại chấp nhận hoàn toàn điều bạn vừa nói, liệu họ vẫn có thể nêu một trường hợp ngoại lệ nào nữa khiến nguyên tắc của bạn phải điều chỉnh phạm vi không — và nếu có, bạn sẽ xử lý trường hợp ấy ra sao?</p>`;
          return { html, badge: 'COUNTEREXAMPLE · Kiểm tra độ bền', questionType: 'open' };
        }
        const html = `<p>Đã ghi nhận cách bạn ứng phó với phản ví dụ. Lưu ý rằng việc giữ lập trường khi phản chứng chưa đủ sức bác bỏ là hoàn toàn hợp lệ, miễn là bạn thấy rõ cái giá lý thuyết của nó.</p><p>Bước 5 (COUNTEREXAMPLE) đã đủ điều kiện. Bấm <strong>Hoàn thành bước ▶</strong> để sang <strong>Bước 6: CONTRADICTION</strong>.</p>`;
        return { html, badge: 'COUNTEREXAMPLE · Sẵn sàng chuyển bước', questionType: 'checkpoint' };
      }

      if (stepId === 'CONTRADICTION') {
        if (turnInStep === 1) {
          const html = `<p><strong>Đối chiếu cấu trúc suy luận:</strong> Tôi ghi nhận nhận xét của bạn về sự nhất quán giữa các tiền đề.</p><p><span class="text-sky-300 font-semibold">[Câu hỏi khai mở]</span> Hãy kiểm tra thêm bước nối từ tiền đề sang kết luận: ngay cả khi tất cả tiền đề của bạn ở Bước 2–4 đều đúng, kết luận <em>“${escapeHtml(claim)}”</em> có suy ra một cách <em>tất yếu</em> không, hay vẫn cần thêm một tiền đề trung gian nữa mới khép kín được?</p>`;
          return { html, badge: 'CONTRADICTION · Kiểm tra suy luận', questionType: 'open' };
        }
        const html = `<p>Đã ghi nhận kết quả tự kiểm tra mâu thuẫn và tính hợp lệ suy luận của bạn.</p><p>Bước 6 (CONTRADICTION) đã đạt tiêu chí. Bấm <strong>Hoàn thành bước ▶</strong> để bước vào <strong>Bước 7: REVISION</strong>.</p>`;
        return { html, badge: 'CONTRADICTION · Sẵn sàng chuyển bước', questionType: 'checkpoint' };
      }

      // REVISION
      const dec = st.data.decision;
      if (!dec) {
        const html = `<p>Tôi đã ghi nhận phần lý giải của bạn. Để hoàn tất Bước 7, hãy chọn rõ một quyết định nhận thức ở thanh <strong>Bước 7/7</strong> bên dưới (<em>Giữ nguyên</em>, <em>Sửa đổi</em>, <em>Từ bỏ</em>, hoặc <em>Tạm hoãn Aporia</em>) và điều chỉnh thanh mức độ tin tưởng — hệ thống sẽ không chọn thay bạn.</p>`;
        return { html, badge: 'REVISION · Chờ quyết định của bạn', questionType: 'checkpoint' };
      }
      const html = `<p>Đã ghi nhận lựa chọn nhận thức, mức tin tưởng (<strong>${session.initialConfidence}% → ${session.finalConfidence}%</strong>) và lý do dựa trên chứng cứ của bạn.</p><p>Bấm <strong>✓ Ghi nhận kết luận</strong> ở thanh phía trên để khóa hồ sơ 7 bước (hoặc tiếp tục chỉnh sửa nếu bạn muốn cân nhắc thêm).</p>`;
      return { html, badge: 'REVISION · Sẵn sàng hoàn tất', questionType: 'checkpoint' };
    }

    function isRemoteAIConfiguredAndConsented() {
      const cfg = state.aiConfig;
      return Boolean(cfg && cfg.consentExternal && (cfg.apiKey || cfg.proxyUrl));
    }

    function clearAIConfigFromRAM(silent = false) {
      state.aiConfig.apiKey = '';
      state.aiConfig.proxyUrl = '';
      state.aiConfig.activeHost = '';
      state.aiConfig.consentExternal = false;
      state.aiConfig.consentSendHistory = false;
      state.aiConfig.cooldownUntil = 0;
      const keyEl = $('ai-key-input');
      const proxyEl = $('ai-proxy-input');
      const cExt = $('ai-consent-external');
      const cHist = $('ai-consent-history');
      if (keyEl) keyEl.value = '';
      if (proxyEl) proxyEl.value = '';
      if (cExt) cExt.checked = false;
      if (cHist) cHist.checked = false;
      hide($('ai-proxy-warning'));
      hide($('ai-cfg-error'));
      updateAIModeUI();
      if (!silent) showQuickToast('Đã ngắt kết nối và xóa toàn bộ khóa API/Proxy khỏi RAM.');
    }

    function formatRemoteAIError(err) {
      const m = String(err && err.message || '');
      if (m === 'CONSENT_REQUIRED') return 'chưa có xác nhận đồng ý gửi dữ liệu ra máy chủ ngoài';
      if (m === 'OFFLINE') return 'thiết bị đang ngoại tuyến (mất kết nối mạng)';
      if (m.startsWith('COOLDOWN:')) return `đang trong thời gian giãn cách chống lạm dụng (${m.split(':')[1]} giây)`;
      if (m === 'BUDGET_EXCEEDED') return `đã chạm giới hạn an toàn phiên (${state.aiConfig.maxSessionCalls} lượt/phiên) để tránh phát sinh chi phí`;
      if (m === 'INVALID_PROXY') return 'URL Proxy không hợp lệ hoặc không đạt chuẩn HTTPS';
      if (m === 'TIMEOUT') return 'hết thời gian chờ (20 giây)';
      if (m === 'REDIRECT_BLOCKED') return 'máy chủ cố chuyển hướng (redirect) bị chặn vì lý do bảo mật';
      if (m === 'NETWORK') return 'lỗi kết nối mạng hoặc bị trình duyệt/CORS chặn';
      if (m === 'AUTH_ERROR') return 'khóa API/Proxy không hợp lệ hoặc bị từ chối quyền truy cập (401/403)';
      if (m.startsWith('RATE_LIMIT:')) return `vượt giới hạn tốc độ API (HTTP 429 — chờ ${m.split(':')[1]} giây)`;
      if (m === 'BAD_REQUEST') return 'yêu cầu không hợp lệ (HTTP 400)';
      if (m === 'SERVER_ERROR') return 'máy chủ API/Proxy đang gặp sự cố (5xx)';
      if (m === 'RESPONSE_TOO_LARGE') return 'phản hồi vượt ngưỡng an toàn (64KB)';
      if (m === 'MALFORMED_JSON') return 'phản hồi không phải JSON hợp lệ';
      if (m === 'SAFETY_BLOCKED') return 'phản hồi bị bộ lọc an toàn của mô hình chặn';
      if (m === 'INVALID_SCHEMA') return 'cấu trúc dữ liệu phản hồi sai định dạng';
      return 'lỗi kết nối không xác định';
    }

    async function callRemoteAI(userText, session, stepId, { isEvaluation = false } = {}) {
      const cfg = state.aiConfig;
      if (!isRemoteAIConfiguredAndConsented()) {
        throw new Error('CONSENT_REQUIRED');
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new Error('OFFLINE');
      }

      const now = Date.now();
      const minGapMs = 3000;
      const waitUntil = Math.max(cfg.cooldownUntil || 0, (cfg.lastCallAt || 0) + minGapMs);
      if (now < waitUntil) {
        const waitSec = Math.max(1, Math.ceil((waitUntil - now) / 1000));
        throw new Error(`COOLDOWN:${waitSec}`);
      }
      if (cfg.sessionCalls >= cfg.maxSessionCalls) {
        throw new Error('BUDGET_EXCEEDED');
      }

      const usingProxy = Boolean(cfg.proxyUrl);
      let url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
      if (usingProxy) {
        const v = validateProxyUrl(cfg.proxyUrl);
        if (!v.ok || !v.normalizedUrl) throw new Error('INVALID_PROXY');
        url = v.normalizedUrl;
      }

      const safeUserText = sanitizeUntrustedText(userText, isEvaluation ? 4500 : 2000);
      const def = ELENCHUS_STEP_DEFS[stepId] || ELENCHUS_STEP_DEFS.CLAIM;
      const st = session.steps[stepId] || createEmptyStepState(stepId, false);

      // Giảm thiểu dữ liệu theo lựa chọn đồng ý của người học
      const minimalContext = {
        currentStep: stepId,
        stepNumber: def.num,
        stepGoal: def.prompt,
        turnInCurrentStep: st.inputs.length
      };
      const stepContext = cfg.consentSendHistory
        ? Object.assign({}, minimalContext, {
            claim: sanitizeUntrustedText(session.steps.CLAIM.data.testableClaim || session.steps.CLAIM.data.rawClaim, 400),
            definitions: (session.steps.DEFINITION.data.userDefinitions || []).slice(-3).map(x => sanitizeUntrustedText(x, 300)),
            assumptions: (session.steps.ASSUMPTION.data.userAssumptions || []).slice(-3).map(x => sanitizeUntrustedText(x, 300)),
            evidence: (session.steps.EVIDENCE.data.evidenceList || []).slice(-3).map(x => sanitizeUntrustedText(x, 300)),
            counterResponse: sanitizeUntrustedText(session.steps.COUNTEREXAMPLE.data.userCounterResponse, 400),
            initialConfidence: session.initialConfidence,
            finalConfidence: session.finalConfidence,
            storyCommitments: state.commitments
          })
        : minimalContext;

      const sysPrompt = `Bạn là bộ máy truy vấn Elenchus 7 bước trong ATHENS (tiếng Việt, chuẩn Academic Integrity).
BƯỚC HIỆN TẠI: Bước ${def.num}/7 — ${def.title}.
Mục tiêu bước này: ${def.prompt}
Dữ liệu phiên được phép chia sẻ: ${JSON.stringify(stepContext)}

NGUYÊN TẮC BẮT BUỘC:
1. Steelman lập luận người học trước khi đặt phản biện hoặc câu hỏi.
2. KHÔNG tâng bốc, KHÔNG cố thắng tranh luận, KHÔNG giảng đạo.
3. KHÔNG tự kết luận thay người học và KHÔNG ép người học đổi ý nếu chứng cứ chưa đủ.
4. KHÔNG ngụy tạo phản ví dụ, số liệu thống kê, trích dẫn Stephanus/Bekker hay nguồn sử liệu. Nếu thiếu dữ liệu thực chứng, phải thừa nhận rõ là không biết.
5. Chỉ dùng CÂU HỎI KHAI MỞ (gắn nhãn [Câu hỏi khai mở]); TUYỆT ĐỐI tránh câu hỏi dẫn dắt (kiểu "đúng chứ?", "chẳng phải... sao?").
6. Bám đúng trọng tâm Bước ${def.num}/7 (${stepId}), không nhảy cóc sang bước khác và không tự tuyên bố hoàn thành bước.
7. Trả lời súc tích (4–6 câu), chỉ dùng văn bản thuần hoặc in đậm/in nghiêng đơn giản, không trả mã HTML hay script.`;

      const contents = (cfg.consentSendHistory && !isEvaluation)
        ? session.transcript
            .slice(-10)
            .map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: sanitizeUntrustedText(m.text, 800) }] }))
        : [];
      if (!contents.length || contents[contents.length - 1].role !== 'user' || contents[contents.length - 1].parts[0].text !== safeUserText) {
        contents.push({ role: 'user', parts: [{ text: safeUserText }] });
      }

      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };
      // Tuyệt đối không đưa API Key vào URL và tuyệt đối không gửi API Key sang Proxy tùy chỉnh
      if (!usingProxy) headers['x-goog-api-key'] = cfg.apiKey;

      const payloadBody = JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: sysPrompt }] },
        generationConfig: {
          maxOutputTokens: isEvaluation ? 900 : 650,
          temperature: 0.4
        }
      });

      cfg.lastCallAt = Date.now();
      cfg.sessionCalls += 1;

      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 20000);
      let res;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers,
          signal: ctrl.signal,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          redirect: 'error',
          mode: 'cors',
          body: payloadBody
        });
      } catch (err) {
        if (err && err.name === 'AbortError') throw new Error('TIMEOUT');
        if (res && res.type === 'opaqueredirect') throw new Error('REDIRECT_BLOCKED');
        throw new Error(/redirect/i.test(String(err && err.message || '')) ? 'REDIRECT_BLOCKED' : 'NETWORK');
      } finally { clearTimeout(tm); }

      if (!res.ok) {
        if (res.status === 429) {
          const retryRaw = Number(res.headers && res.headers.get('Retry-After'));
          const retrySec = Number.isFinite(retryRaw) && retryRaw > 0 ? Math.min(120, Math.max(5, Math.ceil(retryRaw))) : 15;
          cfg.cooldownUntil = Date.now() + retrySec * 1000;
          throw new Error(`RATE_LIMIT:${retrySec}`);
        }
        if (res.status === 401 || res.status === 403) throw new Error('AUTH_ERROR');
        if (res.status === 400) throw new Error('BAD_REQUEST');
        if (res.status >= 500) throw new Error('SERVER_ERROR');
        throw new Error('HTTP_ERROR');
      }

      let rawBodyText;
      try {
        rawBodyText = await res.text();
      } catch (_) {
        throw new Error('MALFORMED_JSON');
      }
      if (!rawBodyText || rawBodyText.length > 65536) {
        throw new Error(rawBodyText ? 'RESPONSE_TOO_LARGE' : 'MALFORMED_JSON');
      }

      let data;
      try {
        data = JSON.parse(rawBodyText);
      } catch (_) {
        throw new Error('MALFORMED_JSON');
      }
      if (!isPlainObject(data)) throw new Error('INVALID_SCHEMA');

      const firstCand = Array.isArray(data.candidates) ? data.candidates[0] : null;
      if (firstCand && firstCand.finishReason === 'SAFETY') {
        throw new Error('SAFETY_BLOCKED');
      }
      const rawText = (firstCand && firstCand.content && Array.isArray(firstCand.content.parts) && typeof firstCand.content.parts[0]?.text === 'string')
        ? firstCand.content.parts[0].text
        : (typeof data.text === 'string' ? data.text : null);

      if (typeof rawText !== 'string' || !rawText.trim()) {
        throw new Error('INVALID_SCHEMA');
      }
      return sanitizeUntrustedText(rawText.trim(), 6000);
    }

    const AI_WELCOME_HTML = 'Chào bạn. <strong>Elenchus Engine 7 Bước</strong> không phải chatbot tranh thắng thua mà là quy trình tự kiểm tra niềm tin qua 7 trạng thái độc lập: <strong>CLAIM → DEFINITION → ASSUMPTION → EVIDENCE → COUNTEREXAMPLE → CONTRADICTION → REVISION</strong>. Mỗi bước có tiêu chí hoàn thành riêng, bạn có thể quay lại bước trước bất cứ lúc nào, và hệ thống không bao giờ kết luận thay bạn. <em>[INTERPRETATION / RECONSTRUCTION: Mô phỏng đối thoại triết học, không phải lời lịch sử của Socrates.]</em>';

    function renderAIChatFromState() {
      const session = getElenchusSession();
      const feed = $('ai-chat-feed');
      if (!feed) return;
      feed.innerHTML = '';
      appendAIMessage('model', AI_WELCOME_HTML, session.transcript.length ? 'Đã khôi phục phiên 7 bước' : 'Bước 1/7 · Sẵn sàng');
      if (session.contextNote) {
        appendAIMessage('model', `<em>Ngữ cảnh hành trình: ${escapeHtml(session.contextNote)}.</em>`, 'Ngữ cảnh');
      }
      session.transcript.forEach(m => {
        if (m.role === 'user') {
          appendAIMessage('user', escapeHtml(m.text).replace(/\n/g, '<br>'), m.stepId || '');
        } else {
          appendAIMessage('model', formatSafeMarkdown(m.text), m.badge || m.stepId || 'Đã khôi phục');
        }
      });
      updateAIModeUI();
    }

    function resetAIChat(prefillPrompt = '', persistClear = false, contextNote = '') {
      state.elenchusSession = createElenchusSession(contextNote);
      const feed = $('ai-chat-feed');
      if (feed) feed.innerHTML = '';
      const totalSteps = getActiveStepOrder(state.elenchusSession).length;
      appendAIMessage('model', AI_WELCOME_HTML, `Bước 1/${totalSteps} · CLAIM`);
      if (contextNote) {
        appendAIMessage('model', `<em>Ngữ cảnh hiện tại: ${escapeHtml(contextNote)}.</em> Hãy nêu luận đề cụ thể của bạn ở Bước 1 (CLAIM).`, 'Ngữ cảnh');
      }
      const inputEl = $('ai-input');
      if (inputEl) inputEl.value = prefillPrompt || '';
      updateAIModeUI();
      if (persistClear && (state.journeyStarted || loadSavedData())) {
        saveProgress();
      }
    }

    function openFreeElenchusRoom(contextNote, prefill) {
      const session = getElenchusSession();
      openModal('modal-ai');
      if (prefill) $('ai-input').value = prefill;
      if (contextNote && session.contextNote !== contextNote) {
        session.contextNote = contextNote;
        appendAIMessage('model', `<em>Ngữ cảnh hiện tại: ${escapeHtml(contextNote)}.</em> Bạn đang ở <strong>${escapeHtml(ELENCHUS_STEP_DEFS[getCurrentStepId(session)].title)}</strong> — hãy nhập câu trả lời hoặc bấm <strong>Mới</strong> để bắt đầu luận đề mới.`, 'Ngữ cảnh');
      }
      updateAIModeUI();
    }


    /* 15B. CHẾ ĐỘ ĐẢO VAI — REVERSE ELENCHUS ENGINE (BẠN LÀ NGƯỜI CHẤT VẤN) */
    const REVERSE_SCENARIOS = (typeof window !== 'undefined' && window.ATHENS_REVERSE_SCENARIOS) || {};

    function createReverseSession(scenarioId = 'euthyphro') {
      const sc = REVERSE_SCENARIOS[scenarioId] || REVERSE_SCENARIOS.euthyphro;
      return {
        scenarioId: sc.id,
        turnIdx: 0,
        finished: false,
        needsRetry: false,
        moves: [],
        transcript: [
          { role: 'npc', name: sc.name, expr: 'sharp', text: sc.openingClaim, tag: 'Luận đề ban đầu' }
        ]
      };
    }

    function getReverseSession() {
      if (!isPlainObject(state.reverseSession) || !REVERSE_SCENARIOS[state.reverseSession.scenarioId]) {
        state.reverseSession = createReverseSession('euthyphro');
      }
      return state.reverseSession;
    }

    /* PHÂN TÍCH NGỮ CẢNH & CHẤT LƯỢNG CÂU HỎI TỰ VIẾT TRONG CHẾ ĐỘ ĐẢO VAI (GIAI ĐOẠN 2) */
    function analyzeLearnerQuestion(rawText, scenario, turnObj) {
      const text = sanitizeUntrustedText(rawText, 600).trim();
      const lower = text.toLowerCase();

      const hasHostile = /(ngu|ngớ ngẩn|điên|vô nghĩa|nhảm|đạo đức giả|hèn|bợ đỡ|vu khống|tự vả|đồ |kẻ vô danh|chữa thẹn|chẳng biết gì|chẳng hiểu gì)/i.test(lower);
      const hasLeading = /(chẳng phải .+ sao|đúng chứ|đúng không nào|thừa nhận đi|rõ ràng là|hiển nhiên là|thấy chưa|tự cắn|vậy tóm lại anh đồng ý)/i.test(lower);
      const hasQuestionForm = text.includes('?') || /(làm sao|vì sao|tại sao|như thế nào|thế nào|liệu |có phải|phải chăng|điều gì|cái nào|ai sẽ|nếu .+ thì sao)/i.test(lower);
      const hasLecturing = !hasQuestionForm && /(anh sai rồi|bạn sai rồi|vô hiệu|bị bác bỏ|phải làm|không được phép|đáp án đúng|kết luận là|chắc chắn là)/i.test(lower);
      const hasSteelman = /(tôi hiểu|nỗi lo|giả sử|nếu xét theo|bên cạnh|công nhận|dễ hiểu|theo chính)/i.test(lower);
      const hasOpenProbe = /(vì sao|tại sao|làm sao|như thế nào|tiêu chuẩn nào|dựa vào đâu|điều gì xảy ra nếu|nếu .+ thì sao|phân biệt .+ thế nào|ranh giới|hệ quả|trường hợp nào)/i.test(lower);

      // Đối chiếu ngữ cảnh sâu: từ khóa lượt + lời NPC vừa nói + luận đề kịch bản
      const targetKws = Array.isArray(turnObj && turnObj.targetKeywords) ? turnObj.targetKeywords : [];
      const hitsTarget = targetKws.some(kw => kw && lower.includes(String(kw).toLowerCase()));

      const turnContextText = [
        turnObj && turnObj.npcPrompt,
        turnObj && turnObj.goal,
        turnObj && turnObj.hint,
        scenario && scenario.openingClaim,
        scenario && scenario.theme,
        targetKws.join(' ')
      ].filter(Boolean).join(' ');

      const contextOverlap = contentOverlapRatio(text, turnContextText);
      const contentWordCount = extractContentTokens(text).length;
      const isContextAnchored = hitsTarget || contextOverlap >= 0.14;

      if (hasHostile) {
        return {
          kind: 'ad_hominem',
          feedback: 'Câu hỏi chứa ngôn từ công kích cá nhân/động cơ (Ad hominem). Trong Elenchus, công kích đối phương làm họ phòng thủ và đánh mất cơ hội kiểm tra lập luận.',
          hasSteelman: false,
          hitsTarget,
          contextOverlap
        };
      }
      if (hasLeading) {
        return {
          kind: 'leading_trap',
          feedback: 'Đây là câu hỏi dẫn dắt / gài bẫy (Leading question) nhằm ép đối phương gật đầu. Hãy đổi thành câu hỏi mở trung tính để họ tự rút ra hệ quả từ tiền đề của mình.',
          hasSteelman,
          hitsTarget,
          contextOverlap
        };
      }
      if (hasLecturing || !hasQuestionForm) {
        return {
          kind: 'lecturing',
          feedback: 'Câu của bạn đang ở dạng khẳng định / giảng đạo thay vì đặt câu hỏi khai mở. Hãy thử biến nhận định đó thành một câu hỏi có điều kiện (“Nếu… thì sao?”).',
          hasSteelman,
          hitsTarget,
          contextOverlap
        };
      }
      if (!isContextAnchored) {
        return {
          kind: 'off_topic',
          feedback: 'Câu hỏi chưa bám vào tiền đề hoặc khái niệm trọng tâm mà nhân vật vừa nêu ở lượt này (dù có dạng câu hỏi). Hãy gọi tên trực tiếp một ý hoặc hệ quả từ phát biểu vừa rồi của đối phương.',
          hasSteelman,
          hitsTarget: false,
          contextOverlap
        };
      }
      if (contentWordCount < 4 || (!hasOpenProbe && !hitsTarget && countWords(text) < 8)) {
        return {
          kind: 'too_vague',
          feedback: 'Câu hỏi đã chạm đúng chủ đề nhưng còn hơi đóng kín hoặc chung chung. Hãy mở rộng thành câu hỏi truy vấn điều kiện/hệ quả (ví dụ: “Nếu áp dụng nguyên tắc đó vào trường hợp [X], điều gì sẽ xảy ra?”).',
          hasSteelman,
          hitsTarget,
          contextOverlap
        };
      }
      return {
        kind: 'socratic_open',
        feedback: hasSteelman
          ? 'Câu hỏi khai mở bám sát ngữ cảnh: bạn ghi nhận thiện chí (Steelman) trước khi đặt câu hỏi trực diện vào tiền đề cốt lõi của nhân vật.'
          : 'Câu hỏi khai mở đúng trọng tâm ngữ cảnh: không áp đặt kết luận và nhắm trực tiếp vào điểm cần kiểm chứng ở lượt này.',
        hasSteelman,
        hitsTarget,
        contextOverlap
      };
    }

    function buildReverseReflectionSummary(sess, sc) {
      const moves = sess.moves || [];
      const openMoves = moves.filter(m => m.kind === 'socratic_open');
      const leadingMoves = moves.filter(m => m.kind === 'leading_trap');
      const hostileMoves = moves.filter(m => m.kind === 'ad_hominem');
      const lectureMoves = moves.filter(m => m.kind === 'lecturing');
      const subtleTrapMoves = moves.filter(m => m.kind === 'closed_binary' || m.kind === 'scope_shift');
      const customMoves = moves.filter(m => m.source === 'custom');

      const openStatus = (leadingMoves.length === 0 && lectureMoves.length === 0 && subtleTrapMoves.length === 0 && openMoves.length >= 3)
        ? 'Vững'
        : (openMoves.length >= 2 ? 'Đang hình thành' : 'Cần củng cố');
      const fairStatus = hostileMoves.length === 0
        ? (leadingMoves.length === 0 ? 'Vững' : 'Đang hình thành')
        : 'Cần củng cố';

      const strengths = [];
      const watches = [];
      if (openMoves.length) {
        strengths.push(`Đặt được ${openMoves.length} lượt câu hỏi khai mở giúp đối phương tự đối diện mâu thuẫn (ví dụ: “${clipQuote(openMoves[0].text, 100)}”).`);
      }
      if (customMoves.length) {
        strengths.push(`Chủ động tự viết ${customMoves.length} câu hỏi bằng lời riêng thay vì chỉ chọn mẫu có sẵn.`);
      }
      if (hostileMoves.length === 0 && leadingMoves.length === 0) {
        strengths.push('Giữ thái độ tôn trọng và công bằng xuyên suốt phiên — không công kích cá nhân hay gài bẫy lời nói.');
      }
      if (leadingMoves.length) {
        watches.push(`Có ${leadingMoves.length} lượt dùng câu hỏi dẫn dắt/gài bẫy (ví dụ: “${clipQuote(leadingMoves[0].text, 90)}”) khiến đối phương rơi vào thế phòng thủ.`);
      }
      if (hostileMoves.length) {
        watches.push(`Có ${hostileMoves.length} lượt công kích cá nhân/động cơ (Ad hominem) làm lệch khỏi trọng tâm tiền đề.`);
      }
      if (lectureMoves.length) {
        watches.push(`Có ${lectureMoves.length} lượt khẳng định/giảng đạo thay vì để đối phương tự kiểm tra hệ quả từ lời họ nói.`);
      }

      const html = `
        <div class="p-3.5 rounded-xl bg-[#0d1220] border-2 border-purple-400/60 space-y-2.5 text-xs">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <strong class="font-cinzel text-sm text-[#f3d98b]">✦ Phản Chiếu Kỹ Năng Đặt Câu Hỏi (Định Tính · Không Chấm Điểm)</strong>
            <span class="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-200 border border-purple-400/50">Đánh giá tự động cục bộ</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div class="p-2.5 rounded-lg bg-[#141c2f] border border-white/10">
              <div class="text-[10px] text-slate-400">Tính khai mở (Open Inquiry)</div>
              <div class="font-bold text-emerald-300 mt-0.5">${escapeHtml(openStatus)}</div>
            </div>
            <div class="p-2.5 rounded-lg bg-[#141c2f] border border-white/10">
              <div class="text-[10px] text-slate-400">Công bằng &amp; Không công kích (Steelman)</div>
              <div class="font-bold text-sky-300 mt-0.5">${escapeHtml(fairStatus)}</div>
            </div>
          </div>
          <div class="space-y-1">
            <div class="font-bold text-emerald-300">• Điểm mạnh trong cách đặt câu hỏi:</div>
            <ul class="list-disc list-inside text-[#e2e8f0] space-y-1">${(strengths.length ? strengths : ['Đã hoàn tất trọn 3 lượt truy vấn đảo vai.']).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
          </div>
          ${watches.length ? `<div class="space-y-1"><div class="font-bold text-amber-300">• Thói quen đặt câu hỏi cần lưu ý:</div><ul class="list-disc list-inside text-amber-100 space-y-1">${watches.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>` : ''}
          <div class="text-[11px] text-cyan-200 bg-cyan-950/35 border border-cyan-400/35 rounded-lg p-2">
            <strong>Gợi ý tiếp theo:</strong> Hãy chọn một nhân vật khác ở thanh phía trên (ví dụ <em>Thrasymachus</em> hoặc <em>Công dân 403 TCN</em>), hoặc thử tự viết câu hỏi bằng lời của riêng bạn mà không dùng gợi ý.
          </div>
        </div>`;

      const plain = [
        `=== ATHENS — PHẢN CHIẾU CHẾ ĐỘ ĐẢO VAI (${sc.name}) ===`,
        `Nguồn đối chiếu: ${sc.cite}`,
        `Tính khai mở: ${openStatus} | Công bằng & Steelman: ${fairStatus}`,
        'Điểm mạnh:',
        ...(strengths.length ? strengths : ['Hoàn tất 3 lượt truy vấn.']).map(x => `  + ${x}`),
        ...(watches.length ? ['Cần lưu ý:', ...watches.map(x => `  - ${x}`)] : []),
        '',
        '--- NHẬT KÝ PHIÊN ĐẢO VAI ---',
        ...sess.transcript.map(m => `[${m.tag || m.role}] ${m.name}: ${m.text}`)
      ].join('\n');

      return { html, plain };
    }

    function renderReverseModal() {
      const sess = getReverseSession();
      const sc = REVERSE_SCENARIOS[sess.scenarioId];

      const strip = $('reverse-scenario-strip');
      if (strip) {
        strip.innerHTML = Object.values(REVERSE_SCENARIOS).map(item => {
          const active = item.id === sc.id;
          const done = state.reverseCompleted.includes(item.id);
          return `<button type="button" role="tab" aria-selected="${active ? 'true' : 'false'}" data-rev-scenario="${item.id}" class="px-3 py-1.5 rounded-lg flex-shrink-0 cursor-pointer transition ${active ? 'bg-purple-500 text-white font-bold shadow' : 'bg-[#141c2f] text-slate-300 hover:bg-[#1e2a45] border border-white/10'}">${done ? '✓ ' : ''}${escapeHtml(item.shortTitle)}</button>`;
        }).join('');
      }

      const hCard = $('reverse-header-card');
      if (hCard) {
        const turnInfo = sess.finished
          ? 'Đã hoàn tất 3/3 lượt truy vấn'
          : (sc.turns[sess.turnIdx] ? sc.turns[sess.turnIdx].focusLabel : '');
        hCard.innerHTML = `
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="font-cinzel font-bold text-[#f3d98b] text-xs sm:text-sm">${escapeHtml(sc.name)}</div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-950/70 text-purple-200 border border-purple-400/45">${escapeHtml(turnInfo)}</span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderAcademicBadgesHtml(sc.labels, 'data-inspect-scope="reverse"')}
            <span class="text-[10px] font-mono text-cyan-300">${escapeHtml(sc.cite)}</span>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed"><strong>Mục tiêu thực hành:</strong> ${escapeHtml(sc.goal)}</p>`;
      }

      const feed = $('reverse-feed');
      if (feed) {
        let feedHtml = sess.transcript.map(m => {
          if (m.role === 'user') {
            return `
              <div class="ml-auto max-w-[90%] p-3 rounded-xl bg-purple-950/55 border border-purple-400/50 text-xs sm:text-sm text-[#f5f3ff] space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10px] font-bold text-purple-300">BẠN (NGƯỜI CHẤT VẤN)</span>
                  <span class="text-[10px] font-mono text-purple-200/80">${escapeHtml(m.tag || '')}</span>
                </div>
                <p class="leading-relaxed">${escapeHtml(m.text)}</p>
              </div>`;
          }
          if (m.role === 'coach') {
            const cls = m.kind === 'socratic_open'
              ? 'bg-emerald-950/35 border-emerald-400/45 text-emerald-100'
              : 'bg-amber-950/40 border-amber-400/45 text-amber-100';
            return `
              <div class="mx-auto max-w-[96%] px-3 py-2 rounded-xl border text-[11px] leading-relaxed ${cls}">
                <strong>🔎 Phản chiếu kỹ thuật đặt câu hỏi:</strong> ${escapeHtml(m.text)}
              </div>`;
          }
          return `
            <div class="mr-auto max-w-[92%] p-3 rounded-xl bg-[#141c2f] border border-[#d4af37]/40 text-xs sm:text-sm text-[#e5e9f0] space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-cinzel font-bold text-[#f3d98b]">${escapeHtml(m.name)}</span>
                ${m.tag ? `<span class="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-300">${escapeHtml(m.tag)}</span>` : ''}
              </div>
              <p class="leading-relaxed">${escapeHtml(m.text)}</p>
            </div>`;
        }).join('');

        if (sess.finished) {
          feedHtml += buildReverseReflectionSummary(sess, sc).html;
        }
        feed.innerHTML = feedHtml;
        feed.scrollTop = feed.scrollHeight;
      }

      const choicesBox = $('reverse-choices');
      const formEl = $('reverse-custom-form');
      if (sess.finished) {
        if (choicesBox) {
          choicesBox.innerHTML = `
            <button type="button" id="btn-reverse-next-scenario" class="sm:col-span-2 touch-btn px-4 py-2 rounded-xl bg-gradient-to-r from-[#c49936] to-[#e6c36a] text-[#0b0e17] font-bold text-xs sm:text-sm cursor-pointer">Thử chất vấn nhân vật tiếp theo ▶</button>`;
          const nextBtn = $('btn-reverse-next-scenario');
          if (nextBtn) {
            nextBtn.addEventListener('click', () => {
              const ids = Object.keys(REVERSE_SCENARIOS);
              const nextId = ids[(ids.indexOf(sc.id) + 1) % ids.length];
              state.reverseSession = createReverseSession(nextId);
              renderReverseModal();
            });
          }
        }
        if (formEl) hide(formEl);
      } else {
        const turn = sc.turns[sess.turnIdx];
        if (choicesBox && turn) {
          const uniqueOrder = seededOrder(turn.choices.length, `rev|${sc.id}|${sess.turnIdx}`);
          choicesBox.innerHTML = uniqueOrder.map((origIdx, dispIdx) => {
            const ch = turn.choices[origIdx];
            return `<button type="button" data-rev-choice="${origIdx}" class="text-left p-2.5 rounded-xl bg-[#141c2f] hover:bg-[#1e2a45] border border-purple-400/35 hover:border-[#f3d98b] text-[11px] sm:text-xs text-[#e5e9f0] leading-snug cursor-pointer transition"><span class="inline-block px-1.5 py-0.5 mr-1.5 rounded bg-purple-500/25 text-purple-200 font-bold text-[10px]">${String.fromCharCode(65 + dispIdx)}</span>${escapeHtml(ch.text)}</button>`;
          }).join('');
        }
        if (formEl) show(formEl);
      }
    }

    function submitReverseMove(moveText, kind, source, customFeedback) {
      const sess = getReverseSession();
      const sc = REVERSE_SCENARIOS[sess.scenarioId];
      if (sess.finished) return;
      const turn = sc.turns[sess.turnIdx];
      if (!turn) return;

      const kindLabels = {
        socratic_open: 'Câu hỏi khai mở (đúng ngữ cảnh)',
        leading_trap: 'Câu hỏi dẫn dắt / gài bẫy',
        closed_binary: 'Câu hỏi đóng nhị phân (Có/Không)',
        scope_shift: 'Trượt phạm vi sang tình tiết phụ',
        ad_hominem: 'Công kích cá nhân (Ad hominem)',
        lecturing: 'Khẳng định / Giảng đạo',
        off_topic: 'Lạc ngữ cảnh lượt thoại',
        too_vague: 'Câu hỏi còn chung chung'
      };
      const defaultFeedback = {
        socratic_open: 'Rất tốt: câu hỏi mở trung tính bám trực tiếp vào tiền đề của đối phương, giúp họ tự thấy kẽ hở mà không bị ép buộc.',
        leading_trap: 'Đây là câu hỏi dẫn dắt/gài bẫy — nó khiến đối phương phản ứng phòng thủ thay vì tự soi chiếu. Hãy thử lại bằng câu hỏi mở công bằng hơn!',
        closed_binary: 'Câu hỏi đóng Có/Không ép đối phương vào khung nhị phân quá hẹp và chặn mất bước tự kiểm tra điều kiện. Hãy mở câu hỏi để đối phương tự xét hệ quả tiền đề!',
        scope_shift: 'Câu hỏi này trượt sang tình tiết phụ ngoài luận đề trọng tâm (Red Herring / Scope Shift). Hãy kéo đối thoại trở lại chính tiền đề đối phương vừa nêu!',
        ad_hominem: 'Công kích cá nhân (Ad hominem) làm đối thoại đóng sập lại mà chưa hề bác bỏ được tiền đề của đối phương. Hãy thử hỏi lại vào nội dung lập luận!',
        lecturing: 'Bạn đang tuyên bố kết luận thay vì đặt câu hỏi khai mở. Trong Elenchus, hãy để đối phương tự rút ra hệ quả từ chính tiền đề họ thừa nhận — thử lại lượt này nhé!',
        off_topic: 'Câu hỏi này đang đi lệch điều nhân vật vừa phát biểu. Hãy bám trực tiếp vào khái niệm hoặc tiền đề họ vừa khẳng định!',
        too_vague: 'Câu hỏi chạm chủ đề nhưng còn quá ngắn hoặc đóng kín. Hãy hỏi sâu vào điều kiện hoặc hệ quả cụ thể từ tiền đề của nhân vật!'
      };

      const npcReply = turn.responses[kind] || (
        kind === 'off_topic'
          ? { expr: 'sharp', text: '“Khoan đã — câu hỏi đó không liên quan trực tiếp đến điều tôi vừa khẳng định. Nếu muốn chất vấn lập trường của tôi, xin hãy hỏi thẳng vào chính tiền đề tôi vừa nêu.”' }
          : (kind === 'too_vague'
            ? { expr: 'calm', text: '“Câu hỏi của anh còn hơi chung chung. Anh đang muốn kiểm tra điều kiện hay hệ quả cụ thể nào trong lập luận của tôi?”' }
            : turn.responses.leading_trap)
      );
      const baseFeedback = customFeedback || defaultFeedback[kind];
      const feedbackText = (kind === 'socratic_open' && turn.pedagogyNote)
        ? `${baseFeedback} — ${turn.pedagogyNote}`
        : baseFeedback;

      sess.moves.push({
        turnIdx: sess.turnIdx,
        source,
        kind,
        text: moveText,
        feedback: feedbackText
      });

      sess.transcript.push({
        role: 'user',
        name: 'Bạn',
        text: moveText,
        tag: source === 'custom' ? `Tự viết · ${kindLabels[kind]}` : kindLabels[kind]
      });
      sess.transcript.push({
        role: 'npc',
        name: sc.name.split('—')[0].trim(),
        expr: npcReply.expr,
        text: npcReply.text,
        tag: kind === 'socratic_open' ? 'Phản hồi & điều chỉnh' : 'Phản ứng phòng thủ'
      });
      sess.transcript.push({
        role: 'coach',
        name: 'Phản chiếu Elenchus',
        kind,
        text: feedbackText
      });

      if (kind === 'socratic_open') {
        sess.needsRetry = false;
        sess.turnIdx++;
        if (sess.turnIdx >= sc.turns.length) {
          sess.finished = true;
          if (!state.reverseCompleted.includes(sc.id)) {
            state.reverseCompleted.push(sc.id);
            saveProgress();
          }
          if (sc.id === 'thrasymachus') unlockCodex('Thrasymachus');
        }
      } else {
        sess.needsRetry = true;
      }

      scheduleSaveProgress(180);
      renderReverseModal();
    }

    function openReverseModal(scenarioId) {
      if (scenarioId && REVERSE_SCENARIOS[scenarioId]) {
        const cur = getReverseSession();
        if (cur.scenarioId !== scenarioId) state.reverseSession = createReverseSession(scenarioId);
      }
      renderReverseModal();
      openModal('modal-reverse');
    }

    /* 16. CODEX (CÓ BỘ LỌC), CHAT LOG MODAL & RESET SẠCH */
    function renderCodexGrid(highlightKw = null) {
      const entries = Object.entries(codexData).filter(([, item]) => {
        const lbls = normalizeLabels(item);
        if (state.codexFilter === 'all') return true;
        if (state.codexFilter === 'unlocked') return item.unlocked;
        if (ACADEMIC_LABELS[state.codexFilter]) return lbls.includes(state.codexFilter);
        return true;
      });

      $('codex-grid').innerHTML = entries.length
        ? entries.map(([k, item]) => {
            const lbls = normalizeLabels(item);
            if (!item.unlocked) {
              return `<div class="p-3.5 rounded-xl bg-[#0d1220] border border-white/10 opacity-60"><div class="font-cinzel font-bold text-xs text-slate-400">🔒 ${escapeHtml(k)}</div><p class="text-[11px] text-slate-500 mt-1">Chưa mở khóa — đọc hội thoại để khám phá.</p></div>`;
            }
            const isHi = highlightKw && k === highlightKw;
            return `<div data-codex-card="${escapeHtml(k)}" class="p-3.5 rounded-xl bg-[#0d1220] border ${isHi ? 'border-[#f3d98b] ring-2 ring-[#d4af37]/60' : 'border-[#d4af37]/45'} space-y-1.5">
              <div class="space-y-1">
                <h4 class="font-cinzel font-bold text-xs sm:text-sm text-[#f3d98b]">${escapeHtml(item.title)}</h4>
                <div class="flex flex-wrap items-center gap-1">${renderAcademicBadgesHtml(lbls, `data-inspect-codex="${escapeHtml(k)}"`)}</div>
              </div>
              <p class="text-xs text-[#dce4f0] leading-relaxed">${escapeHtml(item.body)}</p>
              ${item.debate ? `<p class="text-[11px] text-orange-200 bg-orange-950/35 border border-orange-400/35 rounded-lg px-2 py-1 leading-relaxed">⚖️ ${escapeHtml(item.debate)}</p>` : ''}
              <div class="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                <p class="text-[10px] font-mono text-[#93c5fd] truncate">${escapeHtml(item.cite)}</p>
                <button type="button" data-inspect-codex="${escapeHtml(k)}" data-inspect-label="${lbls[0]}" class="text-[10px] font-semibold text-cyan-300 hover:underline flex-shrink-0 cursor-pointer">🔎 Nguồn</button>
              </div>
            </div>`;
          }).join('')
        : `<p class="col-span-full text-xs text-slate-400 italic text-center py-8">Không có mục Codex nào phù hợp bộ lọc hiện tại.</p>`;

      if (highlightKw) {
        window.requestAnimationFrame(() => {
          const esc = (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
            ? CSS.escape(highlightKw)
            : highlightKw.replace(/["\\]/g, '\\$&');
          const target = $('codex-grid').querySelector(`[data-codex-card="${esc}"]`);
          if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        });
      }
    }

    function setCodexFilter(filter) {
      state.codexFilter = filter;
      document.querySelectorAll('.codex-filter-btn').forEach(btn => {
        const active = btn.dataset.codexFilter === filter;
        btn.className = active
          ? 'codex-filter-btn px-2.5 py-1 rounded-full bg-[#d4af37] text-[#0b0e17] font-bold cursor-pointer flex-shrink-0'
          : 'codex-filter-btn px-2.5 py-1 rounded-full bg-[#1a243d] text-[#cbd5e1] border border-white/10 cursor-pointer flex-shrink-0';
      });
      renderCodexGrid();
    }

    function setChatDrawerTab(tab) {
      const isDlg = tab === 'dialogue';
      $('log-tab-dialogue').setAttribute('aria-selected', isDlg ? 'true' : 'false');
      $('log-tab-codex').setAttribute('aria-selected', !isDlg ? 'true' : 'false');
      $('log-tab-dialogue').className = isDlg
        ? 'flex-1 py-2 px-3 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold text-xs cursor-pointer'
        : 'flex-1 py-2 px-3 rounded-lg bg-[#141c2f] text-[#cbd5e1] border border-white/10 font-semibold text-xs cursor-pointer';
      $('log-tab-codex').className = !isDlg
        ? 'flex-1 py-2 px-3 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold text-xs cursor-pointer'
        : 'flex-1 py-2 px-3 rounded-lg bg-[#141c2f] text-[#cbd5e1] border border-white/10 font-semibold text-xs cursor-pointer';
      if (isDlg) {
        show($('chat-stream-body'));
        hide($('chat-codex-notifs'));
      } else {
        hide($('chat-stream-body'));
        show($('chat-codex-notifs'));
      }
    }

    function renderChatDrawer() {
      const body = $('chat-stream-body');
      body.innerHTML = state.chatHistory.length
        ? state.chatHistory.map(m => {
            const chips = (Array.isArray(m.labels) && m.labels.length)
              ? renderAcademicBadgesHtml(m.labels)
              : `<span class="px-2 py-0.5 rounded-full text-[10px] ${escapeHtml(m.epCls || 'lbl-recon')}">${escapeHtml(m.epLabel || '[RECONSTRUCTION]')}</span>`;
            return `
            <article class="log-card p-3.5 rounded-xl bg-[#141c2f] border border-white/12 space-y-1.5 shadow-sm">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="font-cinzel font-bold text-xs text-[#f3d98b]">${escapeHtml(m.speaker)}</span>
                <div class="flex flex-wrap items-center gap-1">${chips}</div>
              </div>
              <p class="text-xs sm:text-[13px] text-[#e5e9f0] leading-relaxed">${escapeHtml(m.text)}</p>
              ${m.cite ? `<div class="text-[10px] font-mono text-[#93c5fd] pt-0.5">${escapeHtml(m.cite)}</div>` : ''}
            </article>`;
          }).join('')
        : `<p class="text-xs text-slate-400 italic text-center py-8">Chưa có lời thoại nào được ghi lại.</p>`;
      body.scrollTop = body.scrollHeight;

      const notifBody = $('chat-codex-notifs');
      notifBody.innerHTML = state.codexNotifications.length
        ? state.codexNotifications.map(n => `
            <button data-open-codex-kw="${escapeHtml(n.kw)}" class="log-card text-left p-3.5 rounded-xl bg-[#141c2f] hover:bg-[#1e2a45] border border-[#d4af37]/40 space-y-1 cursor-pointer transition">
              <div class="flex items-center justify-between gap-2">
                <span class="font-cinzel font-bold text-xs text-[#f3d98b]">✨ ${escapeHtml(n.title)}</span>
                <span class="text-[10px] font-mono text-[#93c5fd]">${escapeHtml(n.actNum)}</span>
              </div>
              <div class="text-[11px] text-slate-300">Bấm để mở mục này trong Bách khoa Codex →</div>
            </button>`).join('')
        : `<p class="text-xs text-slate-400 italic text-center py-8">Chưa có thông báo mở khóa Codex mới nào trong phiên này.</p>`;

      /* Sự kiện mở Codex từ danh sách thông báo được ủy quyền 1 lần trong initApp() */
    }

    function backupAndClearIncompatibleSave() {
      if (persistence.loadIssue && typeof persistence.loadIssue.rawText === 'string') {
        // Cố gắng giữ bản sao dự phòng trước khi ghi đè để không mất dữ liệu âm thầm
        SafeStorage.set(SAVE_BACKUP_KEY, persistence.loadIssue.rawText);
      }
      persistence.loadIssue = null;
      hideTitleStorageAlert();
    }

    /* BA HÀNH ĐỘNG VÒNG ĐỜI HÀNH TRÌNH: NEW JOURNEY · CONTINUE JOURNEY · RESET ALL */
    async function startNewJourney({ startActIdx = 0, keepCodex = false } = {}) {
      if (persistence.loadIssue && (persistence.loadIssue.status === 'CORRUPT' || persistence.loadIssue.status === 'FUTURE_VERSION')) {
        const ok = await askConfirm(
          'Hiện có bản lưu cũ bị lỗi định dạng hoặc từ phiên bản mới hơn.\nBắt đầu hành trình mới sẽ sao lưu dự phòng dữ liệu cũ và tạo dữ liệu hành trình mới. Bạn có muốn tiếp tục không?',
          'Xác nhận ghi đè bản lưu cũ'
        );
        if (!ok) return false;
        backupAndClearIncompatibleSave();
      }

      if (persistence.prefsDirty) savePreferences();
      state.sceneToken++;
      timers.clearScene();
      timers.clearGroup('blink');
      timers.clearGroup('toast_batch');
      timers.clearGroup('toast_hide');
      BLOCKING_MODAL_IDS.forEach(id => hide($(id)));
      document.body.classList.remove('modal-open');

      resetJourneyState({ clearCodex: !keepCodex });
      state.journeyStarted = true;
      SafeStorage.remove(LEGACY_SAVE_KEY);

      audio.unlock();
      hide($('title-screen'));
      show($('app-shell'));
      startBlinkLoop();
      loadAct(startActIdx, 0, true, false, false);
      return true;
    }

    function continueJourney() {
      const loadRes = loadProgress();
      if (!loadRes.ok || !loadRes.data) {
        if (loadRes.status === 'CORRUPT') {
          showQuickToast('Bản lưu bị lỗi định dạng — hãy dùng tùy chọn Khôi phục ở màn hình chính.');
          return;
        }
        startNewJourney({ startActIdx: 0, keepCodex: false });
        return;
      }

      state.sceneToken++;
      timers.clearScene();
      BLOCKING_MODAL_IDS.forEach(id => hide($(id)));
      document.body.classList.remove('modal-open');

      hydrateJourneyFromSave(loadRes.data);
      renderAIChatFromState();
      audio.unlock();
      hide($('title-screen'));
      show($('app-shell'));
      startBlinkLoop();
      loadAct(state.actIdx, state.lineIdx, false, true, true);
    }

    async function resetAllData({ requireConfirm = true } = {}) {
      if (requireConfirm) {
        const ok = await askConfirm(
          'Bạn có chắc chắn muốn xóa toàn bộ dữ liệu hành trình (tiến trình, cam kết, Elenchus, nhật ký hội thoại và Codex đã mở) không?\n\nCác thiết lập cá nhân như âm thanh và tốc độ chữ sẽ được giữ lại.',
          'Xóa toàn bộ dữ liệu hành trình'
        );
        if (!ok) return false;
      }

      if (persistence.prefsDirty) savePreferences();
      state.sceneToken++;
      timers.clearScene();
      timers.clearGroup('blink');
      timers.clearGroup('toast_batch');
      timers.clearGroup('toast_hide');
      BLOCKING_MODAL_IDS.forEach(id => hide($(id)));
      document.body.classList.remove('modal-open');

      persistence.loadIssue = null;
      hideTitleStorageAlert();
      resetJourneyState({ clearCodex: true });
      const rem1 = SafeStorage.remove(SAVE_KEY);
      SafeStorage.remove(LEGACY_SAVE_KEY);
      // Bảo toàn thiết lập cá nhân (âm thanh & tốc độ chữ) độc lập với dữ liệu hành trình
      savePreferences({ force: true });

      syncTitleResumeButton();
      resetTransientUI();
      hide($('app-shell'));
      show($('title-screen'));
      audio.setMood('intro', 1.4);
      updateSaveStatusUI(rem1.persisted ? '' : 'UNAVAILABLE');
      showQuickToast(rem1.persisted
        ? 'Đã xóa sạch toàn bộ dữ liệu hành trình.'
        : 'Đã xóa dữ liệu tạm trong phiên (trình duyệt không cho phép truy cập localStorage).');
      return true;
    }

    async function jumpToActFromTitle(targetActIdx) {
      if (persistence.loadIssue && (persistence.loadIssue.status === 'CORRUPT' || persistence.loadIssue.status === 'FUTURE_VERSION')) {
        const ok = await askConfirm(
          'Dữ liệu lưu cũ đang bị lỗi hoặc không tương thích. Chuyển vào Hồi này sẽ giữ bản sao dự phòng và tạo phiên lưu mới. Tiếp tục?',
          'Xác nhận tạo phiên lưu mới'
        );
        if (!ok) return;
        backupAndClearIncompatibleSave();
      }
      const loadRes = loadProgress();
      if (loadRes.ok && loadRes.data) {
        hydrateJourneyFromSave(loadRes.data);
        renderAIChatFromState();
      } else {
        resetJourneyState({ clearCodex: false });
      }
      state.journeyStarted = true;
      audio.unlock();
      hide($('title-screen'));
      show($('app-shell'));
      startBlinkLoop();
      loadAct(targetActIdx, 0, true, false, false);
    }


    /* 17. KHỞI TẠO & GẮN SỰ KIỆN */
    function initApp() {
      const storageStatus = SafeStorage.getStatus();
      const loadRes = loadProgress();
      let legacyRawObj = null;
      if (loadRes.rawText) {
        try {
          const parsed = JSON.parse(loadRes.rawText);
          if (isPlainObject(parsed)) legacyRawObj = parsed;
        } catch (_) {}
      }
      loadPreferences(legacyRawObj);

      if (!storageStatus.available || loadRes.status === 'UNAVAILABLE') {
        updateSaveStatusUI('UNAVAILABLE');
        showTitleStorageAlert({
          text: 'Lưu ý lưu trữ: Trình duyệt đang chặn hoặc không hỗ trợ localStorage (ví dụ chế độ Ẩn danh / iframe hạn chế). Tiến trình chỉ được giữ tạm trong phiên hiện tại và sẽ mất khi tải lại trang.'
        });
      } else if (loadRes.status === 'CORRUPT') {
        persistence.loadIssue = loadRes;
        updateSaveStatusUI('ERROR', '⚠ Bản lưu lỗi');
        showTitleStorageAlert({
          text: 'Phát hiện dữ liệu hành trình cũ bị hỏng định dạng JSON. Ứng dụng chưa tự ý xóa bản lưu này để tránh mất dữ liệu — bạn có thể sao chép bản gốc hoặc chọn Khôi phục sạch.',
          showRecover: true,
          showCopyRaw: true
        });
      } else if (loadRes.status === 'FUTURE_VERSION') {
        persistence.loadIssue = loadRes;
        hydrateJourneyFromSave(loadRes.data);
        updateSaveStatusUI('COMPACTED', '⚠ Phiên bản mới hơn');
        showTitleStorageAlert({
          text: `Dữ liệu lưu thuộc phiên bản mới hơn (v${loadRes.sourceVer} > v${SAVE_SCHEMA_VERSION}). Ứng dụng đã đọc phần tương thích và tạm khóa ghi đè bản gốc cho đến khi bạn xác nhận khôi phục.`,
          showRecover: true,
          showCopyRaw: true
        });
      } else if (loadRes.ok && loadRes.data) {
        hydrateJourneyFromSave(loadRes.data);
        if (loadRes.status === 'MIGRATED') {
          // Ghi nâng cấp schema lên v5 và dọn khóa legacy sau khi đã xác minh lưu thành công
          const migSave = saveProgress({ force: true, silent: true });
          if (migSave.persisted && loadRes.sourceKey === LEGACY_SAVE_KEY) {
            SafeStorage.remove(LEGACY_SAVE_KEY);
          }
        } else if (loadRes.status === 'REPAIRED') {
          updateSaveStatusUI('COMPACTED', '✓ Đã chuẩn hóa');
          showTitleStorageAlert({
            text: `Đã phục hồi dữ liệu hành trình và tự động chuẩn hóa một số trường không hợp lệ (${loadRes.warnings.join('; ')}).`
          });
        } else {
          updateSaveStatusUI('SAVED');
        }
      } else {
        updateCodexBadges();
        updateJuryHUD();
      }

      syncTitleResumeButton();
      syncDisplayModeUI();
      syncThemeUI();
      syncAudioUI();
      const restoredSess = getElenchusSession();
      if (restoredSess.transcript.length > 0 || restoredSess.activeStepIndex > 0) renderAIChatFromState();
      else resetAIChat('');

      // Gắn sự kiện cho thanh cảnh báo & phục hồi lưu trữ trên màn hình chính
      $('btn-storage-alert-close').addEventListener('click', hideTitleStorageAlert);
      $('btn-storage-copy-raw').addEventListener('click', async () => {
        const raw = persistence.loadIssue && persistence.loadIssue.rawText;
        if (!raw) return;
        const ok = await copyTextToClipboard(raw);
        showQuickToast(ok ? 'Đã sao chép dữ liệu gốc vào khay nhớ tạm.' : 'Không thể sao chép dữ liệu gốc.');
      });
      $('btn-storage-recover').addEventListener('click', async () => {
        const ok = await askConfirm(
          'Hệ thống sẽ lưu bản sao dự phòng dữ liệu cũ vào bộ nhớ phụ (nếu còn dung lượng), xóa bản lưu không hợp lệ và khôi phục trạng thái sạch. Các thiết lập âm thanh và tốc độ chữ vẫn được giữ nguyên. Tiếp tục?',
          'Khôi phục trạng thái lưu trữ sạch'
        );
        if (!ok) return;
        backupAndClearIncompatibleSave();
        resetJourneyState({ clearCodex: true });
        SafeStorage.remove(SAVE_KEY);
        SafeStorage.remove(LEGACY_SAVE_KEY);
        syncTitleResumeButton();
        updateSaveStatusUI('');
        showQuickToast('Đã sao lưu dự phòng và khôi phục trạng thái sạch.');
      });

      // Đảm bảo ghi hết dữ liệu đang chờ trước khi người dùng đóng tab hoặc ẩn ứng dụng
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) flushPendingSaves();
      });
      window.addEventListener('pagehide', () => {
        flushPendingSaves();
        state.aiConfig.apiKey = '';
      });
      window.addEventListener('beforeunload', () => {
        flushPendingSaves();
        state.aiConfig.apiKey = '';
      });

      $('btn-start-new').addEventListener('click', () => startNewJourney({ startActIdx: 0, keepCodex: false }));
      $('btn-resume-saved').addEventListener('click', () => continueJourney());
      document.querySelectorAll('.act-jump-btn').forEach(b => b.addEventListener('click', () => jumpToActFromTitle(Number(b.dataset.jumpAct))));
      document.querySelectorAll('.act-tab').forEach(b => b.addEventListener('click', () => { audio.unlock(); loadAct(Number(b.dataset.actTab), 0, true); }));

      const goHome = () => {
        flushPendingSaves();
        state.sceneToken++;
        resetTransientUI();
        hide($('app-shell'));
        show($('title-screen'));
        audio.setMood('intro', 1.4);
        syncTitleResumeButton();
      };
      $('btn-home').addEventListener('click', goHome);
      $('btn-intro-home').addEventListener('click', goHome);

      // Điều khiển hội thoại (tránh lật thoại nhầm khi cuộn hoặc bôi đen chữ)
      $('btn-next').addEventListener('click', advanceNext);
      let dlgPointerStartY = null;
      $('dialogue-click-area').addEventListener('pointerdown', (e) => {
        dlgPointerStartY = e.clientY;
      });
      $('dialogue-click-area').addEventListener('click', (e) => {
        const kwEl = e.target.closest('.codex-kw');
        if (kwEl) {
          e.stopPropagation();
          const item = codexData[kwEl.dataset.kw];
          if (item) {
            state.currentKwKey = kwEl.dataset.kw;
            unlockCodex(kwEl.dataset.kw);
            const lbls = normalizeLabels(item);
            $('kw-title').textContent = item.title;
            $('kw-badges').innerHTML = renderAcademicBadgesHtml(lbls, `data-inspect-codex="${escapeHtml(kwEl.dataset.kw)}"`);
            $('kw-body').textContent = item.body;
            if (item.debate) {
              $('kw-debate').textContent = `⚖️ Tranh luận: ${item.debate}`;
              show($('kw-debate'));
            } else {
              hide($('kw-debate'));
            }
            $('kw-cite').textContent = item.cite;
            show($('keyword-popup'));
          }
          return;
        }
        if (dlgPointerStartY !== null && Math.abs(e.clientY - dlgPointerStartY) > 8) {
          dlgPointerStartY = null;
          return;
        }
        dlgPointerStartY = null;
        const sel = window.getSelection ? window.getSelection().toString().trim() : '';
        if (sel.length > 0) return;
        advanceNext();
      });
      $('kw-close').addEventListener('click', () => hide($('keyword-popup')));
      $('btn-back').addEventListener('click', stepBack);

      $('btn-speed').addEventListener('click', () => {
        state.speedIdx = (state.speedIdx + 1) % state.speeds.length;
        $('speed-label').textContent = state.speedLabels[state.speedIdx];
        savePreferences();
      });

      const ffBtn = $('btn-fast-forward');
      const setFF = (on) => { state.fastForward = on; ffBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); ffBtn.style.backgroundColor = on ? 'rgba(212,175,55,0.5)' : ''; };
      ffBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); setFF(true); });
      ffBtn.addEventListener('contextmenu', (e) => e.preventDefault());
      window.addEventListener('pointerup', () => setFF(false));
      window.addEventListener('pointercancel', () => setFF(false));
      window.addEventListener('blur', () => setFF(false));
      document.addEventListener('visibilitychange', () => { if (document.hidden) setFF(false); });

      $('btn-auto').addEventListener('click', () => {
        state.autoPlay = !state.autoPlay;
        $('btn-auto').setAttribute('aria-pressed', state.autoPlay ? 'true' : 'false');
        $('auto-dot').className = `w-2 h-2 rounded-full ${state.autoPlay ? 'bg-emerald-400' : 'bg-slate-500'}`;
        if (state.autoPlay && !state.isTyping && !isAnySceneOverlayOpen()) advanceNext();
      });

      // Nguồn, Academic Inspector & Hồ sơ Sử liệu (ATHENS 4.0)
      const toggleSource = () => {
        const isClosed = $('source-note-panel').classList.contains('overlay-hidden');
        setSourceNoteExpanded(isClosed);
      };
      $('btn-source-toggle').addEventListener('click', toggleSource);
      $('close-source-note').addEventListener('click', () => setSourceNoteExpanded(false));

      $('btn-open-line-inspector').addEventListener('click', () => {
        const line = state.currentLineObj;
        if (!line) return;
        const lbls = normalizeLabels(line);
        const sp = SPEAKERS[line.speaker] || SPEAKERS.narrator;
        openAcademicInspector({
          labelKey: lbls[0],
          labels: lbls,
          title: `${sp.name} — Kiểm chứng lời thoại`,
          cite: line.cite,
          note: line.note,
          breakdown: line.breakdown,
          debate: line.debate,
          sourceIds: line.sourceIds || []
        });
      });

      $('kw-inspect-btn').addEventListener('click', () => {
        const k = state.currentKwKey;
        const item = k && codexData[k];
        if (!item) return;
        const lbls = normalizeLabels(item);
        openAcademicInspector({
          labelKey: lbls[0],
          labels: lbls,
          title: item.title,
          cite: item.cite,
          note: item.body,
          debate: item.debate,
          sourceIds: item.sourceIds || []
        });
      });

      // Sao chép trích dẫn học thuật chuẩn cho từng thẻ nguồn
      document.addEventListener('click', async (e) => {
        const copyBtn = e.target.closest('[data-copy-src]');
        if (!copyBtn) return;
        e.stopPropagation();
        const s = SOURCES_DB[copyBtn.dataset.copySrc];
        if (!s) return;
        const linkPart = (Array.isArray(s.links) && s.links[0]) ? ` | ${s.links[0].url}` : '';
        const edPart = s.editionInfo ? ` — ${s.editionInfo}` : '';
        const citeStr = `${s.author}, ${s.work} (${s.ref})${edPart}${linkPart}`;
        const ok = await copyTextToClipboard(citeStr);
        copyBtn.textContent = ok ? '✓ Đã chép' : 'Lỗi';
        timers.setTimeout('fx', () => { copyBtn.textContent = '📋 Trích dẫn'; }, 1600);
      });

      // Ủy quyền sự kiện bấm vào BẤT KỲ nhãn học thuật nào trên toàn ứng dụng
      document.addEventListener('click', (e) => {
        const badge = e.target.closest('[data-inspect-label]');
        if (!badge) return;
        e.stopPropagation();
        const labelKey = badge.dataset.inspectLabel;
        const codexKey = badge.dataset.inspectCodex;
        const scope = badge.dataset.inspectScope;
        const explicitSrc = badge.dataset.inspectSrc;

        if (codexKey && codexData[codexKey]) {
          const item = codexData[codexKey];
          openAcademicInspector({
            labelKey,
            labels: normalizeLabels(item),
            title: item.title,
            cite: item.cite,
            note: item.body,
            debate: item.debate,
            sourceIds: item.sourceIds || []
          });
          return;
        }
        if (scope === 'line' && state.currentLineObj) {
          const line = state.currentLineObj;
          const sp = SPEAKERS[line.speaker] || SPEAKERS.narrator;
          openAcademicInspector({
            labelKey,
            labels: normalizeLabels(line),
            title: `${sp.name} — Kiểm chứng lời thoại`,
            cite: line.cite,
            note: line.note,
            breakdown: line.breakdown,
            debate: line.debate,
            sourceIds: line.sourceIds || []
          });
          return;
        }
        if (scope === 'act_intro' && state.currentActIntro) {
          const act = state.currentActIntro;
          openAcademicInspector({
            labelKey,
            labels: act.academicLabels || [labelKey],
            title: `${act.num}: ${act.title}`,
            cite: act.context,
            note: act.academicNote || act.literary,
            sourceIds: act.sourceIds || []
          });
          return;
        }
        if (scope === 'elenchus' && state.currentElenchusNode) {
          const node = state.currentElenchusNode;
          const st = state.currentElenchusStance;
          openAcademicInspector({
            labelKey,
            labels: node.labels || [labelKey],
            title: `Elenchus ${node.actNum} · ${node.topic}`,
            note: st
              ? `Nút thắt truy vấn tương tác. Phản ví dụ hiện tại (${st.counterSpeaker}) được xây dựng để kiểm tra giả định nền tảng của lập trường bạn chọn.`
              : 'Nút thắt Elenchus 2 vòng kết hợp lập luận trong đối thoại cổ đại với tái dựng sư phạm để người học tự kiểm tra giả định.',
            sourceIds: node.sourceIds || []
          });
          return;
        }
        if (scope === 'reverse') {
          const rSess = getReverseSession();
          const sc = REVERSE_SCENARIOS[rSess.scenarioId];
          if (sc) {
            openAcademicInspector({
              labelKey,
              labels: sc.labels || [labelKey],
              title: `Chế độ Đảo Vai · ${sc.name}`,
              cite: sc.cite,
              note: sc.goal,
              sourceIds: sc.sourceIds || []
            });
            return;
          }
        }
        if (explicitSrc && SOURCES_DB[explicitSrc]) {
          const s = SOURCES_DB[explicitSrc];
          openAcademicInspector({
            labelKey,
            labels: [labelKey],
            title: `${s.author}, ${s.work} (${s.ref})`,
            cite: `${s.author}, ${s.work} ${s.ref}`,
            note: s.supports,
            debate: s.biasNote,
            sourceIds: [explicitSrc]
          });
          return;
        }
        openAcademicInspector({ labelKey, labels: [labelKey] });
      });

      // Modal Inspector controls
      $('close-inspector').addEventListener('click', () => closeModal('modal-inspector'));
      $('btn-inspector-ok').addEventListener('click', () => closeModal('modal-inspector'));
      $('modal-inspector').addEventListener('click', (e) => { if (e.target === $('modal-inspector')) closeModal('modal-inspector'); });
      $('btn-inspector-open-catalog').addEventListener('click', () => {
        closeModal('modal-inspector');
        renderSourcesModal('catalog');
        openModal('modal-sources');
      });

      // Modal Hồ sơ Nguồn & Nguyên tắc Sử liệu controls
      const openSources = (tab = 'labels') => {
        renderSourcesModal(tab);
        openModal('modal-sources');
      };
      $('btn-sources').addEventListener('click', () => openSources('catalog'));
      $('btn-title-sources').addEventListener('click', () => openSources('labels'));
      $('close-sources').addEventListener('click', () => closeModal('modal-sources'));
      $('modal-sources').addEventListener('click', (e) => { if (e.target === $('modal-sources')) closeModal('modal-sources'); });
      document.querySelectorAll('.src-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => renderSourcesModal(btn.dataset.srcTab));
      });
      document.querySelectorAll('.src-cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.sourcesCatFilter = btn.dataset.srcCat;
          renderSourcesModal('catalog');
        });
      });
      $('btn-sim-info').addEventListener('click', () => show($('sim-info-popup')));
      $('close-sim-info').addEventListener('click', () => hide($('sim-info-popup')));

      // Bảng Điều Khiển Âm Thanh & Nhạc Nền
      const openAudioPanel = () => {
        audio.unlock();
        hide($('audio-file-error'));
        syncAudioUI();
        openModal('modal-audio');
      };
      $('btn-audio-panel').addEventListener('click', openAudioPanel);
      $('btn-title-audio').addEventListener('click', openAudioPanel);
      $('btn-intro-audio').addEventListener('click', openAudioPanel);
      $('close-audio').addEventListener('click', () => closeModal('modal-audio'));
      $('modal-audio').addEventListener('click', (e) => { if (e.target === $('modal-audio')) closeModal('modal-audio'); });

      $('btn-toggle-music').addEventListener('click', () => {
        const nextOn = !(audio.musicEnabled && audio.musicVolume > 0);
        audio.setMusicEnabled(nextOn);
        savePreferences();
      });
      $('btn-toggle-sfx').addEventListener('click', () => {
        audio.unlock();
        audio.setSfxEnabled(!audio.sfxEnabled);
        savePreferences();
      });
      $('music-volume-slider').addEventListener('input', (e) => {
        const val = Number(e.target.value) / 100;
        if (val > 0 && !audio.musicEnabled) audio.setMusicEnabled(true);
        audio.setMusicVolume(val);
        scheduleSavePreferences(250);
      });
      $('music-volume-slider').addEventListener('change', () => savePreferences());
      $('audio-file-input').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        hide($('audio-file-error'));
        const res = await audio.loadCustomFile(file);
        if (!res.ok) {
          $('audio-file-error').textContent = res.reason;
          show($('audio-file-error'));
        }
        e.target.value = '';
      });
      $('btn-clear-custom-audio').addEventListener('click', () => {
        hide($('audio-file-error'));
        audio.clearCustomFile();
      });

      // Toast mở khóa Codex
      $('codex-toast-open').addEventListener('click', () => {
        hide($('codex-toast'));
        if (activeToastTargetKw) {
          setCodexFilter('all');
          renderCodexGrid(activeToastTargetKw);
          openModal('modal-codex');
        }
      });
      $('codex-toast-close').addEventListener('click', () => hide($('codex-toast')));

      // Hồi V
      $('act5-user-question').addEventListener('input', (e) => {
        state.act5Question = e.target.value;
        scheduleSaveProgress(400);
      });
      $('act5-user-question').addEventListener('blur', () => {
        if (persistence.progressDirty) saveProgress();
      });
      $('btn-act5-reflect').addEventListener('click', () => {
        const q = $('act5-user-question').value.trim();
        state.act5Question = q; saveProgress();
        openFreeElenchusRoom('Tiếp nối câu hỏi cuối Hồi V', q);
      });
      $('btn-act5-audit').addEventListener('click', () => {
        state.act5Question = $('act5-user-question').value.trim(); saveProgress();
        openAuditModal();
      });
      $('btn-act5-complete').addEventListener('click', () => {
        state.act5Question = $('act5-user-question').value.trim();
        const saveRes = saveProgress({ force: true });
        hide($('act5-memorial-view'));
        const msgEl = $('act5-complete-save-msg');
        if (msgEl) {
          if (saveRes && saveRes.persisted) {
            msgEl.innerHTML = saveRes.compacted
              ? 'Cảm ơn bạn đã đi trọn 5 Hồi của <strong>ATHENS 399 TCN</strong>. Câu hỏi và các cam kết chính đã được lưu lại (đã rút gọn lịch sử phụ do bộ nhớ trình duyệt gần đầy).'
              : 'Cảm ơn bạn đã đi trọn 5 Hồi của <strong>ATHENS 399 TCN</strong>. Câu hỏi và hành trình lập luận của bạn đã được lưu lại.';
          } else {
            const reason = saveRes && saveRes.code === 'QUOTA_EXCEEDED'
              ? 'bộ nhớ trình duyệt đã đầy'
              : 'trình duyệt không cho phép lưu vào localStorage';
            msgEl.innerHTML = `Cảm ơn bạn đã đi trọn 5 Hồi của <strong>ATHENS 399 TCN</strong>. <span class="text-amber-300">Lưu ý: không thể lưu lâu dài (${escapeHtml(reason)}) — dữ liệu chỉ được giữ tạm trong phiên này. Hãy sao chép Bản Kiểm Toán trước khi đóng trang.</span>`;
          }
        }
        if (state.act5Question) {
          $('act5-saved-q-preview').textContent = `Câu hỏi của bạn: “${state.act5Question}”`;
          show($('act5-saved-q-preview'));
        } else hide($('act5-saved-q-preview'));
        show($('act5-complete-view'));
      });
      $('btn-complete-audit').addEventListener('click', () => openAuditModal());
      $('btn-complete-home').addEventListener('click', goHome);
      $('btn-complete-replay').addEventListener('click', () => startNewJourney({ startActIdx: 0, keepCodex: true }));

      // Codex + Bộ lọc
      const openCodex = () => { renderCodexGrid(); openModal('modal-codex'); };
      $('btn-codex').addEventListener('click', openCodex);
      $('btn-title-codex').addEventListener('click', openCodex);
      $('close-codex').addEventListener('click', () => closeModal('modal-codex'));
      $('modal-codex').addEventListener('click', (e) => { if (e.target === $('modal-codex')) closeModal('modal-codex'); });
      document.querySelectorAll('.codex-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => setCodexFilter(btn.dataset.codexFilter));
      });

      // Chat Drawer Modal
      $('btn-chat-drawer').addEventListener('click', () => {
        renderChatDrawer();
        setChatDrawerTab('dialogue');
        openModal('chat-modal-backdrop');
      });
      $('close-chat-drawer').addEventListener('click', () => closeModal('chat-modal-backdrop'));
      $('chat-modal-backdrop').addEventListener('click', (e) => { if (e.target === $('chat-modal-backdrop')) closeModal('chat-modal-backdrop'); });
      $('log-tab-dialogue').addEventListener('click', () => setChatDrawerTab('dialogue'));
      $('log-tab-codex').addEventListener('click', () => setChatDrawerTab('codex'));
      $('chat-codex-notifs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open-codex-kw]');
        if (!btn) return;
        const kw = btn.dataset.openCodexKw;
        closeModal('chat-modal-backdrop');
        setCodexFilter('all');
        renderCodexGrid(kw);
        openModal('modal-codex');
      });
      $('eval-verification-box').addEventListener('click', (e) => {
        const btn = e.target.closest('.eval-verify-btn');
        if (!btn) return;
        const sess = getElenchusSession();
        if (!isPlainObject(sess.evaluationMeta)) sess.evaluationMeta = { learnerStatus: 'unverified', learnerNote: '', verifiedAt: null, aiRefinement: null };
        sess.evaluationMeta.learnerStatus = btn.dataset.evalVerify;
        sess.evaluationMeta.verifiedAt = new Date().toISOString();
        const noteEl = $('eval-verify-note');
        if (noteEl) sess.evaluationMeta.learnerNote = noteEl.value.trim().slice(0, 600);
        renderThinkingEvaluationPanel(evaluateElenchusThinking(sess));
        saveProgress();
      });
      $('eval-verification-box').addEventListener('input', (e) => {
        if (!e.target || e.target.id !== 'eval-verify-note') return;
        const sess = getElenchusSession();
        if (!isPlainObject(sess.evaluationMeta)) sess.evaluationMeta = { learnerStatus: 'unverified', learnerNote: '', verifiedAt: null, aiRefinement: null };
        sess.evaluationMeta.learnerNote = e.target.value.slice(0, 600);
        scheduleSaveProgress(350);
      });

      // Reset Modal
      $('btn-open-reset').addEventListener('click', () => openModal('modal-reset'));
      $('btn-confirm-ok').addEventListener('click', () => settleConfirm(true));
      $('btn-confirm-cancel').addEventListener('click', () => settleConfirm(false));
      $('modal-confirm').addEventListener('click', (e) => { if (e.target === $('modal-confirm')) settleConfirm(false); });
      $('btn-reset-cancel').addEventListener('click', () => closeModal('modal-reset'));
      $('modal-reset').addEventListener('click', (e) => { if (e.target === $('modal-reset')) closeModal('modal-reset'); });
      const maybeClearLocalTimeline = () => {
        const chk = $('chk-reset-clear-timeline');
        if (chk && chk.checked && window.ATHENS_PROGRESS_TIMELINE) {
          window.ATHENS_PROGRESS_TIMELINE.clearHistory();
          if (typeof refreshStudioTimelineUI === 'function') refreshStudioTimelineUI();
          chk.checked = false;
        }
      };
      $('btn-reset-keep-codex').addEventListener('click', async () => {
        const ok = await startNewJourney({ startActIdx: 0, keepCodex: true });
        if (ok) maybeClearLocalTimeline();
      });
      $('btn-reset-all').addEventListener('click', async () => {
        const ok = await resetAllData({ requireConfirm: true });
        if (ok) maybeClearLocalTimeline();
      });

      // Audit & 7-Dimension Thinking Evaluation Modal
      $('close-audit').addEventListener('click', () => closeModal('modal-audit'));
      $('modal-audit').addEventListener('click', (e) => { if (e.target === $('modal-audit')) closeModal('modal-audit'); });
      document.querySelectorAll('.audit-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => setAuditModalTab(btn.dataset.auditTab));
      });
      $('btn-audit-ai-deep').addEventListener('click', () => runOptionalAIEvaluationRefinement());
      $('btn-audit-replay').addEventListener('click', () => startNewJourney({ startActIdx: 0, keepCodex: true }));
      $('btn-audit-ai').addEventListener('click', () => { closeModal('modal-audit'); updateAIModeUI(); openModal('modal-ai'); });
      $('btn-audit-print').addEventListener('click', () => {
        const reportText = buildAuditPlainText();
        const printHtml = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Hồ Sơ Tư Duy — ATHENS 399</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:28px auto;padding:0 20px;color:#0f172a;line-height:1.6}h1{font-size:20px;margin:0 0 12px}pre{white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Consolas,monospace;font-size:13px;background:#f8fafc;padding:16px;border:1px solid #cbd5e1;border-radius:8px}@media print{.no-print{display:none!important}}</style></head><body><h1>ATHENS 399 — Hồ Sơ Kiểm Toán Lập Luận &amp; Đánh Giá Tư Duy 7 Chiều</h1><p class="no-print"><button type="button" onclick="window.print()" style="padding:8px 16px;background:#1f2937;color:#fff;border:none;border-radius:8px;cursor:pointer;">🖨️ In hoặc Lưu thành PDF</button></p><pre>${escapeHtml(reportText)}</pre></body></html>`;
        const blob = new Blob([printHtml], { type: 'text/html;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const win = window.open(blobUrl, '_blank');
        if (!win) {
          URL.revokeObjectURL(blobUrl);
          copyTextToClipboard(reportText);
          showQuickToast('Trình duyệt chặn cửa sổ in — đã sao chép toàn bộ Hồ sơ Tư duy vào khay nhớ tạm.');
          return;
        }
        try { win.opener = null; } catch (err) { diagLog('app_core', err); }
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      });
      $('btn-audit-copy').addEventListener('click', async () => {
        const ok = await copyTextToClipboard(buildAuditPlainText());
        const btn = $('btn-audit-copy');
        btn.textContent = ok ? '✓ Đã sao chép!' : 'Không thể sao chép';
        timers.setTimeout('fx', () => { btn.textContent = '📋 Sao chép báo cáo đánh giá'; }, 1800);
      });

      // Phòng Truy Vấn Elenchus 7 bước (State Machine) & Cài đặt AI
      const openAI = () => {
        updateAIModeUI();
        openModal('modal-ai');
      };
      $('btn-open-ai').addEventListener('click', openAI);

      // Nâng cấp cộng đồng: Nút dán đoạn tranh luận ngoài đời vào Phòng Elenchus 7 bước
      if ($('btn-custom-debate-open')) {
        $('btn-custom-debate-open').addEventListener('click', () => {
          openFreeElenchusRoom('Bóc tách 1 đoạn tranh luận / bài đăng ngoài đời (hãy dán đoạn tranh luận và nêu luận đề cốt lõi của nó)');
        });
      }

      // Nâng cấp cộng đồng: Ngân hàng 14 Bài tập nhanh 2 phút (Micro-Drills theo 7 chiều tư duy)
      (function initMicroDrillsUI() {
        const drillsApi = window.ATHENS_MICRO_DRILLS;
        if (!drillsApi || !$('micro-drill-card')) return;
        let currentPool = drillsApi.getAll();
        let currentIdx = 0;

        const renderDrill = () => {
          if (!currentPool.length) currentPool = drillsApi.getAll();
          const d = currentPool[currentIdx % currentPool.length];
          if ($('micro-drill-badge')) $('micro-drill-badge').textContent = `${d.dimLabel} · Bài ${(currentIdx % currentPool.length) + 1}/${currentPool.length}`;
          if ($('micro-drill-prompt')) $('micro-drill-prompt').textContent = d.prompt;
          if ($('micro-drill-hint')) $('micro-drill-hint').textContent = `Gợi ý hướng nghĩ: ${d.hint}`;
          if ($('micro-drill-input')) $('micro-drill-input').value = '';
          if ($('micro-drill-feedback')) $('micro-drill-feedback').textContent = '';
          if ($('micro-drill-sample')) {
            $('micro-drill-sample').textContent = `Gợi ý tham khảo: ${d.sampleAnswer}`;
            $('micro-drill-sample').classList.add('overlay-hidden');
          }
        };

        if ($('micro-drill-dim-select')) {
          $('micro-drill-dim-select').addEventListener('change', (e) => {
            currentPool = drillsApi.getByDimension(e.target.value);
            currentIdx = 0;
            renderDrill();
          });
        }
        if ($('btn-micro-drill-next')) {
          $('btn-micro-drill-next').addEventListener('click', () => {
            currentIdx = (currentIdx + 1) % Math.max(1, currentPool.length);
            renderDrill();
          });
        }
        if ($('btn-micro-drill-reveal')) {
          $('btn-micro-drill-reveal').addEventListener('click', () => {
            const ans = ($('micro-drill-input') ? $('micro-drill-input').value : '').trim();
            if ($('micro-drill-sample')) $('micro-drill-sample').classList.remove('overlay-hidden');
            if ($('micro-drill-feedback')) {
              if (ans.length < 15) {
                $('micro-drill-feedback').textContent = 'Mẹo: thử tự viết 1–2 câu trước khi xem mẫu để ghi nhớ sâu hơn nhé.';
              } else {
                const st = analyzeArgumentStructure(ans);
                $('micro-drill-feedback').textContent = st.structure.hasPremiseConclusionPair
                  ? '✓ Câu trả lời của bạn đã có cấu trúc tiền đề → kết luận rõ ràng! Hãy đối chiếu thêm với gợi ý bên dưới.'
                  : '✓ Đã mở gợi ý mẫu — hãy kiểm tra xem câu của bạn đã nêu rõ phạm vi/lý do hay phản ví dụ chưa.';
              }
            }
          });
        }
        renderDrill();
      })();

      $('btn-title-ai').addEventListener('click', openAI);

      // Chế độ Đảo Vai (Reverse Elenchus)
      $('btn-open-reverse').addEventListener('click', () => openReverseModal());
      $('btn-title-reverse').addEventListener('click', () => openReverseModal());
      $('btn-ai-to-reverse').addEventListener('click', () => { closeModal('modal-ai'); openReverseModal(); });
      $('close-reverse').addEventListener('click', () => closeModal('modal-reverse'));
      $('modal-reverse').addEventListener('click', (e) => { if (e.target === $('modal-reverse')) closeModal('modal-reverse'); });
      $('btn-reverse-reset').addEventListener('click', () => {
        const cur = getReverseSession();
        state.reverseSession = createReverseSession(cur.scenarioId);
        renderReverseModal();
      });
      $('btn-reverse-copy').addEventListener('click', async () => {
        const sess = getReverseSession();
        const sc = REVERSE_SCENARIOS[sess.scenarioId];
        const ok = await copyTextToClipboard(buildReverseReflectionSummary(sess, sc).plain);
        const btn = $('btn-reverse-copy');
        btn.textContent = ok ? '✓' : '!';
        timers.setTimeout('fx', () => { btn.textContent = '📋'; }, 1500);
      });
      $('reverse-scenario-strip').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rev-scenario]');
        if (!btn) return;
        const id = btn.dataset.revScenario;
        if (REVERSE_SCENARIOS[id]) {
          state.reverseSession = createReverseSession(id);
          renderReverseModal();
        }
      });
      $('reverse-choices').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rev-choice]');
        if (!btn) return;
        const sess = getReverseSession();
        const sc = REVERSE_SCENARIOS[sess.scenarioId];
        const turn = sc && sc.turns[sess.turnIdx];
        const choice = turn && turn.choices[Number(btn.dataset.revChoice)];
        if (choice) submitReverseMove(choice.text, choice.kind, 'choice', '');
      });
      $('reverse-custom-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const inputEl = $('reverse-custom-input');
        const q = sanitizeUntrustedText(inputEl.value, 600).trim();
        if (!q || countWords(q) < 3) {
          showQuickToast('Hãy viết một câu hỏi đủ ý (ít nhất 3 từ) cho nhân vật.');
          return;
        }
        const sess = getReverseSession();
        const sc = REVERSE_SCENARIOS[sess.scenarioId];
        const turn = sc && sc.turns[sess.turnIdx];
        if (!turn) return;
        inputEl.value = '';
        const analysis = analyzeLearnerQuestion(q, sc, turn);
        submitReverseMove(q, analysis.kind, 'custom', analysis.feedback);
      });
      $('reverse-custom-input').addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          $('reverse-custom-form').dispatchEvent(new Event('submit', { cancelable: true }));
        }
      });
      $('close-ai').addEventListener('click', () => closeModal('modal-ai'));
      $('modal-ai').addEventListener('click', (e) => { if (e.target === $('modal-ai')) closeModal('modal-ai'); });
      $('btn-ai-clear').addEventListener('click', async () => {
        const sess = getElenchusSession();
        if (sess.transcript.length > 0) {
          const ok = await askConfirm('Bắt đầu một phiên truy vấn Elenchus mới? Lịch sử đối thoại trong phiên hiện tại sẽ được làm mới.', 'Bắt đầu phiên mới');
          if (!ok) return;
        }
        resetAIChat('', true);
      });
      $('btn-ai-eval').addEventListener('click', () => {
        closeModal('modal-ai');
        openAuditModal('elenchus');
      });
      $('ai-chat-feed').addEventListener('click', (e) => {
        if (e.target.closest('[data-open-eval-panel]')) {
          closeModal('modal-ai');
          openAuditModal('elenchus');
          return;
        }
        if (e.target.closest('[data-upgrade-elenchus-full]')) {
          setElenchusMode('full');
        }
      });
      [$('btn-elenchus-mode-quick'), $('btn-elenchus-mode-full')].forEach(btn => {
        if (btn) btn.addEventListener('click', () => {
          if (!state.aiBusy) setElenchusMode(btn.dataset.elenchusMode);
        });
      });
      [$('btn-display-mode'), $('btn-title-display-mode')].forEach(btn => {
        if (btn) btn.addEventListener('click', toggleDisplayMode);
      });
      [$('btn-studio-theme'), $('btn-title-theme')].forEach(btn => {
        if (btn) btn.addEventListener('click', cycleColorTheme);
      });
      document.querySelectorAll('.theme-pick-btn').forEach(btn => {
        btn.addEventListener('click', () => setColorTheme(btn.dataset.pickTheme, true));
      });
      
      const introPeekBtn = $('btn-intro-peek-acad');
      if (introPeekBtn) {
        introPeekBtn.addEventListener('click', () => {
          const bar = $('intro-academic-bar');
          const note = $('intro-academic-note');
          const open = !note.classList.contains('story-peek');
          bar.classList.toggle('story-peek', open);
          note.classList.toggle('story-peek', open);
          introPeekBtn.textContent = open ? '✕ Ẩn ghi chú sử liệu' : 'ⓘ Xem ghi chú sử liệu';
        });
      }
      $('btn-ai-copy').addEventListener('click', async () => {
        const ok = await copyTextToClipboard(buildFullElenchusCopyText());
        const btn = $('btn-ai-copy');
        btn.textContent = ok ? '✓' : '!';
        timers.setTimeout('fx', () => { btn.textContent = '📋'; }, 1500);
      });
      $('btn-ai-settings').addEventListener('click', () => {
        const p = $('ai-settings-panel');
        hide($('ai-cfg-error'));
        $('ai-proxy-input').value = state.aiConfig.proxyUrl || '';
        $('ai-consent-external').checked = Boolean(state.aiConfig.consentExternal);
        $('ai-consent-history').checked = Boolean(state.aiConfig.consentSendHistory);
        // Không điền ngược API key đã lưu trong RAM ra ô DOM input
        $('ai-key-input').value = '';
        if (state.aiConfig.proxyUrl) {
          const check = validateProxyUrl(state.aiConfig.proxyUrl);
          if (check.ok && check.warning) {
            $('ai-proxy-warning').textContent = check.warning;
            show($('ai-proxy-warning'));
          }
        } else {
          hide($('ai-proxy-warning'));
        }
        updateAIModeUI();
        if (p.classList.contains('overlay-hidden')) show(p); else hide(p);
      });
      $('close-ai-settings').addEventListener('click', () => hide($('ai-settings-panel')));
      $('ai-proxy-input').addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        if (!raw) {
          hide($('ai-proxy-warning'));
          hide($('ai-cfg-error'));
          return;
        }
        const v = validateProxyUrl(raw);
        if (!v.ok) {
          hide($('ai-proxy-warning'));
          $('ai-cfg-error').textContent = v.error;
          show($('ai-cfg-error'));
        } else {
          hide($('ai-cfg-error'));
          $('ai-proxy-warning').textContent = v.warning;
          show($('ai-proxy-warning'));
        }
      });
      $('btn-clear-ai-cfg').addEventListener('click', () => {
        clearAIConfigFromRAM(false);
        hide($('ai-settings-panel'));
      });
      $('btn-save-ai-cfg').addEventListener('click', async () => {
        const enteredKey = $('ai-key-input').value.trim();
        const proxyRaw = $('ai-proxy-input').value.trim();
        const consentExt = $('ai-consent-external').checked;
        const consentHist = $('ai-consent-history').checked;

        // Xóa trắng nếu không nhập proxy và không có key mới/cũ
        const nextProxyCheck = validateProxyUrl(proxyRaw);
        if (proxyRaw && !nextProxyCheck.ok) {
          $('ai-cfg-error').textContent = nextProxyCheck.error;
          show($('ai-cfg-error'));
          return;
        }

        const effectiveKey = nextProxyCheck.normalizedUrl ? '' : (enteredKey || state.aiConfig.apiKey);
        if (enteredKey && nextProxyCheck.normalizedUrl) {
          $('ai-cfg-error').textContent = 'Không nhập đồng thời API Key và Proxy URL. Khi dùng Proxy, hãy giữ API Key bí mật trên máy chủ backend.';
          show($('ai-cfg-error'));
          return;
        }

        const wantsRemote = Boolean(nextProxyCheck.normalizedUrl || effectiveKey);
        if (wantsRemote && !consentExt) {
          $('ai-cfg-error').textContent = 'Bạn cần đánh dấu ô đồng ý gửi dữ liệu ra máy chủ bên ngoài trước khi kích hoạt kết nối AI/Proxy.';
          show($('ai-cfg-error'));
          return;
        }

        const nextHost = nextProxyCheck.normalizedUrl
          ? nextProxyCheck.host
          : (effectiveKey ? 'generativelanguage.googleapis.com' : '');

        // Cảnh báo rõ ràng khi đổi máy chủ đích
        if (wantsRemote && nextHost !== state.aiConfig.activeHost) {
          const prevLabel = state.aiConfig.activeHost || 'Chế độ cục bộ (không gửi mạng)';
          const scopeLabel = consentHist ? 'Câu hỏi hiện tại + lịch sử đối thoại gần nhất + lập trường 5 Hồi' : 'Chỉ câu hỏi hiện tại & mục tiêu bước đang làm';
          const ok = await askConfirm(
            `• Từ: ${prevLabel}\n` +
            `• Sang: ${nextHost}\n` +
            `• Dữ liệu sẽ gửi: ${scopeLabel}\n\n` +
            (nextProxyCheck.normalizedUrl
              ? 'Proxy tùy chỉnh là máy chủ bên ngoài — chỉ tiếp tục nếu bạn hoàn toàn tin cậy tên miền này.'
              : 'Khóa API cá nhân được gửi trực tiếp từ trình duyệt (chỉ dùng thử nghiệm cá nhân).') +
            '\n\nBạn có chắc chắn muốn áp dụng cho phiên này?',
            'Cảnh báo đổi máy chủ AI'
          );
          if (!ok) return;
        }

        hide($('ai-cfg-error'));
        state.aiConfig.proxyUrl = nextProxyCheck.normalizedUrl || '';
        state.aiConfig.apiKey = effectiveKey;
        state.aiConfig.activeHost = nextHost;
        state.aiConfig.consentExternal = wantsRemote && consentExt;
        state.aiConfig.consentSendHistory = wantsRemote && consentExt && consentHist;

        // Xóa ngay giá trị API Key khỏi ô DOM input sau khi đã nạp vào RAM
        $('ai-key-input').value = '';
        updateAIModeUI();
        hide($('ai-settings-panel'));
        showQuickToast(wantsRemote
          ? `Đã kết nối máy chủ "${nextHost}" cho phiên hiện tại.`
          : 'Đã chuyển về chế độ cục bộ (không gửi dữ liệu ra ngoài).');
      });

      // Điều hướng 7 bước (quay lại bước trước, chuyển bước khi đủ điều kiện, bấm pill bước)
      $('elenchus-step-strip').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-elenchus-goto]');
        if (!btn || btn.disabled || state.aiBusy) return;
        const targetIdx = Number(btn.dataset.elenchusGoto);
        if (Number.isInteger(targetIdx)) goToElenchusStep(targetIdx, false);
      });
      $('btn-ai-prev-step').addEventListener('click', () => {
        if (!state.aiBusy) prevElenchusStep();
      });
      $('btn-ai-next-step').addEventListener('click', () => {
        if (!state.aiBusy) completeCurrentElenchusStep();
      });

      // Mức độ tin tưởng ban đầu (Bước 1) & sau truy vấn (Bước 7)
      $('ai-initial-confidence').addEventListener('input', (e) => {
        const sess = getElenchusSession();
        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        sess.initialConfidence = val;
        sess.steps.CLAIM.data.confidence = val;
        if (sess.steps.REVISION.status === 'pending') {
          sess.finalConfidence = val;
          sess.steps.REVISION.data.finalConfidence = val;
        }
        updateAIModeUI();
        scheduleSaveProgress(250);
      });
      $('ai-final-confidence').addEventListener('input', (e) => {
        const sess = getElenchusSession();
        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        sess.finalConfidence = val;
        sess.steps.REVISION.data.finalConfidence = val;
        updateAIModeUI();
        scheduleSaveProgress(250);
      });

      document.querySelectorAll('.ai-rev-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (state.aiBusy) return;
          const sess = getElenchusSession();
          const revStep = sess.steps.REVISION;
          revStep.data.decision = btn.dataset.rev;
          evaluateStepCompletion(sess, 'REVISION');
          updateAIModeUI();
          saveProgress();
        });
      });

      const setAIBusy = (busy) => {
        state.aiBusy = busy;
        $('ai-send-btn').disabled = busy;
        document.querySelectorAll('.ai-starter').forEach(b => { b.disabled = busy; });
      };

      const handleAISubmit = async (text) => {
        const q = sanitizeUntrustedText(text, 2000).trim();
        if (!q || state.aiBusy) return;

        const session = getElenchusSession();
        const stepId = getCurrentStepId(session);
        const stepSt = session.steps[stepId];
        const ts = new Date().toISOString();

        setAIBusy(true);
        $('ai-input').value = '';
        appendAIMessage('user', escapeHtml(q).replace(/\n/g, '<br>'), stepId);
        session.transcript.push({ role: 'user', stepId, text: q, badge: stepId, questionType: '', ts });
        if (session.transcript.length > 80) session.transcript = session.transcript.slice(-80);

        recordStepUserInput(session, stepId, q);

        try {
          const hasRemote = isRemoteAIConfiguredAndConsented();
          if (hasRemote) {
            try {
              const reply = await callRemoteAI(q, session, stepId);
              const badge = state.aiConfig.proxyUrl
                ? `${stepId} · Proxy AI`
                : `${stepId} · Gemini AI`;
              stepSt.aiResponses.push({ text: reply, badge, questionType: 'open', ts: new Date().toISOString() });
              if (stepSt.aiResponses.length > 20) stepSt.aiResponses.shift();
              session.transcript.push({ role: 'model', stepId, text: reply, badge, questionType: 'open', ts: new Date().toISOString() });
              if (session.transcript.length > 80) session.transcript = session.transcript.slice(-80);
              appendAIMessage('model', formatSafeMarkdown(reply), badge);
              // Không tự động đánh dấu hoàn thành chỉ vì AI đã trả lời/hỏi
              evaluateStepCompletion(session, stepId);
              updateAIModeUI();
              saveProgress();
              return;
            } catch (err) {
              const why = formatRemoteAIError(err);
              appendAIMessage('model', `<em>Không thể kết nối máy chủ AI (${escapeHtml(why)}) — tự động chuyển về Elenchus Engine cục bộ.</em>`, 'Dự phòng');
            }
          }

          const localRes = localElenchus7StepEngine(session, stepId, q);
          const plainReply = localRes.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          stepSt.aiResponses.push({ text: plainReply, badge: localRes.badge, questionType: localRes.questionType, ts: new Date().toISOString() });
          if (stepSt.aiResponses.length > 20) stepSt.aiResponses.shift();
          session.transcript.push({ role: 'model', stepId, text: plainReply, badge: localRes.badge, questionType: localRes.questionType, ts: new Date().toISOString() });
          if (session.transcript.length > 80) session.transcript = session.transcript.slice(-80);

          appendAIMessage('model', localRes.html, localRes.badge);
          // Đánh giá lại tiêu chí (KHÔNG tự động chuyển bước hay tự kết luận thay người học)
          evaluateStepCompletion(session, stepId);
          updateAIModeUI();
          saveProgress();
        } finally {
          setAIBusy(false);
        }
      };

      $('ai-form').addEventListener('submit', (e) => { e.preventDefault(); handleAISubmit($('ai-input').value); });
      $('ai-input').addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          handleAISubmit($('ai-input').value);
        }
      });
      document.querySelectorAll('.ai-starter').forEach(b => b.addEventListener('click', async () => {
        const sess = getElenchusSession();
        if (sess.activeStepIndex > 0 || sess.steps.CLAIM.inputs.length > 0) {
          const ok = await askConfirm('Bắt đầu phiên truy vấn mới với luận đề gợi ý này?', 'Đổi luận đề mới');
          if (!ok) return;
          resetAIChat('', false);
        }
        handleAISubmit(b.dataset.prompt);
      }));

      // Đồng bộ VisualViewport cho bàn phím ảo & xoay màn hình iPhone + kiểm tra Tailwind CDN ngoại tuyến
      syncVisualViewport();
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncVisualViewport);
        window.visualViewport.addEventListener('scroll', syncVisualViewport);
      }
      window.addEventListener('resize', syncVisualViewport);
      window.addEventListener('orientationchange', () => {
        timers.setTimeout('viewport_sync', syncVisualViewport, 180);
      });
      timers.setTimeout('tw_check', checkTailwindOfflineFallback, 1600);

      // Phím tắt thông minh (tôn trọng modal chồng lớp, focus trap cho cả modal & scene overlay)
      const getTopOpenSceneOverlayEl = () => {
        for (let i = SCENE_OVERLAY_IDS.length - 1; i >= 0; i--) {
          const el = $(SCENE_OVERLAY_IDS[i]);
          if (el && !el.classList.contains('overlay-hidden')) return el;
        }
        return null;
      };
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && (isAnyBlockingModalOpen() || isAnySceneOverlayOpen())) {
          const trapEl = getTopOpenModalEl() || getTopOpenSceneOverlayEl();
          if (trapEl) {
            const focusables = Array.from(trapEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'))
              .filter(el => el.offsetParent !== null);
            if (focusables.length > 0) {
              const first = focusables[0], last = focusables[focusables.length - 1];
              if (e.shiftKey && (document.activeElement === first || !trapEl.contains(document.activeElement))) {
                e.preventDefault(); last.focus();
              } else if (!e.shiftKey && (document.activeElement === last || !trapEl.contains(document.activeElement))) {
                e.preventDefault(); first.focus();
              }
            }
          }
          return;
        }
        if (e.key === 'Escape') {
          if (isAnyBlockingModalOpen()) {
            const topEl = getTopOpenModalEl();
            if (topEl && topEl.id === 'modal-confirm') settleConfirm(false); else if (topEl && topEl.id) closeModal(topEl.id);
            return;
          }
          hide($('keyword-popup'));
          hide($('sim-info-popup'));
          setSourceNoteExpanded(false);
          return;
        }
        if (isAnyBlockingModalOpen()) return;
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag === 'TEXTAREA' || tag === 'INPUT') return;

        if (e.key === 'm' || e.key === 'M') {
          const nextOn = !(audio.musicEnabled && audio.musicVolume > 0);
          audio.setMusicEnabled(nextOn);
          savePreferences();
          return;
        }

        const onTitle = !$('title-screen').classList.contains('overlay-hidden');
        if (onTitle || isAnySceneOverlayOpen()) return;

        if (e.key === 'Shift') {
          setFF(true);
        } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && tag !== 'BUTTON')) {
          e.preventDefault();
          advanceNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepBack();
        }
      });
      window.addEventListener('keyup', (e) => {
        if (e.key === 'Shift') setFF(false);
      });
    }


    /* ==================== STUDIO HUB PUBLIC CONTROLLER ==================== */
    function initStudioHub() {
      const caseManager = window.ATHENS_CASE_MANAGER;
      const STUDIO_CASES = caseManager ? caseManager.listCases() : [];

      const openSocratesCase = () => {
        hide($('studio-hub-shell'));
        show($('title-screen'));
      };
      const returnToStudioHub = () => {
        hide($('title-screen'));
        hide($('app-shell'));
        show($('studio-hub-shell'));
        renderTimelinePanel();
      };
      $('btn-studio-open-socrates-hero').addEventListener('click', openSocratesCase);
      $('btn-back-to-studio-title').addEventListener('click', returnToStudioHub);
      $('btn-back-to-studio-hud').addEventListener('click', returnToStudioHub);

      $('studio-case-grid').innerHTML = STUDIO_CASES.map(c => `
        <article class="p-4 rounded-2xl bg-[#121829] border ${c.primary ? 'border-[#d4af37]/75' : 'border-white/10'} flex flex-col justify-between gap-3">
          <div class="space-y-1.5">
            <span class="inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${escapeHtml(c.tierCls || '')}">${escapeHtml(c.tier)}</span>
            <h3 class="font-cinzel font-bold text-lg text-[#f3d98b]">${escapeHtml(c.title)}</h3>
            <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(c.theme)}</p>
          </div>
          <div class="pt-2 border-t border-white/10 flex justify-end">
            <button type="button" data-st-case="${escapeHtml(c.id)}" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${c.primary ? 'bg-[#d4af37] hover:bg-[#e5c258] text-[#0b0e17]' : 'bg-white/5 hover:bg-white/15 text-slate-200 border border-white/15'}">${escapeHtml(c.action)}</button>
          </div>
        </article>`).join('');

      function openInteractiveCase(caseId) {
        const c = caseManager ? caseManager.getCase(caseId) : null;
        if (!c || !Array.isArray(c.stances)) {
          showQuickToast('Không tìm thấy dữ liệu vụ án tương tác.');
          return;
        }
        const caseCodexMap = {
          galileo: ['Thuyết nhật tâm'],
          antigone: ['Nomos vs. Physis', 'Bất tuân dân sự'],
          ai_ethics: ['Hộp đen thuật toán']
        };
        (caseCodexMap[caseId] || []).forEach(kw => {
          if (typeof unlockCodex === 'function') unlockCodex(kw);
        });
        const stage = $('studio-galileo-stage');
        show(stage);
        hide($('studio-galileo-counter'));
        hide($('studio-galileo-verdict'));

        const titleEl = stage.querySelector('h2');
        const badgeEl = stage.querySelector('.uppercase.tracking-widest');
        if (titleEl) titleEl.textContent = c.title;
        if (badgeEl && c.headerBadge) badgeEl.textContent = c.headerBadge;

        const asideEl = stage.querySelector('aside');
        if (asideEl) {
          const safeSources = (c.sources || []).filter(s => s && isSafeExternalUrl(s.url));
          const claimItems = Array.isArray(c.claimEvidence) && c.claimEvidence.length
            ? c.claimEvidence.map(ev => {
                const tagCls = ev.tag === 'FACT' ? 'lbl-fact' : (ev.tag === 'DISPUTED' ? 'lbl-disputed' : 'lbl-interp');
                const linkHtml = ev.sourceUrl && isSafeExternalUrl(ev.sourceUrl)
                  ? ` <a href="${escapeHtml(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="text-cyan-300 hover:underline">[Xem nguồn]</a>`
                  : '';
                return `<div class="space-y-0.5"><p class="text-slate-200 leading-relaxed"><span class="acad-badge ${tagCls}">[${escapeHtml(ev.tag || 'FACT')}]</span> ${formatSafeMarkdown(ev.claim || '')}</p><p class="text-[10.5px] text-slate-400 leading-relaxed">↳ Bằng chứng: ${formatSafeMarkdown(ev.evidence || '')}${linkHtml}</p></div>`;
              }).join('')
            : `<p class="text-slate-300 leading-relaxed"><span class="acad-badge lbl-fact">[FACT]</span> ${formatSafeMarkdown(c.factSummary || '')}</p><p class="text-slate-300 leading-relaxed"><span class="acad-badge lbl-disputed">[DISPUTED]</span> ${formatSafeMarkdown(c.disputedSummary || '')}</p>`;
          asideEl.innerHTML = `
            <div class="font-bold text-cyan-300 uppercase text-[11px]">📚 Hồ Sơ Mệnh Đề &amp; Bằng Chứng Nguồn</div>
            <div class="space-y-2">${claimItems}</div>
            <div class="pt-2 border-t border-white/10 space-y-1.5 text-[11px]">
              <div class="text-[10px] font-bold uppercase text-slate-400">Gợi ý nguồn sơ cấp / học thuật để tự đối chiếu</div>
              ${safeSources.map(s => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="block text-cyan-300 hover:underline">${escapeHtml(s.label)}</a>`).join('')}
              ${c.editionFooter ? `<div class="pt-1 text-[10px] text-slate-400">${formatSafeMarkdown(c.editionFooter)}</div>` : ''}
            </div>`;
        }

        $('studio-galileo-prompt').innerHTML = `<div class="text-[11px] font-bold uppercase text-[#f3d98b]">${escapeHtml(c.promptTitle || 'Vòng 1/2 — Nêu lập trường')}</div><p class="font-cormorant italic text-lg text-[#fff8e1]">${escapeHtml(c.promptQuote || '')}</p>`;
        const box = $('studio-galileo-choices');
        box.innerHTML = '';
        c.stances.forEach((st, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'w-full text-left p-3 rounded-xl bg-[#161f36] hover:bg-[#1f2c4a] border border-[#d4af37]/45 text-xs sm:text-sm text-[#f7f3e8] cursor-pointer';
          btn.textContent = `${String.fromCharCode(65 + i)}. ${st.label}`;
          btn.addEventListener('click', () => {
            show($('studio-galileo-counter'));
            $('studio-galileo-counter').innerHTML = `<div class="font-bold text-amber-300 text-[11px] uppercase">🔎 Giả định: <span class="font-normal text-amber-100">${escapeHtml(st.premise)}</span></div><div class="text-rose-100 pt-1">⚡ ${escapeHtml(st.counter)}</div>`;
            box.innerHTML = '';
            st.r2.forEach(opt => {
              const b2 = document.createElement('button');
              b2.type = 'button';
              b2.className = 'w-full text-left p-3 rounded-xl bg-[#161f36] hover:bg-[#1f2c4a] border border-sky-400/45 text-xs sm:text-sm text-[#f7f3e8] cursor-pointer';
              b2.textContent = opt.label;
              b2.addEventListener('click', () => {
                const renderFinalVerdict = (r3Choice) => {
                  box.innerHTML = '';
                  show($('studio-galileo-verdict'));
                  const journeyHtml = r3Choice
                    ? `<div class="mb-2.5 p-2.5 rounded-lg bg-[#0b0e17]/80 border border-white/10 text-[11px] space-y-1"><div class="font-bold text-[#f3d98b] uppercase">🧭 Hành trình lập trường 3 vòng</div><div class="text-slate-300">1. Ban đầu: ${escapeHtml(st.label)}</div><div class="text-sky-200">2. Sau phản vấn: ${escapeHtml(opt.label)}</div><div class="text-emerald-200">3. Thử thách giới hạn (${escapeHtml(r3Choice.shiftTag || 'Tổng hợp')}): ${escapeHtml(r3Choice.label)}</div></div>`
                    : '';
                  const finalText = r3Choice
                    ? `${opt.verdict} — Ở Vòng 3: ${r3Choice.verdict}`
                    : opt.verdict;
                  $('studio-galileo-verdict').innerHTML = `${journeyHtml}<div class="font-bold text-emerald-300">✦ Phản chiếu định tính</div><p class="text-emerald-100">${escapeHtml(finalText)}</p><div class="mt-2.5 flex flex-wrap gap-2"><button type="button" id="btn-st-case-retry" class="px-3 py-1.5 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold text-xs cursor-pointer">↺ Thử lập trường khác</button><button type="button" id="btn-st-case-elenchus" class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs cursor-pointer">⚡ Luyện tiếp trong Elenchus 7 bước</button><button type="button" id="btn-st-case-share" class="px-3 py-1.5 rounded-lg bg-emerald-900/70 hover:bg-emerald-800/80 border border-emerald-400/45 text-emerald-100 font-bold text-xs cursor-pointer">🔗 Chia sẻ link thử thách</button></div>`;
                  $('btn-st-case-retry').addEventListener('click', () => openInteractiveCase(caseId));
                  if ($('btn-st-case-share') && window.ATHENS_OPEN_SHARE) {
                    $('btn-st-case-share').addEventListener('click', async () => {
                      const shareUrl = window.ATHENS_OPEN_SHARE.buildShareUrl({ caseId });
                      const copied = await window.ATHENS_OPEN_SHARE.copyShareLink(shareUrl);
                      showQuickToast(copied ? '🔗 Đã sao chép link thử thách vụ án để gửi bạn bè!' : shareUrl);
                    });
                  }
                  $('btn-st-case-elenchus').addEventListener('click', () => {
                    openSocratesCase();
                    const prefill = String(c.promptQuote || c.title || '').replace(/^[“"]|[”"]$/g, '');
                    if (typeof setElenchusMode === 'function') setElenchusMode('full');
                    if (typeof openFreeElenchusRoom === 'function') openFreeElenchusRoom(c.title, prefill);
                    else if (typeof openModal === 'function') openModal('modal-ai');
                    const inp = $('ai-input');
                    if (inp) {
                      inp.value = prefill;
                      inp.focus();
                    }
                    showQuickToast(`Đã nạp vụ án “${c.title}” vào Phòng Elenchus 7 bước!`);
                  });
                };

                if (c.round3Challenge && Array.isArray(c.round3Challenge.choices) && c.round3Challenge.choices.length) {
                  $('studio-galileo-counter').innerHTML = `<div class="font-bold text-emerald-300 text-[11px] uppercase">✓ Phản hồi Vòng 2</div><div class="text-emerald-100 text-xs pb-2 border-b border-white/10">${escapeHtml(opt.verdict)}</div><div class="font-bold text-amber-300 text-[11px] uppercase pt-2">🔥 ${escapeHtml(c.round3Challenge.title || 'Vòng 3/3 — Thử thách Phản ví dụ')}</div><div class="text-amber-100 pt-1 text-xs sm:text-sm">${escapeHtml(c.round3Challenge.prompt || '')}</div>`;
                  box.innerHTML = '';
                  c.round3Challenge.choices.forEach((r3Opt) => {
                    const b3 = document.createElement('button');
                    b3.type = 'button';
                    b3.className = 'w-full text-left p-3 rounded-xl bg-[#161f36] hover:bg-[#1f2c4a] border border-emerald-400/45 text-xs sm:text-sm text-[#f7f3e8] cursor-pointer';
                    b3.textContent = r3Opt.label;
                    b3.addEventListener('click', () => renderFinalVerdict(r3Opt));
                    box.appendChild(b3);
                  });
                } else {
                  renderFinalVerdict(null);
                }
              });
              box.appendChild(b2);
            });
          });
          box.appendChild(btn);
        });
        stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      $('btn-studio-close-galileo').addEventListener('click', () => hide($('studio-galileo-stage')));
      $('studio-case-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-st-case]');
        if (!btn) return;
        const id = btn.dataset.stCase;
        if (id === 'socrates') openSocratesCase();
        else openInteractiveCase(id);
      });

      /* KHO TÌNH HUỐNG TƯ DUY */
      const scenarioCatalog = window.ATHENS_SCENARIO_CATALOG;
      let activeScenarioCat = 'all';
      function renderScenariosLibrary() {
        const filterBox = $('studio-scenario-filters');
        const gridBox = $('studio-scenario-grid');
        if (!scenarioCatalog || !filterBox || !gridBox) return;
        const cats = scenarioCatalog.getCategories();
        filterBox.innerHTML = cats.map(c => `
          <button type="button" data-sc-cat="${c.id}" class="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer border ${activeScenarioCat === c.id ? 'bg-sky-500/25 border-sky-400 text-sky-100' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}">${escapeHtml(c.label)}</button>`).join('');
        const items = scenarioCatalog.filterByCategory(activeScenarioCat);
        gridBox.innerHTML = items.map(sc => `
          <article class="p-3.5 rounded-xl bg-[#0b0e17] border border-white/10 flex flex-col justify-between gap-2.5">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-200 border border-sky-400/35">${escapeHtml(sc.categoryLabel)}</span>
                <span class="text-[10px] text-slate-400">${escapeHtml(sc.difficulty)} · Trọng tâm: ${escapeHtml(sc.focusDimension)}</span>
              </div>
              <h3 class="font-bold text-sm text-[#f3d98b]">${escapeHtml(sc.title)}</h3>
              <p class="text-xs text-slate-300 leading-relaxed italic">“${escapeHtml(sc.claimPrompt)}”</p>
              ${sc.targetConcept ? `<div class="text-[10.5px] text-amber-200/95"><span class="font-semibold text-[#f3d98b]">Khái niệm mục tiêu:</span> ${escapeHtml(sc.targetConcept)}</div>` : ''}
              ${sc.starterCounterexample ? `<details class="text-[11px] text-slate-400 pt-1"><summary class="cursor-pointer text-cyan-300 hover:underline select-none">💡 Xem gợi ý phản ví dụ tham khảo</summary><p class="mt-1 pl-2 border-l border-cyan-400/40 text-slate-300 leading-relaxed">${escapeHtml(sc.starterCounterexample)}</p></details>` : ''}
            </div>
            <div class="pt-2 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
              ${sc.relatedSourceId ? `<button type="button" data-inspect-scenario-src="${escapeHtml(sc.relatedSourceId)}" data-inspect-scenario-title="${escapeHtml(sc.title)}" class="px-2.5 py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-400/40 text-cyan-200 font-semibold text-[11px] cursor-pointer">📚 Nguồn đối chiếu</button>` : '<span></span>'}
              <div class="flex items-center gap-1.5"><button type="button" data-share-scenario="${sc.id}" title="Sao chép link thử thách tình huống này" class="px-2.5 py-1.5 rounded-lg bg-emerald-950/65 hover:bg-emerald-900/75 border border-emerald-400/40 text-emerald-200 font-semibold text-[11px] cursor-pointer">🔗 Chia sẻ</button><button type="button" data-launch-scenario="${sc.id}" class="px-3 py-1.5 rounded-lg bg-[#d4af37]/90 hover:bg-[#e5c258] text-[#0b0e17] font-bold text-[11px] cursor-pointer">⚡ Luyện trong Elenchus 7 bước</button></div>
            </div>
          </article>`).join('');
      }
      if ($('studio-scenario-filters')) {
        $('studio-scenario-filters').addEventListener('click', (e) => {
          const btn = e.target.closest('[data-sc-cat]');
          if (!btn) return;
          activeScenarioCat = btn.dataset.scCat;
          renderScenariosLibrary();
        });
      }
      if ($('studio-scenario-grid')) {
        $('studio-scenario-grid').addEventListener('click', (e) => {
          const srcBtn = e.target.closest('[data-inspect-scenario-src]');
          if (srcBtn && typeof openAcademicInspector === 'function') {
            openAcademicInspector({
              title: srcBtn.dataset.inspectScenarioTitle || 'Nguồn học thuật đối chiếu',
              sourceIds: [srcBtn.dataset.inspectScenarioSrc],
              labelKeys: ['interpretation']
            });
            return;
          }
          const shareBtn = e.target.closest('[data-share-scenario]');
          if (shareBtn && window.ATHENS_OPEN_SHARE) {
            const shareUrl = window.ATHENS_OPEN_SHARE.buildShareUrl({ scenarioId: shareBtn.dataset.shareScenario });
            window.ATHENS_OPEN_SHARE.copyShareLink(shareUrl).then((copied) => {
              showQuickToast(copied ? '🔗 Đã sao chép link tình huống để gửi bạn bè cùng tranh luận!' : shareUrl);
            });
            return;
          }
          const btn = e.target.closest('[data-launch-scenario]');
          if (!btn || !scenarioCatalog) return;
          const sc = scenarioCatalog.getById(btn.dataset.launchScenario);
          if (!sc) return;
          openSocratesCase();
          if (typeof setElenchusMode === 'function') setElenchusMode('full');
          if (typeof openFreeElenchusRoom === 'function') openFreeElenchusRoom(sc.title, sc.claimPrompt);
          else if (typeof openModal === 'function') openModal('modal-ai');
          const inp = $('ai-input');
          if (inp) {
            inp.value = sc.claimPrompt;
            inp.focus();
          }
          showQuickToast(`Đã nạp tình huống “${sc.title}” vào Phòng Elenchus 7 bước!`);
        });
      }
      renderScenariosLibrary();

      /* HỒ SƠ TIẾN BỘ THEO THỜI GIAN */
      function renderTimelinePanel() {
        const tl = window.ATHENS_PROGRESS_TIMELINE;
        const sumBox = $('studio-timeline-summary');
        const listBox = $('studio-timeline-list');
        if (!tl || !sumBox || !listBox) return;
        const history = tl.getHistory();
        const trend = tl.computeTrendSummary(history);
        const radarSvg = typeof tl.buildRadarChartSvg === 'function' ? tl.buildRadarChartSvg(history) : '';
        let adaptiveHtml = '';
        if (typeof tl.getAdaptiveRecommendation === 'function') {
          const allSc = scenarioCatalog && typeof scenarioCatalog.getAll === 'function' ? scenarioCatalog.getAll() : [];
          const rec = tl.getAdaptiveRecommendation(allSc);
          if (rec && rec.hasData) {
            const weakChips = (rec.weakestDims || []).map(d => `<span class="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[10.5px] font-semibold">${escapeHtml(d.label)}</span>`).join(' ');
            const recBtn = rec.recommendedScenario
              ? `<button type="button" data-launch-adaptive-scenario="${escapeHtml(rec.recommendedScenario.id)}" class="mt-2 px-3 py-1.5 rounded-lg bg-[#d4af37] hover:bg-[#e5c258] text-[#0b0e17] font-bold text-[11px] cursor-pointer">⚡ Luyện ngay: ${escapeHtml(rec.recommendedScenario.title)}</button>`
              : '';
            adaptiveHtml = `<div class="mt-3 p-3 rounded-xl bg-[#0b0e17]/80 border border-amber-400/30 text-xs space-y-1.5"><div class="flex items-center justify-between gap-2 flex-wrap"><span class="font-bold text-[#f3d98b]">🎯 Gợi ý luyện tập thích ứng (Phương án 2)</span><div class="flex flex-wrap gap-1">${weakChips}</div></div><p class="text-slate-200 leading-relaxed">${escapeHtml(rec.microDrill || '')}</p><p class="text-[11px] text-cyan-200/90">${escapeHtml(rec.srs && rec.srs.message || '')}</p>${recBtn}</div>`;
          }
        }
        sumBox.innerHTML = `<div class="font-semibold text-emerald-200">${escapeHtml(trend.summaryText)}</div>${radarSvg}${adaptiveHtml}`;
        const adaptBtn = sumBox.querySelector('[data-launch-adaptive-scenario]');
        if (adaptBtn && scenarioCatalog) {
          adaptBtn.addEventListener('click', () => {
            const sc = scenarioCatalog.getById(adaptBtn.dataset.launchAdaptiveScenario);
            if (!sc) return;
            openSocratesCase();
            if (typeof setElenchusMode === 'function') setElenchusMode('full');
            if (typeof openFreeElenchusRoom === 'function') openFreeElenchusRoom(sc.title, sc.claimPrompt);
            else if (typeof openModal === 'function') openModal('modal-ai');
            const inp = $('ai-input');
            if (inp) { inp.value = sc.claimPrompt; inp.focus(); }
            showQuickToast(`🎯 Đã nạp bài luyện thích ứng “${sc.title}” vào Phòng Elenchus 7 bước!`);
          });
        }
        if (!history.length) {
          listBox.innerHTML = '<p class="text-xs text-slate-400 italic">Chưa có bản ghi lịch sử nào.</p>';
          return;
        }
        listBox.innerHTML = history.slice(-6).reverse().map(item => `
          <div class="p-3 rounded-xl bg-[#0b0e17] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div class="space-y-0.5 min-w-0">
              <div class="font-bold text-[#f3d98b] truncate">${escapeHtml(item.topic)}</div>
              <div class="text-[11px] text-slate-400">${escapeHtml(item.recordedAt.slice(0, 16).replace('T', ' '))} UTC · ${item.completedSteps}/7 bước · Ngụy biện phát hiện: ${item.fallacyCount}</div>
            </div>
            <div class="flex items-center gap-1.5 flex-shrink-0">
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold text-[11px]">${item.strongDims}/7 Vững</span>
            </div>
          </div>`).join('');
      }
      if ($('btn-timeline-record-now')) {
        $('btn-timeline-record-now').addEventListener('click', () => {
          const tl = window.ATHENS_PROGRESS_TIMELINE;
          if (!tl || typeof evaluateElenchusThinking !== 'function') return;
          const report = evaluateElenchusThinking(getElenchusSession());
          if (report.evaluatedDimsCount === 0) {
            showQuickToast('Hãy nhập ít nhất Bước 1 trong Phòng Elenchus trước khi lưu mốc tiến bộ.');
            return;
          }
          tl.recordFromEvalReport(report, { caseId: 'socrates' });
          renderTimelinePanel();
          notifyCloudLocalMutation('timeline');
          showQuickToast('📈 Đã lưu mốc tiến bộ mới vào Hồ Sơ Theo Thời Gian!');
        });
      }
      refreshStudioTimelineUI = renderTimelinePanel;
      renderTimelinePanel();

      /* PHƯƠNG ÁN 3: NHẬP MÔN 30 GIÂY & MỞ THẲNG THỬ THÁCH QUA URL (?case= / ?scenario=) */
      const ONBOARD_KEY = 'athens_onboarding_dismissed_v1';
      const onboardEl = $('studio-onboarding-banner');
      if (onboardEl) {
        try {
          if (localStorage.getItem(ONBOARD_KEY) === '1') hide(onboardEl);
        } catch (err) { diagLog('onboarding', err); }
        if ($('btn-onboard-dismiss')) {
          $('btn-onboard-dismiss').addEventListener('click', () => {
            hide(onboardEl);
            try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (err) { diagLog('onboarding', err); }
          });
        }
        if ($('btn-onboard-socrates')) {
          $('btn-onboard-socrates').addEventListener('click', () => openSocratesCase());
        }
        if ($('btn-onboard-galileo')) {
          $('btn-onboard-galileo').addEventListener('click', () => openInteractiveCase('galileo'));
        }
        if ($('btn-onboard-elenchus')) {
          $('btn-onboard-elenchus').addEventListener('click', () => {
            openSocratesCase();
            if (typeof setElenchusMode === 'function') setElenchusMode('full');
            if (typeof openFreeElenchusRoom === 'function') openFreeElenchusRoom('Tự luyện Elenchus 7 bước', '');
            else if (typeof openModal === 'function') openModal('modal-ai');
          });
        }
      }

      if (window.ATHENS_OPEN_SHARE && typeof window.ATHENS_OPEN_SHARE.parseShareParams === 'function') {
        const shared = window.ATHENS_OPEN_SHARE.parseShareParams(window.location.search);
        if (shared.scenarioId && scenarioCatalog) {
          const sc = scenarioCatalog.getById(shared.scenarioId);
          if (sc) {
            openSocratesCase();
            if (typeof setElenchusMode === 'function') setElenchusMode('full');
            if (typeof openFreeElenchusRoom === 'function') openFreeElenchusRoom(sc.title, sc.claimPrompt);
            const inp = $('ai-input');
            if (inp) inp.value = sc.claimPrompt;
            showQuickToast(`🔗 Đã mở thử thách được chia sẻ: “${sc.title}”`);
          }
        } else if (shared.caseId) {
          if (shared.caseId === 'socrates') openSocratesCase();
          else if (caseManager && caseManager.getCase(shared.caseId)) openInteractiveCase(shared.caseId);
        }
      }
    }
    /* ==================== KHỞI TẠO CÁC MODULE ENGINE ĐÃ TÁCH (PHƯƠNG ÁN 1) ==================== */
    const ThinkingCardEngine = typeof window.ATHENS_CREATE_THINKING_CARD_ENGINE === 'function'
      ? window.ATHENS_CREATE_THINKING_CARD_ENGINE({
          $, openModal, closeModal, showQuickToast, state,
          getElenchusSession, evaluateElenchusThinking,
          getCodexData: () => codexData,
          diagLog
        })
      : { bindEvents() {} };

    const PWAEngine = typeof window.ATHENS_CREATE_PWA_ENGINE === 'function'
      ? window.ATHENS_CREATE_PWA_ENGINE({
          $, show, openModal, closeModal, showQuickToast, diagLog
        })
      : { init() {} };

    const CloudBackendEngine = typeof window.ATHENS_CREATE_CLOUD_BACKEND_ENGINE === 'function'
      ? window.ATHENS_CREATE_CLOUD_BACKEND_ENGINE({
          $, ACTS, SAVE_SCHEMA_VERSION, askConfirm, audio,
          buildPreferencesObject, buildProgressCore, closeModal, hide,
          hydrateJourneyFromSave, isPlainObject, loadAct, openModal,
          persistence,
          getRefreshStudioTimelineUI: () => refreshStudioTimelineUI,
          savePreferences, saveProgress, setColorTheme, show,
          showQuickToast, state, syncAudioUI, syncDisplayModeUI,
          syncTitleResumeButton, updateCodexBadges, validateAndMigrateSave,
          diagLog
        })
      : { init() {}, session: null, renderUI() {}, pushProgress: async () => false };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { initApp(); initStudioHub(); ThinkingCardEngine.bindEvents(); PWAEngine.init(); CloudBackendEngine.init(); });
    else { initApp(); initStudioHub(); ThinkingCardEngine.bindEvents(); PWAEngine.init(); CloudBackendEngine.init(); }
  })();
