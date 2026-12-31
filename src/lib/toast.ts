import { useSyncExternalStore } from "react";
import { TOAST_DELAY_MS, TOAST_TIMEOUT_MS } from "@/theme/motion";

type Toast = { id: number; title: string };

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
  add({ title }: { title: string }) {
    clearTimeout(timer);
    emit([{ id: nextId++, title }]);
    timer = setTimeout(toast.close, TOAST_DELAY_MS + TOAST_TIMEOUT_MS);
  },
  close: () => emit([]),
};

export function useToastManager() {
  return { toasts: useSyncExternalStore(subscribe, () => toasts) };
}
