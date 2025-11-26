// 简单的后端代理服务器
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 加载环境变量（禁用日志输出）
dotenv.config({ debug: false });

// Node.js 18+ 自带 fetch，无需导入

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.API_KEY;
const BASE_URL = process.env.BASE_URL || 'https://api.poe.com/v1';
const MODEL_NAME = process.env.MODEL_NAME || 'gemini-3-pro';
const IMAGE_MODEL_NAME = process.env.IMAGE_MODEL_NAME || 'nanobanana';

// 代理 API 请求
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      res.json(data);
    } else {
      res.status(response.status).json(data);
    }
  } catch (error) {
    console.error('代理请求失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 图片生成 API（调用 nanobanana 模型）
app.post('/api/image', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: '缺少 prompt 参数' });
    }

    console.log('🎨 图片生成请求:', prompt.substring(0, 100) + '...');

    // 调用 nanobanana 模型生成图片
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: IMAGE_MODEL_NAME,
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    const data = await response.json();

    if (response.ok) {
      // 从响应中提取图片 URL
      const content = data.choices?.[0]?.message?.content || '';
      
      console.log('📄 原始响应内容:', content.substring(0, 500));
      
      // 尝试多种格式提取图片 URL
      // 1. Markdown 图片格式: ![alt](url)
      const markdownMatch = content.match(/!\[.*?\]\((https?:\/\/[^\)]+)\)/);
      // 2. 直接 URL 带文件扩展名
      const directUrlMatch = content.match(/(https?:\/\/[^\s\)\"\']+\.(png|jpg|jpeg|gif|webp|svg))/i);
      // 3. 任意 https URL (作为后备)
      const anyUrlMatch = content.match(/(https?:\/\/[^\s\)\"\'<>]+)/);
      
      const imageUrl = markdownMatch?.[1] || directUrlMatch?.[1] || anyUrlMatch?.[1] || '';
      
      console.log('✅ 图片生成成功');
      console.log('🔗 提取的图片 URL:', imageUrl || '(未找到 URL)');
      
      res.json({ imageUrl, rawContent: content });
    } else {
      console.error('❌ 图片生成失败:', data);
      res.status(response.status).json(data);
    }
  } catch (error) {
    console.error('图片生成请求失败:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n✓ 代理服务启动 → http://localhost:${PORT}`);
  console.log(`  模型: ${MODEL_NAME}`);
});

