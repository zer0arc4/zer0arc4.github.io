(function () {
  'use strict';

  let pagefind = null;
  let pagefindError = null;
  let lastFocusedEl = null;
  let activeIndex = -1;
  let searchSeq = 0;
  let currentQuery = '';

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function safeExcerptHtml(rawHtml) {
    if (!rawHtml) return '';
    const tpl = document.createElement('template');
    tpl.innerHTML = rawHtml;
    const out = document.createDocumentFragment();
    tpl.content.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        out.appendChild(document.createTextNode(node.textContent || ''));
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'MARK') {
        const mark = document.createElement('mark');
        mark.textContent = node.textContent || '';
        out.appendChild(mark);
      } else {
        out.appendChild(document.createTextNode(node.textContent || ''));
      }
    });
    const wrap = document.createElement('span');
    wrap.appendChild(out);
    return wrap.innerHTML;
  }

  function getPageContext() {
    const ds = document.body.dataset;
    const section = (ds.pageSection || '').toLowerCase();
    const kind = (ds.pageKind || '').toLowerCase();
    const platform = ds.pagePlatform || '';
    const topic = ds.pageTopic || '';
    const url = ds.pageUrl || window.location.pathname;

    if (kind === '404') {
      return {
        section,
        platform: '',
        contextLabel: 'Route Recovery',
        placeholder: 'Search writeups, projects, and notes...',
        emptyPrompt: 'Find the page you were looking for across writeups, projects, and notes.',
      };
    }

    if (section === 'writeups') {
      return {
        section: 'writeups',
        platform,
        contextLabel: platform ? `Writeups / ${platform}` : 'Writeups',
        placeholder: platform
          ? `Search ${platform} writeups and portfolio...`
          : 'Search writeups, CVEs, and portfolio...',
        emptyPrompt: platform
          ? `Type a keyword to search ${platform} writeups first, or anything across the site.`
          : 'Type a machine name, CVE, tool, or technique to search writeups and site content.',
      };
    }

    if (section === 'projects') {
      return {
        section: 'projects',
        platform: '',
        contextLabel: 'Projects',
        placeholder: 'Search projects, tools, and portfolio...',
        emptyPrompt: 'Type a tool name, language, or keyword to search projects and site content.',
      };
    }

    if (section === 'notes') {
      return {
        section: 'notes',
        platform: '',
        contextLabel: topic ? `Notes / ${topic}` : 'Notes',
        placeholder: 'Search notes, commands, and portfolio...',
        emptyPrompt: 'Type a command, topic, or keyword to search study notes and site content.',
      };
    }

    const labelMap = {
      activity: 'Activity',
      about: 'About',
      contact: 'Contact',
      tags: 'Tags',
      platforms: 'Platforms',
      skills: 'Skills',
    };

    return {
      section,
      platform: '',
      contextLabel: labelMap[section] || (url === '/' ? 'All Site' : 'Search'),
      placeholder: 'Search writeups, projects, and notes...',
      emptyPrompt: 'Type a keyword to search across writeups, projects, notes, and pages.',
    };
  }

  async function ensurePagefind() {
    if (pagefind) return pagefind;
    if (pagefindError) throw pagefindError;
    try {
      const mod = await import('/pagefind/pagefind.js');
      if (typeof mod.init === 'function') {
        await mod.init();
      }
      pagefind = mod;
      return pagefind;
    } catch (err) {
      pagefindError = err;
      throw err;
    }
  }

  function createModal() {
    const overlay = document.createElement('div');
    overlay.id = 'search-modal';
    overlay.className = 'search-overlay hidden';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'search-modal-title');
    overlay.innerHTML = `
      <div class="search-panel geo-corners" role="document">
        <div class="search-panel-header">
          <div class="search-panel-title">
            <svg class="search-panel-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <h2 id="search-modal-title">Search</h2>
            <span class="search-context-pill" data-search-context></span>
          </div>
          <button type="button" id="search-close" class="search-close-btn" aria-label="Close search">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="search-input-wrap">
          <input
            type="search"
            id="search-query-input"
            class="search-query-input"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
            placeholder="Search..."
            aria-label="Search portfolio"
            aria-controls="search-results-region"
          >
          <button type="button" class="search-clear-btn hidden" data-search-clear aria-label="Clear search">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div id="search-results-region" class="search-panel-body" role="region" aria-live="polite" data-search-body></div>

        <div class="search-panel-footer">
          <span><kbd>Ctrl+K</kbd> open</span>
          <span><kbd>Esc</kbd> close</span>
          <span class="search-footer-count" data-search-count></span>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  function updateActiveItem(modal) {
    const items = Array.from(modal.querySelectorAll('.search-result-link'));
    if (!items.length) {
      activeIndex = -1;
      return;
    }
    if (activeIndex < 0) activeIndex = 0;
    if (activeIndex >= items.length) activeIndex = items.length - 1;

    items.forEach((el, idx) => {
      const selected = idx === activeIndex;
      el.classList.toggle('is-selected', selected);
      if (selected) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderPromptState(modal, ctx) {
    const body = modal.querySelector('[data-search-body]');
    const countEl = modal.querySelector('[data-search-count]');
    if (body) {
      body.innerHTML = `<p class="search-prompt-state">${escapeHtml(ctx.emptyPrompt)}</p>`;
    }
    if (countEl) countEl.textContent = '';
    activeIndex = -1;
  }

  function formatMetaLine(item) {
    const meta = item.meta || {};
    const filters = item.filters || {};
    const rawSection = (filters.section && filters.section[0]) || meta.section || '';
    const singular = { Writeups: 'Writeup', Projects: 'Project', Notes: 'Note', Pages: 'Page' }[rawSection] || rawSection;
    const detail = meta.platform || meta.topic || meta.status || '';
    const difficulty = meta.difficulty || '';
    return [singular, detail, difficulty].filter(Boolean).join(' · ');
  }

  function renderResults(modal, items, query) {
    const body = modal.querySelector('[data-search-body]');
    const countEl = modal.querySelector('[data-search-count]');
    if (!body) return;

    if (!items.length) {
      body.innerHTML = `
        <div class="search-empty-state">
          <p class="text-sm text-text-secondary">
            No results found for <span class="text-text-primary font-mono">"${escapeHtml(query)}"</span>.
          </p>
        </div>
      `;
      if (countEl) countEl.textContent = '0 results';
      activeIndex = -1;
      return;
    }

    body.innerHTML = `
      <ul class="search-results-list">
        ${items.map((item) => {
          const meta = item.meta || {};
          const title = meta.title || item.url;
          const cleanUrl = (item.url || '').replace(/index\.html$/, '');
          const metaLine = formatMetaLine(item);
          return `
            <li class="search-result-item">
              <a href="${escapeHtml(cleanUrl)}" class="search-result-link">
                <div class="search-result-header">
                  <span class="search-result-title">${escapeHtml(title)}</span>
                  ${metaLine ? `<span class="search-result-meta">${escapeHtml(metaLine)}</span>` : ''}
                </div>
                <p class="search-result-excerpt">${safeExcerptHtml(item.excerpt)}</p>
              </a>
            </li>
          `;
        }).join('')}
      </ul>
    `;

    if (countEl) {
      countEl.textContent = `${items.length} result${items.length === 1 ? '' : 's'}`;
    }
    activeIndex = 0;
    updateActiveItem(modal);
  }

  async function runSearch(modal, ctx) {
    const seq = ++searchSeq;
    const query = currentQuery.trim();
    const clearBtn = modal.querySelector('[data-search-clear]');
    const countEl = modal.querySelector('[data-search-count]');

    if (clearBtn) clearBtn.classList.toggle('hidden', currentQuery.length === 0);

    if (!query) {
      renderPromptState(modal, ctx);
      return;
    }

    if (countEl) countEl.textContent = 'Searching...';

    try {
      const pf = await ensurePagefind();
      if (seq !== searchSeq) return;

      const response = await pf.debouncedSearch(query, {}, 140);
      if (!response || seq !== searchSeq) return;

      const resolved = await Promise.all(
        (response.results || []).slice(0, 24).map((r) => r.data())
      );
      if (seq !== searchSeq) return;

      // Subtly prioritize items matching the user's current section or platform
      const ranked = resolved.slice().sort((a, b) => {
        const aSec = ((a.filters && a.filters.section && a.filters.section[0]) || '').toLowerCase();
        const bSec = ((b.filters && b.filters.section && b.filters.section[0]) || '').toLowerCase();
        const aPlat = ((a.meta && a.meta.platform) || '').toLowerCase();
        const bPlat = ((b.meta && b.meta.platform) || '').toLowerCase();

        if (ctx.platform) {
          const p = ctx.platform.toLowerCase();
          if (aPlat === p && bPlat !== p) return -1;
          if (bPlat === p && aPlat !== p) return 1;
        }
        if (ctx.section && ctx.section !== 'home') {
          if (aSec === ctx.section && bSec !== ctx.section) return -1;
          if (bSec === ctx.section && aSec !== ctx.section) return 1;
        }
        return 0;
      }).slice(0, 12);

      renderResults(modal, ranked, query);
    } catch {
      if (seq !== searchSeq) return;
      const body = modal.querySelector('[data-search-body]');
      if (body) {
        body.innerHTML = `<p class="search-prompt-state">Search index unavailable. Run <code class="font-mono text-xs text-ember-soft">npm run build</code> first.</p>`;
      }
      if (countEl) countEl.textContent = '';
    }
  }

  function bindModalEvents(modal) {
    if (modal.dataset.bound === 'true') return;
    modal.dataset.bound = 'true';

    const input = modal.querySelector('#search-query-input');
    const clearBtn = modal.querySelector('[data-search-clear]');
    const closeBtn = modal.querySelector('#search-close');

    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSearch();
    });

    if (input) {
      input.addEventListener('input', () => {
        currentQuery = input.value;
        runSearch(modal, modal._ctx);
      });

      input.addEventListener('keydown', (e) => {
        const links = Array.from(modal.querySelectorAll('.search-result-link'));
        if (!links.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          activeIndex = activeIndex < links.length - 1 ? activeIndex + 1 : 0;
          updateActiveItem(modal);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          activeIndex = activeIndex > 0 ? activeIndex - 1 : links.length - 1;
          updateActiveItem(modal);
        } else if (e.key === 'Enter' && activeIndex >= 0 && links[activeIndex]) {
          e.preventDefault();
          window.location.href = links[activeIndex].getAttribute('href');
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        currentQuery = '';
        if (input) {
          input.value = '';
          input.focus();
        }
        runSearch(modal, modal._ctx);
      });
    }
  }

  async function openSearch() {
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    let modal = document.getElementById('search-modal');
    if (!modal) modal = createModal();
    bindModalEvents(modal);

    const ctx = getPageContext();
    modal._ctx = ctx;
    currentQuery = '';

    const contextEl = modal.querySelector('[data-search-context]');
    const input = modal.querySelector('#search-query-input');
    const clearBtn = modal.querySelector('[data-search-clear]');

    if (contextEl) contextEl.textContent = ctx.contextLabel;
    if (input) {
      input.value = '';
      input.placeholder = ctx.placeholder;
    }
    if (clearBtn) clearBtn.classList.add('hidden');

    renderPromptState(modal, ctx);

    modal.classList.remove('hidden');
    document.body.classList.add('search-open');
    document.body.style.overflow = 'hidden';

    if (input) setTimeout(() => input.focus(), 60);

    ensurePagefind().catch(() => {});
  }

  function closeSearch() {
    const modal = document.getElementById('search-modal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      document.body.classList.remove('search-open');
      document.body.style.overflow = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
      lastFocusedEl = null;
    }
  }

  function init() {
    window.addEventListener('open-search', openSearch);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSearch();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
