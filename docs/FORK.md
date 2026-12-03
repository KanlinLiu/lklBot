# lklBot：来源、改动与迁移

lklBot 由 Kanlin Liu 维护，基于 [LofiSu/LofiBot](https://github.com/LofiSu/LofiBot) 的提交 `1f887c9550f03a0793a06c4ef5ea1a1c0bb700f7`。保留原作者 MIT 版权、Git 历史及第三方素材说明。

## 本次改动

- 产品名为 `lklBot`，npm 包、CLI、开发命令为 `lklbot`；桌面 crate 为 `lklbot-desktop`。
- 环境变量使用 `LKLBOT_*`；运行目录、桌面标识、工具提示与文档同步更新。
- 默认 GitHub 目标为 `KanlinLiu/lklBot`，仓库所有者检查使用 `github.repository_owner`。
- pnpm 开启 shell emulator，让内联环境变量脚本可在 Windows 上运行。
- Git attributes 固定评测数据集的 LF 换行，避免 Windows 检出时改变摘要校验结果；旧 `.lofibot*` 状态目录继续被 Git 忽略。
- 启动时拒绝非空 `LOFIBOT_*` 和 `DS_AGENT_*` 配置并给出新名称，不输出变量值。

## 从原项目迁移

1. 先停止原服务并备份状态目录；不要同时启动两个进程操作同一数据库。
2. 将所有 `LOFIBOT_*` 配置改为对应的 `LKLBOT_*`，然后取消设置旧变量。
3. 新安装使用 `.lklbot*` 默认状态目录。如果要沿用现有数据，通过 `LKLBOT_HOME` 显式指定原状态目录；数据库文件名保留 `lofibot.db` 以读取现有数据。本次改名不自动移动或删除任何用户数据。
4. 使用 `pnpm lklbot` 或构建后的 `lklbot` 命令。旧命令和旧协议名称不作为兼容入口，外部脚本、桌面启动项和 MCP 客户端需同步修改。

PowerShell 新安装示例：

```powershell
pnpm install --frozen-lockfile
$env:LKLBOT_API_BASE = 'https://models.example/v1'
$env:LKLBOT_API_KEY = 'your-key'
$env:LKLBOT_API_MODEL = 'your-model-id'
pnpm lklbot init
pnpm lklbot chat '介绍你的功能'
```

## 归属与范围

Router/Worker、记忆、Outbox、MCP 等核心架构继承自上游，本次改动以品牌迁移、配置隔离与 Windows 开发脚本适配为主。不能将这些既有模块描述为个人从零实现，也没有新增经过测量的性能提升。

保留的 `lofibot-banner.png`、桌面图标和角色素材来自上游；文件名与第三方声明保留，README 不再展示原品牌横幅。历史计划、审查记录和评测数据是上游证据，不代表本分支重新验证过的结果。Rust 桌面端需单独构建验证。

四个技术亮点及简历表述见 [RESUME.md](RESUME.md)。
