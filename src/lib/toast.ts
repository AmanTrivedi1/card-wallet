import { useSyncExternalStore } from "react";
import { TOAST_ACTION_TIMEOUT_MS, TOAST_DELAY_MS, TOAST_TIMEOUT_MS } from "@/theme/motion";

export type ToastAction = { label: string; onPress: () => void };
type ToastContent = { title: string; action?: ToastAction };
type Toast = ToastContent & { id: number };

let toasts: Toast[] = [];
let nextId = 0;
let timer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();

function emit(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const toast = {
  add({ title, action }: ToastContent) {
    clearTimeout(timer);
    emit([{ id: nextId++, title, action }]);
    timer = setTimeout(
      toast.close,
      TOAST_DELAY_MS + (action ? TOAST_ACTION_TIMEOUT_MS : TOAST_TIMEOUT_MS),
    );
  },
  close: () => emit([]),
};

export function useToastManager() {
  return { toasts: useSyncExternalStore(subscribe, () => toasts) };
}
