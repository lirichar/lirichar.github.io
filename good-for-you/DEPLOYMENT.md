# 部署说明

线上地址：

```text
https://lirichar.github.io/good-for-you/
```

本项目是纯静态 ES modules 应用，所有资源使用相对路径，可以部署在 GitHub Pages 子路径。

## 本地预览

```bash
npm start
```

访问 `http://127.0.0.1:4173/`。

## 当前发布方式

发布源位于个人 Pages 仓库：

```text
C:\Users\lirichar\Documents\Codex\2026-06-28\github-lirichar-github-io\work\site\good-for-you
```

发布前将本仓库的 `index.html`、`styles.css`、`src/`、`data/`、`scripts/` 和说明文件同步到上述目录，在目标目录运行 `npm test`，然后从 Pages 仓库提交并推送 `master`。

## V2 DLC 结构

```text
data/v2/core.js       本体内容
data/v2/dlc-2026.js   2025-2026 时代包
data/v2/expectations.js 期待专属内容
src/v2/engine.js      内容调度与结局
```

新增 DLC 应导出独立内容包，并通过引擎注册。DLC 不得修改核心路线数据，也不应依赖服务端能力。
