# 🚀 部署指南

## 代码替换

首先需要替换占位文件的内容：

### 1. 替换 Worker 代码
编辑 `src/worker.js`，从聊天记录中的 "完整Worker代码" artifact 复制所有内容

### 2. 替换 HTML 代码
编辑 `public/index.html`，从 Worker 代码中复制 HTML 部分

## Cloudflare 部署

### Worker 部署
```bash
wrangler auth login
wrangler secret put DEEPSEEK_API_KEY
npm run deploy
```

### Pages 部署
```bash
npm run deploy-pages
```

## GitHub 集成

1. 创建GitHub仓库
2. 添加Secrets:
   - CLOUDFLARE_API_TOKEN
   - CLOUDFLARE_ACCOUNT_ID
3. 推送代码自动部署
