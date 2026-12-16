// ARQUIVO: nexus-core/user-scope.js
import { NEXUS_CONFIG } from './config.js';

const GUEST_USER_ID = 'guest_local';

function sanitizeScopeKey(raw) {
  const clean = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._@-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || GUEST_USER_ID;
}

export function resolveUserScope(authUser = null) {
  if (!authUser || typeof authUser !== 'object') {
    return {
      userId: GUEST_USER_ID,
      email: '',
      name: 'Visitante Local',
      isAuthenticated: false,
      storageKey: `${NEXUS_CONFIG.storagePrefix}scope_${GUEST_USER_ID}`
    };
  }

  const rawId = authUser.sub || authUser.id || authUser.email || GUEST_USER_ID;
  const userId = sanitizeScopeKey(rawId);
  const email = String(authUser.email || '').trim().toLowerCase();
  const name = String(authUser.name || email || 'Usuário Google').trim();

  return {
    userId,
    email,
    name,
    isAuthenticated: Boolean(authUser.sub || authUser.id || email),
    storageKey: `${NEXUS_CONFIG.storagePrefix}scope_${userId}`
  };
}

export function buildScopedStorageKey(scope, suffix) {
  const activeScope = scope && scope.storageKey ? scope : resolveUserScope(scope);
  return `${activeScope.storageKey}__${String(suffix || 'data').trim()}`;
}
