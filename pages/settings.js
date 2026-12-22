// @ts-check
/** 设置：账号、连接测试、数据导出、缓存、演示模式。 */
import { h, banner, clear, toast } from '../js/ui.js';
import { clearCache } from '../js/api.js';
import { clearLocalState } from '../js/queue.js';
import { hevyMode, hevySyncStatus, fmtDateTime, HEVY_SYNC_STALE_HOURS } from '../js/data.js';

const AUTH_KEY = 'afc.auth.v1';
const DEMO_KEY = 'afc.demo';

/** @param {any} ctx */
export function renderSettings(ctx) {
  const { state } = ctx;
  const wrap = h('div');

  if (state.demo) {
    wrap.append(banner('当前是演示模式，所有数据都是假的，提交也不会生效。', 'info'));
    const grid = h('div', { class: 'grid-2' });
    grid.append(h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('div', { class: 'card-title' }, state.auth ? '演示模式' : '切换到真实仓库'),
        h('button', { class: 'btn primary block', onClick: () => {
          sessionStorage.removeItem(DEMO_KEY);
          location.hash = '#/settings';
          location.reload();
        } }, state.auth ? '退出演示，回到我的仓库' : '用 PAT 连接我的仓库'),
      ),
      exportCard(ctx),
    ));
    grid.append(h('div', { class: 'stack' }, aiConsentCard(), aboutCard()));
    wrap.append(grid);
    return wrap;
  }

  const auth = state.auth;
  if (!auth) return wrap;

  const left = h('div', { class: 'stack' });
  const right = h('div', { class: 'stack' });

  left.append(h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '仓库'),
    h('div', { class: 'row' },
      h('div', { class: 'grow' },
        h('div', { class: 'name' }, `${auth.owner}/${auth.repo}`),
        h('div', { class: 'sub' }, `实际使用分支 ${auth.branch || '未识别'} · PAT ${maskToken(auth.token)}`),
        h('div', { class: 'sub' },
          auth.remember
            ? '已记住 PAT：关掉浏览器仍有效，直到手动退出或 PAT 过期。'
            : '仅本次会话：关闭标签页后需要重新填 PAT。'),
      ),
      h('a', { class: 'chip ice', href: `https://github.com/${auth.owner}/${auth.repo}`, target: '_blank', rel: 'noopener noreferrer' }, '打开仓库'),
    ),
    h('div', { class: 'hint', style: 'margin-top:10px' },
      'PAT 建议：过期时间 ≤ 90 天；权限只要 Contents 读写（导入 Hevy 需要）+ Actions 读写；'
      + 'Repository access 只勾这一个私有仓库。'),
  ));

  const testStatus = h('div', { class: 'hint', style: 'min-height:20px' });
  left.append(h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '连接'),
    h('div', { class: 'field-row' },
      h('button', { class: 'btn', onClick: async () => {
        testStatus.textContent = '测试中…';
        try {
          const info = await state.api.test();
          testStatus.textContent = `连接正常 · 私有仓库 · 工作流 ${info.workflowCount} 个 · summary ${info.summaryAt ?? '缺失'}`;
        } catch (error) {
          testStatus.textContent = `失败：${error?.message ?? error}`;
        }
      } }, '测试连接'),
      h('button', { class: 'btn ghost', onClick: () => ctx.refresh() }, '重新拉取数据'),
    ),
    testStatus,
  ));

  left.append(selfCheckCard(ctx));
  left.append(exportCard(ctx));
  left.append(dataStatusCard(ctx));

  right.append(h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '本机缓存'),
    h('div', { class: 'hint', style: 'margin-bottom:10px' }, '网页会缓存读取过的文件（ETag 做 304 校验）。summary / sync_state 只缓存 30 秒，其它数据 60 秒，点「刷新」会强制重新拉取。缓存损坏时清一下。'),
    h('div', { class: 'field-row' },
      h('button', { class: 'btn small', onClick: () => {
        if (!confirm('清掉本机缓存后需要重新从仓库拉取数据（不会影响仓库里的内容），确定？')) return;
        clearCache();
        toast('缓存已清，正在重新拉取');
        ctx.refresh();
      } }, '清缓存并刷新'),
      h('button', { class: 'btn small danger', onClick: () => {
        if (!confirm('退出后会清掉本机保存的 PAT、未完成任务的恢复记录和缓存数据，确定？')) return;
        clearCache();
        clearLocalState();
        localStorage.removeItem(AUTH_KEY);
        sessionStorage.removeItem(AUTH_KEY);
        sessionStorage.removeItem(DEMO_KEY);
        location.hash = '#/today';
        location.reload();
      } }, '退出登录'),
    ),
  ));

  right.append(h('section', { class: 'card' },
    h('div', { class: 'card-title' }, 'PAT 与同域名风险'),
    h('div', { class: 'hint' },
      'localStorage 按域名隔离，不按路径。本站和同一账号下的其他 GitHub Pages（例如 /zhifujing/）同域，'
      + '勾选「记住我」后，那边的任何脚本也能读到这个有写权限的 PAT。登录页默认不勾。',
      h('br'),
      '根本解决二选一：(a) 给 Web 版配独立域名或子域名；(b) 把 zhifujing 的 Pages 迁到别处。'
      + '在定下来之前，建议不要勾「记住我」，每次开新标签页重新填 PAT。'),
  ));

  right.append(h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '演示模式'),
    h('div', { class: 'hint', style: 'margin-bottom:10px' }, '用假数据看看界面，不会连接 GitHub。'),
    h('button', { class: 'btn block', onClick: () => {
      sessionStorage.setItem(DEMO_KEY, '1');
      location.hash = '#/today';
      location.reload();
    } }, '进入演示模式'),
  ));

  right.append(aiConsentCard());
  right.append(aboutCard());

  wrap.append(h('div', { class: 'grid-2' }, left, right));
  return wrap;
}

