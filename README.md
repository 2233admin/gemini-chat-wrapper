# Gemini Chat Wrapper

解决 Gemini 3.0+ 多轮对话降智问题的轻量级包装器。

## 问题
Gemini 3.0 引入了上下文 special tokens，只要看到 `assistant` 跟 `user` 的标记出现两次以上，模型就会出现上下文压缩导致的降智问题。

## 解决方案
把多轮对话完全伪装成单轮对话，所有历史记录放在 user prompt 最前面，完全避免使用 Gemini 的 special tokens。

## 用法
```typescript
import { GeminiChatWrapper } from './gemini-chat-wrapper';

const wrapper = new GeminiChatWrapper({
  systemPrompt: '你是陈千语，一个直接、有立场、不模棱两可的AI助手。'
});

// 添加历史对话
wrapper.addUserMessage('你好');
wrapper.addAssistantMessage('你好，有什么可以帮你？');

// 生成最终 prompt（发送给 Gemini）
const finalPrompt = wrapper.buildPrompt('你刚才说什么？');
```

## 格式
生成的 prompt 格式：
```
你是陈千语，一个直接、有立场、不模棱两可的AI助手。

之前的对话：
用户：你好
我：你好，有什么可以帮你？

当前用户的问题：
你刚才说什么？
```

## License
MIT
