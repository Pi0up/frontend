<template>
  <div
    class="flex h-dvh w-full flex-col overflow-hidden bg-[#06070a] text-zinc-100"
  >
    <header
      class="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-zinc-950/85 px-4 py-4 backdrop-blur-xl sm:px-8"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-full border border-white/14 bg-white/6 px-4 text-xs font-medium text-zinc-100 transition hover:bg-white/14"
          :aria-label="t('coverflow.settings.back_to_flow')"
          @click="goBackToFlow"
        >
          <ArrowLeft class="h-4 w-4" />
          <span class="hidden sm:inline">{{
            t("coverflow.settings.back_to_flow")
          }}</span>
        </button>

        <div>
          <h1
            class="text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            {{ t("coverflow.settings.title") }}
          </h1>
          <p class="text-xs text-zinc-400">
            {{ t("coverflow.settings.subtitle") }}
          </p>
        </div>
      </div>

      <button
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/14 bg-white/6 px-3.5 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/14 hover:text-white"
        @click="handleReset"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        <span>{{ t("coverflow.settings.reset_defaults") }}</span>
      </button>
    </header>

    <div
      class="coverflow-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
    >
      <div class="mx-auto max-w-3xl space-y-6 pb-12">
        <section
          class="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
        >
          <div class="mb-3 flex items-center gap-2.5">
            <div
              class="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-sky-400"
            >
              <Moon class="h-4 w-4" />
            </div>
            <div>
              <h2 class="text-base font-semibold text-white">
                {{ t("coverflow.settings.sections.standby.title") }}
              </h2>
              <p class="text-xs text-zinc-400">
                {{ t("coverflow.settings.sections.standby.subtitle") }}
              </p>
            </div>
          </div>

          <div class="divide-y divide-white/8">
            <CoverFlowSwitchRow
              v-model="coverFlowSettings.standbyEnabled"
              :label="t('coverflow.settings.standby.enabled')"
              :description="t('coverflow.settings.standby.enabled_desc')"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.standbyDelaySeconds"
              :label="t('coverflow.settings.standby.delay')"
              :description="t('coverflow.settings.standby.delay_desc')"
              :min="5"
              :max="120"
              :step="5"
              unit="s"
              :disabled="!coverFlowSettings.standbyEnabled"
            />

            <CoverFlowSwitchRow
              v-model="coverFlowSettings.followPlayback"
              :label="t('coverflow.settings.standby.follow_playback')"
              :description="
                t('coverflow.settings.standby.follow_playback_desc')
              "
            />

            <CoverFlowSwitchRow
              v-model="coverFlowSettings.standbyShowPlayingTrack"
              :label="t('coverflow.settings.standby.show_track')"
              :description="t('coverflow.settings.standby.show_track_desc')"
              :disabled="!coverFlowSettings.standbyEnabled"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.standbyRecessionStrength"
              :label="t('coverflow.settings.standby.recession')"
              :description="t('coverflow.settings.standby.recession_desc')"
              :min="0"
              :max="100"
              :step="5"
              unit="%"
              :disabled="!coverFlowSettings.standbyEnabled"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.standbyAmbientOpacity"
              :label="t('coverflow.settings.standby.ambient_level')"
              :description="t('coverflow.settings.standby.ambient_level_desc')"
              :min="0"
              :max="100"
              :step="5"
              unit="%"
              :disabled="
                !coverFlowSettings.standbyEnabled ||
                !coverFlowSettings.ambientGlowEnabled
              "
            />
          </div>
        </section>

        <section
          class="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
        >
          <div class="mb-3 flex items-center gap-2.5">
            <div
              class="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-sky-400"
            >
              <Sparkles class="h-4 w-4" />
            </div>
            <div>
              <h2 class="text-base font-semibold text-white">
                {{ t("coverflow.settings.sections.visuals.title") }}
              </h2>
              <p class="text-xs text-zinc-400">
                {{ t("coverflow.settings.sections.visuals.subtitle") }}
              </p>
            </div>
          </div>

          <div class="divide-y divide-white/8">
            <CoverFlowSwitchRow
              v-model="discEnabled"
              :label="t('coverflow.settings.visuals.show_disc')"
              :description="t('coverflow.settings.visuals.show_disc_desc')"
            />

            <div
              :class="
                cn(
                  'flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between',
                  !discEnabled && 'pointer-events-none opacity-45',
                )
              "
            >
              <div>
                <p class="text-sm font-medium text-zinc-100">
                  {{ t("coverflow.settings.visuals.disc_mode") }}
                </p>
                <p class="mt-0.5 text-xs text-zinc-400">
                  {{ t("coverflow.settings.visuals.disc_mode_desc") }}
                </p>
              </div>
              <div
                class="inline-flex rounded-full border border-white/12 bg-zinc-950/80 p-1"
              >
                <button
                  v-for="option in discModeOptions"
                  :key="option.value"
                  type="button"
                  :disabled="!discEnabled"
                  :class="
                    cn(
                      'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
                      coverFlowSettings.discMode === option.value
                        ? 'bg-white text-zinc-950'
                        : 'text-zinc-300 hover:text-white',
                    )
                  "
                  @click="coverFlowSettings.discMode = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <div
              :class="
                cn(
                  'flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between',
                  !discEnabled && 'pointer-events-none opacity-45',
                )
              "
            >
              <div>
                <p class="text-sm font-medium text-zinc-100">
                  {{ t("coverflow.settings.visuals.disc_spin_style") }}
                </p>
                <p class="mt-0.5 text-xs text-zinc-400">
                  {{ t("coverflow.settings.visuals.disc_spin_style_desc") }}
                </p>
              </div>
              <div
                class="inline-flex rounded-full border border-white/12 bg-zinc-950/80 p-1"
              >
                <button
                  v-for="option in discSpinStyleOptions"
                  :key="option.value"
                  type="button"
                  :disabled="!discEnabled"
                  :class="
                    cn(
                      'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
                      coverFlowSettings.discSpinStyle === option.value
                        ? 'bg-white text-zinc-950'
                        : 'text-zinc-300 hover:text-white',
                    )
                  "
                  @click="coverFlowSettings.discSpinStyle = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <CoverFlowSwitchRow
              v-model="coverFlowSettings.useDiscArt"
              :label="t('coverflow.settings.visuals.use_discart')"
              :description="t('coverflow.settings.visuals.use_discart_desc')"
              :disabled="!discEnabled"
            />

            <div
              class="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p class="text-sm font-medium text-zinc-100">
                  {{ t("coverflow.settings.visuals.density") }}
                </p>
                <p class="mt-0.5 text-xs text-zinc-400">
                  {{ t("coverflow.settings.visuals.density_desc") }}
                </p>
              </div>
              <div
                class="inline-flex rounded-full border border-white/12 bg-zinc-950/80 p-1"
              >
                <button
                  v-for="option in densityOptions"
                  :key="option.value"
                  type="button"
                  :class="
                    cn(
                      'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
                      coverFlowSettings.coverDensity === option.value
                        ? 'bg-white text-zinc-950'
                        : 'text-zinc-300 hover:text-white',
                    )
                  "
                  @click="coverFlowSettings.coverDensity = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <CoverFlowSliderRow
              v-model="coverFlowSettings.coverTiltDeg"
              :label="t('coverflow.settings.visuals.tilt')"
              :description="t('coverflow.settings.visuals.tilt_desc')"
              :min="30"
              :max="70"
              :step="2"
              unit="°"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.reflectionIntensity"
              :label="t('coverflow.settings.visuals.reflection')"
              :description="t('coverflow.settings.visuals.reflection_desc')"
              :min="0"
              :max="100"
              :step="4"
              unit="%"
            />

            <CoverFlowSwitchRow
              v-model="coverFlowSettings.ambientGlowEnabled"
              :label="t('coverflow.settings.visuals.ambient_glow')"
              :description="t('coverflow.settings.visuals.ambient_glow_desc')"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.ambientGlowIntensity"
              :label="t('coverflow.settings.visuals.ambient_intensity')"
              :description="
                t('coverflow.settings.visuals.ambient_intensity_desc')
              "
              :min="0"
              :max="100"
              :step="5"
              unit="%"
              :disabled="!coverFlowSettings.ambientGlowEnabled"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.sideBlurStrength"
              :label="t('coverflow.settings.visuals.side_blur')"
              :description="t('coverflow.settings.visuals.side_blur_desc')"
              :min="0"
              :max="100"
              :step="5"
              unit="%"
            />

            <CoverFlowSliderRow
              v-model="coverFlowSettings.sideDimStrength"
              :label="t('coverflow.settings.visuals.side_dim')"
              :description="t('coverflow.settings.visuals.side_dim_desc')"
              :min="0"
              :max="100"
              :step="5"
              unit="%"
            />
          </div>
        </section>

        <section
          class="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
        >
          <div class="mb-3 flex items-center gap-2.5">
            <div
              class="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-sky-400"
            >
              <SlidersHorizontal class="h-4 w-4" />
            </div>
            <div>
              <h2 class="text-base font-semibold text-white">
                {{ t("coverflow.settings.sections.interface.title") }}
              </h2>
              <p class="text-xs text-zinc-400">
                {{ t("coverflow.settings.sections.interface.subtitle") }}
              </p>
            </div>
          </div>

          <div class="divide-y divide-white/8">
            <CoverFlowSwitchRow
              v-model="coverFlowSettings.autoDimHud"
              :label="t('coverflow.settings.interface.auto_dim_hud')"
              :description="t('coverflow.settings.interface.auto_dim_hud_desc')"
            />

            <CoverFlowSwitchRow
              v-model="coverFlowSettings.showScrubber"
              :label="t('coverflow.settings.interface.show_scrubber')"
              :description="
                t('coverflow.settings.interface.show_scrubber_desc')
              "
            />

            <CoverFlowSwitchRow
              v-model="coverFlowSettings.showNowPlayingPill"
              :label="t('coverflow.settings.interface.show_now_playing')"
              :description="
                t('coverflow.settings.interface.show_now_playing_desc')
              "
            />

            <div
              class="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p class="text-sm font-medium text-zinc-100">
                  {{ t("coverflow.settings.interface.default_sort") }}
                </p>
                <p class="mt-0.5 text-xs text-zinc-400">
                  {{ t("coverflow.settings.interface.default_sort_desc") }}
                </p>
              </div>
              <div class="relative inline-flex items-center">
                <select
                  v-model="coverFlowSettings.defaultSortField"
                  :aria-label="t('coverflow.settings.interface.default_sort')"
                  class="h-10 appearance-none rounded-full border border-white/15 bg-zinc-950/90 py-0 pr-9 pl-4 text-xs font-medium leading-10 text-zinc-100 outline-none transition hover:border-white/25 focus:border-sky-400"
                >
                  <option
                    v-for="option in sortOptions"
                    :key="option.field"
                    :value="option.field"
                  >
                    {{ option.label }}
                  </option>
                </select>
                <ChevronDown
                  class="pointer-events-none absolute right-3 h-3.5 w-3.5 text-zinc-400"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { toast } from "vue-sonner";
