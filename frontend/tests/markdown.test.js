import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, safeMarkdown } from '../assets/js/utils.js';

test('esc escapes all HTML-significant characters', () => {
  assert.equal(esc('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(esc("a'b&c"), 'a&#39;b&amp;c');
});

test('safeMarkdown escapes raw HTML, scripts, and event handlers', () => {
  const out = safeMarkdown('<img src=x onerror="alert(1)">\n<script>evil()</script>');
  assert.equal(out.includes('<img'), false);
  assert.equal(out.includes('<script>'), false);
  assert.ok(out.includes('&lt;img') || out.includes('&lt;script'));
  assert.equal(out.includes('onerror="alert(1)"'), false);
});

test('safeMarkdown rejects javascript: links', () => {
  const out = safeMarkdown('[click](javascript:alert(1))');
  assert.equal(out.includes('href="javascript'), false);
  assert.equal(out.includes('javascript:'), false);
  assert.ok(out.includes('unsafe link removed'));
});

test('safeMarkdown formats headings, bold, lists, code blocks and safe links', () => {
  const out = safeMarkdown('# Title\n\n**bold** and `code`\n\n- one\n- two\n\n```js\nconst x = 1;\n```\n\n[docs](https://example.com)');
  assert.match(out, /<h1>Title<\/h1>/);
  assert.match(out, /<strong>bold<\/strong>/);
  assert.match(out, /<code>code<\/code>/);
  assert.match(out, /<ul>[\s\S]*<li>one<\/li>[\s\S]*<li>two<\/li>/);
  assert.match(out, /<pre class="md-code"><code class="language-js">const x = 1;<\/code><\/pre>/);
  assert.match(out, /href="https:\/\/example.com"/);
});

test('safeMarkdown escapes HTML inside fenced code blocks', () => {
  const out = safeMarkdown('```html\n<b>hi</b>\n```');
  assert.equal(out.includes('<b>hi</b>'), false);
  assert.ok(out.includes('&lt;b&gt;hi&lt;/b&gt;'));
});
