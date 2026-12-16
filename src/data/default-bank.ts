import type { WordBank } from "../types";
import { parseWordBank } from "../core/wordbank";
import { withBase } from "../config";

export const BUILTIN_BANK_ID = "builtin-it";
export const BUILTIN_BANK_NAME = "内置 · IT 词库";
export const BUILTIN_BANK_URL = "wordbanks/it.json";

let builtinBank: WordBank = {
  id: BUILTIN_BANK_ID,
  name: BUILTIN_BANK_NAME,
  builtin: true,
  entries: [],
};

export function getBuiltinBank(): WordBank {
  return builtinBank;
}

export async function loadBuiltinBank(): Promise<WordBank> {
  try {
    const response = await fetch(withBase(BUILTIN_BANK_URL), { cache: "force-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const result = parseWordBank(await response.text());
    if (result.entries.length === 0) {
      throw new Error("词库内容为空或格式错误");
    }
    builtinBank = {
      id: BUILTIN_BANK_ID,
      name: BUILTIN_BANK_NAME,
      builtin: true,
      entries: result.entries,
    };
  } catch (error) {
    console.warn("内置词库加载失败", error);
  }
  return builtinBank;
}