/**
 * 连接自检：只读检查仓库 / config / summary / Actions / 分支，不写任何数据。
 * 失败项直接复用 api.js 里已经写好的解决建议。
 * @param {any} ctx
 */
function selfCheckCard(ctx) {
  const box = h('div');
  const button = h('button', { class: 'btn block', onClick: async () => {
    const api = ctx.api;
    if (!api) {
      box.append(banner('还没有连接仓库，先在登录页填 PAT。', 'warn'));
      return;
    }
    button.disabled = true;
    clear(box);
    box.append(h('div', { class: 'hint' }, '检查中…'));

    /** @type {{ok: boolean, label: string, text: string}[]} */
    const rows = [];
    try {
      const meta = await api.repoMeta();
      rows.push({
        ok: meta.private === true,
        label: '仓库元信息',
        text: meta.private
          ? `${meta.fullName} · 私有 · 默认分支 ${meta.defaultBranch}`
          : '这是公开仓库：健康数据不能放这里，请先改成 Private',
      });
    } catch (error) {
      rows.push({ ok: false, label: '仓库元信息', text: error?.message ?? String(error) });
    }
    try {
      await api.json('config.json', { fresh: true });
      rows.push({ ok: true, label: 'config.json', text: '可读取' });
    } catch (error) {
      rows.push({ ok: false, label: 'config.json', text: error?.message ?? String(error) });
    }
    try {
      const summary = await api.jsonOptional('data/summary.json', { fresh: true });
      rows.push({ ok: true, label: 'data/summary.json', text: summary ? '可读取' : '不存在（可选文件）' });
    } catch (error) {
      rows.push({ ok: false, label: 'data/summary.json', text: error?.message ?? String(error) });
    }
    try {
      const count = await api.countWorkflows();
      rows.push({ ok: true, label: 'Actions 读取权限', text: `工作流 ${count} 个` });
    } catch (error) {
      rows.push({ ok: false, label: 'Actions 读取权限', text: error?.message ?? String(error) });
    }
    rows.push({ ok: true, label: '当前分支', text: ctx.state.auth?.branch || '未识别' });

    clear(box);
    const failed = rows.filter((row) => !row.ok).length;
    box.append(banner(
      failed ? `自检完成：${failed} 项需要处理，按提示修好后再点一次。` : '自检通过：读链路和 Actions 权限都正常。',
      failed ? 'warn' : 'info',
    ));
    for (const row of rows) box.append(statusRow(row.label, row.text, row.ok ? 'lime' : 'red'));
    button.disabled = false;
  } }, '开始自检');

  return h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '连接自检'),
    h('div', { class: 'hint', style: 'margin-bottom:10px' },
      '依次检查仓库、config、summary、Actions 权限和当前分支；只读，不会写入任何数据。'),
    button,
    box,
  );
}

/** 数据状态：离线、缺失文件、缓存损坏、Hevy 同步。 */
function dataStatusCard(ctx) {
  const d = ctx.data ?? {};
  const card = h('section', { class: 'card' }, h('div', { class: 'card-title' }, '数据状态'));
  if (d.offline) {
    const at = d.offlineAt
      ? new Date(d.offlineAt).toLocaleString('zh-CN', { hour12: false })
      : '上次';
    card.append(banner(`离线：显示的是 ${at} 的缓存数据。`, 'warn'));
  }
  const missing = d.missing ?? [];
  card.append(statusRow(
    '缺失文件',
    missing.length ? `${missing.length} 个：${missing.join('、')}` : '无',
    missing.length ? 'red' : 'lime',
  ));
  const corrupt = d.corrupt ?? [];
  if (corrupt.length) card.append(statusRow('缓存损坏', corrupt.join('、'), 'red'));
  if (hevyMode(d.config) === 'api') {
    const sync = hevySyncStatus(d.syncState);
    const text = sync.unknown
      ? '还没有同步记录'
      : `${fmtDateTime(sync.at)} · ${sync.stale ? `超过 ${HEVY_SYNC_STALE_HOURS} 小时` : '正常'}`;
    card.append(statusRow('Hevy 同步', text, sync.unknown || sync.stale ? 'red' : 'lime'));
  } else {
    card.append(statusRow('Hevy 同步', '手动上传 CSV', ''));
  }
  card.append(h('div', { class: 'field-row', style: 'margin-top:10px' },
    h('button', { class: 'btn small', onClick: () => ctx.navigate('/record/import') }, '去导入页'),
    h('button', { class: 'btn small ghost', onClick: () => {
      if (!confirm('清掉本机缓存后需要重新从仓库拉取数据（不会影响仓库里的内容），确定？')) return;
      clearCache();
      ctx.refresh();
    } }, '清缓存并刷新'),
  ));
  return card;
}

