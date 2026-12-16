## ADDED Requirements

### Requirement: Word and pinyin placeholders
The system SHALL display the current Chinese word and one placeholder box per pinyin letter, derived from the word's pinyin syllables, and SHALL highlight only the current letter slot as active.

#### Scenario: Word is displayed with letter slots
- **WHEN** a session is running and the current entry is `编程` with pinyin `bian cheng`
- **THEN** the screen shows `编程` and exactly eight placeholder boxes corresponding to `b i a n c h e n g`

#### Scenario: Multi-word flow advances
- **WHEN** the user correctly completes every letter of the current word
- **THEN** the system marks the word complete and displays the next word with a reset caret

### Requirement: Strict letter-by-letter validation
The system SHALL accept only single ASCII letters, normalize them to lowercase, and compare each against the expected letter at the current slot. Input SHALL NOT be accepted out of order or ahead of the caret.

#### Scenario: Correct letter advances the caret
- **WHEN** the expected letter is `b` and the user types `b` or `B`
- **THEN** the slot is marked correct, the caret advances by one, and no error is recorded

#### Scenario: Non-letter input is ignored
- **WHEN** the user types a digit, space, punctuation, or emoji
- **THEN** the input is rejected without advancing the caret or recording an error

### Requirement: Immediate error state with delete-to-retry
When the user types a wrong letter, the system SHALL immediately render that letter in red at the current slot, record one error event, and block the caret. The system MUST ignore further letter input until the user deletes the erroneous letter with Backspace.

#### Scenario: Wrong letter is shown red and blocks progress
- **WHEN** the expected letter is `b` and the user types `x`
- **THEN** `x` is shown in red at the current slot, one error is recorded, and the caret does not advance

#### Scenario: Backspace clears the error
- **WHEN** an error letter is present at the caret and the user presses Backspace
- **THEN** the red letter is cleared, the caret remains at the same slot, and typing is accepted again

#### Scenario: Error cannot be skipped
- **WHEN** an error letter is present and the user types any letter other than Backspace
- **THEN** the system ignores the input and keeps the error state until Backspace clears it

### Requirement: No auto-correction or assisted input
The system MUST NOT substitute, correct, complete, or reorder typed letters on the user's behalf, and MUST disable browser and keyboard autocorrect features on the input surface.

#### Scenario: No correction is applied
- **WHEN** the user types an incorrect letter
- **THEN** the system does not replace it with the expected letter or offer a completion, and the incorrect letter remains until deleted

#### Scenario: IME composition is rejected
- **WHEN** an input-method composition event begins on the typing surface
- **THEN** the system prevents the composition from changing session state and shows a notice instructing the user to use a plain English keyboard with prediction disabled
