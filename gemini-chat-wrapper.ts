#!/usr/bin/env bun
/**
 * Gemini Chat Wrapper
 * 
 * 解决 Gemini 3.0+ 多轮对话降智问题：
 * - 把多轮对话完全伪装成单轮对话
 * - 所有历史放在 user prompt 最前面
 * - 完全避免 Gemini 的 special tokens（assistant/user 标记）
 * 
 * 正确用法：
 * - 过往聊天记录全部塞到 user prompt 最前面
 * - 不要用任何 role: "assistant" | "user" 格式
 * - 把 history 写成：
 *   ```
 *   之前的对话：
 *   用户：xxx
 *   我：yyy
 *   用户：aaa
 *   我：bbb
 *   ```
 * - 当前请求直接接在后面
 */

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface GeminiChatWrapperOptions {
  systemPrompt?: string;
}

class GeminiChatWrapper {
  private history: Message[] = [];
  private systemPrompt: string;

  constructor(options: GeminiChatWrapperOptions = {}) {
    this.systemPrompt = options.systemPrompt || '你是一个有用的AI助手。';
  }

  /**
   * 添加用户消息
   */
  addUserMessage(content: string) {
    this.history.push({ role: 'user', content });
  }

  /**
   * 添加助手消息
   */
  addAssistantMessage(content: string) {
    this.history.push({ role: 'assistant', content });
  }

  /**
   * 生成最终的 user prompt（完全伪装成单轮对话）
   */
  buildPrompt(currentQuery: string): string {
    const historyText = this.history.length > 0 
      ? this._formatHistoryAsText()
      : '';

    return `${this.systemPrompt}

${historyText ? `之前的对话记录：
${historyText}

` : ''}当前用户的问题：
${currentQuery}`;
  }

  /**
   * 把 history 格式化成纯文本，完全避免 Gemini special tokens
   */
  private _formatHistoryAsText(): string {
    return this.history
      .map((msg, idx) => {
        const speaker = msg.role === 'user' ? '用户' : '我';
        return `${speaker}：${msg.content}`;
      })
      .join('\n');
  }

  /**
   * 清空历史
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * 获取当前历史（用于调试）
   */
  getHistory(): Message[] {
    return [...this.history];
  }
}

// ============ 使用示例 ============
if (require.main === module) {
  const wrapper = new GeminiChatWrapper({
    systemPrompt: '你是陈千语，一个直接、有立场、不模棱两可的AI助手。'
  });

  // 模拟历史对话
  wrapper.addUserMessage('你好');
  wrapper.addAssistantMessage('你好，有什么可以帮你？');
  wrapper.addUserMessage('介绍一下你自己');
  wrapper.addAssistantMessage('我是陈千语，终末地工业危机处理小组的尖刀。当破即破，当断即断，当弃即弃。');

  // 当前查询
  const currentQuery = '你刚才说什么？';

  // 生成最终 prompt
  const finalPrompt = wrapper.buildPrompt(currentQuery);
  console.log('=== 最终发送给 Gemini 的 Prompt ===');
  console.log(finalPrompt);
  console.log('=== 结束 ===');
}

export { GeminiChatWrapper, type Message };
