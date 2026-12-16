## Context

Greenfield project: an empty repository with only OpenSpec scaffolding. The deliverable is a browser-based pinyin typing trainer that must run on phones of widely varying widths, work offline after first load, and require no accounts or backend. Users see Chinese words and type raw pinyin letters; the app forbids IME-style correction so it can measure true letter-level accuracy.

The core constraints are: (1) mobile soft keyboards must be summoned, (2) wrong letters must be impossible to skip without deleting, (3) a session must end deterministically in each mode, and (4) the settlement card must be exportable as an image without server rendering.

## Goals / Non-Goals

**Goals:**
- Single-page static app that works on modern mobile and desktop browsers.
- Strict, letter-by-letter validation with immediate red error state and delete-to-retry.
- Cicada mode (default 1:50 fixed duration) and Classic mode (3-error limit).
- IT-focused built-in word bank plus user-importable banks.
- Cartoon, responsive UI that adapts to narrow and wide phone viewports.
- Client-side settlement card export (PNG download + share where available).

**Non-Goals:**
- Chinese character input, IME integration, or auto-correction.
- Accounts, cloud sync, leaderboards, or server-side storage.
- Multiplayer, lessons/courses, or spaced repetition.
- Native mobile apps; this is a web app only.
- Keyboard layout visualization or finger-guide overlays (may come later).

## Decisions

### Stack: Vite + TypeScript + vanilla DOM (no UI framework)
A single-screen state machine does not justify React/Vue. Vanilla TS keeps the bundle small for mobile and avoids framework runtime overhead. Vite provides dev server, TS transpile, and static build. Alternative: plain HTML + global JS (rejected: no type safety, harder data validation); React (rejected: unnecessary weight).

### Input capture: one focused hidden `<input>` driven by `beforeinput`/`input` + `keydown`
A real `<input>` is required to summon the mobile soft keyboard; a raw `keydown` listener alone does not. Set `autocapitalize="none"`, `autocomplete="off"`, `spellcheck="false"`, `autocorrect="off"`, and `inputmode="text"`. We read inserted characters, accept single `[a-zA-Z]`, lowercase them, and reject everything else. We suppress IME composition by listening for `compositionstart` and showing a "请关闭输入法联想/使用英文键盘" hint. Physical keyboards are handled through the same input pipeline for consistency. Alternative: `contenteditable` (rejected: messier caret/selection behavior).

### Typing model: slot array with blocked caret and error slot
The expected pinyin is flattened to a letter array plus per-syllable offsets. State tracks `cursor`, `typed` letters, and an optional `error` marker at the cursor. On a correct letter the cursor advances; on a wrong letter the slot enters an error state showing the wrong glyph in red, an error event is recorded, and further input is ignored until Backspace clears the error. The caret never skips a slot. There is no way to insert a character ahead of the cursor. Alternative: allow wrong letters to be deleted later (rejected: enables sloppy typing and defeats the training goal).

### Mode engine: one run state machine, mode-specific termination
`idle -> running -> finished`. Cicada mode starts a 1:50 countdown (configurable constant) and ends on timeout regardless of errors; errors still accumulate for error rate. Classic mode has no timer and ends immediately when the third error event occurs. Both modes record `startedAt`, `endedAt`, `correctLetters`, `completedWords`, `errors`, and `errorRate`. Shared reducer logic avoids divergent stats between modes.

### Word bank format: line-based authoring, JSON at runtime
Authors write `word<TAB or spaces>pinyin syllables` (e.g., `编程 bian cheng`), and the loader normalizes to `{ word, pinyin, syllables }`. Validation requires each Chinese character to map to exactly one syllable, syllables to match `[a-zv]+`, and no extra text. A JSON array form (`[{"word":"编程","pinyin":"bian cheng"}]`) is also accepted on import. `ü` is written as `v` (e.g., `女 nv`). The built-in IT bank is a bundled TS/JSON module; imports are validated client-side and persisted in `localStorage`.

### Screenshot: custom Canvas 2D result-card renderer
The settlement card is redrawn on an offscreen `<canvas>` with the same cartoon palette, then exported via `canvas.toBlob()` to a PNG download. On mobile, `navigator.share` with the file is offered when available. Alternative: `html2canvas`/`html-to-image` (rejected: extra dependency, font/CORS and rendering quirks). Trade-off: the card must be drawn twice (DOM preview + canvas), so both share a single card-spec model to stay consistent.

### Styling: CSS custom properties + responsive layout, bundled cartoon SVG mascot
A pastel palette, rounded "sticker" cards, thick outlines, and a hand-drawn SVG mascot deliver the cartoon feel without images. Layout uses `dvh`, `clamp()`, and safe-area insets so the typing area remains visible above phone keyboards of different sizes; the input region scrolls into view on focus. Alternative: CSS framework (rejected: overkill, harder to keep playful custom look).

## Risks / Trade-offs

- **Mobile keyboards vary and may auto-capitalize or autocorrect** → Normalize to lowercase client-side, set all autocorrect attributes, and add `autocomplete="off"`; reject unexpected characters.
- **Soft keyboard hides the typing area on short screens** → Use `dvh`, keep the active line near the top of the scroll region, and scroll into view on focus.
- **Users can bypass strictness via a Chinese IME** → Detect `compositionstart` and show a persistent "disable IME" notice; only ASCII letters are accepted.
- **Canvas and DOM result cards drift apart visually** → Derive both from one shared card-spec object and render preview from the same palette/typography tokens.
- **Imported word banks can be malformed or huge** → Validate every entry, cap import size, and show per-line error counts; keep built-in bank as fallback.
- **No backend means no cross-device history** → Accept; persist only imported banks locally, sessions are ephemeral by design.

## Migration Plan

No existing system. Ship as a static build. Rollback is deleting the static deployment or reverting the repository. Since sessions are ephemeral and only imported word banks persist in `localStorage`, no data migration is required.

## Open Questions

- Should Cicada mode duration stay fixed at 1:50 or be user-selectable at start? Default to fixed 1:50 with a config constant so it can become selectable later.
- Should error rate count wrong keypresses or wrong positions? Use wrong keypresses (every rejected letter), consistent across modes.
- How should punctuation/numbers in words be handled? Exclude them from the built-in bank; import validation rejects non-letter pinyin while allowing arbitrary Chinese/word text.
