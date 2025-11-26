# Interview IO

技术面试问答助手 - 获取 TL;DR 和详细技术解析

## 🚀 快速开始

### 1. 配置环境变量

复制 `env.example` 为 `.env` 并填入你的 API 密钥：

```bash
cp env.example .env
# 然后编辑 .env 文件
```

### 2. 启动应用

```bash
npm run dev:all
```

你会看到简洁的输出：

```
[前端] ✓ Vite server running at http://localhost:3000
[后端] ✓ 代理服务启动 → http://localhost:3001
[后端]   模型: gemini-3-pro
```

### 3. 访问应用

打开浏览器访问：**http://localhost:3000**

---

## 📦 单独启动服务

如果需要分别启动：

```bash
# 终端 1 - 前端
npm run dev

# 终端 2 - 后端
npm run server
```

---

## ⚙️ 环境配置

在项目根目录创建 `.env` 文件：

```bash
API_KEY=你的API密钥
BASE_URL=https://api.poe.com/v1
MODEL_NAME=gemini-3-pro
```

---

## 🎯 端口说明

| 服务 | 端口 | 说明 |
|------|------|------|
| **前端应用** | **3000** | 用户访问的主界面 ⭐ |
| 后端代理 | 3001 | API 代理服务（后台） |

**重要：** 使用应用时访问 **http://localhost:3000**

---

## 📝 功能特性

- ⚡ **TL;DR 模式** - 快速核心答案
- 📖 **Deep Dive 模式** - 详细技术解析
- 🔄 **流式加载** - 哪个先完成先显示
- 🎨 **现代 UI** - 深色主题设计
- 🔐 **安全架构** - 后端代理保护 API 密钥

---

## 🛠️ 开发命令

```bash
# 开发模式（同时启动前后端）
npm run dev:all

# 仅前端开发
npm run dev

# 仅后端服务
npm run server

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

---

## 📂 项目结构

```
interview-io/
├── App.tsx              # 主应用组件
├── index.tsx            # React 入口
├── server.js            # 后端代理服务器
├── components/          # UI 组件
│   ├── InputArea.tsx
│   └── MarkdownRenderer.tsx
├── services/            # API 服务
│   └── geminiService.ts
└── .env                 # 环境变量（需创建）
```

---

## ❓ 常见问题

### Q: 运行后看到 3001 端口？
A: 那是后端代理的端口。请访问 **http://localhost:3000** 使用应用。

### Q: 页面显示连接失败？
A: 确保：
1. 运行了 `npm run dev:all`（同时启动前后端）
2. `.env` 文件配置正确
3. 两个端口都没被占用

### Q: 如何更换 API？
A: 修改 `.env` 文件中的 `BASE_URL` 和 `API_KEY`

---

## 🎉 开始使用

1. 配置 `.env` 文件
2. 运行 `npm run dev:all`
3. 访问 http://localhost:3000
4. 输入技术问题，获取答案！

