# AI Fitness Coach · 官方网站

AI Fitness Coach（AI 智能健身教练）由**西安婉媛汇商贸有限公司**运营。本仓库是 GitHub Pages 公共静态网站，包含产品介绍、隐私政策、用户服务协议、健康数据处理说明及联系页面。

## 官方页面

- 官网首页：<https://767313977.github.io/ai-fitness-coach-web/>
- 隐私政策：<https://767313977.github.io/ai-fitness-coach-web/privacy/>
- 用户服务协议：<https://767313977.github.io/ai-fitness-coach-web/terms/>
- 健康数据处理说明：<https://767313977.github.io/ai-fitness-coach-web/data-practices/>
- 联系我们：<https://767313977.github.io/ai-fitness-coach-web/contact/>
- Web 客户端：<https://767313977.github.io/ai-fitness-coach-web/app.html>

## 运营主体与联系

- 运营主体：西安婉媛汇商贸有限公司
- 联系地址：陕西省西安市高新区锦业路9号绿地中心B座1607室
- 客服及隐私联系邮箱：767313977@qq.com

## 产品与数据状态

- 训练计划、训练记录、饮食及身体指标：由用户在应用中记录和管理。
- Hevy：包含官方 API 只读同步实现及 CSV 兼容能力；真实账号连接与同步成功以应用内验证结果为准。
- Android Health Connect：当前为本地只读诊断，不代表自动云同步。
- 小米运动健康：官方数据服务申请/开发中，尚未接入；未获批并完成验收前不读取该官方接口数据。
- AI 模型服务：生产环境真实 AI 外发默认关闭；可选功能须按应用内授权及配置门禁执行。
- 网站本身为静态介绍站，不提供健康数据上传表单或用户健康档案。

## 开发与发布

- 静态页面使用原生 HTML/CSS，无第三方分析、广告或会话录屏脚本。
- 运行测试：`npm test`
- GitHub Actions 在测试通过后部署 GitHub Pages。
- 本仓库不应存放用户健康数据、CSV 导出、备份、访问令牌、API Key 或签名密钥。
