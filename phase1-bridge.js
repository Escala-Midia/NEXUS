// ARQUIVO: nexus-core/phase1-bridge.js
// Ponte de integração Fase 1 entre o NEXUS OS (script.js / index.html) e os módulos nexus-core/
import { NEXUS_CONFIG } from './config.js';
import { resolveUserScope } from './user-scope.js';
import { NexusMemoryStore } from './memory-store.js';

export class Phase1Bridge {
  constructor(config = {}) {
    this.config = Object.assign({}, NEXUS_CONFIG, config);
    this.scope = resolveUserScope();
    this.memoryStore = new NexusMemoryStore(this.scope);
    this.initialized = false;
  }

  async init() {
    await this.memoryStore.load();
    this.initialized = true;
    console.log('[Phase1Bridge] Inicializado com sucesso para o escopo:', this.scope);
    return this.initialized;
  }

  async syncState(stateObj) {
    if (!this.initialized) await this.init();
    return await this.memoryStore.persistState(stateObj);
  }

  getBridgeStatus() {
    return {
      initialized: this.initialized,
      scope: this.scope,
      timestamp: new Date().toISOString()
    };
  }
}

export default Phase1Bridge;
