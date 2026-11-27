/// <reference types="vite/client" />
import { hasLocale, registerLocale, type Locale } from "./index.ts";

// 每个语言单独成块，首屏只取当前语言；zhCn.json 是抽取用的中文源文案，不参与运行时。
const modules = import.meta.glob<{ default: Record<string, string> }>(["./locales/*.json", "!./locales/zhCn.json"]);
const fileNames: Partial<Record<Locale, string>> = { "zh-TW": "zhTw" };
const pending = new Map<Locale, Promise<void>>();

export function loadLocale(locale: Locale): Promise<void> {
  // 简体中文直接显示消息键原文，无需字典。
  if (locale === "zh-CN" || hasLocale(locale)) return Promise.resolve();
  let task = pending.get(locale);
  if (!task) {
    const load = modules[`./locales/${fileNames[locale] ?? locale}.json`];
    task = load ? load().then(module => { registerLocale(locale, module.default); }) : Promise.resolve();
    pending.set(locale, task);
  }
  return task;
}