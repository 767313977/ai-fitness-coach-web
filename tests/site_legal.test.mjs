// @ts-check
/** Public-site regression: required pages, legal publication, truthful integration status, links and privacy-safe static delivery. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=(p)=>readFileSync(join(root,p),'utf8');
const pages=[
 ['index.html', 'https://767313977.github.io/ai-fitness-coach-web/'],
 ['privacy/index.html','https://767313977.github.io/ai-fitness-coach-web/privacy/'],
 ['terms/index.html','https://767313977.github.io/ai-fitness-coach-web/terms/'],
 ['data-practices/index.html','https://767313977.github.io/ai-fitness-coach-web/data-practices/'],
 ['contact/index.html','https://767313977.github.io/ai-fitness-coach-web/contact/'],
 '404.html'
];
test('all public pages and static assets exist',()=>{
 for(const p of pages) assert.ok(existsSync(join(root,Array.isArray(p)?p[0]:p)));
 for(const p of ['app.html','site.css','robots.txt','sitemap.xml','icons/icon.svg']) assert.ok(existsSync(join(root,p)));
});
test('every public page has semantic and SEO basics',()=>{
 for(const p of pages.filter(Array.isArray)){
  const [file,canonical]=p,html=read(file);
  assert.match(html,/^<!doctype html>/i);
  assert.match(html,/<html lang="zh-CN">/);
  assert.match(html,/<meta name="viewport"/);
  assert.match(html,/<title>[^<]+<\/title>/);
  assert.match(html,/<meta name="description" content="[^"]{20,}"/);
  assert.ok(html.includes('href="'+canonical+'"'),file+' canonical');
  assert.match(html,/<main id="main">/);
  assert.match(html,/<h1\b/);
  assert.match(html,/class="site-nav"/);
  assert.match(html,/class="footer-nav"/);
 }
});
test('legal pages are published, versioned and identify the confirmed operator/contact',()=>{
 for(const file of ['privacy/index.html','terms/index.html']){
  const html=read(file);
  assert.match(html,/版本：v1\.0/);
  assert.match(html,/发布日期：2026-12-26/);
  assert.doesNotMatch(html,/草稿|尚未生效|待主体确认|待确认/);
  assert.match(html,/西安婉媛汇商贸有限公司/);
  assert.match(html,/767313977@qq\.com/);
  assert.match(html,/mailto:767313977@qq\.com/);
 }
});
test('company details and contact channel are consistent across all pages',()=>{
 for(const file of ['index.html','privacy/index.html','terms/index.html','data-practices/index.html','contact/index.html']){
  const html=read(file);
  assert.match(html,/西安婉媛汇商贸有限公司/);
  assert.match(html,/767313977@qq\.com/);
 }
 const contact=read('contact/index.html');
 assert.match(contact,/陕西省西安市高新区锦业路9号绿地中心B座1607室/);
 assert.match(contact,/mailto:767313977@qq\.com/);
});
test('integration status is not overstated',()=>{
 const home=read('index.html'),privacy=read('privacy/index.html'),data=read('data-practices/index.html');
 for(const html of [home,privacy,data]){
  assert.match(html,/小米运动健康/);
  assert.match(html,/申请中|正在申请/);
  assert.match(html,/尚未接入|尚未完成平台审批和真实接口接入/);
  assert.match(html,/Health Connect/);
  assert.match(html,/Hevy/);
 }
 assert.match(home,/真实连接待验证/);
 assert.match(home,/生产环境真实 AI 外发当前未启用/);
 assert.match(data,/可选 AI 功能生产外发默认关闭/);
});
test('static public pages do not load scripts, trackers or external assets',()=>{
 for(const p of pages.filter(Array.isArray)){
  const html=read(p[0]);
  assert.ok(!/<script\b/i.test(html),p[0]+' scripts');
  assert.ok(!/<img[^>]+src="https?:\/\//i.test(html));
  assert.ok(!/google-analytics|googletagmanager|hotjar|clarity\.ms|plausible|umami/i.test(html));
 }
 const css=read('site.css');
 assert.ok(!/@import|url\(\s*['"]?https?:/i.test(css));
});
test('internal relative links resolve to existing files or directories',()=>{
 for(const p of pages.filter(Array.isArray)){
  const file=p[0],html=read(file);
  const hrefs=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  for(const href of hrefs){
   if(/^(https?:|mailto:|tel:|#)/i.test(href)) continue;
   const clean=href.split('#')[0].split('?')[0];
   if(!clean) continue;
   const target=resolve(dirname(join(root,file)),clean);
   assert.ok(existsSync(target)||existsSync(join(target,'index.html')),file+' -> '+href);
  }
 }
});
test('sitemap and robots point to the five current public pages',()=>{
 const sitemap=read('sitemap.xml'),robots=read('robots.txt');
 const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.deepEqual(urls,pages.filter(Array.isArray).map(p=>p[1]));
 assert.match(robots,/Sitemap: https:\/\/767313977\.github\.io\/ai-fitness-coach-web\/sitemap\.xml/);
});
