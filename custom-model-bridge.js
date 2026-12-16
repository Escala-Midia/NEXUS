// ARQUIVO: nexus-core/custom-model-bridge.js
import { NEXUS_CONFIG, getNexusEndpoint } from './config.js';

export async function queryCustomModel({ prompt, contextSnapshot, signal }) {
  const endpoint = getNexusEndpoint();
  if (!NEXUS_CONFIG.customModel.enabled || !endpoint) {
    return {
      handled: false,
      reason: 'custom_model_not_configured'
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    NEXUS_CONFIG.customModel.timeoutMs
  );

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: NEXUS_CONFIG.customModel.modelName,
        prompt: String(prompt || ''),
        context: contextSnapshot || {}
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      return {
        handled: false,
        reason: `http_${response.status}`
      };
    }

    const payload = await response.json();
    const reply =
      payload?.reply ??
      payload?.response ??
      payload?.text ??
      payload?.choices?.[0]?.message?.content ??
      '';

    const cleanReply = String(reply || '').trim();
    if (!cleanReply) {
      return {
        handled: false,
        reason: 'empty_response'
      };
    }

    return {
      handled: true,
      reply: cleanReply,
      source: 'custom-model'
    };
  } catch (_) {
    return {
      handled: false,
      reason: 'network_or_timeout'
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
