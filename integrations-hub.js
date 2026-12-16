// ARQUIVO: nexus-core/integrations-hub.js
import { NEXUS_CONFIG } from './config.js';
import { buildScopedStorageKey, resolveUserScope } from './user-scope.js';

const DEFAULT_APPS = Object.freeze([
  {
    id: 'app_whatsapp',
    name: 'WhatsApp',
    category: 'mensagens',
    url: 'https://wa.me/',
    scheme: 'whatsapp://',
    connectorStatus: 'preparado_fase_1',
    notes: 'Atalho direto e base estrutural para conector futuro'
  },
  {
    id: 'app_instagram',
    name: 'Instagram',
    category: 'social',
    url: 'https://www.instagram.com/',
    scheme: 'instagram://app',
    connectorStatus: 'preparado_fase_1',
    notes: 'Atalho direto e base estrutural para conector futuro'
  }
]);

export class NexusIntegrationsHub {
  constructor(authUser = null) {
    this.setUser(authUser);
  }

  setUser(authUser = null) {
    this.scope = resolveUserScope(authUser);
    this.storageKey = buildScopedStorageKey(this.scope, 'integrations_v1');
    this.apps = this._loadApps();
  }

  _loadApps() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return DEFAULT_APPS.map((item) => ({ ...item }));
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_APPS.map((item) => ({ ...item }));
    } catch (_) {
      return DEFAULT_APPS.map((item) => ({ ...item }));
    }
  }

  _saveApps() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.apps));
    } catch (_) {
      // Ignora falhas de armazenamento local
    }
  }

  listApps() {
    return this.apps.map((item) => ({ ...item }));
  }

  registerApp({ name, url = '', scheme = '', category = 'atalho', notes = '' }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) {
      throw new Error('Nome do aplicativo é obrigatório.');
    }

    const cleanUrl = String(url || '').trim();
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      throw new Error('A URL deve começar com http:// ou https://.');
    }

    const id = `app_${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now().toString(36)}`;
    const record = {
      id,
      name: cleanName,
      category: String(category || 'atalho').trim() || 'atalho',
      url: cleanUrl,
      scheme: String(scheme || '').trim(),
      connectorStatus: 'cadastrado',
      notes: String(notes || '').trim(),
      createdAt: new Date().toISOString()
    };

    this.apps.push(record);
    this._saveApps();
    return { ...record };
  }

  removeApp(appId) {
    const before = this.apps.length;
    this.apps = this.apps.filter((item) => item.id !== appId);
    if (this.apps.length !== before) {
      this._saveApps();
      return true;
    }
    return false;
  }

  buildLaunchPlan(nameOrId) {
    const query = String(nameOrId || '').trim().toLowerCase();
    const app = this.apps.find(
      (item) => item.id.toLowerCase() === query || item.name.toLowerCase() === query
    );
    if (!app) {
      return {
        found: false,
        message: `Aplicativo "${nameOrId}" não encontrado no cadastro do usuário.`
      };
    }

    return {
      found: true,
      app: { ...app },
      launchTarget: app.url || app.scheme || '',
      instructions: `Abrir ${app.name} via ${app.url || app.scheme || 'configuração manual'}.`
    };
  }

  async getCaruaruWeather(coords = NEXUS_CONFIG.defaultCoords) {
    const lat = Number(coords?.latitude ?? NEXUS_CONFIG.defaultCoords.latitude);
    const lon = Number(coords?.longitude ?? NEXUS_CONFIG.defaultCoords.longitude);
    const endpoint =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
      `&longitude=${encodeURIComponent(lon)}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&timezone=America%2FRecife`;

    try {
      const response = await fetch(endpoint, { method: 'GET' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const current = data.current || {};
      return {
        ok: true,
        city: NEXUS_CONFIG.defaultCity,
        temperatureC: current.temperature_2m ?? null,
        apparentTemperatureC: current.apparent_temperature ?? null,
        humidityPct: current.relative_humidity_2m ?? null,
        windKmh: current.wind_speed_10m ?? null,
        weatherCode: current.weather_code ?? null,
        updatedAt: current.time || new Date().toISOString()
      };
    } catch (err) {
      return {
        ok: false,
        city: NEXUS_CONFIG.defaultCity,
        error: err && err.message ? err.message : 'Falha ao consultar clima de Caruaru-PE.'
      };
    }
  }
}
