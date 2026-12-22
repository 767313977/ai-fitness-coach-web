# AI Fitness Coach · 公开静态站点

这是私有仓库 `ai-fitness-coach` 里 `web/` 目录的公开静态镜像，只包含官网页面、Web 客户端前端代码与静态素材，**不含任何真实健康数据、CSV、备份、日志或密钥**。

## 线上地址

- 官网首页：<https://767313977.github.io/ai-fitness-coach-web/>
- 隐私政策（公开预览草稿 v1.0-draft，**尚未生效**）：<https://767313977.github.io/ai-fitness-coach-web/privacy/>
- 用户服务协议（公开预览草稿 v1.0-draft，**尚未生效**）：<https://767313977.github.io/ai-fitness-coach-web/terms/>
- 健康数据与第三方服务说明：<https://767313977.github.io/ai-fitness-coach-web/data-practices/>
- 联系与隐私请求渠道（确认中，暂未启用）：<https://767313977.github.io/ai-fitness-coach-web/contact/>
- Web 客户端（PWA 入口）：<https://767313977.github.io/ai-fitness-coach-web/app.html>（可加 `?demo=1` 进入演示模式）

## 说明

- 官网页面为纯静态 HTML/CSS，无脚本、无追踪、无外部字体；
- 演示模式是**虚构人物**（70 kg / 172 cm / 28 岁 / 右肩旧伤），不是账号主人；
- Web 客户端打开后是登录页，需要 Fine-grained PAT（`Contents: Read and write` + `Actions: Read and write`，只授权私有数据仓库）才能读取真实数据；数据在浏览器和 `api.github.com` 之间直连；
- 法律文本当前为审核中草稿（v1.0-draft，2026-12-22 更新 R3.0 部署状态：生产默认分支保留旧版 AI 外发暂停保护、已合并授权门禁、真实 AI 外发默认关闭、隔离测试仓库模拟数据验证通过、生产真实 AI 调用尚未执行），运营主体与联系渠道尚待确认，**不得作为已完成的合规申请材料提交给第三方平台**；
- 源码以私有仓库为准；更新方式：把 `web/` 的改动同步到本仓库根目录后推送（`scripts/publish_web.ps1`）。
