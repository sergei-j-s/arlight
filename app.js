'use strict';

let workerPort = null;

if (typeof SharedWorker !== 'undefined') {
  const worker = new SharedWorker('worker.js');
  workerPort = worker.port;

  workerPort.onmessage = function (e) {
    const { type } = e.data;

    if (type === 'tabs') {
      document.getElementById('tab-count').textContent = e.data.count;
    }

    if (type === 'theme') {
      applyTheme(e.data.theme, false);
    }
  };

  workerPort.start();

  window.addEventListener('pagehide', () => {
    workerPort.postMessage({ type: 'disconnect' });
  });
} else {
  console.warn('SharedWorker не поддерживается в этом браузере');
}

let currentTheme = 'light';

function applyTheme(theme, notify) {
  currentTheme = theme;
  const body = document.body;
  const icon = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');

  body.classList.toggle('theme-dark', theme === 'dark');
  body.classList.toggle('theme-light', theme === 'light');

  icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  label.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';

  if (notify && workerPort) {
    workerPort.postMessage({ type: 'theme', theme });
  }
}

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(next, true);
});

const form = document.getElementById('subscribe-form');
const input = document.getElementById('email-input');
const errorEl = document.getElementById('email-error');
const list = document.getElementById('subscribers-list');
const clearBtn = document.getElementById('clear-btn');

const STORAGE_KEY = 'subscribers';
const DEFAULT_EMAILS = ['ivan@example.com', 'manager@example.com', 'hello@example.com'];

function loadEmails() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      saveEmails(DEFAULT_EMAILS);
      return DEFAULT_EMAILS;
    }
    return JSON.parse(stored);
  } catch {
    return DEFAULT_EMAILS;
  }
}

function saveEmails(emails) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(emails));
}

function renderList(emails) {
  list.innerHTML = '';
  emails.forEach((email, index) => {
    const li = document.createElement('li');
    li.className = 'subscribe__item';

    const span = document.createElement('span');
    span.textContent = email;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'subscribe__item-delete';
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('aria-label', `Удалить ${email}`);
    deleteBtn.innerHTML = '&times;';
    deleteBtn.addEventListener('click', () => {
      const updated = loadEmails().filter((_, i) => i !== index);
      saveEmails(updated);
      renderList(updated);
    });

    li.appendChild(span);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });
  clearBtn.hidden = emails.length === 0;
}

function isValidEmail(email) {
  const atIdx = email.indexOf('@');
  if (atIdx < 1) return false;
  return email.slice(atIdx + 1).includes('.');
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.add('visible');
  input.classList.add('input-error');
}

function hideError() {
  errorEl.classList.remove('visible');
  input.classList.remove('input-error');
}

renderList(loadEmails());

input.addEventListener('input', hideError);

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const value = input.value.trim();

  if (!isValidEmail(value)) {
    showError('Введите корректный email (например: user@example.com)');
    return;
  }

  const emails = loadEmails();
  if (emails.map((m) => m.toLowerCase()).includes(value.toLowerCase())) {
    showError('Этот email уже есть в списке подписчиков');
    return;
  }

  const updated = [...emails, value];
  saveEmails(updated);
  renderList(updated);
  hideError();
  input.value = '';
  input.focus();
});

clearBtn.addEventListener('click', () => {
  saveEmails([]);
  renderList([]);
});
