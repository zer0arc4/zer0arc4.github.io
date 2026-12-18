(function () {
  'use strict';

  const DEFAULT_OFFSET = 88;

  function getHeaderOffset() {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--header-offset').trim();
    if (value) {
      const parsed = parseFloat(value);
      if (!Number.isNaN(parsed)) {
        return value.endsWith('rem') ? parsed * 16 : parsed;
      }
    }
    const header = document.getElementById('site-header');
    return header ? header.offsetHeight + 16 : DEFAULT_OFFSET;
  }

  function scrollToHeading(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const offset = getHeaderOffset();
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  function init() {
    const tocContainers = document.querySelectorAll('.toc-content');
    if (!tocContainers.length) return;

    const headings = Array.from(document.querySelectorAll('.prose-ember :is(h2, h3, h4, h5, h6)[id]'));
    const allLinks = Array.from(document.querySelectorAll('.toc-content a[href^="#"]'));
    const progressEl = document.querySelector('[data-toc-progress]');
    const counterEl = document.querySelector('[data-toc-counter]');
    const mobileCurrentLabel = document.querySelector('[data-toc-current-label]');
    const totalSections = headings.length;

    let currentActiveId = '';

    function setActiveLink(id) {
      if (!id || id === currentActiveId) return;
      currentActiveId = id;

      let activeTitle = '';
      allLinks.forEach((link) => {
        const linkId = link.getAttribute('href').slice(1);
        const isActive = linkId === id;
        link.classList.toggle('toc-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'true');
          if (!activeTitle) activeTitle = link.textContent.trim();
          const sidebarScroll = link.closest('.toc-scroll');
          if (sidebarScroll) {
            const linkRect = link.getBoundingClientRect();
            const scrollRect = sidebarScroll.getBoundingClientRect();
            if (linkRect.top < scrollRect.top || linkRect.bottom > scrollRect.bottom) {
              link.scrollIntoView({ block: 'nearest' });
            }
          }
        } else {
          link.removeAttribute('aria-current');
        }
      });

      const activeIdx = headings.findIndex((h) => h.id === id);
      if (counterEl && totalSections > 0 && activeIdx >= 0) {
        counterEl.textContent = `${activeIdx + 1} / ${totalSections}`;
      }
      if (mobileCurrentLabel && activeTitle) {
        mobileCurrentLabel.textContent = activeTitle;
      }
    }

    function updateScrollState() {
      const article = document.querySelector('.prose-ember');
      if (progressEl && article) {
        const rect = article.getBoundingClientRect();
        const totalScrollable = Math.max(1, article.offsetHeight - window.innerHeight * 0.5);
        const scrolled = Math.min(totalScrollable, Math.max(0, -rect.top + getHeaderOffset()));
        const pct = Math.round((scrolled / totalScrollable) * 100);
        progressEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      }

      if (!headings.length) return;
      const threshold = getHeaderOffset() + 28;
      let active = headings[0].id;
      for (let i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= threshold) {
          active = headings[i].id;
        } else {
          break;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 16) {
        active = headings[headings.length - 1].id;
      }
      setActiveLink(active);
    }

    tocContainers.forEach((toc) => {
      toc.addEventListener('click', (event) => {
        const link = event.target.closest('.toc-content a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute('href').slice(1);
        if (!id || !document.getElementById(id)) return;

        event.preventDefault();
        scrollToHeading(id);
        setActiveLink(id);

        if (window.history.replaceState) {
          window.history.replaceState(null, '', `#${id}`);
        }

        const mobileToc = link.closest('[data-toc-mobile]');
        if (mobileToc && mobileToc.open) {
          mobileToc.open = false;
        }
      });
    });

    if (counterEl && totalSections > 0) {
      counterEl.textContent = `1 / ${totalSections}`;
    }

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            updateScrollState();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      requestAnimationFrame(() => {
        scrollToHeading(id);
        setActiveLink(id);
      });
    } else {
      updateScrollState();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
