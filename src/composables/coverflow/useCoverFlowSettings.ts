import { reactive, watch } from "vue";
import { setUserPreference } from "@/composables/userPreferences";
import {
  DEFAULT_COVERFLOW_SETTINGS,
  resolveServerDefaultSettings,
  sanitizeCoverFlowSettings,
  type CoverFlowServerConfig,
  type CoverFlowSettings,
} from "@/helpers/coverflow/settings";
import { api } from "@/plugins/api";
import { store } from "@/plugins/store";

const PREF_KEY = "coverflow.settings";
const LOCAL_STORAGE_KEY = "ma_coverflow_user_settings_v1";
const SAVE_DEBOUNCE_MS = 350;

let serverDefaults: CoverFlowSettings = { ...DEFAULT_COVERFLOW_SETTINGS };
let userOverrides: Partial<Record<keyof CoverFlowSettings, unknown>> = {};
let isHydrating = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let serverConfigLoaded = false;

function readLocalOverrides(): Partial<
  Record<keyof CoverFlowSettings, unknown>
> {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Partial<Record<keyof CoverFlowSettings, unknown>>)
      : {};
  } catch {
    return {};
  }
}

function readUserPrefOverrides(): Partial<
  Record<keyof CoverFlowSettings, unknown>
> {
  const pref = store.currentUser?.preferences?.[PREF_KEY];
  if (pref && typeof pref === "object") {
    return pref as Partial<Record<keyof CoverFlowSettings, unknown>>;
  }
  return readLocalOverrides();
}

function writeLocalOverrides(
  overrides: Partial<Record<keyof CoverFlowSettings, unknown>>,
): void {
  if (typeof localStorage === "undefined") return;
  try {
    if (Object.keys(overrides).length === 0) {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(overrides));
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function applyEffectiveSettings(): void {
  isHydrating = true;
  Object.assign(
    coverFlowSettings,
    sanitizeCoverFlowSettings(userOverrides, serverDefaults),
  );
  isHydrating = false;
}

function computeOverridesFromCurrent(): Partial<
  Record<keyof CoverFlowSettings, unknown>
> {
  const next: Partial<Record<keyof CoverFlowSettings, unknown>> = {};
  const keys = Object.keys(DEFAULT_COVERFLOW_SETTINGS) as Array<
    keyof CoverFlowSettings
  >;
  for (const key of keys) {
    if (coverFlowSettings[key] !== serverDefaults[key]) {
      next[key] = coverFlowSettings[key];
    }
  }
  return next;
}

userOverrides = readUserPrefOverrides();

export const coverFlowSettings = reactive<CoverFlowSettings>(
  sanitizeCoverFlowSettings(userOverrides, serverDefaults),
);

function schedulePersist(): void {
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
  }
  saveTimer = setTimeout(() => {
    saveTimer = null;
    userOverrides = computeOverridesFromCurrent();
    writeLocalOverrides(userOverrides);
    if (store.currentUser) {
      void setUserPreference(PREF_KEY, userOverrides, {
        suppressGlobalError: true,
      });
    }
  }, SAVE_DEBOUNCE_MS);
}

watch(
  coverFlowSettings,
  () => {
    if (isHydrating) return;
    schedulePersist();
  },
  { deep: true },
);

watch(
  () => store.currentUser?.user_id,
  () => {
    userOverrides = readUserPrefOverrides();
    applyEffectiveSettings();
  },
);

/**
 * Loads server-wide default settings configured under Settings -> Plugins -> Cover Flow.
 * Safe to call repeatedly; falls back gracefully when the command is unavailable.
 */
export async function syncCoverFlowServerDefaults(
  force = false,
): Promise<void> {
  if (serverConfigLoaded && !force) return;
  try {
    const config =
      await api.sendCommand<CoverFlowServerConfig>("cover_flow/config");
    serverDefaults = resolveServerDefaultSettings(config);
    serverConfigLoaded = true;
    userOverrides = readUserPrefOverrides();
    applyEffectiveSettings();
  } catch {
    // Keep current defaults if the plugin config command is not yet ready
  }
}

/**
 * Resets per-user overrides back to the server-configured plugin defaults.
 */
export function resetCoverFlowSettings(): void {
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  userOverrides = {};
  writeLocalOverrides({});
  applyEffectiveSettings();
  if (store.currentUser) {
    void setUserPreference(PREF_KEY, {}, { suppressGlobalError: true });
  }
}
