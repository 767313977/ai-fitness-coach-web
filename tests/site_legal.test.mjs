// @ts-check
/** 官网、法律页面与数据说明的静态回归：结构、链接、草稿状态、禁用承诺与无追踪脚本。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const BASE = 'https://767313977.github.io/ai-fitness-coach-web/';

/** @param {string} rel */
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const PAGES = [
  { file: 'index.html', canonical: BASE, kind: 'home' },
  { file: 'privacy/index.html', canonical: `${BASE}privacy/`, kind: 'legal' },
  { file: 'terms/index.html', canonical: `${BASE}terms/`, kind: 'legal' },
  { file: 'data-practices/index.html', canonical: `${BASE}data-practices/`, kind: 'practices' },
  { file: 'contact/index.html', canonical: `${BASE}contact/`, kind: 'contact' },
];

const NEW_STATIC_PAGES = [...PAGES.map((p) => p.file), '404.html'];

const LEGAL_KEYWORDS_IN_DRAFT = ['草稿', '尚未生效'];

const FORBIDDEN_PHRASES = [
  '所有数据仅存储在本地',
  '不会向任何第三方传输',
  '已全面接入',
  '实时同步已全面可用',
  '绝对安全',
  '永久加密',
  '彻底删除所有备份',
  '绝不会用于训练',
  '数据绝不会用于模型训练',
  'TODO',
  'FIXME',
  '【待主体确认】',
  '【需核实】',
  'example.com',
  'placeholder',
  '已配置 HSTS',
  '已设置 CSP 响应头',
  '已配置安全响应头',
];

test('必需的公开页面与静态文件都存在', () => {
  for (const file of [
    ...NEW_STATIC_PAGES,
    'app.html',
    'site.css',
    'robots.txt',
    'sitemap.xml',
    '.nojekyll',
  ]) {
    if (file === '.nojekyll') continue; // 公开镜像由同步脚本创建；私有 web/ 不强制存在
    assert.ok(existsSync(join(root, file)), `${file} 不存在`);
  }
});

