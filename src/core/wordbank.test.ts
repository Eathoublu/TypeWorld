import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  entryLetters,
  lettersForWord,
  parseSyllables,
  parseWordBank,
  toEntry,
  validateEntry,
} from "./wordbank";

describe("parseWordBank", () => {
  it("parses line-based entries and skips comments and blank lines", () => {
    const result = parseWordBank(`
      # 注释
      编程 bian cheng
      
      数据结构 shu ju jie gou
    `);
    expect(result.issues).toEqual([]);
    expect(result.entries.map((entry) => entry.word)).toEqual(["编程", "数据结构"]);
    expect(result.entries[0]?.syllables).toEqual(["bian", "cheng"]);
  });

  it("parses JSON entries", () => {
    const result = parseWordBank(
      JSON.stringify([
        { word: "代码", pinyin: "dai ma" },
        { word: "分辨率", pinyin: "fen bian lv" },
      ]),
    );
    expect(result.issues).toEqual([]);
    expect(result.entries).toHaveLength(2);
    expect(result.entries[1]?.syllables).toEqual(["fen", "bian", "lv"]);
  });

  it("reports mismatched character and syllable counts with line numbers", () => {
    const result = parseWordBank("编程 bian\n代码 dai ma");
    expect(result.entries).toHaveLength(1);
    expect(result.issues).toHaveLength(1);
    expect(result.issues[0]?.line).toBe(1);
    expect(result.issues[0]?.message).toContain("1 个音节");
  });

  it("rejects invalid syllables and non-Chinese words", () => {
    expect(parseWordBank("编程 bian2 cheng").issues).toHaveLength(1);
    expect(parseWordBank("Java dai ma").issues).toHaveLength(1);
    expect(parseWordBank("编程 biàn chéng").issues).toHaveLength(1);
  });

  it("rejects empty input and malformed JSON", () => {
    expect(parseWordBank("   ").issues[0]?.message).toContain("为空");
    expect(parseWordBank("[{bad json").issues[0]?.message).toContain("JSON");
    expect(parseWordBank('{"word":"代码"}').issues[0]?.message).toContain("数组");
  });

  it("rejects entries written without pinyin", () => {
    const result = parseWordBank("编程");
    expect(result.entries).toHaveLength(0);
    expect(result.issues[0]?.message).toContain("格式");
  });
});

describe("entry helpers", () => {
  it("normalizes pinyin and splits syllables", () => {
    expect(parseSyllables("  BIAN   Cheng ")).toEqual(["bian", "cheng"]);
    expect(toEntry("编程", "Bian Cheng").pinyin).toBe("bian cheng");
  });

  it("flattens letters and maps syllables to characters", () => {
    const entry = toEntry("数据结构", "shu ju jie gou");
    expect(entryLetters(entry).join("")).toBe("shujujiegou");
    expect(lettersForWord(entry)).toEqual([
      { char: "数", start: 0, length: 3 },
      { char: "据", start: 3, length: 2 },
      { char: "结", start: 5, length: 3 },
      { char: "构", start: 8, length: 3 },
    ]);
  });

  it("accepts v as the representation of ü", () => {
    expect(validateEntry("分辨率", "fen bian lv")).toBeNull();
    expect(validateEntry("分辨率", "fen bian lü")).not.toBeNull();
  });
});

describe("built-in static bank", () => {
  const bankText = readFileSync(
    new URL("../../public/wordbanks/it.json", import.meta.url),
    "utf8",
  );
  const parsed = parseWordBank(bankText);
  const entries = parsed.entries;

  it("is valid JSON with at least 50 entries", () => {
    expect(parsed.issues).toEqual([]);
    expect(entries.length).toBeGreaterThanOrEqual(50);
  });

  it("has aligned characters, syllables, and legal pinyin for every entry", () => {
    for (const entry of entries) {
      expect(validateEntry(entry.word, entry.pinyin), `${entry.word}/${entry.pinyin}`).toBeNull();
      expect(entry.syllables).toHaveLength(Array.from(entry.word).length);
      for (const syllable of entry.syllables) {
        expect(syllable).toMatch(/^[a-zv]+$/);
      }
    }
  });

  it("has no duplicate words", () => {
    const words = entries.map((entry) => entry.word);
    expect(new Set(words).size).toBe(words.length);
  });
});
