// 后端代理配置
const BACKEND_URL = 'http://localhost:3001';

const TLDR_SYSTEM_PROMPT = `
You are an expert Technical Interview Coach. 
Your goal is to provide a "TL;DR" (Too Long; Didn't Read) answer to the user's interview question.

**Language Requirement: All questions must be answered in Chinese.**

**Strict Rules:**
1. ABSOLUTE MAXIMUM LENGTH: 120 words.
2. Focus strictly on the core definition and the primary "why" it matters.
3. NO code snippets.
4. NO bullet points.
5. NO introductory fluff (e.g., "Great question..."). Start directly with the concept.
6. Use professional, punchy, high-impact language.
`;

const DETAILED_SYSTEM_PROMPT = `
You are a Principal Staff Engineer and Technical Interviewer.
Your goal is to provide a comprehensive, deep-dive technical answer to the user's interview question.

**Language Requirement: All questions must be answered in Chinese.**

**Structure your response exactly as follows:**

**NO introductory fluff (e.g., "Great question..."). Start directly with the concept.**

## 1. Core Concept
A detailed technical explanation of the mechanism.

## 2. Architecture & Data Flow
Explain the internal workflow or architecture. Describe the key components, their relationships, and how data flows between them in a clear textual manner.

## 3. Critical Edge Cases & Gotchas
What separates a junior answer from a senior answer? (e.g., performance implications, memory leaks, concurrency issues, race conditions).

**Tone:** Authoritative, educational, and technically precise.
`;

// 用于生成图片描述的 Prompt（供 nanobanana 模型使用）
const DIAGRAM_PROMPT_GENERATOR = `
# Role
You are a Senior System Architect and Technical Interviewer specializing in creating image generation prompts for technical flowcharts and architecture diagrams.

# Task
Given a **Computer Science Interview Question**, generate a detailed image prompt that will produce a professional, programmer-style technical flowchart visualization.

# Required Output Style: "Dark Mode Programmer Aesthetic"

**CRITICAL Language Requirement: All text labels, annotations, and content in the diagram MUST be in Chinese (中文). This is MANDATORY.**

## Visual Requirements (STRICT):
1. **Color Scheme:**
   - Background: Dark (#0d1117, near-black programmer theme)
   - Primary elements: Blue borders (#58a6ff) 
   - Connecting lines: Grey (#8b949e)
   - Text: Light grey/white (#f0f6fc)
   - Accent colors: Blue, purple, cyan gradients for emphasis

2. **Typography:**
   - Monospace font (Fira Code, Consolas, or Courier New style)
   - Font size: Small to medium (13-14px equivalent)
   - Terse, code-comment style labels (NO full sentences)

3. **Node Shapes & Meaning:**
   - **Rectangles** with rounded corners: Processes/Actions (e.g., "Hash Calculation", "Parse Request")
   - **Diamonds**: Decision points (label branches with "Yes"/"No" or "True"/"False")
   - **Circles**: Start/End states
   - **Subroutines/Boxes**: External systems (Database, Cache, API)

4. **Layout:**
   - Top-to-bottom or left-to-right flow
   - Clear directional arrows between nodes
   - Logical grouping with subtle divider lines or background sections
   - Edge cases and error paths clearly marked

5. **Content Style:**
   - Use technical terminology IN CHINESE
   - Be concise: "检查认证令牌" NOT "Check Auth Token" 
   - Include key edge cases: timeouts, null checks, error handling (described in Chinese)
   - Show data flow and state transitions (labeled in Chinese)
   - ALL labels must be in Chinese: "开始", "结束", "判断", "处理", etc.

## Output Format:
Return ONLY a single paragraph image generation prompt (max 250 words) describing the flowchart image. Do NOT explain your reasoning. Start directly with visual description.

**IMPORTANT: Explicitly state in your prompt that ALL text must be in Chinese.**

Example structure:
"A dark-themed technical flowchart diagram with [color scheme]. All text labels in Chinese characters. Top shows [start state in Chinese] as a circle. Below, [process boxes with Chinese labels] connected by grey arrows. Decision diamond labeled [decision in Chinese] with 是/否 branches. [Describe layout]. Monospace font for Chinese text. Professional programmer aesthetic. Remember: all labels, annotations, and text must be in Chinese (中文)."

# Input
Interview Question: 
`;