test('每个公开页面的基础 SEO、语义与无障碍结构', () => {
  for (const page of PAGES) {
    const html = read(page.file);
    assert.match(html, /^<!doctype html>/i, `${page.file} 缺少 doctype`);
    assert.match(html, /<html lang="zh-CN">/, `${page.file} 缺少 lang=zh-CN`);
    assert.match(html, /<meta name="viewport"/, `${page.file} 缺少 viewport`);
    assert.match(html, /<title>[^<]+<\/title>/, `${page.file} 缺少 title`);
    assert.match(html, /<meta name="description" content="[^"]{20,}"/, `${page.file} 缺少 description`);
    assert.match(html, new RegExp(`<link rel="canonical" href="${page.canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), `${page.file} canonical 不正确`);
    assert.match(html, /http-equiv="Content-Security-Policy"/, `${page.file} 缺少 CSP meta`);
    assert.match(html, /class="skip-link" href="#main"/, `${page.file} 缺少跳转链接`);
    assert.match(html, /<main id="main">/, `${page.file} 缺少 main#main`);
    assert.match(html, /<header class="site-header">/, `${page.file} 缺少页头`);
    assert.match(html, /<footer class="site-footer">/, `${page.file} 缺少页脚`);
    const h1s = html.match(/<h1\b/g) ?? [];
    assert.equal(h1s.length, 1, `${page.file} 必须且只能有一个 h1`);
    assert.match(html, /<nav class="site-nav" aria-label="主导航">/, `${page.file} 缺少主导航`);
    assert.match(html, /<nav class="footer-nav" aria-label="页脚导航">/, `${page.file} 缺少页脚导航`);
  }
});

test('公开页面不加载脚本、外部字体、统计或追踪资源', () => {
  for (const file of NEW_STATIC_PAGES) {
    const html = read(file);
    assert.ok(!/<script\b/i.test(html), `${file} 不应包含 script 标签`);
    const externalLinks = [...html.matchAll(/<link\b[^>]*>/gi)]
      .map((m) => m[0])
      .filter((tag) => /rel="(?!canonical")/i.test(tag) && /href="https?:\/\//i.test(tag));
    assert.deepEqual(externalLinks, [], `${file} 不应加载外部 link 资源`);
    assert.ok(!/<img[^>]+src="https?:\/\//i.test(html), `${file} 不应加载外部图片`);
    assert.ok(!/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg\.com|google-analytics|googletagmanager|hotjar|clarity\.ms|plausible|umami/i.test(html), `${file} 含未披露第三方资源`);
  }
  const css = read('site.css');
  assert.ok(!/@import|url\(\s*['"]?https?:/i.test(css), 'site.css 不应引用外部资源');
  assert.ok(!/fonts\.googleapis|cdn\./i.test(css), 'site.css 不应使用外部字体 / CDN');
});

test('公开页面不含占位符、TODO 或未经证实的承诺', () => {
  for (const file of [...NEW_STATIC_PAGES, 'privacy/index.html', 'terms/index.html']) {
    const text = read(file);
    for (const phrase of FORBIDDEN_PHRASES) {
      assert.ok(!text.includes(phrase), `${file} 出现禁用表述：${phrase}`);
    }
  }
  const privacy = read('privacy/index.html');
  const terms = read('terms/index.html');
  const homepage = read('index.html');
  const contact = read('contact/index.html');
  for (const html of [privacy, terms, homepage]) {
    for (const word of LEGAL_KEYWORDS_IN_DRAFT) assert.ok(html.includes(word), `缺少草稿状态提示：${word}`);
  }
  assert.match(privacy, /v1\.0-draft/);
  assert.match(terms, /v1\.0-draft/);
  assert.ok(!contact.includes('mailto:'), '未确认真实邮箱前，联系页不应出现 mailto 链接');
  assert.ok(!/tel:/i.test(contact), '未确认真实电话前，联系页不应出现 tel 链接');
  assert.ok(contact.includes('尚未启用') || contact.includes('确认中'), '联系页必须明确标注渠道未启用');
});

test('内链、页脚与目录锚点全部有效', () => {
  /** @param {string} fromRel @param {string} href @returns {string} */
  function resolveLink(fromRel, href) {
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) return join(root, fromRel);
    if (clean.startsWith('/ai-fitness-coach-web/')) {
      return join(root, clean.slice('/ai-fitness-coach-web/'.length));
    }
    if (clean.startsWith('/')) return null; // 非项目路径的绝对路径不在测试范围
    return resolve(dirname(join(root, fromRel)), clean);
  }
  /** @param {string} abs */
  function targetExists(abs) {
    if (!abs || !existsSync(abs)) return false;
    if (statSync(abs).isDirectory()) return existsSync(join(abs, 'index.html'));
    return true;
  }

  for (const file of NEW_STATIC_PAGES) {
    const html = read(file);
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (/^(https?:|mailto:|tel:)/i.test(href)) continue;
      if (href.startsWith('#')) {
        if (href.length === 1) continue;
        const id = href.slice(1);
        assert.ok(new RegExp(`id="${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(html), `${file} 锚点 #${id} 不存在`);
        continue;
      }
      const abs = resolveLink(file, href);
      assert.ok(targetExists(abs), `${file} 链接目标不存在：${href}`);
    }
    // 页脚必须覆盖首页、隐私、协议、数据说明、联系
    for (const required of ['privacy/', 'terms/', 'data-practices/', 'contact/']) {
      const ok = html.includes(`href="${required}"`)
        || html.includes(`href="../${required}"`)
        || html.includes(`href="/ai-fitness-coach-web/${required}"`);
      assert.ok(ok, `${file} 页脚缺少 ${required}`);
    }
  }
});

test('首页与数据说明准确区分已实现、申请中与未实现', () => {
  const homepage = read('index.html');
  const practices = read('data-practices/index.html');
  for (const html of [homepage, practices]) {
    assert.match(html, /未接入/);
    assert.match(html, /申请\s*\/\s*开发中/);
    assert.match(html, /Webhook/);
    assert.match(html, /未实现/);
    assert.match(html, /已实现/);
    assert.ok(!/小米.{0,12}(已全面接入|已接入并启用)/.test(html), '不得宣称小米健康数据已接入');
  }
  assert.match(homepage, /不是医疗器械/);
  assert.match(homepage, /不提供安装包下载/);
  assert.match(practices, /不写入仓库/);
  assert.match(practices, /不缓存健康数据文件/);
});

test('PWA 入口、manifest 与 Service Worker 作用域保持项目路径隔离', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.start_url, './app.html');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.lang, 'zh-CN');
  const app = read('app.html');
  assert.match(app, /connect-src 'self' https:\/\/api\.github\.com/);
  assert.match(app, /navigator\.serviceWorker|src="app\.js"/);
  const appJs = read('app.js');
  assert.match(appJs, /navigator\.serviceWorker\.register\('\.\/sw\.js'/);
  const sw = read('sw.js');
  assert.match(sw, /shouldDeleteCache\(k, CACHE\)/);
  assert.match(sw, /response\.ok && isCacheable\(url\)/);
  assert.ok(!/data\/(daily|strength|diet|checkin|body)\.csv/.test(sw), 'SW 不应缓存敏感数据文件');
  assert.ok(!/api\.github\.com/.test(sw), 'SW 不应拦截或缓存 GitHub API 响应');
  assert.match(sw, /url\.origin !== self\.location\.origin/, 'SW 不应处理跨域请求');
  assert.match(sw, /event\.request\.method !== 'GET'/, 'SW 不应缓存非 GET 请求');
});

test('robots.txt 与 sitemap.xml 指向真实 Pages 路径', () => {
  const robots = read('robots.txt');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/767313977\.github\.io\/ai-fitness-coach-web\/sitemap\.xml/);
  const sitemap = read('sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, PAGES.map((p) => p.canonical));
});

test('页面不宣称已设置 GitHub Pages 不支持的安全响应头', () => {
  const all = [...NEW_STATIC_PAGES.map(read), read('data-practices/index.html')].join('\n');
  assert.ok(!/已配置\s*(CSP|HSTS|frame-ancestors)/i.test(all));
  assert.ok(/不支持自定义 HTTP 响应头/.test(read('data-practices/index.html')));
  assert.ok(/meta 不等同于 HTTP 响应头/.test(read('data-practices/index.html')));
});

test('页面文本中不出现真实用户数据或密钥样式的字符串', () => {
  const all = [...NEW_STATIC_PAGES.map(read), read('site.css'), read('robots.txt'), read('sitemap.xml')].join('\n');
  assert.ok(!/github_pat_[A-Za-z0-9_]{10,}/.test(all));
  assert.ok(!/\bgh[pousr]_[A-Za-z0-9]{20,}/.test(all));
  assert.ok(!/\bsk-[A-Za-z0-9]{20,}/.test(all));
  assert.ok(!/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(all));


test('R1.1 隐私整改：A/B/C 同意、payload 最小化、Hevy 双路径与状态披露', () => {
  const privacy = read('privacy/index.html');
  const terms = read('terms/index.html');
  const practices = read('data-practices/index.html');
  const homepage = read('index.html');
  const contact = read('contact/index.html');
  for (const html of [privacy, terms, practices, homepage, contact]) {
    assert.match(html, /v1\.0-draft/);
    assert.match(html, /草稿/);
    assert.match(html, /尚未生效/);
  }
  // A/B/C 独立授权与默认关闭、B 依赖 A、撤回联动
  assert.match(privacy, /A\. 一般训练数据用于 AI 周复盘/);
  assert.match(privacy, /B\. 敏感身体\/健康信息用于 AI 周复盘/);
  assert.match(privacy, /C\. 餐食图片 AI 识别/);
  assert.match(privacy, /默认.*关闭/);
  assert.match(privacy, /撤回 A 同时作废 B/);
  assert.match(privacy, /重开 A 不恢复 B/);
  // 最小化：A-only 不含敏感字段/自由文本；A+B 不发 Markdown 原文/病史原文
  assert.match(privacy, /不发送 profile\/目标 Markdown 原文、诊断\/病史原文、课表原文、复盘自由文本或 AGENTS 全文/);
  assert.match(privacy, /结构化恢复字段/);
  assert.match(practices, /A-only 最小白名单/);
  assert.match(practices, /不发送 profile\/目标 Markdown 原文/);
  assert.match(practices, /AGENTS 全文/);
  // 授权文件、双层门禁、断网待确认、Web 端不能管理
  assert.match(privacy, /privacy\/ai_consent\.json/);
  assert.match(privacy, /策略版本、修订号与 UTC 时间戳/);
  assert.match(privacy, /workflow 与脚本双层门禁|workflow 与脚本双层 fail closed/);
  assert.match(privacy, /断网.*待确认/);
  assert.match(practices, /Web 端不收集百炼 Key、不提供授权管理/);
  assert.match(privacy, /Web 端不收集百炼 Key、不提供授权管理/);
  // 图片逐次确认
  assert.match(privacy, /每次发送前展示预览并逐次确认/);
  assert.match(privacy, /取消.*不会上传或自动重发/);
  // Hevy 双路径独立/清除范围/状态口径
  assert.match(privacy, /AndroidKeyStore/);
  assert.match(privacy, /GitHub Actions Secrets/);
  assert.match(privacy, /不承诺.*Actions 停止|不承诺远端 Actions 停止/);
  assert.match(practices, /AndroidKeyStore/);
  assert.match(practices, /不等于已连接或已成功同步/);
  assert.match(homepage, /不等于已连接或已成功同步/);
  assert.match(terms, /两条独立路径分别披露/);
  // 小米与 Health Connect 状态未夸大
  assert.match(privacy, /小米运动健康数据服务（申请 \/ 开发中，未接入）/);
  assert.match(privacy, /Health Connect 系统权限仅授权本地诊断读取/);
  // 旧的不实说法不再出现
  assert.doesNotMatch(privacy, /尚未在 App 内实现独立于系统权限弹窗的敏感个人信息单独同意流程/);
  assert.doesNotMatch(privacy, /Alibaba|含身体基线 \/ 目标文档文本/);
});


test('R3.0 部署状态披露：生产保留旧AI暂停、已合并授权门禁、默认关闭与隔离验证，不宣称生产真实调用', () => {
  const privacy = read('privacy/index.html');
  const practices = read('data-practices/index.html');
  const settings = read('pages/settings.js');
  const homepage = read('index.html');
  const terms = read('terms/index.html');
  // 隐私政策：暂停保护、默认关闭、快照与在线读取、隔离验证、未执行生产真实调用
  assert.match(privacy, /部署与生效状态（R3\.0 草稿/);
  assert.match(privacy, /旧版 AI 外发暂停/);
  assert.match(privacy, /真实 AI 外发默认关闭/);
  assert.match(privacy, /AI_EXTERNAL_EGRESS_ENABLED/);
  assert.match(privacy, /GITHUB_RUN_ATTEMPT=1/);
  assert.match(privacy, /首次运行快照绑定/);
  assert.match(privacy, /在线读取最新/);
  assert.match(privacy, /不使用事件 SHA、旧工作检出文件、缓存或历史重跑记录/);
  assert.match(privacy, /不自动重放旧授权/);
  assert.match(privacy, /隔离测试仓库/);
  assert.match(privacy, /合成数据、模拟供应商和假凭据/);
  assert.match(privacy, /生产环境的真实 AI 调用层级尚未执行/);
  assert.match(privacy, /官网公开草稿页面不构成生产运行证明/);
  assert.match(privacy, /已在途请求不保证召回/);
  assert.match(privacy, /回执不一致或修订冲突时显示“远端待确认”/);
  assert.match(privacy, /按账号\/仓库\/分支\/用途\/策略版本隔离/);
  // 数据处理说明
  assert.match(practices, /部署与生效状态（R3\.0 草稿/);
  assert.match(practices, /旧版 AI 外发暂停/);
  assert.match(practices, /真实 AI 外发默认关闭/);
  assert.match(practices, /AI_EXTERNAL_EGRESS_ENABLED=true/);
  assert.match(practices, /在线读取最新授权/);
  assert.match(practices, /隔离测试仓库/);
  assert.match(practices, /生产环境的真实 AI 调用层级尚未执行/);
  assert.match(practices, /官网公开页面仅为草稿预览，不代表生产运行已执行/);
  // Web 设置页与首页
  assert.match(settings, /R3\.0 授权门禁已合并/);
  assert.match(settings, /真实 AI 外发默认关闭/);
  assert.match(settings, /AI_EXTERNAL_EGRESS_ENABLED=true/);
  assert.match(settings, /已在途请求不保证召回/);
  assert.match(homepage, /R3\.0 授权门禁/);
  assert.match(homepage, /旧版 AI 外发暂停/);
  assert.match(homepage, /AI_EXTERNAL_EGRESS_ENABLED=true/);
  assert.match(homepage, /生产环境的真实 AI 调用层级尚未执行/);
  // 用户协议草稿
  assert.match(terms, /部署状态（R3\.0 草稿/);
  assert.match(terms, /旧版 AI 外发暂停/);
  assert.match(terms, /真实 AI 外发默认关闭/);
  assert.match(terms, /AI_EXTERNAL_EGRESS_ENABLED=true/);
  assert.match(terms, /生产环境的真实 AI 调用层级尚未执行/);
  // 仍保持草稿/尚未生效，不出现正式生效措辞
  assert.match(privacy, /草稿 · 审核中 · 尚未生效（v1\.0-draft）/);
  assert.doesNotMatch(privacy, /已正式生效|正式版本生效/);
});

test('Web 客户端不提供 AI 授权管理，明确提示在 Android App 完成授权', () => {
  const settings = read('pages/settings.js');
  const record = read('pages/record.js');
  const homepage = read('index.html');
  assert.match(settings, /AI 数据使用与授权（仅在 Android App 管理）/);
  assert.match(settings, /Web 端不收集百炼 Key、不提供授权管理、不会静默启用 AI/);
  assert.match(record, /Web 端不提供授权管理、不收集百炼 Key、不会静默启用 AI/);
  assert.match(record, /规则版复盘/);
  assert.match(homepage, /默认关闭/);
  assert.match(homepage, /Web 端不收集百炼 Key、不提供授权管理，也不会静默启用 AI/);
  assert.match(homepage, /在 Android App 设置页单独授权/);
});
});
