import { marked } from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';

marked.setOptions({
  gfm: true,
  breaks: true,
});

export function renderRichMarkdown(rawText) {
  if (!rawText) return '';

  // Strip custom fenced JSON blocks (rendered as interactive React cards separately)
  let text = rawText
    .replace(/```json_stickies[\s\S]*?```/gi, '')
    .replace(/```json_flow[\s\S]*?```/gi, '')
    .trim();

  // Render display math $$...$$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
    try {
      return `<div class="my-2 overflow-x-auto">${katex.renderToString(expr.trim(), {
        displayMode: true,
        throwOnError: false,
      })}</div>`;
    } catch {
      return expr;
    }
  });

  // Render inline math $...$ (avoid matching currency like ₹500 or $50)
  text = text.replace(/(?<!\\)\$(?!\d)([^\n$]{1,120}?)\$/g, (_, expr) => {
    try {
      return katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
      });
    } catch {
      return expr;
    }
  });

  const html = marked.parse(text);
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ['span', 'div', 'math', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'msup', 'msub', 'mfrac', 'msqrt', 'annotation'],
    ADD_ATTR: ['class', 'style', 'aria-hidden'],
  });
}

export function extractStructuredBlocks(rawText) {
  const stickies = [];
  let flowchart = null;

  if (!rawText) return { stickies, flowchart };

  const stickyMatch = rawText.match(/```json_stickies\s*([\s\S]*?)```/i);
  if (stickyMatch) {
    try {
      const parsed = JSON.parse(stickyMatch[1].trim());
      if (Array.isArray(parsed)) stickies.push(...parsed);
    } catch {
      // ignore malformed JSON
    }
  }

  const flowMatch = rawText.match(/```json_flow\s*([\s\S]*?)```/i);
  if (flowMatch) {
    try {
      const parsed = JSON.parse(flowMatch[1].trim());
      if (parsed && Array.isArray(parsed.steps)) flowchart = parsed;
    } catch {
      // ignore malformed JSON
    }
  }

  return { stickies, flowchart };
}

async function postApi(endpoint, payload, customApiKey = '') {
  const headers = { 'Content-Type': 'application/json' };
  if (customApiKey?.trim()) {
    headers['x-gemini-key'] = customApiKey.trim();
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || `Request failed (${res.status})`);
    err.code = data.error;
    throw err;
  }
  return data;
}

export const caApi = {
  chat: (payload, customApiKey) => postApi('/api/ai', { action: 'chat', ...payload }, customApiKey),
  evaluate: (payload, customApiKey) => postApi('/api/ai', { action: 'evaluate', ...payload }, customApiKey),
  generateTest: (payload, customApiKey) => postApi('/api/ai', { action: 'generate_test', ...payload }, customApiKey),
  fetchNotices: async () => {
    const res = await fetch('/api/icai-notices');
    if (!res.ok) throw new Error('Unable to load notices');
    return res.json();
  },
};
