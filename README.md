# InterviewIO - 智能面试助手

<div align="center">

![InterviewIO Logo](https://img.shields.io/badge/Interview-IO-blue?style=for-the-badge)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0.3-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

一个基于 AI 的技术面试助手，提供快速总结、深度解析和架构图可视化。

[功能特性](#功能特性) • [技术栈](#技术栈) • [快速开始](#快速开始) • [使用说明](#使用说明)

</div>

---

## 📋 功能特性

### 🎯 核心功能

- **📝 TL;DR 快速总结**
  - 120字以内精炼核心概念
  - 聚焦定义和重要性
  - 专业且高影响力的语言

- **📚 Technical Deep Dive**
  - 详细技术解析
  - 包含核心概念、架构流程、边界情况
  - 结构化的三段式回答

- **🎨 架构图可视化**
  - 自动生成流程图/架构图
  - 深色程序员主题（VS Code 风格）
  - 使用 nanobanana 模型生成
  - 支持点击放大查看

### 🔗 智能追问系统

- **自动检测追问**
  - 智能识别关键词（"它"、"这个"、"详细"、"举例"等）
  - 短问题自动判断为追问

- **手动追问模式**
  - 一键切换追问/独立提问模式
  - 自动携带上一个问题的上下文
  - 连续对话体验

### ✨ 用户体验

- **优雅的响应式布局**
  - 两行自适应设计
  - 第一行：TL;DR + 架构图
  - 第二行：详细解析全宽展示

- **图片放大功能**
  - 点击图片全屏查看
  - 支持 ESC 或点击关闭
  - 清晰查看图表细节

- **实时加载状态**
  - 三个模块独立加载
  - 优雅的骨架屏动画
  - 流式显示内容

---

## 🛠️ 技术栈

### 前端

- **框架**: React 18.3.1 + TypeScript 5.6.2
- **构建工具**: Vite 6.0.3
- **样式**: Tailwind CSS 3.4.17
- **Markdown 渲染**: react-markdown + remark-gfm
- **图标**: lucide-react

### 后端

- **运行时**: Node.js (Express)
- **API**: Poe API (Gemini 3 Pro, nanobanana)
- **环境管理**: dotenv

### AI 模型

- **文本生成**: Gemini 3 Pro
- **图片生成**: nanobanana

---

## 🚀 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm 或 pnpm
- Poe API Key

### 安装步骤

1. **克隆仓库**

```bash
git clone https://github.com/你的用户名/meta-prompt-qa.git
cd meta-prompt-qa
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

复制 `.env.example` 为 `.env` 并填入配置：

```bash
cp env.example .env
```

编辑 `.env` 文件：

```env
# API 配置
API_KEY=your_poe_api_key_here
BASE_URL=https://api.poe.com/v1
MODEL_NAME=gemini-3-pro

# 图片生成模型配置
IMAGE_MODEL_NAME=nanobanana
```

4. **启动开发服务器**

**终端 1 - 后端代理服务器**:
```bash
npm run server
```

**终端 2 - 前端开发服务器**:
```bash
npm run dev
```

5. **打开浏览器**

访问 [http://localhost:5173](http://localhost:5173)

---

## 📖 使用说明

### 基本使用

1. **提问**
   - 在输入框中输入技术面试问题
   - 按 Enter 或点击发送按钮

2. **查看结果**
   - **左上**: TL;DR 快速总结
   - **右上**: 架构图可视化（点击可放大）
   - **下方**: 详细技术解析

### 追问功能

#### 自动追问检测
系统会自动检测以下情况：
- 问题中包含："它"、"这个"、"详细"、"举例"、"为什么"等
- 问题较短（<15字）且有历史记录

#### 手动追问模式
- 点击输入框左下角的"独立提问"按钮切换为"追问模式"
- 启用后，下一个问题会携带上一个问题的上下文
- 提交问题后自动关闭追问模式

### 图片查看

- **悬停提示**: 鼠标悬停图片时显示"点击放大"提示
- **全屏查看**: 点击图片进入全屏模式
- **关闭方式**:
  - 按 `ESC` 键
  - 点击图片外的空白区域
  - 点击右上角关闭按钮

---

## 📁 项目结构

```
meta-prompt-qa/
├── components/              # React 组件
│   ├── InputArea.tsx       # 输入框组件（含追问切换）
│   └── MarkdownRenderer.tsx # Markdown 渲染组件
├── services/                # 服务层
│   └── geminiService.ts    # API 调用封装
├── App.tsx                  # 主应用组件
├── index.tsx               # 应用入口
├── types.ts                # TypeScript 类型定义
├── server.js               # Express 后端代理
├── vite.config.ts          # Vite 配置
├── tailwind.config.js      # Tailwind CSS 配置
├── tsconfig.json           # TypeScript 配置
├── package.json            # 项目依赖
├── .env.example            # 环境变量示例
└── .gitignore              # Git 忽略文件
```

---

## 🎨 界面设计

### 配色方案

- **背景**: `#0a0a0f` (深色主题)
- **表面**: `#161622` (卡片背景)
- **强调色**:
  - 翠绿色 (`#10b981`) - TL;DR
  - 靛蓝色 (`#6366f1`) - Deep Dive
  - 琥珀色 (`#f59e0b`) - Diagram
- **文字**: `#e5e7eb` (浅灰)

### 字体

- **主字体**: Inter, system-ui
- **代码字体**: Fira Code, Consolas, monospace

---

## 🔧 开发命令

```bash
# 安装依赖
npm install

# 启动前端开发服务器 (端口 5173)
npm run dev

# 启动后端代理服务器 (端口 3001)
npm run server

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

---

## 🌟 核心特性说明

### 1. 智能上下文管理

系统通过以下方式智能管理对话上下文：

```typescript
// 智能检测追问
const isLikelyFollowUp = (question: string): boolean => {
  const followUpIndicators = [
    '它', '这个', '那个', '详细', '举例', '为什么', 
    '怎么', '如何', '区别', '对比', '优缺点'
  ];
  return followUpIndicators.some(indicator => question.includes(indicator));
};

// 构建上下文
const context = `
【上下文】
上一个问题：${lastQuestion}
简要答案：${lastTldr.substring(0, 150)}...

【当前问题】
${currentQuestion}
`;
```

### 2. 架构图生成流程

1. **用户提问** → 2. **Gemini 生成图片描述 prompt** → 3. **nanobanana 生成图片** → 4. **前端展示**

关键 Prompt 要素：
- 深色程序员主题 (#0d1117)
- 等宽字体（Fira Code）
- 中文标签要求
- 流程图节点样式（圆角矩形、菱形、圆形）

---

## 📝 配置说明

### API 密钥获取

1. 访问 [Poe.com](https://poe.com)
2. 登录账户
3. 前往 API 设置页面获取 API Key

### 模型配置

**可用模型**:
- `gemini-3-pro` (默认文本模型)
- `nanobanana` (默认图片模型)
- 其他 Poe 支持的模型

修改 `.env` 文件中的 `MODEL_NAME` 和 `IMAGE_MODEL_NAME` 即可切换。

---

## 🐛 常见问题

### Q: 后端代理连接失败？
**A**: 确保：
1. 后端服务器正在运行 (`npm run server`)
2. 端口 3001 未被占用
3. `.env` 文件中的 `API_KEY` 正确

### Q: 图片生成失败？
**A**: 检查：
1. `IMAGE_MODEL_NAME` 配置正确
2. API Key 有足够的配额
3. 网络连接正常

### Q: 追问功能不工作？
**A**: 确保：
1. 已经提交过至少一个问题
2. 追问按钮已启用（蓝色高亮）
3. 或问题包含追问关键词

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发规范

- 使用 TypeScript 类型注解
- 遵循 ESLint 规则
- 提交前运行 lint 检查
- Commit 信息遵循约定式提交

---

## 📄 许可证

MIT License

---

## 🙏 致谢

- [React](https://reactjs.org/) - UI 框架
- [Vite](https://vitejs.dev/) - 构建工具
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [Poe API](https://poe.com) - AI 模型接口
- [lucide-react](https://lucide.dev/) - 图标库

---

<div align="center">

**如果觉得有用，请给个 ⭐️ Star！**

Made with ❤️ by Yilong Zhang

</div>
