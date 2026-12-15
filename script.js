const APP_VERSION = '7.6.2';

const STORAGE_KEYS = {
  PROFILE: 'nexus_os_profile_v1',
  SETTINGS: 'nexus_os_settings_v1',
  GOOGLE_SESSION: 'nexus_os_google_session_v1',
  ACTIVE_VIEW: 'nexus_os_active_view_v1'
};

const SUPABASE_CONFIG = window.NEXUS_SUPABASE_CONFIG || {
  url: '',
  anonKey: '',
  table: 'user_profiles'
};

const DEFAULT_PROFILE = {
  displayName: '',
  preferredAddress: '',
  avatarMode: 'auto', // 'auto' | 'custom' | 'mascot'
  customAvatarDataUrl: '',
  mascotAsDefaultAssistant: true,
  theme: 'dark',
  accentColor: '#3b82f6',
  updatedAt: 0
};

const DEFAULT_SETTINGS = {
  tts: {
    enabled: false,
    voiceURI: '',
    stylePreset: 'system',
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0
  },
  ops: {
    enterToSend: true,
    localTelemetry: true,
    syncMode: 'auto'
  },
  updatedAt: 0
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return { ...structuredClone(fallback), ...JSON.parse(raw) };
  } catch (_) {
    return structuredClone(fallback);
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Falha ao salvar em localStorage:', key, err);
  }
}

