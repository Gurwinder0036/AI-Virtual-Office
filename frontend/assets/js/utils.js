// DOM-free helpers shared by the browser app and Node unit tests.

export function esc(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inlineFormat(text) {
  return text
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()]*\))+)\)/g, (match, label, url) => {
      // Input is already HTML-escaped; reject anything that is not a safe scheme/path.
      if (!/^(https?:\/\/|mailto:|#|\/)/i.test(url)) return `${label} (unsafe link removed)`;
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
}

/**
 * Small safe Markdown renderer: escapes ALL raw HTML first, then converts a
 * practical subset of Markdown to HTML. Never injects untrusted HTML/attributes.
 */
export function safeMarkdown(input) {
  if (input === null || input === undefined || input === '') return '';
  const source = typeof input === 'string' ? input : JSON.stringify(input, null, 2);
  const escaped = esc(source).replace(/\r\n?/g, '\n');

  const codeBlocks = [];
  let text = escaped.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const token = `\u0000CODE${codeBlocks.length}\u0000`;
    codeBlocks.push(`<pre class="md-code"><code${lang ? ` class="language-${lang}"` : ''}>${code.replace(/\n$/, '')}</code></pre>`);
    return token;
  });

  const lines = text.split('\n');
  const out = [];
  let paragraph = [];
  let listType = null; // 'ul' | 'ol'

  const flushParagraph = () => {
    if (paragraph.length) {
      out.push(`<p>${inlineFormat(paragraph.join(' '))}</p>`);
      paragraph = [];
    }
  };
  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const line of lines) {
    if (/^\u0000CODE\d+\u0000$/.test(line.trim())) {
      flushParagraph();
      closeList();
      out.push(line.trim());
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      out.push(`<h${level}>${inlineFormat(heading[2].trim())}</h${level}>`);
      continue;
    }
    if (/^\s*([-*_])\s*\1\s*\1[\s-]*$/.test(line)) {
      flushParagraph();
      closeList();
      out.push('<hr>');
      continue;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      closeList();
      out.push(`<blockquote>${inlineFormat(quote[1])}</blockquote>`);
      continue;
    }
    const ul = line.match(/^\s*[-*+]\s+(.+)$/);
    const ol = line.match(/^\s*\d+\.\s+(.+)$/);
    if (ul || ol) {
      flushParagraph();
      const kind = ul ? 'ul' : 'ol';
      if (listType !== kind) {
        closeList();
        out.push(`<${kind}>`);
        listType = kind;
      }
      out.push(`<li>${inlineFormat((ul || ol)[1])}</li>`);
      continue;
    }
    closeList();
    paragraph.push(line.trim());
  }
  flushParagraph();
  closeList();

  return out.join('\n').replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeBlocks[Number(i)] || '');
}

export function formatNumber(value, digits = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(value, opts = {}) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', ...opts });
}

export function formatRelative(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const diff = Math.round((Date.now() - d.getTime()) / 1000);
  const abs = Math.abs(diff);
  if (abs < 60) return diff >= 0 ? 'just now' : 'in a moment';
  if (abs < 3600) return `${Math.floor(abs / 60)}m ${diff >= 0 ? 'ago' : 'from now'}`;
  if (abs < 86400) return `${Math.floor(abs / 3600)}h ${diff >= 0 ? 'ago' : 'from now'}`;
  if (abs < 604800) return `${Math.floor(abs / 86400)}d ${diff >= 0 ? 'ago' : 'from now'}`;
  return formatDate(value, { hour: undefined, minute: undefined });
}

export function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map((s) => s[0] || '').join('').toUpperCase();
}

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export function parseJsonSafe(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try { return JSON.parse(String(value)); } catch { return fallback; }
}

export function debounce(fn, ms = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function titleCase(str) {
  return String(str || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function uid(prefix = 'el') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export const STATUS_COLORS = {
  IDLE: 'secondary', WORKING: 'primary', RESEARCHING: 'info', COMMUNICATING: 'warning',
  MEETING: 'purple', WAITING: 'light', ERROR: 'danger', PAUSED: 'warning', OFFLINE: 'danger',
  CREATED: 'secondary', ASSIGNED: 'info', ACCEPTED: 'info', IN_PROGRESS: 'primary',
  BLOCKED: 'danger', REWORK: 'warning', REVIEW: 'warning', APPROVED: 'success',
  COMPLETED: 'success', FAILED: 'danger', CANCELLED: 'secondary', PENDING: 'warning',
  REJECTED: 'danger', DRAFT: 'secondary', PLANNING: 'info', ACTIVE: 'primary',
  ON_HOLD: 'warning', SCHEDULED: 'info', STARTING: 'info',
  SUCCESS: 'success', AVAILABLE: 'success', ONLINE: 'success',
};

export function statusClass(status) {
  return STATUS_COLORS[String(status || '').toUpperCase()] || 'secondary';
}

export function statusBadge(status, extra = '') {
  const s = String(status || '—');
  return `<span class="badge bg-${statusClass(s)} ${extra}">${esc(titleCase(s))}</span>`;
}

export function colorFromString(str) {
  const s = String(str || 'default');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `hsl(${Math.abs(h) % 360}, 68%, 56%)`;
}
