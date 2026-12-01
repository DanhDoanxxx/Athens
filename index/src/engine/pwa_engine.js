/**
 * ATHENS Studio — Động cơ PWA (Offline Service Worker & Cài đặt Ứng dụng)
 * Phương án 1: Tách thành module độc lập từ src/app.js và hỗ trợ thông báo cập nhật SW.
 */
(function (global) {
  'use strict';

  global.ATHENS_CREATE_PWA_ENGINE = function createPWAEngine(deps) {
    const {
      $,
      show,
      openModal,
      closeModal,
      showQuickToast,
      diagLog
    } = deps;

    const PWAEngine = {
      deferredPrompt: null,
      init() {
        // Register Service Worker safely on HTTPS or localhost (never breaks Canvas srcdoc or file://)
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
          navigator.serviceWorker.register('./sw.js').then(() => {
            const st = $('pwa-status-pill');
            if (st) st.textContent = '✅ Service Worker đã kích hoạt · Có thể mở chơi Offline không cần mạng!';
          }).catch((err) => { diagLog('pwa_engine', err); });
        }
        window.addEventListener('beforeinstallprompt', (e) => {
          e.preventDefault();
          this.deferredPrompt = e;
          const nativeBtn = $('btn-pwa-native-install');
          if (nativeBtn) show(nativeBtn);
        });
        if ($('btn-studio-pwa')) {
          $('btn-studio-pwa').addEventListener('click', () => openModal('modal-pwa'));
        }
        if ($('close-pwa')) $('close-pwa').addEventListener('click', () => closeModal('modal-pwa'));
        if ($('btn-pwa-ok')) $('btn-pwa-ok').addEventListener('click', () => closeModal('modal-pwa'));
        if ($('modal-pwa')) $('modal-pwa').addEventListener('click', (e) => { if (e.target === $('modal-pwa')) closeModal('modal-pwa'); });
        if ($('btn-pwa-native-install')) {
          $('btn-pwa-native-install').addEventListener('click', async () => {
            if (!this.deferredPrompt) return;
            this.deferredPrompt.prompt();
            try {
              const choice = await this.deferredPrompt.userChoice;
              if (choice && choice.outcome === 'accepted') {
                showQuickToast('Đang cài ATHENS 399 lên màn hình chính!');
                closeModal('modal-pwa');
              }
            } catch (err) { diagLog('pwa_engine', err); }
            this.deferredPrompt = null;
          });
        }
      }
    };

    return PWAEngine;
  };
})(typeof window !== 'undefined' ? window : globalThis);
