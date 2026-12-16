// ARQUIVO: nexus-core/memory-store.js
import { NEXUS_CONFIG } from './config.js';
import { buildScopedStorageKey, resolveUserScope } from './user-scope.js';

const DEFAULT_BIO_MEMORY = Object.freeze({
  owner: 'Luan Moisés',
  location: 'Caruaru-PE',
  family: ['Mãe', 'Pai'],
  peers: ['Lucas Magalhães'],
  collaborators: ['Júlia', 'Luciana'],
  routineNotes: [
    'Projeto principal: NEXUS OS (PWA)',
    'Foco em eficiência, desempenho mobile e organização'
  ]
});

function createDefaultStore() {
  return {
    persona: {
      tone: NEXUS_CONFIG.defaultPersona.tone,
      closingQuestion: NEXUS_CONFIG.defaultPersona.closingQuestion,
      includeClosingQuestion: NEXUS_CONFIG.defaultPersona.includeClosingQuestion
    },
    bio: {
      owner: DEFAULT_BIO_MEMORY.owner,
      location: DEFAULT_BIO_MEMORY.location,
      family: [...DEFAULT_BIO_MEMORY.family],
      peers: [...DEFAULT_BIO_MEMORY.peers],
      collaborators: [...DEFAULT_BIO_MEMORY.collaborators],
      routineNotes: [...DEFAULT_BIO_MEMORY.routineNotes]
    },
    learnedFacts: [],
    history: []
  };
}

export class NexusMemoryStore {
  constructor(authUser = null) {
    this.setUser(authUser);
  }

  setUser(authUser = null) {
    this.scope = resolveUserScope(authUser);
    this.storeKey = buildScopedStorageKey(this.scope, 'memory_v1');
    this.data = this._load();
  }

  _load() {
    const fallback = createDefaultStore();
    try {
      const raw = localStorage.getItem(this.storeKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        persona: {
          ...fallback.persona,
          ...(parsed.persona && typeof parsed.persona === 'object' ? parsed.persona : {})
        },
        bio: {
          ...fallback.bio,
          ...(parsed.bio && typeof parsed.bio === 'object' ? parsed.bio : {})
        },
        learnedFacts: Array.isArray(parsed.learnedFacts) ? parsed.learnedFacts : [],
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (_) {
      return fallback;
    }
  }

  _save() {
    try {
      localStorage.setItem(this.storeKey, JSON.stringify(this.data));
    } catch (_) {
      // Ignora falhas de quota do localStorage sem interromper o fluxo
    }
  }

  setPersona(partial = {}) {
    if (partial.tone === 'tecnico-formal' || partial.tone === 'direto-pratico') {
      this.data.persona.tone = partial.tone;
    }
    if (typeof partial.closingQuestion === 'string' && partial.closingQuestion.trim()) {
      this.data.persona.closingQuestion = partial.closingQuestion.trim();
    }
    if (typeof partial.includeClosingQuestion === 'boolean') {
      this.data.persona.includeClosingQuestion = partial.includeClosingQuestion;
    }
    this._save();
    return { ...this.data.persona };
  }

  getPersona() {
    return { ...this.data.persona };
  }

  addLearnedFact(factText, category = 'geral', options = {}) {
    if (options.secret === true) {
      return null; // Itens secretos jamais são persistidos pela memória da IA
    }
    const cleanText = String(factText || '').trim();
    if (!cleanText) return null;

    const normalized = cleanText.toLowerCase();
    const existing = this.data.learnedFacts.find(
      (item) => String(item.text || '').toLowerCase() === normalized
    );
    if (existing) {
      existing.updatedAt = new Date().toISOString();
      this._save();
      return existing;
    }

    const entry = {
      id: `fact_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      text: cleanText,
      category: String(category || 'geral').trim() || 'geral',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.data.learnedFacts.unshift(entry);
    if (this.data.learnedFacts.length > NEXUS_CONFIG.maxLearnedFacts) {
      this.data.learnedFacts.length = NEXUS_CONFIG.maxLearnedFacts;
    }
    this._save();
    return entry;
  }

  extractAndLearnFromMessage(userMessage) {
    const text = String(userMessage || '').trim();
    if (!text) return [];

    // Evita armazenar credenciais, senhas ou chaves sensíveis
    if (/\b(senha|password|token|api[_-]?key|secret)\b/i.test(text)) {
      return [];
    }

    const patterns = [
      /^(?:lembra(?:r)?\s+que|anota(?:r)?\s+que|guarda(?:r)?\s+que)\s+(.+)$/i,
      /^(?:meu|minha)\s+(.+)$/i
    ];

    const learned = [];
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        const saved = this.addLearnedFact(match[1].trim(), 'conversa');
        if (saved) learned.push(saved);
        break;
      }
    }
    return learned;
  }

  searchFacts(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [...this.data.learnedFacts];
    return this.data.learnedFacts.filter(
      (item) =>
        String(item.text || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q)
    );
  }

  appendTurn(role, content) {
    const cleanRole = role === 'assistant' ? 'assistant' : 'user';
    const cleanContent = String(content || '').trim();
    if (!cleanContent) return;

    this.data.history.push({
      role: cleanRole,
      content: cleanContent,
      at: new Date().toISOString()
    });

    if (this.data.history.length > 100) {
      this.data.history = this.data.history.slice(-100);
    }
    this._save();
  }

  getSafeContextSnapshot(externalBrainItems = []) {
    const safeBrain = Array.isArray(externalBrainItems)
      ? externalBrainItems
          .filter((item) => item && item.secret !== true)
          .slice(0, 20)
          .map((item) => ({
            title: String(item.title || '').trim(),
            cat: String(item.cat || 'nota').trim(),
            body: String(item.body || '').trim().slice(0, 240)
          }))
      : [];

    return {
      user: {
        id: this.scope.userId,
        name: this.scope.name,
        email: this.scope.email
      },
      persona: { ...this.data.persona },
      bio: {
        ...this.data.bio,
        family: [...this.data.bio.family],
        peers: [...this.data.bio.peers],
        collaborators: [...this.data.bio.collaborators],
        routineNotes: [...this.data.bio.routineNotes]
      },
      learnedFacts: this.data.learnedFacts.slice(0, 30),
      brainNotes: safeBrain
    };
  }
}
