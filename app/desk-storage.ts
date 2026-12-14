import type { DeskData } from "@/lib/ration-desk";

const KEY = "ration-desk";

/** The saved desk data, or undefined if nothing is saved yet. Browser only. */
export function loadData(): DeskData | undefined {
  const text = window.localStorage.getItem(KEY);
  return text === null ? undefined : JSON.parse(text);
}

export function saveData(data: DeskData): void {
  window.localStorage.setItem(KEY, JSON.stringify(data));
}
