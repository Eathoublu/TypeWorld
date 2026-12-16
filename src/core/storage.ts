import type { WordBank, WordEntry } from "../types";
import { BUILTIN_BANK_ID, getBuiltinBank } from "../data/default-bank";
import { CICADA_DURATION_MS, CICADA_DURATION_OPTIONS } from "./session";
import { validateEntry } from "./wordbank";

const BANKS_KEY = "typeworld.customBanks.v1";
const SELECTED_KEY = "typeworld.selectedBankId.v1";
const CICADA_DURATION_KEY = "typeworld.cicadaDurationMs.v1";

function safeGet(): string | null {
  try {
    return window.localStorage.getItem(BANKS_KEY);
  } catch {
    return null;
  }
}

function safeSet(value: string): void {
  try {
    window.localStorage.setItem(BANKS_KEY, value);
  } catch {
    /* storage can be unavailable (private mode); app still works in memory */
  }
}

function isEntry(value: unknown): value is WordEntry {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  if (typeof record.word !== "string" || typeof record.pinyin !== "string") return false;
  if (!Array.isArray(record.syllables)) return false;
  if (record.syllables.some((syllable) => typeof syllable !== "string")) return false;
  return validateEntry(record.word, record.pinyin) === null;
}

function isBank(value: unknown): value is WordBank {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.name !== "string") return false;
  if (record.builtin === true) return false;
  if (!Array.isArray(record.entries) || record.entries.length === 0) return false;
  return record.entries.every(isEntry);
}

export function loadCustomBanks(): WordBank[] {
  const raw = safeGet();
  if (raw === null) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isBank).map((bank) => ({ ...bank, builtin: false }));
  } catch {
    return [];
  }
}

export function saveCustomBanks(banks: WordBank[]): void {
  safeSet(JSON.stringify(banks.filter((bank) => !bank.builtin)));
}

export function createCustomBank(name: string, entries: WordEntry[]): WordBank {
  const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    name: name.trim().length > 0 ? name.trim() : "我的词库",
    builtin: false,
    entries,
  };
}

export function addCustomBank(bank: WordBank): WordBank[] {
  const banks = [...loadCustomBanks(), bank];
  saveCustomBanks(banks);
  return banks;
}

export function deleteCustomBank(id: string): WordBank[] {
  const banks = loadCustomBanks().filter((bank) => bank.id !== id);
  saveCustomBanks(banks);
  return banks;
}

export function allBanks(custom: WordBank[]): WordBank[] {
  return [getBuiltinBank(), ...custom];
}

export function loadSelectedBankId(): string {
  try {
    return window.localStorage.getItem(SELECTED_KEY) ?? BUILTIN_BANK_ID;
  } catch {
    return BUILTIN_BANK_ID;
  }
}

export function saveSelectedBankId(id: string): void {
  try {
    window.localStorage.setItem(SELECTED_KEY, id);
  } catch {
    /* ignore */
  }
}

export function resolveBank(banks: WordBank[], selectedId: string): WordBank {
  return banks.find((bank) => bank.id === selectedId) ?? getBuiltinBank();
}

export function loadCicadaDuration(): number {
  try {
    const raw = window.localStorage.getItem(CICADA_DURATION_KEY);
    const value = raw === null ? Number.NaN : Number(raw);
    return (CICADA_DURATION_OPTIONS as readonly number[]).includes(value)
      ? value
      : CICADA_DURATION_MS;
  } catch {
    return CICADA_DURATION_MS;
  }
}

export function saveCicadaDuration(ms: number): void {
  if (!(CICADA_DURATION_OPTIONS as readonly number[]).includes(ms)) return;
  try {
    window.localStorage.setItem(CICADA_DURATION_KEY, String(ms));
  } catch {
    /* ignore */
  }
}
