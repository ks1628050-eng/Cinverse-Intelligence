import { env, isAiGatewayConfigured, isLiveLlmConfigured } from '../config/env.js';

export function getAiModeInfo() {
  if (isAiGatewayConfigured()) {
    return {
      mode: 'live-llm',
      provider: 'vercel-ai-gateway',
      model: env.aiGatewayModel,
      sdk: 'ai@7.1.15 (ToolLoopAgent)',
      note: `Connected via Vercel AI SDK ToolLoopAgent & AI Gateway (${env.aiGatewayModel}).`,
    };
  }
  return {
    mode: isLiveLlmConfigured() ? 'live-llm' : 'demo-grounded',
    provider: isLiveLlmConfigured() ? env.llmProvider : 'none',
    model: isLiveLlmConfigured() ? env.llmModel || defaultModel(env.llmProvider) : 'deterministic-grounded-engine',
    sdk: 'ai@7.1.15 (ToolLoopAgent ready)',
    note: isLiveLlmConfigured()
      ? `Connected to ${env.llmProvider} via backend environment variables.`
      : 'No AI_GATEWAY_API_KEY or LLM_API_KEY configured on backend. Running transparent data-grounded demo engine strictly from stored records.',
  };
}

function defaultModel(provider) {
  if (provider === 'gemini') return 'gemini-2.0-flash';
  if (provider === 'openai') return 'gpt-4o-mini';
  return '';
}

/**
 * Invokes an external LLM strictly from the backend when configured.
 * Returns null if no key is configured or if the call fails so callers fall back transparently.
 */
export async function generateWithLlm({ systemPrompt, userPrompt }) {
  if (!isLiveLlmConfigured()) return null;

  try {
    if (env.llmProvider === 'gemini') {
      const model = env.llmModel || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.llmApiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        }),
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = await res.json();
      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      return raw ? JSON.parse(raw) : null;
    }

    if (env.llmProvider === 'openai') {
      const model = env.llmModel || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.llmApiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const json = await res.json();
      const raw = json?.choices?.[0]?.message?.content;
      return raw ? JSON.parse(raw) : null;
    }

    return null;
  } catch (err) {
    console.warn(`[llm] Provider call failed (${err.message}); falling back to grounded demo engine.`);
    return null;
  }
}
