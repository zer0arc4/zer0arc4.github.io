(function () {
  'use strict';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function init() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const endpoint = form.getAttribute('action') || '';
    const accessKeyInput = form.querySelector('input[name="access_key"]');
    const accessKey = accessKeyInput ? accessKeyInput.value.trim() : '';
    const fallbackEmail = form.dataset.fallbackEmail || '';
    const submitBtn = document.getElementById('contact-submit');
    const submitLabel = submitBtn ? submitBtn.querySelector('[data-submit-label]') : null;
    const submitSpinner = submitBtn ? submitBtn.querySelector('[data-submit-spinner]') : null;
    const statusBox = document.getElementById('contact-status');

    const fields = {
      name: {
        el: document.getElementById('contact-name'),
        err: document.getElementById('contact-name-error'),
        validate: (val) => {
          if (!val.trim()) return 'Please enter your name.';
          if (val.trim().length < 2) return 'Name must be at least 2 characters.';
          return '';
        },
      },
      email: {
        el: document.getElementById('contact-email'),
        err: document.getElementById('contact-email-error'),
        validate: (val) => {
          const trimmed = val.trim();
          if (!trimmed) return 'Please enter your email address.';
          if (!EMAIL_RE.test(trimmed)) return 'Please enter a valid email address.';
          return '';
        },
      },
      subject: {
        el: document.getElementById('contact-subject'),
        err: document.getElementById('contact-subject-error'),
        validate: (val) => {
          if (!val.trim()) return 'Please enter a subject.';
          if (val.trim().length < 3) return 'Subject must be at least 3 characters.';
          return '';
        },
      },
      message: {
        el: document.getElementById('contact-message'),
        err: document.getElementById('contact-message-error'),
        validate: (val) => {
          if (!val.trim()) return 'Please enter your message.';
          if (val.trim().length < 10) return 'Message must be at least 10 characters.';
          return '';
        },
      },
    };

    const honeypot = document.getElementById('contact-website');
    let isSubmitting = false;
    let lastSubmittedHash = '';
    let lastSubmittedAt = 0;

    function setFieldError(field, message) {
      if (!field.el || !field.err) return;
      if (message) {
        field.el.setAttribute('aria-invalid', 'true');
        field.err.textContent = message;
        field.err.classList.remove('hidden');
      } else {
        field.el.removeAttribute('aria-invalid');
        field.err.textContent = '';
        field.err.classList.add('hidden');
      }
    }

    function validateAll() {
      let firstInvalid = null;
      let valid = true;
      Object.values(fields).forEach((field) => {
        if (!field.el) return;
        const msg = field.validate(field.el.value);
        setFieldError(field, msg);
        if (msg) {
          valid = false;
          if (!firstInvalid) firstInvalid = field.el;
        }
      });
      if (firstInvalid) firstInvalid.focus();
      return valid;
    }

    function setLoading(loading) {
      isSubmitting = loading;
      if (submitBtn) {
        submitBtn.disabled = loading;
        submitBtn.setAttribute('aria-busy', String(loading));
      }
      if (submitLabel) {
        submitLabel.textContent = loading ? 'Sending...' : 'Send Message';
      }
      if (submitSpinner) {
        submitSpinner.classList.toggle('hidden', !loading);
      }
    }

    function showStatus(type, heading, detail, showMailtoFallback) {
      if (!statusBox) return;
      statusBox.innerHTML = '';
      statusBox.className = 'p-4 border text-sm mb-6';
      statusBox.style.borderRadius = '2px';

      if (type === 'success') {
        statusBox.classList.add('border-green-500/40', 'bg-green-500/10', 'text-green-300');
      } else {
        statusBox.classList.add('border-red-500/40', 'bg-red-500/10', 'text-red-300');
      }

      const titleEl = document.createElement('p');
      titleEl.className = 'font-mono font-semibold text-xs uppercase tracking-wider mb-1';
      titleEl.textContent = heading;
      statusBox.appendChild(titleEl);

      const detailEl = document.createElement('p');
      detailEl.className = 'text-text-secondary text-sm leading-relaxed';
      detailEl.textContent = detail;
      statusBox.appendChild(detailEl);

      if (showMailtoFallback && fallbackEmail) {
        const subjectVal = fields.subject.el ? fields.subject.el.value.trim() : '';
        const nameVal = fields.name.el ? fields.name.el.value.trim() : '';
        const emailVal = fields.email.el ? fields.email.el.value.trim() : '';
        const msgVal = fields.message.el ? fields.message.el.value.trim() : '';
        const bodyText = `Name: ${nameVal}\nReply-To: ${emailVal}\n\n${msgVal}`;

        const link = document.createElement('a');
        link.href = `mailto:${encodeURIComponent(fallbackEmail)}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(bodyText)}`;
        link.className = 'inline-block mt-3 font-mono text-xs uppercase tracking-wider text-ember-primary hover:underline';
        link.textContent = `Open direct email to ${fallbackEmail} ->`;
        statusBox.appendChild(link);
      }

      statusBox.classList.remove('hidden');
    }

    Object.values(fields).forEach((field) => {
      if (!field.el) return;
      field.el.addEventListener('blur', () => {
        if (field.el.value.trim() !== '' || field.el.getAttribute('aria-invalid') === 'true') {
          setFieldError(field, field.validate(field.el.value));
        }
      });
      field.el.addEventListener('input', () => {
        if (field.el.getAttribute('aria-invalid') === 'true') {
          setFieldError(field, field.validate(field.el.value));
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      if (honeypot && honeypot.checked) {
        return;
      }

      if (!validateAll()) return;

      const payload = {
        access_key: accessKey,
        name: fields.name.el.value.trim(),
        email: fields.email.el.value.trim(),
        subject: fields.subject.el.value.trim(),
        message: fields.message.el.value.trim(),
      };

      const currentHash = JSON.stringify(payload);
      const now = Date.now();
      if (currentHash === lastSubmittedHash && now - lastSubmittedAt < 60000) {
        showStatus(
          'error',
          'Duplicate Submission Blocked',
          'This exact message was already submitted moments ago. Please wait before resending or modify your message.',
          false
        );
        return;
      }

      if (!endpoint || !accessKey) {
        showStatus(
          'error',
          'Form Endpoint Not Configured',
          'No submission endpoint or access key is configured for this static site. Please send your message directly via email.',
          true
        );
        return;
      }

      setLoading(true);
      if (statusBox) statusBox.classList.add('hidden');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        let data = {};
        try {
          data = await response.json();
        } catch (_) {
          data = {};
        }

        const isConfirmedSuccess =
          response.ok && (data.success === true || data.success === 'true');

        if (!isConfirmedSuccess) {
          const serverMessage =
            (data && (data.message || data.error)) ||
            `Submission service returned status ${response.status}.`;
          showStatus(
            'error',
            'Submission Failed',
            `${serverMessage} Your message was not delivered automatically. You can send it directly using the email link below.`,
            true
          );
          return;
        }

        lastSubmittedHash = currentHash;
        lastSubmittedAt = Date.now();
        form.reset();
        Object.values(fields).forEach((f) => setFieldError(f, ''));
        showStatus(
          'success',
          'Message Sent',
          'Your message has been delivered successfully. I will respond via email as soon as possible.',
          false
        );
      } catch (err) {
        clearTimeout(timeoutId);
        const reason =
          err && err.name === 'AbortError'
            ? 'The request timed out while contacting the mail relay.'
            : 'Unable to reach the submission service from your browser.';
        showStatus(
          'error',
          'Delivery Error',
          `${reason} Please use the direct email link below so your message is not lost.`,
          true
        );
      } finally {
        setLoading(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
