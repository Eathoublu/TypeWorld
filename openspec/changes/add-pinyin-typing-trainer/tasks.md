## 1. Project Setup

- [x] 1.1 Initialize a Vite + TypeScript static app with `index.html`, `src/main.ts`, and `src/styles.css`
- [x] 1.2 Add base scripts for dev, build, preview, lint, and typecheck
- [x] 1.3 Set up the app shell with start, typing, and settlement screen containers and a screen router

## 2. Word Bank

- [x] 2.1 Define the word-bank entry model (`word`, `pinyin`, `syllables`) and line/JSON parsers
- [x] 2.2 Implement entry validation (character-to-syllable alignment, `[a-zv]+` syllables, `v` for `ü`) with per-line error messages
- [x] 2.3 Author the built-in IT-oriented default word bank (at least 50 entries)
- [x] 2.4 Implement `localStorage` persistence, listing, selection, and deletion of custom banks with built-in fallback
- [x] 2.5 Build the import UI (paste text and file picker) with success/partial/empty result feedback

## 3. Typing Engine

- [x] 3.1 Implement the word-to-letter-slot model with per-character placeholders and active-caret tracking
- [x] 3.2 Wire the hidden focused input surface with autocorrect/autocapitalize/spellcheck disabled and composition detection
- [x] 3.3 Implement strict letter validation: correct advances, wrong shows red at the caret and records one error
- [x] 3.4 Block the caret on error and require Backspace to clear before accepting new letters
- [x] 3.5 Prevent out-of-order input, non-letter input, auto-correction, and IME-driven state changes

## 4. Mode Engine

- [x] 4.1 Implement the shared run state machine (`idle -> running -> finished`) and session metrics model
- [x] 4.2 Implement Cicada mode with a 110-second countdown, continuous play, and timeout termination
- [x] 4.3 Implement Classic mode with a three-error limit and immediate termination on the third error
- [x] 4.4 Implement live stat updates (time, completed words, letters, errors) and restart/exit controls
- [x] 4.5 Compute final metrics including correct letters, completed words, error count, error rate, and elapsed time

## 5. UI and Styling

- [x] 5.1 Create the cartoon design tokens (pastel palette, rounded outlined cards, typography) and bundled SVG mascot
- [x] 5.2 Build the start screen with mode cards, mode descriptions, and word-bank selection
- [x] 5.3 Build the typing screen with word display, letter slots, red error state, live stats, and timer/lives display
- [x] 5.4 Build the settlement screen with the result card preview and play-again/home actions
- [x] 5.5 Implement responsive layout with `dvh`, `clamp()`, safe-area insets, and scroll-into-view on input focus

## 6. Results Export

- [x] 6.1 Define a shared result-card spec object consumed by both the DOM preview and canvas renderer
- [x] 6.2 Implement the Canvas 2D result-card renderer and PNG download
- [x] 6.3 Implement `navigator.share` file sharing with download fallback and user feedback

## 7. Accessibility and Polish

- [x] 7.1 Add keyboard operability, visible focus states, and text contrast checks for all controls
- [x] 7.2 Respect `prefers-reduced-motion` for decorative animations
- [x] 7.3 Add a clear IME/composition warning and empty-word-bank/error states

## 8. Verification

- [x] 8.1 Add unit tests for word-bank parsing/validation and the typing engine reducer
- [x] 8.2 Add unit tests for Cicada and Classic termination and metric calculations
- [x] 8.3 Manually verify at 320px and a desktop width, including soft-keyboard-visible layout
- [x] 8.4 Run lint, typecheck, tests, and a production build; fix all failures
