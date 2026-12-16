## ADDED Requirements

### Requirement: Built-in IT-focused word bank
The system SHALL ship with a default word bank of IT-oriented Chinese words with their pinyin, usable immediately without any import.

#### Scenario: Default bank loads on first use
- **WHEN** the user opens the app for the first time
- **THEN** the default IT word bank is active and a session can start without importing anything

### Requirement: Unified word and pinyin format
Word-bank entries SHALL use a unified format pairing a Chinese word with lowercase pinyin syllables separated by spaces, where each Chinese character maps to exactly one syllable; `ü` SHALL be written as `v`.

#### Scenario: Valid entry is accepted
- **WHEN** an entry is `编程 bian cheng` or `女 nv`
- **THEN** it is accepted and its letters are used for typing validation

#### Scenario: Mismatched syllable count is rejected
- **WHEN** an entry has two Chinese characters but three pinyin syllables
- **THEN** the entry is rejected and an error identifies the offending line

### Requirement: Import custom word banks
The system SHALL allow the user to import a custom word bank by pasting text or choosing a file, and SHALL validate every entry before activating the bank.

#### Scenario: Successful import
- **WHEN** the user imports a valid bank of entries
- **THEN** the bank becomes available and can be selected for a session

#### Scenario: Partial import reports errors
- **WHEN** an imported bank contains both valid and invalid entries
- **THEN** the system reports which entries failed validation and does not silently drop them

#### Scenario: Empty bank is refused
- **WHEN** an import contains no valid entries
- **THEN** the system refuses the import and keeps the previous bank active

### Requirement: Persist imported banks locally
The system SHALL persist imported word banks in browser local storage and SHALL restore them on subsequent visits, with the built-in bank always available as a fallback.

#### Scenario: Imported bank survives reload
- **WHEN** the user imports a valid bank and reloads the page
- **THEN** the bank is still listed and selectable

#### Scenario: Built-in bank cannot be deleted
- **WHEN** the user removes all custom banks
- **THEN** the built-in IT bank remains available and active
