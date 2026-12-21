// @ts-check
/** 安全回归：CSP 收紧、Markdown 防 XSS、外链 rel。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { markdown } from '../js/ui.js';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'app.html'), 'utf8');
const homepage = readFileSync(join(here, '..', 'index.html'), 'utf8');

test('Web 版入口 CSP 只允许 GitHub API，并限制 object；frame-ancestors 不能放在 meta 里', () => {
  assert.match(html, /connect-src 'self' https:\/\/api\.github\.com/);
  assert.ok(!html.includes('raw.githubusercontent.com'));
  assert.match(html, /object-src 'none'/);
  assert.ok(!html.includes('frame-ancestors'));
  assert.match(html, /script-src 'self'/);
});

test('官网首页 CSP 不发起网络请求、不执行脚本', () => {
  assert.match(homepage, /connect-src 'none'/);
  assert.match(homepage, /script-src 'none'/);
  assert.match(homepage, /object-src 'none'/);
  assert.ok(!homepage.includes('frame-ancestors'));
  assert.ok(!/<script\b/i.test(homepage));
});

test('Markdown 渲染：脚本被转义，javascript: 链接不可点击', () => {
  const script = markdown('<script>alert(1)</script>');
  assert.ok(script.includes('&lt;script&gt;'));
  assert.ok(!script.includes('<script>'));

  const badLink = markdown('[点我](javascript:alert(1))');
  assert.ok(!badLink.includes('href="javascript'));
  assert.match(badLink, /javascript:alert/);
});

test('Markdown 外部链接带 noopener noreferrer', () => {
  const safe = markdown('[示例](https://example.com/a)');
  assert.match(safe, /target="_blank"/);
  assert.match(safe, /rel="noopener noreferrer"/);
});
