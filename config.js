// ARQUIVO: nexus-core/config.js
export const NEXUS_CONFIG = Object.freeze({
  appName: 'NEXUS OS',
  phase: 1,
  locale: 'pt-BR',
  defaultCity: 'Caruaru-PE',
  defaultCoords: Object.freeze({
    latitude: -8.2837,
    longitude: -35.9761
  }),
  defaultPersona: Object.freeze({
    tone: 'tecnico-formal', // 'tecnico-formal' | 'direto-pratico'
    closingQuestion: 'Você tem mais alguma outra questão?',
    includeClosingQuestion: true
  }),
  customModel: Object.freeze({
    enabled: false,
    endpointUrl: '', // Preencher na Fase 3 com a URL gratuita do modelo treinado
    modelName: 'nexus-custom-v1',
    timeoutMs: 12000
  }),
  storagePrefix: 'nexus_os_p1_',
  maxLearnedFacts: 250
});

export function getNexusEndpoint() {
  const url = String(NEXUS_CONFIG.customModel.endpointUrl || '').trim();
  return url;
}