/** @param {string} label @param {string} text @param {'red'|'lime'|''} tone */
function statusRow(label, text, tone) {
  return h('div', { class: 'row' },
    h('div', { class: 'grow' },
      h('div', { class: 'name' }, label),
      h('div', { class: 'sub', style: 'word-break:break-all' }, text)),
    tone ? h('span', { class: `chip ${tone}` }, tone === 'red' ? '需处理' : '正常') : null,
  );
}

/** 导出当前读到的全部数据为 JSON 文件 */
function exportCard(ctx) {
  return h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '导出'),
    h('div', { class: 'hint', style: 'margin-bottom:10px' },
      '把当前读到的数据（配置 / 汇总 / 课表 / 复盘索引 / 五张 CSV：daily、strength、diet、checkin、body）打包成一个 JSON 下载。原始文件仍然在仓库里。'),
    h('button', { class: 'btn block', onClick: () => {
      const d = ctx.data ?? {};
      const payload = {
        exported_at: new Date().toISOString(),
        source: ctx.state.demo ? 'demo' : `${ctx.state.auth?.owner}/${ctx.state.auth?.repo}`,
        config: d.config,
        summary: d.summary,
        routine: d.routine,
        review_index: d.reviewIndex,
        daily: d.daily,
        strength: d.strength,
        diet: d.diet,
        checkin: d.checkin,
        body: d.body,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-fitness-coach-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('已导出');
    } }, '下载 JSON'),
  );
}

function aiConsentCard() {
  return h('section', { class: 'card' },
    h('div', { class: 'card-title' }, 'AI 数据使用与授权（仅在 Android App 管理）'),
    h('div', { class: 'hint' },
      'AI 外发默认全部关闭。A（一般训练数据周复盘）、B（敏感身体/健康信息，单独同意且必须依赖 A，撤回 A 同时作废 B）、'
      + 'C（餐食图片识别，每次发送前预览并确认）需在 Android App 设置页独立开启与撤回；断网撤回会显示“远端待确认”，不宣称已生效。'
      + 'Web 端不收集百炼 Key、不提供授权管理、不会静默启用 AI；未授权/撤回后仍可生成规则版周复盘。'
      + '注意：R3.0 授权门禁已合并到现行生产默认分支，并保留旧版 AI 外发暂停保护；真实 AI 外发默认关闭（仓库未显式开启变量 AI_EXTERNAL_EGRESS_ENABLED=true 时不会调用百炼）。门禁已在专用私有隔离测试仓库用合成数据经真实 GitHub Actions 验证，生产真实 AI 调用层级尚未执行。开启后每次请求/重试前在线读取授权，撤回/修订变化/旧运行重跑/快照不一致即停止本轮并保留规则版复盘，已在途请求不保证召回。'
      + 'Hevy 凭据分 GitHub Actions Secrets 与测试版 App 本地加密两条独立路径，Web 不收集 Hevy Key。'),
  );
}

function aboutCard() {
  return h('section', { class: 'card' },
    h('div', { class: 'card-title' }, '关于'),
    h('div', { class: 'hint' },
      'Web 版是手机 App 之外的第二个客户端：读 GitHub Contents API；数据写入只通过 Actions，唯一例外是导入 Hevy 时先把 CSV 上传到 uploads/（需要 Contents 读写权限）。',
      h('br'),
      '数据和 App 完全同源，不经过任何中间服务器。',
      h('br'),
      '动作库数据 © hasaneyldrm/exercises-dataset（MIT），不含 Gym visual 的图片/GIF。动作插图 © Bryl Lim / Everkinetic，CC BY-SA 4.0。',
      h('br'),
      '版本 web-0.3.0 · 契约见仓库 docs/数据契约.md'),
  );
}

function maskToken(token) {
  if (!token) return '—';
  if (token.length <= 12) return '****';
  return `${token.slice(0, 4)}…${token.slice(-4)}`;
}
