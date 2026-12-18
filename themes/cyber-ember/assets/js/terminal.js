(function () {
  'use strict';

  function init() {
    const container = document.getElementById('interactive-terminal');
    if (!container) return;

    const body = container.querySelector('.terminal-body');
    const output = container.querySelector('.terminal-output');
    const input = container.querySelector('.terminal-input');
    const prompt = container.dataset.prompt || 'zer0arc4@portfolio:~$';
    const commands = JSON.parse(container.dataset.commands || '{}');
    const banner = container.dataset.banner || '';

    const commandNames = Object.keys(commands).filter((name) => name !== 'certifications');
    const history = [];
    let historyIndex = -1;

    function scrollToBottom() {
      body.scrollTop = body.scrollHeight;
    }

    function print(text, className) {
      const line = document.createElement('div');
      line.className = className || 'mb-2 whitespace-pre-wrap break-words text-text-secondary leading-relaxed';
      line.textContent = text;
      output.appendChild(line);
      scrollToBottom();
    }

    function printCommand(cmd) {
      const line = document.createElement('div');
      line.className = 'mb-1 whitespace-pre-wrap break-words';

      const promptSpan = document.createElement('span');
      promptSpan.className = 'text-ember-primary mr-2';
      promptSpan.textContent = prompt;

      const cmdSpan = document.createElement('span');
      cmdSpan.className = 'text-text-primary';
      cmdSpan.textContent = cmd;

      line.appendChild(promptSpan);
      line.appendChild(cmdSpan);
      output.appendChild(line);
      scrollToBottom();
    }

    function handleCommand(cmd) {
      const raw = cmd.trim();
      const trimmed = raw.toLowerCase();
      if (!trimmed) return;

      if (history[history.length - 1] !== raw) {
        history.push(raw);
      }
      historyIndex = history.length;

      printCommand(raw);

      const command = commands[trimmed];
      if (command) {
        if (command.action === 'clear') {
          output.innerHTML = '';
          return;
        }
        if (command.output) {
          print(command.output);
        }
      } else {
        print(
          "Command not found: '" + trimmed + "'. Type 'help' for available commands.",
          'mb-2 whitespace-pre-wrap break-words text-red-400'
        );
      }
    }

    if (banner) {
      print(banner, 'mb-3 whitespace-pre-wrap break-words text-ember-soft');
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCommand(input.value);
        input.value = '';
      } else if (e.key === 'ArrowUp') {
        if (history.length > 0 && historyIndex > 0) {
          e.preventDefault();
          historyIndex -= 1;
          input.value = history[historyIndex];
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIndex < history.length - 1) {
          e.preventDefault();
          historyIndex += 1;
          input.value = history[historyIndex];
        } else {
          historyIndex = history.length;
          input.value = '';
        }
      } else if (e.key === 'Tab') {
        const partial = input.value.trim().toLowerCase();
        if (!partial) return;
        const match = commandNames.find((name) => name.startsWith(partial));
        if (match) {
          e.preventDefault();
          input.value = match;
        }
      }
    });

    container.querySelectorAll('[data-terminal-cmd]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cmd = btn.getAttribute('data-terminal-cmd') || '';
        handleCommand(cmd);
        input.focus();
      });
    });

    body.addEventListener('click', (e) => {
      if (window.getSelection && window.getSelection().toString()) return;
      if (e.target.closest('button, a')) return;
      input.focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
