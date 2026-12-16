// ARQUIVO: nexus-core/nexus-orchestrator.js
import { NEXUS_CONFIG } from './config.js';
import { NexusMemoryStore } from './memory-store.js';
import { NexusIntegrationsHub } from './integrations-hub.js';
import { queryCustomModel } from './custom-model-bridge.js';

function appendClosingQuestion(bodyText, persona) {
  const clean = String(bodyText || '').trim();
  if (!persona?.includeClosingQuestion) return clean;
  const question = String(
    persona?.closingQuestion || NEXUS_CONFIG.defaultPersona.closingQuestion
  ).trim();
  if (!question) return clean;
  if (clean.endsWith(question)) return clean;
  return `${clean}\n\n${question}`;
}

function formatByTone(rawAnswer, persona) {
  const text = String(rawAnswer || '').trim();
  if (persona?.tone === 'direto-pratico') {
    return text;
  }
  // Postura técnico-formal direta, sem rodeios
  return text.replace(/\s+\n/g, '\n');
}

export class NexusOrchestrator {
  constructor(authUser = null) {
    this.memory = new NexusMemoryStore(authUser);
    this.integrations = new NexusIntegrationsHub(authUser);
  }

  setUser(authUser = null) {
    this.memory.setUser(authUser);
    this.integrations.setUser(authUser);
  }

  configurePersona(partial = {}) {
    return this.memory.setPersona(partial);
  }

  registerApp(appConfig) {
    return this.integrations.registerApp(appConfig);
  }

  listApps() {
    return this.integrations.listApps();
  }

  async respond(userMessage, options = {}) {
    const prompt = String(userMessage || '').trim();
    const persona = this.memory.getPersona();

    if (!prompt) {
      const emptyMsg = formatByTone(
        'Nenhuma instrução foi informada. Envie uma pergunta, comando ou consulta para processamento.',
        persona
      );
      return appendClosingQuestion(emptyMsg, persona);
    }

    this.memory.extractAndLearnFromMessage(prompt);
    this.memory.appendTurn('user', prompt);

    const contextSnapshot = this.memory.getSafeContextSnapshot(options.brainItems);

    // 1. Tenta o conector do modelo próprio treinado (quando habilitado na Fase 3)
    const customResult = await queryCustomModel({
      prompt,
      contextSnapshot,
      signal: options.signal
    });

    if (customResult.handled) {
      const finalText = appendClosingQuestion(
        formatByTone(customResult.reply, persona),
        persona
      );
      this.memory.appendTurn('assistant', finalText);
      return finalText;
    }

    // 2. Resposta local determinística para clima de Caruaru-PE, apps e memória
    const lower = prompt.toLowerCase();
    let answer = '';

    if (/\b(clima|tempo|temperatura)\b/i.test(lower) && /caruaru/i.test(lower)) {
      const weather = await this.integrations.getCaruaruWeather();
      if (weather.ok) {
        answer =
          `Clima atual em ${weather.city}: ${weather.temperatureC}°C ` +
          `(sensação de ${weather.apparentTemperatureC}°C), umidade de ${weather.humidityPct}% ` +
          `e vento de ${weather.windKmh} km/h.`;
      } else {
        answer = `Não foi possível consultar o clima de ${weather.city} no momento (${weather.error}).`;
      }
    } else if (/\b(apps?|atalhos?|whatsapp|instagram)\b/i.test(lower) && /\b(listar|quais|cadastrad)\b/i.test(lower)) {
      const apps = this.integrations.listApps();
      answer = apps.length
        ? `Aplicativos cadastrados para o perfil atual: ${apps.map((a) => `${a.name} (${a.category})`).join(', ')}.`
        : 'Não há aplicativos cadastrados no perfil atual.';
    } else if (/\b(quem sou|minha mem[oó]ria|o que voc[eê] sabe)\b/i.test(lower)) {
      const facts = contextSnapshot.learnedFacts.map((f) => f.text);
      answer =
        `Perfil ativo: ${contextSnapshot.user.name}. Localidade base: ${contextSnapshot.bio.location}. ` +
        (facts.length
          ? `Fatos registrados na memória: ${facts.join(' | ')}.`
          : 'Nenhum fato adicional registrado na memória até o momento.');
    } else if (typeof options.fallbackHandler === 'function') {
      const externalReply = await options.fallbackHandler(prompt, contextSnapshot);
      answer = String(externalReply || '').trim() ||
        'Solicitação recebida e registrada no contexto local do NEXUS OS.';
    } else {
      answer =
        `Comando processado no motor local do NEXUS OS para ${contextSnapshot.user.name} ` +
        `(${contextSnapshot.bio.location}).`;
    }

    const finalReply = appendClosingQuestion(formatByTone(answer, persona), persona);
    this.memory.appendTurn('assistant', finalReply);
    return finalReply;
  }
}
