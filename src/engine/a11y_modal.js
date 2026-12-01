/**
 * ATHENS Studio — Quản lý Khả năng Truy cập Modal (WAI-ARIA Focus Trap & Skip Link)
 * Phương án 1: Giữ tiêu điểm bàn phím (Tab / Shift+Tab) trong hộp thoại đang mở và trả focus an toàn.
 */
(function (global) {
  'use strict';

  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  function isVisibleEl(el) {
    if (!el || el.hidden) return false;
    if (typeof el.getAttribute === 'function' && el.getAttribute('aria-hidden') === 'true') return false;
    if (el.classList && (el.classList.contains('hidden') || el.classList.contains('overlay-hidden'))) return false;
    if (typeof el.offsetParent !== 'undefined' && typeof getComputedStyle === 'function') {
      try {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      } catch (_) {}
    }
    return true;
  }

  function getFocusableElements(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return [];
    const list = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
    return list.filter((el) => {
      if (!isVisibleEl(el)) return false;
      let p = el.parentElement;
      while (p && p !== container) {
        if (p.classList && (p.classList.contains('hidden') || p.classList.contains('overlay-hidden'))) return false;
        p = p.parentElement;
      }
      return true;
    });
  }

  const stack = [];
  let keydownBound = false;

  function getActiveTrap() {
    for (let i = stack.length - 1; i >= 0; i--) {
      const entry = stack[i];
      if (entry && entry.modalEl && isVisibleEl(entry.modalEl)) {
        return entry;
      }
    }
    return null;
  }

  function handleKeydown(e) {
    if (!e || e.key !== 'Tab') return;
    const active = getActiveTrap();
    if (!active) return;

    const focusables = getFocusableElements(active.modalEl);
    if (!focusables.length) {
      e.preventDefault();
      if (typeof active.modalEl.focus === 'function') {
        if (!active.modalEl.hasAttribute('tabindex')) active.modalEl.setAttribute('tabindex', '-1');
        active.modalEl.focus();
      }
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const current = typeof document !== 'undefined' ? document.activeElement : null;

    if (e.shiftKey) {
      if (!current || current === first || !active.modalEl.contains(current)) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (!current || current === last || !active.modalEl.contains(current)) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  const A11yModal = {
    FOCUSABLE_SELECTOR,
    getFocusableElements,

    init() {
      if (!keydownBound && typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('keydown', handleKeydown, true);
        keydownBound = true;
      }
    },

    activateTrap(modalEl, triggerEl) {
      if (!modalEl) return false;
      this.init();
      const idx = stack.findIndex((item) => item.modalEl === modalEl);
      if (idx !== -1) stack.splice(idx, 1);
      const returnFocusTo = triggerEl || (typeof document !== 'undefined' ? document.activeElement : null);
      stack.push({ modalEl, returnFocusTo });
      return true;
    },

    deactivateTrap(modalEl) {
      if (!modalEl) return false;
      const idx = stack.findIndex((item) => item.modalEl === modalEl);
      if (idx === -1) return false;
      const [removed] = stack.splice(idx, 1);
      if (
        stack.length === 0 &&
        removed &&
        removed.returnFocusTo &&
        typeof removed.returnFocusTo.focus === 'function' &&
        typeof document !== 'undefined' &&
        document.contains(removed.returnFocusTo)
      ) {
        try {
          removed.returnFocusTo.focus({ preventScroll: true });
        } catch (_) {
          removed.returnFocusTo.focus();
        }
      }
      return true;
    },

    getStackDepth() {
      return stack.length;
    },

    _handleKeydownForTest: handleKeydown
  };

  global.ATHENS_A11Y = A11yModal;
})(typeof window !== 'undefined' ? window : globalThis);