import {
  ArrowLeft,
  ChevronDown,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "@lucide/vue";
import CoverFlowSliderRow from "@/components/coverflow/CoverFlowSliderRow.vue";
import CoverFlowSwitchRow from "@/components/coverflow/CoverFlowSwitchRow.vue";
import {
  coverFlowSettings,
  resetCoverFlowSettings,
  syncCoverFlowServerDefaults,
} from "@/composables/coverflow/useCoverFlowSettings";
import type {
  CoverDensity,
  DiscMode,
  DiscSpinStyle,
} from "@/helpers/coverflow/settings";
import { cn } from "@/lib/utils";
import { SortField } from "@/plugins/api/interfaces";
import { authManager } from "@/plugins/auth";
import { store } from "@/plugins/store";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const shouldManageFrameless =
  !authManager.isDashboardViewer?.() && route.query.frameless === undefined;
const framelessBefore = store.frameless;

const discEnabled = computed<boolean>({
  get: () => coverFlowSettings.showDisc && coverFlowSettings.discMode !== "off",
  set: (enabled) => {
    coverFlowSettings.showDisc = enabled;
    if (enabled && coverFlowSettings.discMode === "off") {
      coverFlowSettings.discMode = "auto";
    }
  },
});

const discModeOptions = computed<Array<{ value: DiscMode; label: string }>>(
  () => [
    { value: "auto", label: t("coverflow.settings.visuals.disc_mode_auto") },
    { value: "vinyl", label: t("coverflow.settings.visuals.disc_mode_vinyl") },
    { value: "cd", label: t("coverflow.settings.visuals.disc_mode_cd") },
  ],
);

const discSpinStyleOptions = computed<
  Array<{ value: DiscSpinStyle; label: string }>
>(() => [
  { value: "calm", label: t("coverflow.settings.visuals.disc_spin_calm") },
  {
    value: "realistic",
    label: t("coverflow.settings.visuals.disc_spin_realistic"),
  },
]);

const densityOptions = computed<Array<{ value: CoverDensity; label: string }>>(
  () => [
    {
      value: "compact",
      label: t("coverflow.settings.visuals.density_compact"),
    },
    {
      value: "balanced",
      label: t("coverflow.settings.visuals.density_balanced"),
    },
    {
      value: "spacious",
      label: t("coverflow.settings.visuals.density_spacious"),
    },
  ],
);

const sortOptions = computed(() => [
  { field: SortField.ARTIST_NAME, label: t("coverflow.sort.artist_name") },
  { field: SortField.SORT_NAME, label: t("coverflow.sort.sort_name") },
  { field: SortField.YEAR, label: t("coverflow.sort.year") },
  {
    field: SortField.TIMESTAMP_ADDED,
    label: t("coverflow.sort.timestamp_added"),
  },
  { field: SortField.RANDOM, label: t("coverflow.sort.random") },
]);

function goBackToFlow(): void {
  void router.push({ name: "cover-flow" });
}

async function handleReset(): Promise<void> {
  resetCoverFlowSettings();
  await nextTick();
  toast.success(t("coverflow.settings.toasts.reset_done"));
}

onMounted(async () => {
  if (shouldManageFrameless) {
    store.frameless = true;
  }
  await syncCoverFlowServerDefaults(true);
});

onBeforeUnmount(() => {
  if (shouldManageFrameless) {
    store.frameless = framelessBefore;
  }
});
</script>

<style scoped>
.coverflow-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
}
.coverflow-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.coverflow-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.coverflow-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 9999px;
}
</style>
