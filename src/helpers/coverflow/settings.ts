import { SortField } from "@/plugins/api/interfaces";

export type CoverDensity = "compact" | "balanced" | "spacious";
export type DiscMode = "auto" | "vinyl" | "cd" | "off";
export type DiscSpinStyle = "calm" | "realistic";

export interface CoverFlowSettings {
  // Standby Mode
  standbyEnabled: boolean;
  standbyDelaySeconds: number;
  followPlayback: boolean;
  standbyShowPlayingTrack: boolean;
  standbyRecessionStrength: number; // 0..100
  standbyAmbientOpacity: number; // 0..100

  // 3D Stage & Visuals
  showDisc: boolean;
  discMode: DiscMode;
  discSpinStyle: DiscSpinStyle;
  useDiscArt: boolean;
  reflectionIntensity: number; // 0..100
  ambientGlowEnabled: boolean;
  ambientGlowIntensity: number; // 0..100
  sideBlurStrength: number; // 0..100
  sideDimStrength: number; // 0..100
  coverDensity: CoverDensity;
  coverTiltDeg: number; // 30..70

  // Interface & Controls
  autoDimHud: boolean;
  showScrubber: boolean;
  showNowPlayingPill: boolean;
  defaultSortField: SortField;
}

/** Server-level defaults returned by the `cover_flow/config` plugin API command. */
export interface CoverFlowServerConfig {
  show_disc?: boolean;
  disc_mode?: string;
  disc_spin_style?: string;
  use_discart?: boolean;
  standby_enabled?: boolean;
  standby_delay_seconds?: number;
  ambient_glow_enabled?: boolean;
  reflection_intensity?: number;
}

export const DEFAULT_COVERFLOW_SETTINGS: CoverFlowSettings = {
  standbyEnabled: true,
  standbyDelaySeconds: 15,
  followPlayback: true,
  standbyShowPlayingTrack: true,
  standbyRecessionStrength: 100,
  standbyAmbientOpacity: 40,

  showDisc: true,
  discMode: "auto",
  discSpinStyle: "realistic",
  useDiscArt: true,
  reflectionIntensity: 20,
  ambientGlowEnabled: true,
  ambientGlowIntensity: 100,
  sideBlurStrength: 100,
  sideDimStrength: 100,
  coverDensity: "balanced",
  coverTiltDeg: 60,

  autoDimHud: true,
  showScrubber: true,
  showNowPlayingPill: true,
  defaultSortField: SortField.ARTIST_NAME,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isCoverDensity(value: unknown): value is CoverDensity {
  return value === "compact" || value === "balanced" || value === "spacious";
}

function isDiscMode(value: unknown): value is DiscMode {
  return (
    value === "auto" || value === "vinyl" || value === "cd" || value === "off"
  );
}

function isDiscSpinStyle(value: unknown): value is DiscSpinStyle {
  return value === "calm" || value === "realistic";
}

function isSortField(value: unknown): value is SortField {
  return (
    value === SortField.ARTIST_NAME ||
    value === SortField.SORT_NAME ||
    value === SortField.YEAR ||
    value === SortField.TIMESTAMP_ADDED ||
    value === SortField.RANDOM
  );
}

/**
 * Maps server-side `cover_flow/config` defaults into base `CoverFlowSettings`.
 */
export function resolveServerDefaultSettings(
  serverConfig?: CoverFlowServerConfig | null,
): CoverFlowSettings {
  if (!serverConfig) {
    return { ...DEFAULT_COVERFLOW_SETTINGS };
  }
  return sanitizeCoverFlowSettings(
    {
      showDisc: serverConfig.show_disc,
      discMode: serverConfig.disc_mode,
      discSpinStyle: serverConfig.disc_spin_style,
      useDiscArt: serverConfig.use_discart,
      standbyEnabled: serverConfig.standby_enabled,
      standbyDelaySeconds: serverConfig.standby_delay_seconds,
      ambientGlowEnabled: serverConfig.ambient_glow_enabled,
      reflectionIntensity: serverConfig.reflection_intensity,
    },
    DEFAULT_COVERFLOW_SETTINGS,
  );
}

/**
 * Pure sanitization helper ensuring persisted or server settings stay within safe bounds.
 */
export function sanitizeCoverFlowSettings(
  raw: Partial<Record<keyof CoverFlowSettings, unknown>>,
  base: CoverFlowSettings = DEFAULT_COVERFLOW_SETTINGS,
): CoverFlowSettings {
  const num = (
    key: keyof CoverFlowSettings,
    min: number,
    max: number,
    fallback: number,
  ): number => {
    const val = raw[key];
    return typeof val === "number" && Number.isFinite(val)
      ? clamp(val, min, max)
      : fallback;
  };
  const bool = (key: keyof CoverFlowSettings, fallback: boolean): boolean => {
    const val = raw[key];
    return typeof val === "boolean" ? val : fallback;
  };

  const legacyDiscOff = raw.showDisc === undefined && raw.discMode === "off";

  return {
    standbyEnabled: bool("standbyEnabled", base.standbyEnabled),
    standbyDelaySeconds: num(
      "standbyDelaySeconds",
      5,
      180,
      base.standbyDelaySeconds,
    ),
    followPlayback: bool("followPlayback", base.followPlayback),
    standbyShowPlayingTrack: bool(
      "standbyShowPlayingTrack",
      base.standbyShowPlayingTrack,
    ),
    standbyRecessionStrength: num(
      "standbyRecessionStrength",
      0,
      100,
      base.standbyRecessionStrength,
    ),
    standbyAmbientOpacity: num(
      "standbyAmbientOpacity",
      0,
      100,
      base.standbyAmbientOpacity,
    ),

    showDisc: legacyDiscOff ? false : bool("showDisc", base.showDisc),
    discMode: isDiscMode(raw.discMode) ? raw.discMode : base.discMode,
    discSpinStyle: isDiscSpinStyle(raw.discSpinStyle)
      ? raw.discSpinStyle
      : base.discSpinStyle,
    useDiscArt: bool("useDiscArt", base.useDiscArt),
    reflectionIntensity: num(
      "reflectionIntensity",
      0,
      100,
      base.reflectionIntensity,
    ),
    ambientGlowEnabled: bool("ambientGlowEnabled", base.ambientGlowEnabled),
    ambientGlowIntensity: num(
      "ambientGlowIntensity",
      0,
      100,
      base.ambientGlowIntensity,
    ),
    sideBlurStrength: num("sideBlurStrength", 0, 100, base.sideBlurStrength),
    sideDimStrength: num("sideDimStrength", 0, 100, base.sideDimStrength),
    coverDensity: isCoverDensity(raw.coverDensity)
      ? raw.coverDensity
      : base.coverDensity,
    coverTiltDeg: num("coverTiltDeg", 30, 70, base.coverTiltDeg),

    autoDimHud: bool("autoDimHud", base.autoDimHud),
    showScrubber: bool("showScrubber", base.showScrubber),
    showNowPlayingPill: bool("showNowPlayingPill", base.showNowPlayingPill),
    defaultSortField: isSortField(raw.defaultSortField)
      ? raw.defaultSortField
      : base.defaultSortField,
  };
}
