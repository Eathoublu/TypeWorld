## Why

People type on phones of many different sizes, so a keyboard they had learned by muscle memory quickly becomes awkward when the device changes. Typing apps that accept Chinese characters through an IME hide the user's raw letter-level accuracy because the IME auto-corrects mistakes, so users never build true blind-typing skill. A browser-based trainer that forces letter-by-letter pinyin input gives measurable, device-independent practice.

## What Changes

- Add a browser-based pinyin typing trainer: Chinese words are shown, the user types the matching pinyin letters directly, one placeholder per letter.
- Enforce strict input: every character is validated on keypress, a wrong letter is marked red immediately, and the caret cannot advance until the user deletes and retypes it. No auto-correction, no IME assistance.
- Add two practice modes:
  - **Cicada mode**: nonstop typing for a fixed 1:50 session, then report characters typed and error rate.
  - **Classic mode**: nonstop typing, mistakes are allowed but the run ends on the 3rd error, then report elapsed time and characters typed.
- Add a settlement screen with per-session statistics and one-click screenshot export/save.
- Add a loadable word bank system with a built-in IT-oriented default bank; entries use a unified `word + pinyin` format and custom banks can be imported.
- Add a cartoon-styled, mobile-first responsive interface.

## Capabilities

### New Capabilities
- `typing-engine`: Character-by-character pinyin validation, placeholders, immediate error marking, delete-to-retry enforcement, and no auto-correction.
- `practice-modes`: Cicada mode (fixed 1:50 duration) and Classic mode (three-error limit), with live progress and stats.
- `word-bank`: Built-in IT-focused default bank plus importable custom banks in a unified word+pinyin format.
- `session-results`: Settlement statistics and screenshot export/save.
- `cartoon-interface`: Cartoon visual design and responsive layout for varied phone screen sizes.

### Modified Capabilities
<!-- None; this is a greenfield project. -->

## Impact

- New frontend web application (static site; HTML/CSS/JS, no backend required).
- New `openspec/specs/` capabilities: `typing-engine`, `practice-modes`, `word-bank`, `session-results`, `cartoon-interface`.
- New default word-bank data file and an import/validation format.
- Client-side only; no server, accounts, or persistence beyond local word-bank import.
