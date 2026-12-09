import {
  getCurrentInstance,
  onBeforeUnmount,
  ref,
  unref,
  watch,
  type MaybeRef,
  type Ref,
} from "vue";

export const DEFAULT_STANDBY_DELAY_MS = 15000;

export interface IdleStandbyOptions {
  blocked: Ref<boolean>;
  delayMs?: MaybeRef<number>;
  onEnterStandby?: () => void;
}

export function useIdleStandby(options: IdleStandbyOptions) {
  const isStandby = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  function resolveDelayMs(): number {
    return unref(options.delayMs) ?? DEFAULT_STANDBY_DELAY_MS;
  }

  function clearTimer(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function schedule(): void {
    clearTimer();
    if (options.blocked.value) {
      isStandby.value = false;
      return;
    }
    timer = setTimeout(() => {
      if (options.blocked.value) return;
      isStandby.value = true;
      options.onEnterStandby?.();
    }, resolveDelayMs());
  }

  function notifyActivity(): void {
    if (isStandby.value) {
      isStandby.value = false;
    }
    schedule();
  }

  function enterStandbyNow(): void {
    if (options.blocked.value) return;
    clearTimer();
    isStandby.value = true;
    options.onEnterStandby?.();
  }

  watch(
    () => [options.blocked.value, resolveDelayMs()] as const,
    ([isBlocked]) => {
      if (isBlocked) {
        clearTimer();
        isStandby.value = false;
      } else {
        schedule();
      }
    },
  );

  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      clearTimer();
    });
  }

  return {
    isStandby,
    notifyActivity,
    enterStandbyNow,
    start: schedule,
    stop: clearTimer,
  };
}