let state = {
  profile: readJson(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
  settings: (() => {
    const base = readJson(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    base.tts = { ...DEFAULT_SETTINGS.tts, ...(base.tts || {}) };
    base.ops = { ...DEFAULT_SETTINGS.ops, ...(base.ops || {}) };
    return base;
  })(),
  googleSession: (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GOOGLE_SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  })(),
  activeView: localStorage.getItem(STORAGE_KEYS.ACTIVE_VIEW) || 'profile',
  activeSettingsTab: 'tts'
};

function getGoogleUser() {
  return state.googleSession?.user || null;
}

function resolveDisplayName() {
  const custom = (state.profile.displayName || '').trim();
  if (custom) return custom;
  const gUser = getGoogleUser();
  if (gUser?.name) return gUser.name;
  return 'Usuário';
}

function resolvePreferredAddress() {
  const addr = (state.profile.preferredAddress || '').trim();
  if (addr) return addr;
  const display = resolveDisplayName();
  return display.split(/\s+/)[0] || 'você';
}

function renderAvatarInto(container, sizeClass = 'nav') {
  if (!container) return;
  const gUser = getGoogleUser();
  const mode = state.profile.avatarMode;
  let imgSrc = '';

  if (mode === 'custom' && state.profile.customAvatarDataUrl) {
    imgSrc = state.profile.customAvatarDataUrl;
  } else if (mode === 'mascot') {
    imgSrc = '';
  } else if (gUser?.picture) {
    imgSrc = gUser.picture;
  } else if (state.profile.mascotAsDefaultAssistant) {
    imgSrc = '';
  }

  if (imgSrc) {
    container.innerHTML = `<img src="${imgSrc}" alt="Avatar" class="avatar-img" />`;
  } else {
    const label = sizeClass === 'mascot' ? '✦' : 'NX';
    container.innerHTML = `<span class="mascot-badge" aria-hidden="true">${label}</span>`;
  }
}

function applyThemeAndAccent() {
  document.body.setAttribute('data-theme', state.profile.theme === 'light' ? 'light' : 'dark');
  const accent = state.profile.accentColor || '#3b82f6';
  document.documentElement.style.setProperty('--accent', accent);
}

function setSyncBadge(text) {
  const el = document.getElementById('syncStatusBadge');
  if (el) el.textContent = text;
}

async function syncStateWithSupabase(forcePush = false) {
  const gUser = getGoogleUser();
  if (!SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey || !gUser?.sub) {
    setSyncBadge(gUser ? 'Local (Google ativo)' : 'Local');
    return;
  }

  setSyncBadge('Sincronizando...');
  const endpoint = `${SUPABASE_CONFIG.url.replace(/\/$/, '')}/rest/v1/${SUPABASE_CONFIG.table}?user_id=eq.${encodeURIComponent(gUser.sub)}&select=profile_data,settings_data,updated_at`;
  const headers = {
    apikey: SUPABASE_CONFIG.anonKey,
    Authorization: `Bearer ${state.googleSession?.accessToken || SUPABASE_CONFIG.anonKey}`,
    'Content-Type': 'application/json'
  };

  try {
    const res = await fetch(endpoint, { headers });
    if (res.ok) {
      const rows = await res.json();
      const remote = Array.isArray(rows) && rows[0] ? rows[0] : null;
      const localTs = Math.max(Number(state.profile.updatedAt || 0), Number(state.settings.updatedAt || 0));
      const remoteTs = remote?.updated_at ? Date.parse(remote.updated_at) : 0;

      if (!forcePush && remote && remoteTs > localTs) {
        if (remote.profile_data) {
          state.profile = { ...DEFAULT_PROFILE, ...remote.profile_data, updatedAt: remoteTs };
          writeJson(STORAGE_KEYS.PROFILE, state.profile);
        }
        if (remote.settings_data) {
          const mergedSettings = { ...DEFAULT_SETTINGS, ...remote.settings_data, updatedAt: remoteTs };
          mergedSettings.tts = { ...DEFAULT_SETTINGS.tts, ...(mergedSettings.tts || {}) };
          mergedSettings.ops = { ...DEFAULT_SETTINGS.ops, ...(mergedSettings.ops || {}) };
          state.settings = mergedSettings;
          writeJson(STORAGE_KEYS.SETTINGS, state.settings);
        }
        hydrateForms();
      }
    }

    const pushUrl = `${SUPABASE_CONFIG.url.replace(/\/$/, '')}/rest/v1/${SUPABASE_CONFIG.table}?on_conflict=user_id`;
    const tsNow = Date.now();
    state.profile.updatedAt = Math.max(Number(state.profile.updatedAt || 0), tsNow);
    state.settings.updatedAt = Math.max(Number(state.settings.updatedAt || 0), tsNow);
    writeJson(STORAGE_KEYS.PROFILE, state.profile);
    writeJson(STORAGE_KEYS.SETTINGS, state.settings);

    const pushRes = await fetch(pushUrl, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{
        user_id: gUser.sub,
        profile_data: state.profile,
        settings_data: state.settings,
        updated_at: new Date(tsNow).toISOString()
      }])
    });

    setSyncBadge(pushRes.ok ? 'Sincronizado (Supabase)' : 'Local + Pendente');
  } catch (err) {
    console.warn('Erro de sincronização Supabase:', err);
    setSyncBadge('Offline / Local');
  }
}

function saveProfile(triggerSync = true) {
  state.profile.updatedAt = Date.now();
  writeJson(STORAGE_KEYS.PROFILE, state.profile);
  applyThemeAndAccent();
  renderUI();
  if (triggerSync && state.settings.ops.syncMode === 'auto') {
    syncStateWithSupabase(true);
  }
}

function saveSettings(triggerSync = true) {
  state.settings.updatedAt = Date.now();
  writeJson(STORAGE_KEYS.SETTINGS, state.settings);
  renderUI();
  if (triggerSync && state.settings.ops.syncMode === 'auto') {
    syncStateWithSupabase(true);
  }
}

function getVoicesList() {
  return typeof window.speechSynthesis !== 'undefined' ? window.speechSynthesis.getVoices() : [];
}

function populateVoiceSelect() {
  const select = document.getElementById('ttsVoiceSelect');
  if (!select) return;
  const voices = getVoicesList();
  const currentURI = state.settings.tts.voiceURI;

  select.innerHTML = '';
  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = 'Padrão do sistema / Automática';
  select.appendChild(defaultOpt);

  voices.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v.voiceURI;
    opt.textContent = `${v.name} (${v.lang})${v.default ? ' • Padrão' : ''}`;
    if (v.voiceURI === currentURI) opt.selected = true;
    select.appendChild(opt);
  });
}

