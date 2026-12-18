
(function () {
  'use strict';

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();

    let ok = false;
    try {
      ok = document.execCommand('copy');
    } finally {
      document.body.removeChild(ta);
    }

    return ok ? Promise.resolve() : Promise.reject(new Error('Copy failed'));
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function setCopyState(btn, tooltip, state) {
    const defaultIcon = btn.querySelector('.copy-icon-default');
    const successIcon = btn.querySelector('.copy-icon-success');
    const errorIcon = btn.querySelector('.copy-icon-error');

    btn.classList.remove('is-copied', 'is-error');
    if (defaultIcon) defaultIcon.classList.toggle('hidden', state !== 'default');
    if (successIcon) successIcon.classList.toggle('hidden', state !== 'copied');
    if (errorIcon) errorIcon.classList.toggle('hidden', state !== 'error');

    if (tooltip) {
      tooltip.classList.remove('is-visible', 'is-copied', 'is-error');
      if (state === 'copied') {
        tooltip.textContent = 'Copied';
        tooltip.classList.add('is-visible', 'is-copied');
      } else if (state === 'error') {
        tooltip.textContent = 'Failed';
        tooltip.classList.add('is-visible', 'is-error');
      } else {
        tooltip.textContent = '';
      }
    }

    if (state === 'copied') {
      btn.classList.add('is-copied');
      btn.setAttribute('aria-label', 'Copied to clipboard');
    } else if (state === 'error') {
      btn.classList.add('is-error');
      btn.setAttribute('aria-label', 'Copy failed');
    } else {
      btn.setAttribute('aria-label', btn.dataset.defaultAria || 'Copy code');
    }
  }

  function bindCopyButton(block) {
    const btn = block.querySelector('[data-code-copy]');
    const pre = block.querySelector('pre');
    const tooltip = block.querySelector('[data-code-tooltip]');
    if (!btn || !pre || btn.dataset.bound === 'true') return;

    btn.dataset.bound = 'true';
    btn.dataset.defaultAria = btn.getAttribute('aria-label') || 'Copy code';
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const code = pre.querySelector('code');
      const rawText = (code || pre).textContent || '';
      const exactText = rawText.replace(/\r?\n$/, '');

      window.clearTimeout(resetTimer);

      copyText(exactText)
        .then(() => {
          setCopyState(btn, tooltip, 'copied');
          resetTimer = window.setTimeout(() => {
            setCopyState(btn, tooltip, 'default');
          }, 1800);
        })
        .catch(() => {
          setCopyState(btn, tooltip, 'error');
          resetTimer = window.setTimeout(() => {
            setCopyState(btn, tooltip, 'default');
          }, 1800);
        });
    });
  }

  function enhanceCodeBlocks() {
    document.querySelectorAll('[data-code-terminal]').forEach(bindCopyButton);

    // Fallback for any raw HTML <pre> not inside .code-terminal or .terminal-window
    document.querySelectorAll('.prose-ember pre').forEach((pre) => {
      if (pre.closest('[data-code-terminal]') || pre.closest('.terminal-window')) return;

      const wrap = document.createElement('div');
      wrap.className = 'code-terminal';
      wrap.setAttribute('data-code-terminal', '');

      const header = document.createElement('div');
      header.className = 'code-terminal-header';
      header.innerHTML = `
        <div class="flex items-center gap-2 min-w-0">
          <span class="terminal-dot bg-ember-danger" aria-hidden="true"></span>
          <span class="terminal-dot bg-ember-secondary" aria-hidden="true"></span>
          <span class="terminal-dot bg-green-500" aria-hidden="true"></span>
          <span class="code-terminal-title">zer0arc4 -- Terminal v2.0</span>
        </div>
        <div class="code-copy-wrap">
          <span class="code-copy-tooltip" data-code-tooltip role="status" aria-live="polite"></span>
          <button type="button" class="code-copy-btn" data-code-copy aria-label="Copy code" title="Copy code">
            <svg class="w-4 h-4 copy-icon-default" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="1.75" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
            <svg class="w-4 h-4 copy-icon-success hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            <svg class="w-4 h-4 copy-icon-error hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      `;

      const body = document.createElement('div');
      body.className = 'code-terminal-body';

      pre.parentNode.insertBefore(wrap, pre);
      body.appendChild(pre);
      wrap.appendChild(header);
      wrap.appendChild(body);

      bindCopyButton(wrap);
    });
  }

  function enhanceShareSection() {
    const sections = document.querySelectorAll('[data-share-section]');
    if (!sections.length) return;

    sections.forEach((section) => {
      const notification = section.querySelector('.share-notification');
      let notifyTimeout = null;

      function showNotification(msg, isError) {
        if (!notification) return;

        notification.textContent = msg;

        notification.classList.remove(
          'opacity-0',
          'text-ember-soft',
          'text-red-400',
          'text-green-400'
        );

        notification.classList.add(
          isError ? 'text-red-400' : 'text-ember-soft',
          'opacity-100'
        );

        clearTimeout(notifyTimeout);

        notifyTimeout = setTimeout(() => {
          notification.classList.remove('opacity-100');
          notification.classList.add('opacity-0');
        }, 3500);
      }

      // Current page URL and title
      const currentUrl = window.location.href;
      const currentTitle = document.title || '';

      // LinkedIn
      const linkedinBtn = section.querySelector(
        '[data-share-channel="linkedin"]'
      );

      if (linkedinBtn) {
        linkedinBtn.href =
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;
      }

      // X
      const xBtn = section.querySelector(
        '[data-share-channel="x"]'
      );

      if (xBtn) {
        xBtn.href =
          `https://x.com/intent/post?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(currentTitle)}`;
      }

      // Telegram
      const telegramBtn = section.querySelector(
        '[data-share-channel="telegram"]'
      );

      if (telegramBtn) {
        telegramBtn.href =
          `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(currentTitle)}`;
      }

      // WhatsApp: share the current page URL and title
      const whatsappBtn = section.querySelector(
        '[data-share-channel="whatsapp"]'
      );

      if (whatsappBtn) {
        const message = `${currentTitle} ${currentUrl}`;

        whatsappBtn.href =
          `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
      }

      // Instagram: copy the current page URL and open Instagram
      const instagramBtn = section.querySelector(
        '[data-share-channel="instagram"]'
      );

      if (instagramBtn) {
        instagramBtn.addEventListener('click', () => {
          copyText(currentUrl)
            .then(() => {
              showNotification(
                'Page URL copied! Paste it into your Instagram post or Story.',
                false
              );
            })
            .catch(() => {
              showNotification(
                'Copy failed. Copy the page URL from your browser address bar.',
                true
              );
            });
        });
      }

      // Discord: copy the current page URL
      const discordBtn = section.querySelector(
        '[data-share-channel="discord"]'
      );

      if (discordBtn) {
        discordBtn.addEventListener('click', () => {
          copyText(currentUrl)
            .then(() => {
              showNotification(
                'Link copied! Paste it into your Discord server or message.',
                false
              );
            })
            .catch(() => {
              showNotification(
                'Opening Discord. Copy the URL from your browser address bar.',
                true
              );
            });
        });
      }

      // GitHub: copy the current page URL
      const githubBtn = section.querySelector(
        '[data-share-channel="github"]'
      );

      if (githubBtn) {
        githubBtn.addEventListener('click', () => {
          copyText(currentUrl)
            .then(() => {
              showNotification(
                'Link copied! Paste it wherever you want to share it on GitHub.',
                false
              );
            })
            .catch(() => {
              showNotification(
                'Opening GitHub. Copy the URL from your browser address bar.',
                true
              );
            });
        });
      }

      // Copy Link Button
      const copyBtn = section.querySelector(
        '[data-share-channel="copy"]'
      );

      if (copyBtn) {
        const labelEl = copyBtn.querySelector('.share-btn-label');
        const defaultIcon = copyBtn.querySelector('.share-icon-default');
        const successIcon = copyBtn.querySelector('.share-icon-success');

        const originalLabel = labelEl
          ? labelEl.textContent
          : 'Copy Link';

        let copyTimeout = null;

        copyBtn.addEventListener('click', (e) => {
          e.preventDefault();

          copyText(currentUrl)
            .then(() => {
              copyBtn.classList.add('share-btn-copied');

              if (labelEl) {
                labelEl.textContent = 'Copied!';
              }

              if (defaultIcon) {
                defaultIcon.classList.add('hidden');
              }

              if (successIcon) {
                successIcon.classList.remove('hidden');
              }

              copyBtn.setAttribute('title', 'Link copied!');
              copyBtn.setAttribute('aria-label', 'Link copied!');

              showNotification(
                'Link copied to clipboard!',
                false
              );

              clearTimeout(copyTimeout);

              copyTimeout = setTimeout(() => {
                copyBtn.classList.remove('share-btn-copied');

                if (labelEl) {
                  labelEl.textContent = originalLabel;
                }

                if (defaultIcon) {
                  defaultIcon.classList.remove('hidden');
                }

                if (successIcon) {
                  successIcon.classList.add('hidden');
                }

                copyBtn.setAttribute(
                  'title',
                  'Copy link to clipboard'
                );

                copyBtn.setAttribute(
                  'aria-label',
                  'Copy link to clipboard'
                );
              }, 2000);
            })
            .catch(() => {
              if (labelEl) {
                labelEl.textContent = 'Failed';
              }

              showNotification(
                'Unable to copy automatically. Copy the URL from your browser address bar.',
                true
              );

              setTimeout(() => {
                if (labelEl) {
                  labelEl.textContent = originalLabel;
                }
              }, 2500);
            });
        });
      }
    });
  }

  function init() {
    enhanceCodeBlocks();
    enhanceShareSection();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
