# 🤖 芝麻糊 AI聊天助手

基于DeepSeek API和Cloudflare Workers构建的智能对话应用。

## ✨ 特性

- 🧠 **DeepSeek AI驱动** - 基于先进的大语言模型
- 🌍 **全球加速** - Cloudflare Workers边缘计算
- 💬 **实时对话** - 流畅的AI交互体验
- 📱 **响应式设计** - 完美适配各种设备
- 🔒 **安全可靠** - 企业级安全保障

## 🛠️ 技术栈

- **前端**: React + TypeScript + Tailwind CSS
- **后端**: Cloudflare Workers
- **AI**: DeepSeek Chat
- **部署**: Cloudflare Pages + Workers

## 🚀 快速开始

### 前置条件
- Node.js 16+
- Cloudflare账号
- DeepSeek API密钥

### 安装依赖
```bash
npm install
npm install -g wrangler
```

### 配置环境
```bash
cp .env.example .env
# 编辑 .env 文件，填入API密钥
```

### 本地开发
```bash
npm run dev
```

### 部署
```bash
wrangler auth login
wrangler secret put DEEPSEEK_API_KEY
npm run deploy
npm run deploy-pages
```

## 🌐 在线访问

- **网站**: https://zhimahu.work
- **API**: https://zhimahu.work/api/graphql
- **健康检查**: https://zhimahu.work/api/health

## ⚠️ 重要提示

请确保替换以下文件的内容：

1. **src/worker.js** - 从聊天记录复制完整Worker代码
2. **public/index.html** - 从聊天记录复制完整HTML代码

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