function computeSpeechParams() {
  const tts = state.settings.tts;
  let rateMult = 1.0;
  let pitchDelta = 0.0;

  if (tts.stylePreset === 'focused') {
    rateMult = 1.12;
    pitchDelta = -0.05;
  } else if (tts.stylePreset === 'calm') {
    rateMult = 0.88;
    pitchDelta = -0.08;
  } else if (tts.stylePreset === 'expressive') {
    rateMult = 1.04;
    pitchDelta = 0.08;
  }

  return {
    rate: Math.min(2, Math.max(0.5, Number(tts.rate || 1) * rateMult)),
    pitch: Math.min(2, Math.max(0.5, Number(tts.pitch || 1) + pitchDelta)),
    volume: Math.min(1, Math.max(0, Number(tts.volume ?? 1)))
  };
}

function speakText(rawText, { ignoreEnabledFlag = false } = {}) {
  const tts = state.settings.tts;
  if (!ignoreEnabledFlag && !tts.enabled) return;
  if (!('speechSynthesis' in window) || !rawText) return;

  window.speechSynthesis.cancel();
  const address = resolvePreferredAddress();
  const text = String(rawText).replaceAll('{{tratamento}}', address);

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = getVoicesList();
  const voiceObj = voices.find((v) => v.voiceURI === tts.voiceURI);
  if (voiceObj) {
    utterance.voice = voiceObj;
    utterance.lang = voiceObj.lang;
  } else {
    utterance.lang = navigator.language || 'pt-BR';
  }

  const params = computeSpeechParams();
  utterance.rate = params.rate;
  utterance.pitch = params.pitch;
  utterance.volume = params.volume;

  window.speechSynthesis.speak(utterance);
}

function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function connectOrSwitchGoogleAccount() {
  // Fluxo delegado exclusivamente à conta Google (GIS / OAuth / sessão externa)
  if (typeof window.nexusGoogleSignIn === 'function') {
    window.nexusGoogleSignIn({ prompt: 'select_account' });
    return;
  }

  // Fallback de demonstração local de sessão Google sem senhas ou PINs internos
  const sampleEmail = prompt('Informe o e-mail da conta Google para sessão delegada:');
  if (!sampleEmail) return;
  const cleanEmail = sampleEmail.trim();
  const inferredName = cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  state.googleSession = {
    accessToken: `session_${Date.now()}`,
    user: {
      sub: `google_${btoa(cleanEmail).replace(/=/g, '')}`,
      name: inferredName || 'Conta Google',
      email: cleanEmail,
      picture: ''
    }
  };
  writeJson(STORAGE_KEYS.GOOGLE_SESSION, state.googleSession);
  renderUI();
  hydrateForms();
  syncStateWithSupabase(false);
}

function signOutGoogleAccount() {
  stopSpeaking();
  if (typeof window.nexusGoogleSignOut === 'function') {
    try { window.nexusGoogleSignOut(); } catch (_) {}
  }
  state.googleSession = null;
  try {
    localStorage.removeItem(STORAGE_KEYS.GOOGLE_SESSION);
    sessionStorage.clear();
  } catch (_) {}
  setSyncBadge('Local');
  renderUI();
  hydrateForms();
}

function switchView(viewName) {
  const validViews = ['profile', 'assistant', 'workspace', 'settings'];
  const next = validViews.includes(viewName) ? viewName : 'profile';
  state.activeView = next;
  try { localStorage.setItem(STORAGE_KEYS.ACTIVE_VIEW, next); } catch (_) {}

  const titles = {
    profile: 'Perfil',
    assistant: 'Assistente',
    workspace: 'Workspace',
    settings: 'Configurações'
  };
  const titleEl = document.getElementById('activeViewTitle');
  if (titleEl) titleEl.textContent = titles[next];

  document.querySelectorAll('.view').forEach((sec) => {
    const isTarget = sec.id === `view-${next}`;
    sec.hidden = !isTarget;
    sec.classList.toggle('active', isTarget);
  });

  document.querySelectorAll('.drawer-nav .nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === next);
  });

  closeDrawer();
}

