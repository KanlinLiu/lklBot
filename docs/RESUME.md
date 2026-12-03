# lklBot 项目简历与面试材料

项目定位：基于 LofiSu/LofiBot 二次开发的本地优先 AI Agent，TypeScript / Node.js / SQLite / MCP；包含 Rust 桌面客户端。

当前已完成的个人改动：品牌与命令迁移、环境变量隔离和旧配置拒绝、GitHub 默认目标及所有者适配、Windows pnpm 脚本支持。下列四项是项目中最有技术价值的既有能力；应在理解、演示并实际参与对应模块后，按真实贡献调整措辞。

## 1. Router/Worker 异步任务编排

源码：`src/core/engine.ts`、`src/core/assignments.ts`、`src/harness/loop.ts`、`src/harness/mesh.ts`。

技术要点：触发事件经过 Thread → Eval → Ticket → Assignment；Router 负责决策与对外回复，Worker 在独立 ReAct 会话中调用工具；容量控制和有界 FIFO 队列限制并发积压。

可用表述：基于开源 Router/Worker 架构完成个人 Agent 项目适配，梳理事件路由、任务状态机、独立执行会话及有界队列的调度链路。

面试重点：为什么 Worker 不直接回复用户；事务边界在哪里；队列满、暂停与任务失败如何处理。不要声称已验证多机生产级调度。

## 2. 可追溯长期记忆与上下文预算

源码：`src/memory/dream.ts`、`src/memory/verification.ts`、`src/memory/acl.ts`、`src/context/budget.ts`。

技术要点：区分用户证据、助手内容与执行验证；记忆草稿按作用域发布；上下文预算为输出和安全余量预留空间，并控制摘要、检索和近期历史占用。

可用表述：分析并适配 Agent 的持久化记忆与上下文管理，理解基于原始记录的证据校验、作用域隔离和 token 预算控制机制。

面试重点：为何模型自己的总结不能直接作为可信事实；压缩后如何保留原始证据；预算超限如何处理。没有实测前不写“降低 token 消耗 X%”。

## 3. 持久化状态与可靠消息投递

源码：`src/store/sqlite.ts`、`src/core/external-effects.ts`、`src/channels/outbox-adapter.ts`、`src/core/recovery-boundary.ts`。

技术要点：SQLite 事务维护任务状态；Outbox 将业务回复和渠道发送分离；区分可重试错误、永久错误和结果未知的外部副作用，恢复时避免盲目重复执行。

可用表述：梳理本地 Agent 的 SQLite 持久化、Outbox 投递与重启恢复链路，完成独立运行配置迁移并保留旧状态显式接入方式。

面试重点：发送成功但记录失败时怎么办；为什么不能笼统承诺 exactly-once；人工审批与恢复有什么关系。

## 4. 工具扩展与跨平台配置迁移

源码：`src/harness/mcp.ts`、`src/harness/mcp-config.ts`、`src/env/legacy-config.ts`、`test/legacy-config.test.ts`、`.npmrc`。

技术要点：MCP 工具按服务器命名空间注册，仅暴露给 Worker；迁移中统一包名、CLI、配置和桌面标识，旧配置显式报错且不泄露密钥；pnpm shell emulator 支持 Windows 内联环境变量脚本。

可用表述：完成 lklBot 品牌和配置体系迁移，适配 CLI、桌面入口与 GitHub 目标；增加旧配置拒绝和密钥不回显回归测试，支持 Windows 开发脚本执行。

面试重点：为什么简单全文替换还不够；如何避免旧权限变量失效后落入默认配置；哪些功能经过本地验证，哪些仍依赖真实模型、桌面环境或外部渠道。
