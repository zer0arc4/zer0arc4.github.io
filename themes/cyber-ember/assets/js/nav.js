(function () {
  'use strict';

  function updateHeaderOffset() {
    const header = document.getElementById('site-header');
    const height = header ? header.offsetHeight : 64;
    document.documentElement.style.setProperty('--header-offset', `${height + 16}px`);
  }

  function init() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    updateHeaderOffset();
    window.addEventListener('resize', updateHeaderOffset, { passive: true });

    function setMenuOpen(open) {
      if (!menuBtn || !mobileMenu) return;
      menuBtn.setAttribute('aria-expanded', String(open));
      mobileMenu.classList.toggle('hidden', !open);
      const openIcon = menuBtn.querySelector('.menu-icon-open');
      const closeIcon = menuBtn.querySelector('.menu-icon-close');
      if (openIcon && closeIcon) {
        openIcon.classList.toggle('hidden', open);
        closeIcon.classList.toggle('hidden', !open);
      }
      requestAnimationFrame(updateHeaderOffset);
    }

    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener('click', () => {
        const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!isExpanded);
      });

      mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
          setMenuOpen(false);
          menuBtn.focus();
        }
      });
    }

    document.querySelectorAll('[data-search-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMenuOpen(false);
        window.dispatchEvent(new CustomEvent('open-search'));
      });
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen(false);
        window.dispatchEvent(new CustomEvent('open-search'));
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