function switchSettingsTab(tabName) {
  const validTabs = ['tts', 'ops', 'google'];
  state.activeSettingsTab = validTabs.includes(tabName) ? tabName : 'tts';

  document.querySelectorAll('.settings-tabs .tab-btn').forEach((btn) => {
    const active = btn.dataset.settingsTab === state.activeSettingsTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  document.querySelectorAll('.settings-panel').forEach((panel) => {
    const active = panel.id === `settings-panel-${state.activeSettingsTab}`;
    panel.hidden = !active;
    panel.classList.toggle('active', active);
  });
}

function openDrawer() {
  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawerBackdrop');
  if (drawer) drawer.classList.add('open');
  if (backdrop) backdrop.hidden = false;
}

function closeDrawer() {
  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawerBackdrop');
  if (drawer) drawer.classList.remove('open');
  if (backdrop) backdrop.hidden = true;
}

function renderUI() {
  const displayName = resolveDisplayName();
  const address = resolvePreferredAddress();
  const gUser = getGoogleUser();

  const drawerNameEl = document.getElementById('drawerDisplayName');
  const drawerAddrEl = document.getElementById('drawerPreferredAddress');
  if (drawerNameEl) drawerNameEl.textContent = displayName;
  if (drawerAddrEl) drawerAddrEl.textContent = `Chamar como: ${address}`;

  renderAvatarInto(document.getElementById('drawerProfileAvatar'), 'nav');
  renderAvatarInto(document.getElementById('profilePreviewBox'), 'profile');
  renderAvatarInto(document.getElementById('assistantMascotStage'), 'mascot');

  const summaryName = document.getElementById('profileSummaryName');
  const summaryAddr = document.getElementById('profileSummaryAddress');
  const summaryGoogle = document.getElementById('profileSummaryGoogle');
  if (summaryName) summaryName.textContent = displayName;
  if (summaryAddr) summaryAddr.textContent = `Tratamento: ${address}`;
  if (summaryGoogle) {
    summaryGoogle.textContent = gUser
      ? `Conta Google: ${gUser.name || gUser.email} (${gUser.email || ''})`
      : 'Conta Google: não conectada';
  }

  const greetEl = document.getElementById('assistantGreetingPreview');
  if (greetEl) {
    greetEl.textContent = `Pronto para atender ${address} • Mascote padrão: ${state.profile.mascotAsDefaultAssistant ? 'Ativo' : 'Desativado'}`;
  }

  const gImg = document.getElementById('googleAvatarImg');
  const gName = document.getElementById('googleNameText');
  const gEmail = document.getElementById('googleEmailText');
  if (gName) gName.textContent = gUser?.name || (gUser ? 'Conta Google' : 'Não conectado');
  if (gEmail) gEmail.textContent = gUser?.email || 'Autenticação gerenciada exclusivamente pela conta Google';
  if (gImg) {
    if (gUser?.picture) {
      gImg.src = gUser.picture;
      gImg.style.display = 'block';
    } else {
      gImg.removeAttribute('src');
      gImg.style.display = 'none';
    }
  }

  const rateLbl = document.getElementById('ttsRateLabel');
  const pitchLbl = document.getElementById('ttsPitchLabel');
  const volLbl = document.getElementById('ttsVolumeLabel');
  if (rateLbl) rateLbl.textContent = `${Number(state.settings.tts.rate).toFixed(2)}x`;
  if (pitchLbl) pitchLbl.textContent = Number(state.settings.tts.pitch).toFixed(2);
  if (volLbl) volLbl.textContent = `${Math.round(Number(state.settings.tts.volume) * 100)}%`;
}

function hydrateForms() {
  document.getElementById('displayNameInput').value = state.profile.displayName || '';
  document.getElementById('preferredAddressInput').value = state.profile.preferredAddress || '';
  document.getElementById('avatarModeSelect').value = state.profile.avatarMode || 'auto';
  document.getElementById('mascotAsDefaultAssistantInput').checked = Boolean(state.profile.mascotAsDefaultAssistant);
  document.getElementById('themeSelect').value = state.profile.theme || 'dark';
  document.getElementById('accentColorInput').value = state.profile.accentColor || '#3b82f6';

  document.getElementById('ttsEnabledInput').checked = Boolean(state.settings.tts.enabled);
  document.getElementById('ttsStylePresetSelect').value = state.settings.tts.stylePreset || 'system';
  document.getElementById('ttsRateInput').value = String(state.settings.tts.rate ?? 1);
  document.getElementById('ttsPitchInput').value = String(state.settings.tts.pitch ?? 1);
  document.getElementById('ttsVolumeInput').value = String(state.settings.tts.volume ?? 1);
  populateVoiceSelect();

  document.getElementById('opEnterToSendInput').checked = Boolean(state.settings.ops.enterToSend);
  document.getElementById('opLocalTelemetryInput').checked = Boolean(state.settings.ops.localTelemetry);
  document.getElementById('opSyncModeSelect').value = state.settings.ops.syncMode || 'auto';
}

function handleAvatarFileUpload(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 256;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      state.profile.customAvatarDataUrl = canvas.toDataURL('image/jpeg', 0.82);
      state.profile.avatarMode = 'custom';
      document.getElementById('avatarModeSelect').value = 'custom';
      saveProfile(true);
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

function initGraphCanvas() {
  const canvas = document.getElementById('nexusGraphCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const nodes = [
    { id: 'perfil', label: 'Perfil', x: 140, y: 120 },
    { id: 'assistente', label: 'Assistente', x: 340, y: 85 },
    { id: 'tts', label: 'TTS & Voz', x: 520, y: 155 },
    { id: 'google', label: 'Conta Google', x: 260, y: 205 }
  ];
  let activeNode = null;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#3b82f6';
    const isLight = document.body.getAttribute('data-theme') === 'light';

    ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.22)' : 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }

    nodes.forEach((n) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label.slice(0, 6), n.x, n.y);
    });
  }

  canvas.onpointerdown = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;
    activeNode = nodes.find((n) => Math.hypot(n.x - px, n.y - py) <= 26) || null;
    if (activeNode) canvas.setPointerCapture(e.pointerId);
  };

  canvas.onpointermove = (e) => {
    if (!activeNode) return;
    const rect = canvas.getBoundingClientRect();
    activeNode.x = Math.max(28, Math.min(canvas.width - 28, (e.clientX - rect.left) * (canvas.width / rect.width)));
    activeNode.y = Math.max(28, Math.min(canvas.height - 28, (e.clientY - rect.top) * (canvas.height / rect.height)));
    draw();
  };

  canvas.onpointerup = () => {
    activeNode = null;
  };

  draw();
}