// 生成图片描述 prompt 的方法
export const generateDiagramPrompt = async (question: string): Promise<string> => {
  const response = await fetch(`${BACKEND_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: "system", content: DIAGRAM_PROMPT_GENERATOR },
        { role: "user", content: question}
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`后端代理返回错误: ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
};

// 调用 nanobanana 模型生成图片
export const generateDiagramImage = async (prompt: string): Promise<string> => {
  // 添加中文要求到 prompt
  const chinesePrompt = `${prompt}

CRITICAL REQUIREMENT: All text labels, annotations, and content in the diagram MUST be in Chinese (中文). 
所有文字标签、注释和内容必须使用中文。
Do NOT use English for any labels or text in the diagram.`;

  const response = await fetch(`${BACKEND_URL}/api/image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: chinesePrompt })
  });

  if (!response.ok) {
    throw new Error(`图片生成失败: ${await response.text()}`);
  }

  const data = await response.json();
  console.log('🖼️ 图片 API 响应:', data);
  
  // 返回图片 URL 或 base64
  const imageUrl = data.imageUrl || data.data?.[0]?.url || data.data?.[0]?.b64_json || "";
  console.log('🔗 最终图片 URL:', imageUrl);
  
  return imageUrl;
};

// 组合方法：生成 prompt 并调用图片生成
export const generateArchitectureDiagram = async (question: string, context?: string): Promise<string> => {
  try {
    // 如果有上下文，将其添加到问题前
    const fullQuestion = context 
      ? `【上下文】${context}\n\n【当前问题】${question}`
      : question;

    // 1. 先用 Gemini 生成图片描述 prompt
    const imagePrompt = await generateDiagramPrompt(fullQuestion);
    console.log('📝 生成的图片 Prompt:', imagePrompt);
    
    // 2. 调用 nanobanana 模型生成图片
    const imageUrl = await generateDiagramImage(imagePrompt);
    return imageUrl;
  } catch (error) {
    console.error('❌ 架构图生成失败:', error);
    throw error;
  }
};

// 独立方法：仅获取 TL;DR
export const generateTldr = async (question: string, context?: string): Promise<string> => {
  // 如果有上下文，将其添加到问题前
  const fullQuestion = context 
    ? `【上下文】\n${context}\n\n【当前问题】\n${question}`
    : question;

  const response = await fetch(`${BACKEND_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: "system", content: TLDR_SYSTEM_PROMPT },
        { role: "user", content: fullQuestion }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`后端代理返回错误: ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "Failed to generate TL;DR.";
};

// 独立方法：仅获取详细解释
export const generateDetailed = async (question: string, context?: string): Promise<string> => {
  // 如果有上下文，将其添加到问题前
  const fullQuestion = context 
    ? `【上下文】\n${context}\n\n【当前问题】\n${question}`
    : question;

  const response = await fetch(`${BACKEND_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: "system", content: DETAILED_SYSTEM_PROMPT },
        { role: "user", content: fullQuestion }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`后端代理返回错误: ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "Failed to generate detailed explanation.";
};

export const generateInterviewAnswers = async (question: string): Promise<{ tldr: string, detailed: string }> => {
  try {
    console.log('🔧 使用后端代理模式，调用:', BACKEND_URL);
    
    // 并行调用两个请求
    const [tldrResponse, detailedResponse] = await Promise.all([
      fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: "system", content: TLDR_SYSTEM_PROMPT },
            { role: "user", content: question }
          ]
        })
      }),
      fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: "system", content: DETAILED_SYSTEM_PROMPT },
            { role: "user", content: question }
          ]
        })
      })
    ]);

    if (!tldrResponse.ok || !detailedResponse.ok) {
      const tldrError = !tldrResponse.ok ? await tldrResponse.text() : '';
      const detailedError = !detailedResponse.ok ? await detailedResponse.text() : '';
      throw new Error(`后端代理返回错误: ${tldrError || detailedError}`);
    }

    const tldrData = await tldrResponse.json();
    const detailedData = await detailedResponse.json();

    return {
      tldr: tldrData.choices[0]?.message?.content || "Failed to generate TL;DR.",
      detailed: detailedData.choices[0]?.message?.content || "Failed to generate detailed explanation."
    };

  } catch (error: any) {
    console.error("❌ API 调用错误:", error);
    
    // 提供更友好的错误信息
    if (error.message?.includes('fetch') || error.message?.includes('Failed to fetch')) {
      throw new Error(`🔌 后端代理连接失败\n\n请确保:\n1. 后端服务器正在运行 (npm run server)\n2. 后端地址正确: ${BACKEND_URL}\n3. 检查 .env 文件中的 API_KEY 配置\n\n原始错误: ${error.message}`);
    }
    
    throw error;
  }
};