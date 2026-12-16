import type { ImportIssue, ImportResult, WordEntry } from "../types";

const CJK = /^[\u3400-\u4dbf\u4e00-\u9fff]+$/;
const SYLLABLE = /^[a-zv]+$/;
const WORD_LINE = /^(\S+)\s+(.+)$/;

export function normalizePinyin(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function parseSyllables(pinyin: string): string[] {
  const normalized = normalizePinyin(pinyin);
  return normalized.length === 0 ? [] : normalized.split(" ");
}

export function validateEntry(word: string, pinyin: string): string | null {
  const trimmedWord = word.trim();
  if (trimmedWord.length === 0) return "缺少汉字";
  if (!CJK.test(trimmedWord)) return "词条只能包含汉字";

  const syllables = parseSyllables(pinyin);
  if (syllables.length === 0) return "缺少拼音";

  const chars = Array.from(trimmedWord);
  if (chars.length !== syllables.length) {
    return `汉字 ${chars.length} 个，但拼音有 ${syllables.length} 个音节`;
  }

  const bad = syllables.find((syllable) => !SYLLABLE.test(syllable));
  if (bad !== undefined) {
    return `拼音音节「${bad}」只能包含 a-z（ü 写作 v）`;
  }
  return null;
}

export function toEntry(word: string, pinyin: string): WordEntry {
  const normalized = normalizePinyin(pinyin);
  return { word: word.trim(), pinyin: normalized, syllables: parseSyllables(normalized) };
}

function issuesFromObject(
  value: unknown,
  line: number,
  entries: WordEntry[],
  issues: ImportIssue[],
): void {
  const raw = JSON.stringify(value);
  if (typeof value !== "object" || value === null) {
    issues.push({ line, message: "条目必须是对象", raw });
    return;
  }
  const record = value as Record<string, unknown>;
  const word = typeof record.word === "string" ? record.word : "";
  const pinyin = typeof record.pinyin === "string" ? record.pinyin : "";
  const problem = validateEntry(word, pinyin);
  if (problem !== null) {
    issues.push({ line, message: problem, raw });
    return;
  }
  entries.push(toEntry(word, pinyin));
}

export function parseWordBank(text: string): ImportResult {
  const entries: WordEntry[] = [];
  const issues: ImportIssue[] = [];
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    issues.push({ line: 0, message: "词库内容为空", raw: "" });
    return { entries, issues };
  }

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    let data: unknown;
    try {
      data = JSON.parse(trimmed);
    } catch {
      issues.push({ line: 0, message: "JSON 格式错误，无法解析", raw: trimmed.slice(0, 80) });
      return { entries, issues };
    }
    if (!Array.isArray(data)) {
      issues.push({ line: 0, message: "JSON 顶层必须是数组", raw: trimmed.slice(0, 80) });
      return { entries, issues };
    }
    data.forEach((item, index) => issuesFromObject(item, index + 1, entries, issues));
    return { entries, issues };
  }

  text.split(/\r?\n/).forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith("#") || line.startsWith("//")) return;
    const match = line.match(WORD_LINE);
    if (match === null) {
      issues.push({ line: index + 1, message: "格式应为：汉字 + 空格 + 拼音", raw: line });
      return;
    }
    const [, word = "", pinyin = ""] = match;
    const problem = validateEntry(word, pinyin);
    if (problem !== null) {
      issues.push({ line: index + 1, message: problem, raw: line });
      return;
    }
    entries.push(toEntry(word, pinyin));
  });

  return { entries, issues };
}

export function entryLetters(entry: WordEntry): string[] {
  return entry.syllables.join("").split("");
}

export function lettersForWord(entry: WordEntry): { char: string; start: number; length: number }[] {
  let cursor = 0;
  return entry.syllables.map((syllable, index) => {
    const block = { char: entry.word[index] ?? "", start: cursor, length: syllable.length };
    cursor += syllable.length;
    return block;
  });
}