function bindEvents() {
  document.getElementById('openDrawerBtn')?.addEventListener('click', openDrawer);
  document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);

  document.querySelectorAll('.drawer-nav .nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('.settings-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchSettingsTab(btn.dataset.settingsTab));
  });

  document.getElementById('profileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.displayName = document.getElementById('displayNameInput').value;
    state.profile.preferredAddress = document.getElementById('preferredAddressInput').value;
    state.profile.avatarMode = document.getElementById('avatarModeSelect').value;
    state.profile.mascotAsDefaultAssistant = document.getElementById('mascotAsDefaultAssistantInput').checked;
    state.profile.theme = document.getElementById('themeSelect').value;
    state.profile.accentColor = document.getElementById('accentColorInput').value;
    saveProfile(true);
  });

  document.getElementById('avatarFileInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    handleAvatarFileUpload(file);
  });

  document.getElementById('clearCustomAvatarBtn')?.addEventListener('click', () => {
    state.profile.customAvatarDataUrl = '';
    if (state.profile.avatarMode === 'custom') {
      state.profile.avatarMode = 'auto';
      document.getElementById('avatarModeSelect').value = 'auto';
    }
    saveProfile(true);
  });

  document.getElementById('syncNowBtn')?.addEventListener('click', () => {
    syncStateWithSupabase(true);
  });

  // TTS & Voz
  document.getElementById('ttsEnabledInput')?.addEventListener('change', (e) => {
    state.settings.tts.enabled = e.target.checked;
    if (!e.target.checked) stopSpeaking();
    saveSettings(true);
  });

  document.getElementById('ttsVoiceSelect')?.addEventListener('change', (e) => {
    state.settings.tts.voiceURI = e.target.value;
    saveSettings(true);
  });

  document.getElementById('ttsStylePresetSelect')?.addEventListener('change', (e) => {
    state.settings.tts.stylePreset = e.target.value;
    saveSettings(true);
  });

  document.getElementById('ttsRateInput')?.addEventListener('input', (e) => {
    state.settings.tts.rate = Number(e.target.value);
    renderUI();
  });
  document.getElementById('ttsRateInput')?.addEventListener('change', () => saveSettings(true));

  document.getElementById('ttsPitchInput')?.addEventListener('input', (e) => {
    state.settings.tts.pitch = Number(e.target.value);
    renderUI();
  });
  document.getElementById('ttsPitchInput')?.addEventListener('change', () => saveSettings(true));

  document.getElementById('ttsVolumeInput')?.addEventListener('input', (e) => {
    state.settings.tts.volume = Number(e.target.value);
    renderUI();
  });
  document.getElementById('ttsVolumeInput')?.addEventListener('change', () => saveSettings(true));

  document.getElementById('ttsPreviewBtn')?.addEventListener('click', () => {
    speakText('Olá {{tratamento}}, esta é uma prévia da voz configurada no NEXUS OS.', { ignoreEnabledFlag: true });
  });

  document.getElementById('ttsStopBtn')?.addEventListener('click', stopSpeaking);

  document.getElementById('assistantSpeakBtn')?.addEventListener('click', () => {
    const txt = document.getElementById('assistantTestInput')?.value || '';
    speakText(txt, { ignoreEnabledFlag: true });
  });
  document.getElementById('assistantStopSpeakBtn')?.addEventListener('click', stopSpeaking);

  // Operacional
  document.getElementById('opEnterToSendInput')?.addEventListener('change', (e) => {
    state.settings.ops.enterToSend = e.target.checked;
    saveSettings(true);
  });

  document.getElementById('opLocalTelemetryInput')?.addEventListener('change', (e) => {
    state.settings.ops.localTelemetry = e.target.checked;
    saveSettings(true);
  });

  document.getElementById('opSyncModeSelect')?.addEventListener('change', (e) => {
    state.settings.ops.syncMode = e.target.value;
    saveSettings(true);
  });

  document.getElementById('opClearCacheBtn')?.addEventListener('click', async () => {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    setSyncBadge('Cache limpo');
  });

  document.getElementById('opResetPrefsBtn')?.addEventListener('click', () => {
    const keepTts = state.settings.tts;
    state.settings = { ...structuredClone(DEFAULT_SETTINGS), tts: keepTts };
    hydrateForms();
    saveSettings(true);
  });

  // Conta Google (sem senhas ou PINs internos)
  document.getElementById('googleConnectBtn')?.addEventListener('click', connectOrSwitchGoogleAccount);
  document.getElementById('googleSignOutBtn')?.addEventListener('click', signOutGoogleAccount);

  if ('speechSynthesis' in window) {
    window.speechSynthesis.addEventListener('voiceschanged', populateVoiceSelect);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyThemeAndAccent();
  hydrateForms();
  renderUI();
  bindEvents();
  initGraphCanvas();
  switchView(state.activeView);
  switchSettingsTab(state.activeSettingsTab);
  syncStateWithSupabase(false);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Falha ao registrar Service Worker:', err);
    });
  }
});
